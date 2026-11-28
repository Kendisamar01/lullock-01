import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const DEFAULT_OUTPUT_DIR = '/output';
const DOSSIER_NAME = 'dossier.json';
const STAGED_DIRS = ['game', 'screenshots'] as const;

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function resolveOutputDir(): string {
  const chosen = process.env.MAKEFUN_OUTPUT_DIR;
  return chosen && chosen.length > 0 ? chosen : DEFAULT_OUTPUT_DIR;
}

function stageDirectory(root: string, dest: string, name: (typeof STAGED_DIRS)[number]): void {
  const from = join(root, name);
  const to = join(dest, name);
  cpSync(from, to, { recursive: true, force: true });
}

function writeDossier(dest: string): void {
  const bytes = buildDossier(dest, caps);
  writeFileSync(join(dest, DOSSIER_NAME), bytes);
  console.log(`Wrote ${DOSSIER_NAME}: ${bytes.byteLength} bytes in ${dest}`);
}

function main(): void {
  const root = process.cwd();
  const dest = resolveOutputDir();
  mkdirSync(dest, { recursive: true });

  for (const name of STAGED_DIRS) {
    stageDirectory(root, dest, name);
  }

  try {
    writeDossier(dest);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(err.message);
      process.exit(1);
    }
    throw err;
  }
}

main();
