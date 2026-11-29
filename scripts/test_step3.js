const http = require('http');
const fs = require('fs');
const path = require('path');
const { getDatabase } = require('../data/db');

// Iniciar servidor local server.js en segundo plano para prueba
const PORT = 3055;
process.env.PORT = PORT;
const appServer = require('../server');

setTimeout(async () => {
  console.log(`=== INICIANDO PRUEBAS AUTOMATIZADAS DEL PASO 3 ===`);

  function postJson(endpoint, data) {
    const body = JSON.stringify(data);
    return new Promise((resolve, reject) => {
      const req = http.request({
        hostname: 'localhost',
        port: PORT,
        path: endpoint,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body)
        }
      }, (res) => {
        let raw = '';
        res.on('data', chunk => raw += chunk);
        res.on('end', () => {
          if (res.statusCode >= 400) {
            reject(new Error(`HTTP ${res.statusCode}: ${raw}`));
          } else {
            resolve(JSON.parse(raw));
          }
        });
      });
      req.on('error', reject);
      req.write(body);
      req.end();
    });
  }

  function getJson(endpoint) {
    return new Promise((resolve, reject) => {
      http.get(`http://localhost:${PORT}${endpoint}`, (res) => {
        let raw = '';
        res.on('data', chunk => raw += chunk);
        res.on('end', () => {
          if (res.statusCode >= 400) {
            reject(new Error(`HTTP ${res.statusCode}: ${raw}`));
          } else {
            resolve(JSON.parse(raw));
          }
        });
      }).on('error', reject);
    });
  }

  function getText(endpoint) {
    return new Promise((resolve, reject) => {
      http.get(`http://localhost:${PORT}${endpoint}`, (res) => {
        let raw = '';
        res.on('data', chunk => raw += chunk);
        res.on('end', () => resolve({ status: res.statusCode, text: raw }));
      }).on('error', reject);
    });
  }

  try {
    const db = getDatabase();
    
    // Obtener un estudiante existente
    const students = await getJson('/api/students');
    if (!students || students.length === 0) {
      throw new Error('No hay estudiantes en la base de datos');
    }
    const student = students[0];
    console.log(`1. Estudiante seleccionado para prueba: ${student.name} (Nivel: ${student.target_cefr_level})`);

    // Hito de prueba B2-02
    const testMilestone = {
      milestone_id: "B2-02",
      cefr_level: "B2",
      functional_cluster: "analysis_deduction",
      communicative_function: "Especular sobre causas y deducir hechos pasados",
      target_grammar: "Modals of deduction in the past (must have, might have, can't have + pp)",
      spiral_recycling: "Modals of probability en presente (might be, must be) -> retrospectiva",
      core_vocabulary_tier: "Collocations de evidencia y análisis (root cause, overlook, rule out)",
      thematic_domain: "Diagnóstico de incidentes, fallos o resultados inesperados"
    };

    console.log('\n2. Probando Endpoint de Generación: POST /api/lessons/generate');
    const genRes = await postJson('/api/lessons/generate', {
      student_id: student.id,
      milestone: testMilestone,
      include_reading: true,
      include_listening: true
    });

    if (!genRes.success || !genRes.draft) {
      throw new Error('Fallo al generar borrador de lección');
    }
    const draft = genRes.draft;
    console.log(`✔ Lección generada: "${draft.lesson_title}"`);
    console.log(`✔ Etapa 1 Discovery: ${draft.stage1_discovery.contrasted_examples.length} ejemplos contrastados`);
    console.log(`✔ Etapa 2 Controlled Practice: ${draft.stage2_controlled_practice.length} ítems interactivos`);
    console.log(`✔ Etapa 3 Semi-Controlled: ${draft.stage3_semi_controlled.length} escenarios/roles`);
    console.log(`✔ Etapa 4 Free Production: "${draft.stage4_free_production.real_life_scenario.substring(0, 50)}..."`);
    console.log(`✔ Módulo Reading: ${draft.optional_reading ? 'Presente (título: ' + draft.optional_reading.title + ')' : 'No'}`);
    console.log(`✔ Módulo Listening: ${draft.optional_listening ? 'Presente (' + draft.optional_listening.dialogue_lines.length + ' líneas con emoción)' : 'No'}`);
    console.log(`✔ Vocabulario Summary: ${draft.summary.vocabulary_list.length} expresiones/collocations`);
    console.log(`✔ Preguntas orales (oral_prompts): ${draft.oral_prompts.length}`);
    console.log(`✔ Teacher Notes: ${draft.teacher_notes.express_glossary.length} términos de glosario express + ${draft.teacher_notes.answer_keys_explained.length} claves explicadas`);

    console.log('\n3. Probando Endpoint de Aprobación y Compilación: POST /api/lessons/approve');
    const approveRes = await postJson('/api/lessons/approve', draft);
    if (!approveRes.success) {
      throw new Error('Fallo al aprobar y compilar lección');
    }
    console.log(`✔ Lección aprobada. ID: ${approveRes.lesson_id}`);
    console.log(`✔ URLs generadas:`, approveRes.urls);

    console.log('\n4. Verificando Archivos en Disco (/data/bundles/...)');
    const bundleDir = path.join(__dirname, '..', 'data', 'bundles', approveRes.lesson_id);
    const presPath = path.join(bundleDir, 'presentation.html');
    const hwPath = path.join(bundleDir, 'homework.html');
    const metaPath = path.join(bundleDir, 'metadata.json');

    if (!fs.existsSync(presPath)) throw new Error('No se generó presentation.html');
    if (!fs.existsSync(hwPath)) throw new Error('No se generó homework.html');
    if (!fs.existsSync(metaPath)) throw new Error('No se generó metadata.json');

    const presContent = fs.readFileSync(presPath, 'utf-8');
    const hwContent = fs.readFileSync(hwPath, 'utf-8');
    const metaContent = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));

    // REGLA CRÍTICA: presentation.html y homework.html NUNCA deben incluir las teacher_notes
    if (presContent.includes('express_glossary') || presContent.includes('rescue_questions')) {
      throw new Error('ERROR DE SEGURIDAD PEDAGÓGICA: presentation.html incluye teacher_notes privadas!');
    }
    if (hwContent.includes('express_glossary') || hwContent.includes('rescue_questions')) {
      throw new Error('ERROR DE SEGURIDAD PEDAGÓGICA: homework.html incluye teacher_notes privadas!');
    }
    console.log('✔ Verificación de privacidad: teacher_notes excluidas correctamente de los archivos de presentación y tarea.');

    console.log('\n5. Verificando Persistencia en SQLite');
    const lessonInDb = db.prepare('SELECT * FROM lessons WHERE id = ?').get(approveRes.lesson_id);
    if (!lessonInDb) throw new Error('La lección no se guardó en la tabla lessons');
    console.log(`✔ Registro en tabla "lessons" confirmado (milestone_id: ${lessonInDb.milestone_id})`);

    const speakingRows = db.prepare('SELECT * FROM speaking_bank WHERE lesson_id = ?').all(approveRes.lesson_id);
    console.log(`✔ Preguntas guardadas en tabla "speaking_bank": ${speakingRows.length} (esperadas: ${draft.oral_prompts.length})`);
    if (speakingRows.length !== draft.oral_prompts.length) {
      throw new Error('Discrepancia en cantidad de preguntas en speaking_bank');
    }

    console.log('\n6. Verificando Descarga/Visualización HTTP de los 3 Archivos');
    const resPres = await getText(approveRes.urls.presentation);
    const resHw = await getText(approveRes.urls.homework);
    const resMeta = await getText(approveRes.urls.metadata);

    if (resPres.status !== 200) throw new Error(`Fallo HTTP presentation: ${resPres.status}`);
    if (resHw.status !== 200) throw new Error(`Fallo HTTP homework: ${resHw.status}`);
    if (resMeta.status !== 200) throw new Error(`Fallo HTTP metadata: ${resMeta.status}`);

    console.log(`✔ GET ${approveRes.urls.presentation} -> 200 OK (${resPres.text.length} bytes)`);
    console.log(`✔ GET ${approveRes.urls.homework} -> 200 OK (${resHw.text.length} bytes)`);
    console.log(`✔ GET ${approveRes.urls.metadata} -> 200 OK (${resMeta.text.length} bytes)`);

    console.log('\n=== TODAS LAS PRUEBAS DEL PASO 3 FUERON EXITOSAS ===');
    process.exit(0);
  } catch (err) {
    console.error('ERROR EN PRUEBAS DE PASO 3:', err);
    process.exit(1);
  }
}, 500);
