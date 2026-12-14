# GrowXQ screen-take kit. Dot-source this file, then call Start-Take / Move-To / Click / Type-Text / Press-Key / Stop-Take.
# Records the real screen with ffmpeg (system cursor hidden) and logs the cursor path to CSV so Remotion can redraw a large smooth cursor.
Add-Type -ReferencedAssemblies System.Windows.Forms, System.Drawing -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using System.Drawing;

public class FlashForm : Form {
  protected override bool ShowWithoutActivation { get { return true; } }
  protected override CreateParams CreateParams { get { var p = base.CreateParams; p.ExStyle |= 0x08000000 | 0x80 | 0x20; return p; } }
}

public static class Rec {
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
  [DllImport("user32.dll")] public static extern bool GetCursorPos(out POINT p);
  [DllImport("user32.dll")] public static extern void mouse_event(uint f, int dx, int dy, int d, UIntPtr e);
  [DllImport("user32.dll")] public static extern uint SendInput(uint n, INPUT[] i, int size);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int c);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);

  [StructLayout(LayoutKind.Sequential)] public struct POINT { public int X, Y; }
  [StructLayout(LayoutKind.Sequential)] public struct KEYBDINPUT { public ushort wVk; public ushort wScan; public uint dwFlags; public uint time; public IntPtr dwExtraInfo; }
  [StructLayout(LayoutKind.Sequential)] public struct MOUSEINPUT { public int dx, dy; public uint mouseData, dwFlags, time; public IntPtr dwExtraInfo; }
  [StructLayout(LayoutKind.Explicit)] public struct INPUT {
    [FieldOffset(0)] public uint type;
    [FieldOffset(8)] public KEYBDINPUT ki;
    [FieldOffset(8)] public MOUSEINPUT mi;
  }

  public static void Key(ushort vk, ushort scan, uint flags) {
    var i = new INPUT[1];
    i[0].type = 1; i[0].ki.wVk = vk; i[0].ki.wScan = scan; i[0].ki.dwFlags = flags;
    SendInput(1, i, Marshal.SizeOf(typeof(INPUT)));
  }
  public static void Unicode(char c) { Key(0, (ushort)c, 0x4); Key(0, (ushort)c, 0x4 | 0x2); }
  public static void Vk(ushort vk, bool down) { Key(vk, 0, down ? 0u : 0x2u); }
}
"@
[Rec]::SetProcessDPIAware() | Out-Null

Add-Type -TypeDefinition @"
using System; using System.Runtime.InteropServices;
public static class Fg {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
}
"@
# Safety: never send input unless Chrome (or the sync flash) is the foreground window.
function Assert-Chrome {
  $pid2 = 0; [Fg]::GetWindowThreadProcessId([Fg]::GetForegroundWindow(), [ref]$pid2) | Out-Null
  $n = (Get-Process -Id $pid2 -ErrorAction SilentlyContinue).ProcessName
  if ($n -ne 'chrome') { throw "ABORT: foreground window is '$n', not Chrome. No input sent." }
}

$script:log = New-Object System.Text.StringBuilder
$script:sw = [Diagnostics.Stopwatch]::StartNew()
$script:ff = $null
$script:logPath = $null
$script:rnd = New-Object System.Random

function Now-Ms { [long]([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()) }
function Log-Evt([string]$evt) {
  $p = New-Object Rec+POINT; [Rec]::GetCursorPos([ref]$p) | Out-Null
  [void]$script:log.AppendLine("$(Now-Ms),$($p.X),$($p.Y),$evt")
}

function Focus-Chrome {
  $c = Get-Process chrome -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 } | Select-Object -First 1
  [Rec]::ShowWindow($c.MainWindowHandle, 3) | Out-Null
  [Rec]::SetForegroundWindow($c.MainWindowHandle) | Out-Null
  Start-Sleep -Milliseconds 500
}

