const http = require('http');
const path = require('path');
const { getDatabase } = require('../data/db');

const PORT = 3066;
process.env.PORT = PORT;
const appServer = require('../server');

setTimeout(async () => {
  console.log(`=== INICIANDO PRUEBAS AUTOMATIZADAS DEL PASO 4 (SPEAKING BANK & EVALUACIÓN ORAL) ===`);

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
          if (res.statusCode >= 400) reject(new Error(`HTTP ${res.statusCode}: ${raw}`));
          else resolve(JSON.parse(raw));
        });
      });
      req.on('error', reject);
      req.write(body);
      req.end();
    });
  }

  function putJson(endpoint, data) {
    const body = JSON.stringify(data);
    return new Promise((resolve, reject) => {
      const req = http.request({
        hostname: 'localhost',
        port: PORT,
        path: endpoint,
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body)
        }
      }, (res) => {
        let raw = '';
        res.on('data', chunk => raw += chunk);
        res.on('end', () => {
          if (res.statusCode >= 400) reject(new Error(`HTTP ${res.statusCode}: ${raw}`));
          else resolve(JSON.parse(raw));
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
          if (res.statusCode >= 400) reject(new Error(`HTTP ${res.statusCode}: ${raw}`));
          else resolve(JSON.parse(raw));
        });
      }).on('error', reject);
    });
  }

  function deleteJson(endpoint) {
    return new Promise((resolve, reject) => {
      const req = http.request({
        hostname: 'localhost',
        port: PORT,
        path: endpoint,
        method: 'DELETE'
      }, (res) => {
        let raw = '';
        res.on('data', chunk => raw += chunk);
        res.on('end', () => {
          if (res.statusCode >= 400) reject(new Error(`HTTP ${res.statusCode}: ${raw}`));
          else resolve(JSON.parse(raw));
        });
      });
      req.on('error', reject);
      req.end();
    });
  }

  try {
    const db = getDatabase();
    const students = await getJson('/api/students');
    const student = students[0];
    console.log(`1. Estudiante para pruebas de Speaking Bank: ${student.name} (ID: ${student.id})`);

    // 2. Insertar preguntas adicionales de prueba en distintos clusters para probar la propuesta de evaluación oral
    console.log('\n2. Agregando preguntas orales con diversos clusters funcionales...');
    const testPrompts = [
      { prompt: "How do you navigate trade-offs between speed and quality under tight deadlines?", cluster: "decision_hindsight", milestone: "B2-03" },
      { prompt: "Describe a situation where a misunderstanding had to be clarified diplomatically with a stakeholder.", cluster: "diplomacy_stance", milestone: "B2-06" },
      { prompt: "What automated processes have been successfully rolled out in your department this year?", cluster: "process_systems", milestone: "B2-05" },
      { prompt: "How have you adapted your working style to asynchronous communication across time zones?", cluster: "change_adaptation", milestone: "B2-01" },
      { prompt: "What key lessons in hindsight did you take away from your most challenging product release?", cluster: "decision_hindsight", milestone: "B2-07" },
      { prompt: "Can you elaborate on a contingency plan your team had to trigger unexpectedly?", cluster: "negotiation_mediation", milestone: "B2-15" }
    ];

    for (const p of testPrompts) {
      await postJson(`/api/students/${student.id}/speaking-bank`, {
        prompt: p.prompt,
        functional_cluster: p.cluster,
        milestone_id: p.milestone,
        mastery_status: 'pending'
      });
    }
    console.log(`✔ ${testPrompts.length} preguntas adicionales añadidas exitosamente.`);

    // 3. Consultar el Speaking Bank completo
    console.log('\n3. Consultando Speaking Bank y filtrando por cluster y búsqueda...');
    const bankRes = await getJson(`/api/students/${student.id}/speaking-bank`);
    console.log(`✔ Total de preguntas en banco: ${bankRes.stats.total}`);
    console.log(`✔ Clusters presentes:`, bankRes.stats.clusters);
    console.log(`✔ Pendientes: ${bankRes.stats.pending}, Dominadas: ${bankRes.stats.mastered}`);

    // Filtro por cluster
    const clusterFiltered = await getJson(`/api/students/${student.id}/speaking-bank?cluster=decision_hindsight`);
    console.log(`✔ Filtro cluster 'decision_hindsight': ${clusterFiltered.count} preguntas encontradas`);

    // Búsqueda por texto
    const searchFiltered = await getJson(`/api/students/${student.id}/speaking-bank?search=trade-offs`);
    console.log(`✔ Búsqueda 'trade-offs': ${searchFiltered.count} preguntas encontradas`);

    // 4. Actualizar estado de dominio (mastery_status: 'mastered')
    console.log('\n4. Actualizando estado de dominio a "mastered"...');
    const firstPrompt = bankRes.prompts[0];
    const updateRes = await putJson(`/api/speaking-bank/${firstPrompt.id}`, {
      mastery_status: 'mastered'
    });
    console.log(`✔ Pregunta ID ${firstPrompt.id} actualizada a: ${updateRes.mastery_status}`);

    const bankAfterUpdate = await getJson(`/api/students/${student.id}/speaking-bank`);
    if (bankAfterUpdate.stats.mastered < 1) {
      throw new Error('Fallo al persistir estado mastered en SQLite');
    }
    console.log(`✔ Confirmado en SQLite: ${bankAfterUpdate.stats.mastered} pregunta(s) dominadas`);

    // 5. Probar el Motor de Propuesta de Evaluación Oral (6 a 8 preguntas)
    console.log('\n5. Generando Propuesta de Evaluación Oral con Interleaving de Clusters...');
    const proposalRes = await getJson(`/api/students/${student.id}/speaking-assessment-proposal`);
    console.log(`✔ Batería propuesta generada: ${proposalRes.count} preguntas`);
    console.log(`✔ Estudiante evaluado: ${proposalRes.student_name} (${proposalRes.target_cefr_level})`);

    const selectedClusters = proposalRes.proposal.map(q => q.functional_cluster);
    console.log(`✔ Clusters cubiertos en la batería:`, Array.from(new Set(selectedClusters)));
    
    // Verificar que la batería mezcle múltiples clusters
    if (new Set(selectedClusters).size < 2) {
      throw new Error('La propuesta de evaluación oral no está intercalando suficientes clusters temáticos');
    }
    console.log('✔ Interleaving confirmado: la batería rota de forma equilibrada entre diversos clusters.');

    // 6. Eliminar una pregunta de prueba
    console.log('\n6. Probando eliminación de pregunta...');
    const deleteRes = await deleteJson(`/api/speaking-bank/${firstPrompt.id}`);
    console.log(`✔ Eliminación confirmada:`, deleteRes);

    console.log('\n=== TODAS LAS PRUEBAS DEL PASO 4 FUERON EXITOSAS ===');
    process.exit(0);
  } catch (err) {
    console.error('ERROR EN PRUEBAS DE PASO 4:', err);
    process.exit(1);
  }
}, 500);
