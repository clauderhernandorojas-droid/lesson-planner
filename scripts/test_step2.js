const http = require('http');
const { initDatabase, getDatabase } = require('../data/db');

// Iniciar base de datos
initDatabase();
const db = getDatabase();

// Iniciar servidor express para test
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

const curriculumDir = path.join(__dirname, '..', 'curriculum');
const curriculumFiles = {
  'A2-B1': 'curriculum_a2_b1.json',
  'B1-B2': 'curriculum_b1_b2.json',
  'B2-C1': 'curriculum_b2_c1.json',
  'C1-C2': 'curriculum_c1_c2.json'
};

function loadCurriculumForLevel(level) {
  const file = curriculumFiles[level] || curriculumFiles['A2-B1'];
  return JSON.parse(fs.readFileSync(path.join(curriculumDir, file), 'utf-8'));
}

// Montar endpoints exactos
app.get('/api/students', (req, res) => {
  const rows = db.prepare('SELECT * FROM students ORDER BY updated_at DESC').all();
  res.json(rows.map(r => ({
    ...r,
    fossilized_errors: JSON.parse(r.fossilized_errors || '[]'),
    completed_milestones: JSON.parse(r.completed_milestones || '[]'),
    in_consolidation_milestones: JSON.parse(r.in_consolidation_milestones || '[]'),
    skipped_milestones: JSON.parse(r.skipped_milestones || '[]')
  })));
});

app.post('/api/students', (req, res) => {
  const { name, student_type = 'individual', profession = '', interests = '', target_cefr_level = 'A2-B1', fossilized_errors = [] } = req.body;
  const stmt = db.prepare(`
    INSERT INTO students (name, student_type, profession, interests, target_cefr_level, fossilized_errors, completed_milestones, in_consolidation_milestones, skipped_milestones)
    VALUES (?, ?, ?, ?, ?, ?, '[]', '[]', '[]')
  `);
  const r = stmt.run(name, student_type, profession, interests, target_cefr_level, JSON.stringify(fossilized_errors));
  const s = db.prepare('SELECT * FROM students WHERE id = ?').get(r.lastInsertRowid);
  res.json({
    ...s,
    fossilized_errors: JSON.parse(s.fossilized_errors || '[]'),
    completed_milestones: JSON.parse(s.completed_milestones || '[]'),
    in_consolidation_milestones: JSON.parse(s.in_consolidation_milestones || '[]'),
    skipped_milestones: JSON.parse(s.skipped_milestones || '[]')
  });
});

