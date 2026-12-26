import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT || 8787);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const storePath = path.join(__dirname, 'data', 'store.json');

async function readStore() {
  try { return JSON.parse(await fs.readFile(storePath, 'utf8')); }
  catch { return { audit: [], decisions: {} }; }
}
async function writeStore(store) { await fs.writeFile(storePath, JSON.stringify(store, null, 2), 'utf8'); }

createApp({ readStore, writeStore }).listen(PORT, () => console.log(`LedgerMind AP server running on http://localhost:${PORT}`));
