// The hand-in program for "The Lighthouse Keeper's Last Night" (Node 22,
// standard library only). It copies game/ and screenshots/ from beside
// this file to /output (or $MAKEFUN_OUTPUT_DIR outside the grader) and
// writes /output/dossier.json with buildDossier from the vendored
// make.fun library.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Paths are resolved against this file, never the working directory: the
// grader runs main.ts with cwd / (read-only), so a relative path would
// point nowhere.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// A quick local sanity report, so a bad hand-in is obvious before the
// dossier is even built: how many game files and screenshots made it over.
function countTree(dir) {
  let files = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files += countTree(path);
    else if (entry.isFile()) files += 1;
  }
  return files;
}
const gameFiles = countTree(join(out, 'game'));
const shotFiles = existsSync(join(out, 'screenshots'))
  ? readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).length
  : 0;
console.log(`main.ts: copied ${gameFiles} game files and ${shotFiles} screenshots to ${out}`);
if (gameFiles === 0) {
  console.error('main.ts: game/ is empty — nothing to hand in');
  process.exitCode = 1;
} else if (shotFiles < 3 || shotFiles > 4) {
  console.error(`main.ts: screenshots/ holds ${shotFiles} images — the entry needs 3 or 4`);
  process.exitCode = 1;
}

// The scorer's caps: only text_max_bytes shapes the dossier's bytes; the
// rest refuse an entry the scorer would refuse anyway (too many or too
// big screenshots; game/ over its file, byte or path caps).
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`dossier.json written to ${join(out, 'dossier.json')}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
