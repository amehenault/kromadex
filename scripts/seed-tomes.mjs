import { neon } from '@neondatabase/serverless';
import { readFileSync } from 'node:fs';
import { synchroniserCatalogue } from '../src/lib/catalogueTomes.js';
const sql = neon(process.env.DATABASE_URL);
const tomes = JSON.parse(readFileSync('db/tomes.json', 'utf8'));
const r = await synchroniserCatalogue(sql, tomes);
for (const [a, b] of r.renommes) console.log(`Renommé : ${a} → ${b}`);
console.log(`${r.total} tomes dans le catalogue, ${r.nouveaux.length} nouveaux.`);
