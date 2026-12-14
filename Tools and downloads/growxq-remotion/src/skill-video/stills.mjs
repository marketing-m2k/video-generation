import { renderStill, selectComposition, openBrowser } from '@remotion/renderer';
const [serveUrl, outDir, ...secs] = process.argv.slice(2);
const browser = await openBrowser('chrome');
const composition = await selectComposition({ serveUrl, id: 'Skill', puppeteerInstance: browser });
console.log('frames', composition.durationInFrames);
for (const [i, s] of secs.entries()) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(s) * 30));
  await renderStill({ serveUrl, composition, frame, scale: 0.5, output: `${outDir}/f${String(i).padStart(2, '0')}.png`, puppeteerInstance: browser });
}
await browser.close({ silent: true });
