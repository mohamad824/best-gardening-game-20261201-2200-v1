// Emberleaf Seasons — hand-in builder.
// Copies the playable game and its screenshots into the output directory,
// then asks the vendored dossier builder to describe them.
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";

const repoDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoDir, "game"), join(outputDir, "game"), { recursive: true });
cpSync(join(repoDir, "screenshots"), join(outputDir, "screenshots"), { recursive: true });

try {
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  // buildDossier returns the dossier as ready-to-write JSON bytes.
  const dossierBytes = dossier instanceof Uint8Array ? dossier : new TextEncoder().encode(String(dossier));
  writeFileSync(join(outputDir, "dossier.json"), dossierBytes);
  console.log("dossier.json written to " + outputDir);
} catch (err) {
  if (err instanceof DossierError) {
    console.error("Dossier failed for output " + outputDir + ": " + err.message);
    process.exit(1);
  }
  throw err;
}
