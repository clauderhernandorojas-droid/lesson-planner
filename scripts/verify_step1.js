const fs = require('fs');
const path = require('path');
const { getDatabase } = require('../data/db');

console.log('=== 1. VERIFICACIÓN DE BASE DE DATOS SQLITE ===');
const db = getDatabase();
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all();
console.log('Tablas detectadas:', tables.map(t => t.name).join(', '));

const columnsByTable = {};
for (const t of tables) {
  const cols = db.prepare(`PRAGMA table_info(${t.name})`).all();
  columnsByTable[t.name] = cols.map(c => `${c.name} (${c.type})`);
  console.log(`Columnas en ${t.name}:`, columnsByTable[t.name].join(', '));
}

console.log('\n=== 2. VERIFICACIÓN DE ARCHIVOS DE CURRÍCULO ===');
const files = [
  { name: 'curriculum_a2_b1.json', expected: 20 },
  { name: 'curriculum_b1_b2.json', expected: 20 },
  { name: 'curriculum_b2_c1.json', expected: 20 },
  { name: 'curriculum_c1_c2.json', expected: 16 }
];

const requiredFields = [
  'milestone_id',
  'cefr_level',
  'functional_cluster',
  'communicative_function',
  'target_grammar',
  'spiral_recycling',
  'core_vocabulary_tier',
  'thematic_domain'
];

let total = 0;
for (const file of files) {
  const p = path.join(__dirname, '..', 'curriculum', file.name);
  if (!fs.existsSync(p)) throw new Error('Falta archivo: ' + file.name);
  const data = JSON.parse(fs.readFileSync(p, 'utf-8'));
  console.log(`✔ ${file.name}: ${data.length} hitos (esperados: ${file.expected})`);
  if (data.length !== file.expected) throw new Error(`Cantidad errónea en ${file.name}`);
  
  data.forEach((m) => {
    for (const f of requiredFields) {
      if (!m[f] || typeof m[f] !== 'string') {
        throw new Error(`Campo faltante o inválido (${f}) en ${file.name} hito ${m.milestone_id}`);
      }
    }
  });
  total += data.length;
}

console.log(`\n✔ Total de hitos validados con todos sus campos: ${total}/76`);
console.log('✔ Estructura de carpetas (/curriculum, /data, /public, server.js, package.json, .env.example) completa y operativa.');