function Start-Take([string]$name, [string]$dir) {
  New-Item -ItemType Directory -Force $dir | Out-Null
  $video = Join-Path $dir "$name.mkv"
  $script:logPath = Join-Path $dir "$name.cursor.csv"
  $script:log.Clear() | Out-Null
  $psi = New-Object Diagnostics.ProcessStartInfo
  $psi.FileName = 'ffmpeg'
  $psi.Arguments = "-y -loglevel error -f gdigrab -framerate 30 -draw_mouse 0 -offset_x 0 -offset_y 0 -video_size 1920x1080 -i desktop -c:v libx264 -preset ultrafast -crf 10 -pix_fmt yuv420p `"$video`""
  $psi.UseShellExecute = $false; $psi.RedirectStandardInput = $true; $psi.RedirectStandardError = $true; $psi.CreateNoWindow = $true
  $script:ff = [Diagnostics.Process]::Start($psi)
  $script:ff.BeginErrorReadLine()
  Start-Sleep -Milliseconds 1200
  # sync flash: a white square in the top-left corner, logged with wall-clock time
  $f = New-Object FlashForm
  $f.FormBorderStyle = 'None'; $f.StartPosition = 'Manual'; $f.Location = New-Object Drawing.Point(0, 0)
  $f.Size = New-Object Drawing.Size(120, 120); $f.BackColor = [Drawing.Color]::White; $f.TopMost = $true; $f.ShowInTaskbar = $false
  $f.Show(); [Windows.Forms.Application]::DoEvents()
  Log-Evt 'flash'
  Start-Sleep -Milliseconds 450
  $f.Close(); $f.Dispose()
  Start-Sleep -Milliseconds 350
  Log-Evt 'start'
}

function Stop-Take {
  Start-Sleep -Milliseconds 600
  Log-Evt 'end'
  $script:ff.StandardInput.WriteLine('q')
  $script:ff.WaitForExit(15000) | Out-Null
  [IO.File]::WriteAllText($script:logPath, "t_ms,x,y,evt`r`n" + $script:log.ToString())
  "take saved: $($script:logPath)"
}

function Ease([double]$t) { if ($t -lt 0.5) { 4 * $t * $t * $t } else { 1 - [Math]::Pow(-2 * $t + 2, 3) / 2 } }

# Move along a gentle curve with ease-in-out, like a hand. Duration in ms (default scales with distance).
function Move-To([int]$x, [int]$y, [int]$ms = 0) {
  $p = New-Object Rec+POINT; [Rec]::GetCursorPos([ref]$p) | Out-Null
  $sx = $p.X; $sy = $p.Y
  $dx = $x - $sx; $dy = $y - $sy
  $dist = [Math]::Sqrt($dx * $dx + $dy * $dy)
  if ($dist -lt 2) { return }
  if ($ms -le 0) { $ms = [int][Math]::Min(1400, 380 + $dist * 0.75) }
  $sign = if ($script:rnd.Next(2) -eq 0) { 1 } else { -1 }
  $bend = $sign * $dist * 0.07
  $cx = ($sx + $x) / 2 - $dy / $dist * $bend
  $cy = ($sy + $y) / 2 + $dx / $dist * $bend
  $t0 = $script:sw.ElapsedMilliseconds
  while ($true) {
    $t = ($script:sw.ElapsedMilliseconds - $t0) / $ms
    if ($t -ge 1) { break }
    $e = Ease $t
    $bx = [Math]::Pow(1 - $e, 2) * $sx + 2 * (1 - $e) * $e * $cx + $e * $e * $x
    $by = [Math]::Pow(1 - $e, 2) * $sy + 2 * (1 - $e) * $e * $cy + $e * $e * $y
    [Rec]::SetCursorPos([int]$bx, [int]$by) | Out-Null
    Log-Evt 'm'
    Start-Sleep -Milliseconds 7
  }
  [Rec]::SetCursorPos($x, $y) | Out-Null
  Log-Evt 'm'
}

function Click-At([int]$x, [int]$y, [int]$ms = 0) {
  Assert-Chrome
  Move-To $x $y $ms
  Assert-Chrome
  Start-Sleep -Milliseconds 160
  [Rec]::mouse_event(0x2, 0, 0, 0, [UIntPtr]::Zero); Log-Evt 'down'
  Start-Sleep -Milliseconds (80 + $script:rnd.Next(40))
  [Rec]::mouse_event(0x4, 0, 0, 0, [UIntPtr]::Zero); Log-Evt 'up'
  Start-Sleep -Milliseconds 220
}

function Type-Text([string]$text, [int]$base = 62) {
  Assert-Chrome
  foreach ($ch in $text.ToCharArray()) {
    [Rec]::Unicode($ch)
    Start-Sleep -Milliseconds ($base + $script:rnd.Next(0, 55))
  }
  Log-Evt 'typed'
}

# Named keys: enter, esc, tab, ctrl+l, ctrl+t, ctrl+w, ctrl+shift+a etc.
function Press-Key([string]$combo) {
  $map = @{ enter = 0x0D; esc = 0x1B; tab = 0x09; l = 0x4C; t = 0x54; w = 0x57; a = 0x41; down = 0x28; up = 0x26; f6 = 0x75 }
  Assert-Chrome
  $parts = $combo.ToLower().Split('+')
  $mods = @(); foreach ($m in $parts[0..($parts.Length - 2)]) { if ($parts.Length -gt 1) { $mods += @{ ctrl = 0x11; shift = 0x10; alt = 0x12 }[$m] } }
  $key = $map[$parts[-1]]
  foreach ($m in $mods) { [Rec]::Vk([uint16]$m, $true) }
  [Rec]::Vk([uint16]$key, $true); Start-Sleep -Milliseconds 40; [Rec]::Vk([uint16]$key, $false)
  [array]::Reverse($mods); foreach ($m in $mods) { [Rec]::Vk([uint16]$m, $false) }
  Log-Evt "key:$combo"
  Start-Sleep -Milliseconds 250
}

function Hold([int]$ms) { Start-Sleep -Milliseconds $ms }
