// Kjører scripts/bygg-statiske.ts med Vites modulkjører, så TypeScript, aliasene i vite.config.ts
// (@kindex/motor) og motorens .js-importer løses som i appen. Del av `npm run build`.
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const { module } = await runnerImport(fileURLToPath(new URL('./bygg-statiske.ts', import.meta.url)));
module.bygg();