app.post('/api/students/:id/milestone-status', (req, res) => {
  const studentId = req.params.id;
  const { milestone_id, status } = req.body;
  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(studentId);
  let completed = new Set(JSON.parse(student.completed_milestones || '[]'));
  let inConsolidation = new Set(JSON.parse(student.in_consolidation_milestones || '[]'));
  let skipped = new Set(JSON.parse(student.skipped_milestones || '[]'));

  completed.delete(milestone_id);
  inConsolidation.delete(milestone_id);
  skipped.delete(milestone_id);

  if (status === 'completed') completed.add(milestone_id);
  else if (status === 'in_consolidation') inConsolidation.add(milestone_id);
  else if (status === 'skipped') skipped.add(milestone_id);

  db.prepare(`
    UPDATE students
    SET completed_milestones = ?, in_consolidation_milestones = ?, skipped_milestones = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(JSON.stringify(Array.from(completed)), JSON.stringify(Array.from(inConsolidation)), JSON.stringify(Array.from(skipped)), studentId);

  res.json({ success: true, completed: Array.from(completed), inConsolidation: Array.from(inConsolidation) });
});

app.get('/api/students/:id/curriculum-progress', (req, res) => {
  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id);
  const milestones = loadCurriculumForLevel(student.target_cefr_level);
  const completed = new Set(JSON.parse(student.completed_milestones || '[]'));
  const inConsolidation = new Set(JSON.parse(student.in_consolidation_milestones || '[]'));
  const skipped = new Set(JSON.parse(student.skipped_milestones || '[]'));

  const enriched = milestones.map(m => {
    let status = 'pending';
    if (completed.has(m.milestone_id)) status = 'completed';
    else if (inConsolidation.has(m.milestone_id)) status = 'in_consolidation';
    else if (skipped.has(m.milestone_id)) status = 'skipped';
    return { ...m, status };
  });

  const consolidationCandidate = enriched.find(m => m.status === 'in_consolidation');
  let nextRecommended = null;
  if (consolidationCandidate) {
    nextRecommended = { ...consolidationCandidate, reason: 'En consolidación' };
  } else {
    const pending = enriched.find(m => m.status === 'pending');
    if (pending) nextRecommended = { ...pending, reason: 'Siguiente hito secuencial' };
  }

  res.json({
    student,
    stats: {
      total: enriched.length,
      completed: completed.size,
      in_consolidation: inConsolidation.size,
      skipped: skipped.size,
      pending: enriched.filter(m => m.status === 'pending').length
    },
    next_recommended: nextRecommended,
    milestones: enriched
  });
});

const server = app.listen(3033, async () => {
  console.log('Test Server listening on port 3033');

  async function postJson(endpoint, data) {
    const body = JSON.stringify(data);
    return new Promise((resolve, reject) => {
      const req = http.request({
        hostname: 'localhost',
        port: 3033,
        path: endpoint,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body)
        }
      }, (res) => {
        let raw = '';
        res.on('data', chunk => raw += chunk);
        res.on('end', () => resolve(JSON.parse(raw)));
      });
      req.on('error', reject);
      req.write(body);
      req.end();
    });
  }

  async function getJson(endpoint) {
    return new Promise((resolve, reject) => {
      http.get(`http://localhost:3033${endpoint}`, (res) => {
        let raw = '';
        res.on('data', chunk => raw += chunk);
        res.on('end', () => resolve(JSON.parse(raw)));
      }).on('error', reject);
    });
  }

  try {
    console.log('\n--- 1. Creando Estudiante Individual ---');
    const s1 = await postJson('/api/students', {
      name: 'Carlos Méndez',
      student_type: 'individual',
      profession: 'Senior Product Manager',
      interests: 'Liderazgo, Inteligencia Artificial, Negociación',
      target_cefr_level: 'B1-B2',
      fossilized_errors: ['Omisión de 3ra persona -s', 'Confusión between actually y currently']
    });
    console.log(`Estudiante creado: ID ${s1.id}, Nombre: ${s1.name}, Nivel: ${s1.target_cefr_level}, Errores: ${s1.fossilized_errors.length}`);

    console.log('\n--- 2. Creando Perfil de Pareja ---');
    const s2 = await postJson('/api/students', {
      name: 'Elena & Marcos (Tech Ops)',
      student_type: 'pair',
      profession: 'DevOps & Site Reliability Engineers',
      interests: 'Cloud Architecture, Incident Management, Cross-functional communication',
      target_cefr_level: 'B2-C1',
      fossilized_errors: ['Decir "explain me" en vez de "explain to me"', 'Uso excesivo de "very" en lugar de colocaciones C1']
    });
    console.log(`Pareja creada: ID ${s2.id}, Nombre: ${s2.name}, Tipo: ${s2.student_type}, Nivel: ${s2.target_cefr_level}`);

    console.log('\n--- 3. Verificando Progreso Curricular Inicial ---');
    const prog1 = await getJson(`/api/students/${s1.id}/curriculum-progress`);
    console.log(`Hitos cargados para ${s1.name} (${s1.target_cefr_level}): ${prog1.milestones.length}`);
    console.log(`Siguiente hito recomendado inicial: ${prog1.next_recommended.milestone_id} (${prog1.next_recommended.reason})`);

    console.log('\n--- 4. Cambiando Estados de Hitos ---');
    // Completar B2-01
    await postJson(`/api/students/${s1.id}/milestone-status`, { milestone_id: 'B2-01', status: 'completed' });
    // Marcar B2-02 en consolidación
    await postJson(`/api/students/${s1.id}/milestone-status`, { milestone_id: 'B2-02', status: 'in_consolidation' });
    console.log('B2-01 marcado como "completed" y B2-02 marcado como "in_consolidation"');

    const prog1Updated = await getJson(`/api/students/${s1.id}/curriculum-progress`);
    console.log('Estadísticas actualizadas:', prog1Updated.stats);
    console.log(`Nuevo siguiente hito recomendado: ${prog1Updated.next_recommended.milestone_id} (${prog1Updated.next_recommended.reason})`);
    
    if (prog1Updated.next_recommended.milestone_id !== 'B2-02') {
      throw new Error(`Se esperaba que el hito recomendado fuera B2-02 por estar en consolidación, pero fue ${prog1Updated.next_recommended.milestone_id}`);
    }
    console.log('✔ Motor pedagógico priorizó correctamente el hito en consolidación sobre los pendientes.');

    console.log('\n=== TODAS LAS PRUEBAS DEL PASO 2 COMPLETADAS CON ÉXITO ===');
    server.close(() => process.exit(0));
  } catch (e) {
    console.error('Error en pruebas de Paso 2:', e);
    server.close(() => process.exit(1));
  }
});
