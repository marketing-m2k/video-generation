# kit

Remotion video kit used by the GrowXQ video skills. Run everything from this folder.

- `src/lib/` : `film.tsx` (`buildFilm`: parts, push transitions, captions, audio), `ui.tsx` (brand colours, fonts, easing, cursor), `blocks.tsx` (Pop, pill, Tick, Social glyphs), `screen.tsx` (Capptivo-look screen window with follow zoom), `captions.js` (caption splitting shared with the SRT writer).
- `src/_template/` : the starting point `new-project.mjs` copies. Excluded from type-checking until copied.
- `scripts/` : `new-project`, `lint-script`, `make-vo`, `parts`, `finish`, `synth-music`, `voice/` (providers, tts CLI), `rec/` (PowerShell recorder, prep-takes, bake, fps-check), `qa/` (verify, contact-sheet), `env.mjs` (paths and key loading).
- `assets/sfx/` : five earshot-made effects (whoosh, click, pop, tick, success), generated locally.

Outputs go to `$GROWXQ_FINAL/<slug>/` (default `../Final files/<slug>/`, git-ignored). Keys are read from `$GROWXQ_ENV` or `~/.growxq/.env`.
