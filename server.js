const path = require('path');
const fs = require('fs');
const envPath = process.env.ENV_PATH ? path.resolve(process.env.ENV_PATH) : undefined;
require('dotenv').config(envPath ? { path: envPath } : undefined);
const express = require('express');
const cors = require('cors');
const { spawn } = require('child_process');

const outputBaseDir = process.env.OUTPUT_DIR ? path.resolve(process.env.OUTPUT_DIR) : __dirname;
const bundlesBaseDir = process.env.OUTPUT_DIR
  ? path.join(outputBaseDir, 'bundles')
  : path.join(__dirname, 'data', 'bundles');
const libraryBaseDir = path.join(outputBaseDir, 'library');
const { initDatabase, getDatabase } = require('./data/db');
const { seedCurriculumF2FAdv } = require('./scripts/seed_curriculum_f2f_adv');
const { seedCurriculumF2FUpp } = require('./scripts/seed_curriculum_f2f_upp');
const { seedCurriculumF2FInt } = require('./scripts/seed_curriculum_f2f_int');
const { seedCurriculumF2FPre } = require('./scripts/seed_curriculum_f2f_pre');
const { seedCurriculumF2FElem } = require('./scripts/seed_curriculum_f2f_elem');
const { seedCurriculumF2FStr } = require('./scripts/seed_curriculum_f2f_str');
const { generateLessonWithAI } = require('./services/ai_generator');
const { compileLessonBundle } = require('./services/bundle_compiler');
const { backupGeneralEnglishLesson, ensureLocalLibraryFolders } = require('./services/drive_backup');

const app = express();
const PORT = process.env.PORT || 3000;

// Inicializar base de datos SQLite, carpetas locales de respaldo y catálogo maestro
const initDb = initDatabase();
ensureLocalLibraryFolders();
try {
  const countRow = initDb.prepare('SELECT COUNT(*) as cnt FROM curriculum_milestones').get();
  if (!countRow || countRow.cnt === 0) {
    const seededAdv = seedCurriculumF2FAdv(initDb);
    const seededUpp = seedCurriculumF2FUpp(initDb);
    const seededInt = seedCurriculumF2FInt(initDb);
    const seededPre = seedCurriculumF2FPre(initDb);
    const seededElem = seedCurriculumF2FElem(initDb);
    const seededStr = seedCurriculumF2FStr(initDb);
    console.log(`[Curriculum] Sembrados ${seededStr.total + seededElem.total + seededPre.total + seededInt.total + seededUpp.total + seededAdv.total} hitos atómicos (F2F_STR: ${seededStr.F2F_STR}, F2F_ELEM: ${seededElem.F2F_ELEM}, F2F_PRE: ${seededPre.F2F_PRE}, F2F_INT: ${seededInt.F2F_INT}, F2F_UPP: ${seededUpp.F2F_UPP}, F2F_ADV: ${seededAdv.F2F_ADV}).`);
  }
} catch (seedErr) {
  console.error('Error verificando/sembrando curriculum_milestones:', seedErr);
}

// Helper para mapear un registro de curriculum_milestones a objeto enriquecido (con compatibilidad UI)
function hydrateMilestoneRow(row, status = 'pending') {
  const subPieces = JSON.parse(row.sub_pieces_json || '[]');
  const targetVocab = JSON.parse(row.target_vocab_json || '[]');
  let vocabRules = [];
  try {
    vocabRules = JSON.parse(row.vocab_rules_json || '[]');
  } catch {
    vocabRules = [];
  }
  return {
    milestone_id: row.milestone_id,
    book_code: row.book_code,
    sequence_order: row.sequence_order,
    cefr_level: row.cefr_level,
    source_ref: row.source_ref,
    communicative_goal: row.communicative_goal,
    core_focus: row.core_focus,
    sub_pieces: subPieces,
    out_of_scope: row.out_of_scope,
    vocab_set_id: row.vocab_set_id,
    target_vocab: targetVocab,
    vocab_rules: vocabRules,
    vocab_rules_json: row.vocab_rules_json || '[]',
    // Alias de compatibilidad con UI y scripts previos
    functional_cluster: row.book_code,
    communicative_function: row.communicative_goal,
    target_grammar: row.core_focus,
    core_vocabulary_tier: targetVocab.join(', '),
    thematic_domain: row.source_ref,
    status
  };
}

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// ==========================================
// RUTAS DE CURRÍCULO MAESTRO
// ==========================================
app.get('/api/curriculum', (req, res) => {
  try {
    const db = getDatabase();
    const book = req.query.book;
    if (book && BOOK_ORDER.includes(book.toUpperCase())) {
      const code = book.toUpperCase();
      const rows = db.prepare('SELECT * FROM curriculum_milestones WHERE book_code = ? ORDER BY sequence_order ASC').all(code);
      const milestones = rows.map(r => hydrateMilestoneRow(r, 'pending'));
      return res.json({ book_code: code, count: milestones.length, milestones });
    }

    const rows = db.prepare(`
      SELECT * FROM curriculum_milestones
      ORDER BY CASE book_code
        WHEN 'F2F_STR' THEN 1 WHEN 'F2F_ELEM' THEN 2 WHEN 'F2F_PRE' THEN 3 WHEN 'F2F_INT' THEN 4 WHEN 'F2F_UPP' THEN 5 WHEN 'F2F_ADV' THEN 6
        WHEN 'INT0' THEN 7 WHEN 'INT1' THEN 8 WHEN 'INT2' THEN 9 WHEN 'INT3' THEN 10 WHEN 'PSG1' THEN 11 WHEN 'PSG2' THEN 12 ELSE 13
      END, sequence_order ASC
    `).all();
    const grouped = {};
    for (const r of rows) {
      const hydrated = hydrateMilestoneRow(r, 'pending');
      if (!grouped[r.book_code]) grouped[r.book_code] = [];
      grouped[r.book_code].push(hydrated);
    }
    const counts = {};
    for (const [code, list] of Object.entries(grouped)) {
      counts[code] = list.length;
    }

    res.json({
      totalMilestones: rows.length,
      counts,
      curriculum: grouped
    });
  } catch (error) {
    console.error('Error cargando currículo:', error);
    res.status(500).json({ error: 'Error al cargar catálogo maestro de hitos' });
  }
});

// ==========================================
// RUTAS CRUD DE ESTUDIANTES
// ==========================================
app.get('/api/students', (req, res) => {
  try {
    const db = getDatabase();
    const rows = db.prepare('SELECT * FROM students ORDER BY updated_at DESC').all();
    const students = rows.map(r => ({
      ...r,
      lesson_focus: r.lesson_focus === 'profession' ? 'profession' : 'general',
      fossilized_errors: JSON.parse(r.fossilized_errors || '[]'),
      completed_milestones: JSON.parse(r.completed_milestones || '[]'),
      in_consolidation_milestones: JSON.parse(r.in_consolidation_milestones || '[]'),
      skipped_milestones: JSON.parse(r.skipped_milestones || '[]')
    }));
    res.json(students);
  } catch (error) {
    console.error('Error al listar estudiantes:', error);
    res.status(500).json({ error: 'Error al obtener estudiantes' });
  }
});

app.get('/api/students/:id', (req, res) => {
  try {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id);
    if (!row) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }
    const student = {
      ...row,
      lesson_focus: row.lesson_focus === 'profession' ? 'profession' : 'general',
      fossilized_errors: JSON.parse(row.fossilized_errors || '[]'),
      completed_milestones: JSON.parse(row.completed_milestones || '[]'),
      in_consolidation_milestones: JSON.parse(row.in_consolidation_milestones || '[]'),
      skipped_milestones: JSON.parse(row.skipped_milestones || '[]')
    };
    res.json(student);
  } catch (error) {
    console.error('Error al obtener estudiante:', error);
    res.status(500).json({ error: 'Error al obtener estudiante' });
  }
});

app.post('/api/students', (req, res) => {
  try {
    const db = getDatabase();
    const {
      name,
      student_type = 'individual',
      lesson_focus = 'general',
      profession = '',
      interests = '',
      target_cefr_level = 'A2-B1',
      fossilized_errors = []
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'El nombre del estudiante o pareja es obligatorio' });
    }

    const normalizedFocus = lesson_focus === 'profession' ? 'profession' : 'general';
    const errorsArray = Array.isArray(fossilized_errors)
      ? fossilized_errors.filter(e => typeof e === 'string' && e.trim() !== '')
      : [];

    const stmt = db.prepare(`
      INSERT INTO students (
        name, student_type, lesson_focus, profession, interests, target_cefr_level,
        fossilized_errors, completed_milestones, in_consolidation_milestones, skipped_milestones,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, '[]', '[]', '[]', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `);

    const result = stmt.run(
      name.trim(),
      student_type === 'pair' ? 'pair' : 'individual',
      normalizedFocus,
      profession.trim(),
      interests.trim(),
      target_cefr_level,
      JSON.stringify(errorsArray)
    );

    const newStudent = db.prepare('SELECT * FROM students WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({
      ...newStudent,
      lesson_focus: newStudent.lesson_focus === 'profession' ? 'profession' : 'general',
      fossilized_errors: JSON.parse(newStudent.fossilized_errors || '[]'),
      completed_milestones: JSON.parse(newStudent.completed_milestones || '[]'),
      in_consolidation_milestones: JSON.parse(newStudent.in_consolidation_milestones || '[]'),
      skipped_milestones: JSON.parse(newStudent.skipped_milestones || '[]')
    });
  } catch (error) {
    console.error('Error al crear estudiante:', error);
    res.status(500).json({ error: 'Error al registrar estudiante' });
  }
});

app.put('/api/students/:id', (req, res) => {
  try {
    const db = getDatabase();
    const studentId = req.params.id;
    const existing = db.prepare('SELECT * FROM students WHERE id = ?').get(studentId);
    if (!existing) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }

    const {
      name = existing.name,
      student_type = existing.student_type || 'individual',
      lesson_focus = existing.lesson_focus || 'general',
      profession = existing.profession,
      interests = existing.interests,
      target_cefr_level = existing.target_cefr_level,
      fossilized_errors = JSON.parse(existing.fossilized_errors || '[]')
    } = req.body;

    const normalizedFocus = lesson_focus === 'profession' ? 'profession' : 'general';
    const errorsArray = Array.isArray(fossilized_errors)
      ? fossilized_errors.filter(e => typeof e === 'string' && e.trim() !== '')
      : [];

    db.prepare(`
      UPDATE students
      SET name = ?, student_type = ?, lesson_focus = ?, profession = ?, interests = ?,
          target_cefr_level = ?, fossilized_errors = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      name.trim(),
      student_type === 'pair' ? 'pair' : 'individual',
      normalizedFocus,
      profession ? profession.trim() : '',
      interests ? interests.trim() : '',
      target_cefr_level,
      JSON.stringify(errorsArray),
      studentId
    );

    const updated = db.prepare('SELECT * FROM students WHERE id = ?').get(studentId);
    res.json({
      ...updated,
      lesson_focus: updated.lesson_focus === 'profession' ? 'profession' : 'general',
      fossilized_errors: JSON.parse(updated.fossilized_errors || '[]'),
      completed_milestones: JSON.parse(updated.completed_milestones || '[]'),
      in_consolidation_milestones: JSON.parse(updated.in_consolidation_milestones || '[]'),
      skipped_milestones: JSON.parse(updated.skipped_milestones || '[]')
    });
  } catch (error) {
    console.error('Error al actualizar estudiante:', error);
    res.status(500).json({ error: 'Error al actualizar estudiante' });
  }
});

app.delete('/api/students/:id', (req, res) => {
  try {
    const db = getDatabase();
    const studentId = req.params.id;
    const existing = db.prepare('SELECT id FROM students WHERE id = ?').get(studentId);
    if (!existing) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }

    db.prepare('DELETE FROM students WHERE id = ?').run(studentId);
    res.json({ success: true, message: 'Estudiante eliminado con éxito' });
  } catch (error) {
    console.error('Error al eliminar estudiante:', error);
    res.status(500).json({ error: 'Error al eliminar estudiante' });
  }
});

// ==========================================
// RUTA CURRICULAR Y ESTADOS DE HITOS
// ==========================================
app.post('/api/students/:id/milestone-status', (req, res) => {
  try {
    const db = getDatabase();
    const studentId = req.params.id;
    const { milestone_id, status } = req.body;

    if (!milestone_id || !status) {
      return res.status(400).json({ error: 'Se requieren milestone_id y status' });
    }

    const validStatuses = ['pending', 'completed', 'in_consolidation', 'skipped'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: `Estado inválido. Opciones: ${validStatuses.join(', ')}` });
    }

    const student = db.prepare('SELECT * FROM students WHERE id = ?').get(studentId);
    if (!student) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }

    let completed = new Set(JSON.parse(student.completed_milestones || '[]'));
    let inConsolidation = new Set(JSON.parse(student.in_consolidation_milestones || '[]'));
    let skipped = new Set(JSON.parse(student.skipped_milestones || '[]'));

    completed.delete(milestone_id);
    inConsolidation.delete(milestone_id);
    skipped.delete(milestone_id);

    if (status === 'completed') {
      completed.add(milestone_id);
    } else if (status === 'in_consolidation') {
      inConsolidation.add(milestone_id);
    } else if (status === 'skipped') {
      skipped.add(milestone_id);
    }

    db.prepare(`
      UPDATE students
      SET completed_milestones = ?,
          in_consolidation_milestones = ?,
          skipped_milestones = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      JSON.stringify(Array.from(completed)),
      JSON.stringify(Array.from(inConsolidation)),
      JSON.stringify(Array.from(skipped)),
      studentId
    );

    // Mantener sincronizada la tabla student_curriculum_progress para que el acordeón y los pendientes reflejen el cambio al instante
    const existsInCatalog = db.prepare('SELECT 1 FROM curriculum_milestones WHERE milestone_id = ?').get(milestone_id);
    if (existsInCatalog) {
      db.prepare(`
        INSERT INTO student_curriculum_progress (student_id, milestone_id, status, completed_at)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(student_id, milestone_id) DO UPDATE SET
          status = excluded.status,
          completed_at = CASE WHEN excluded.status = 'completed' THEN COALESCE(completed_at, excluded.completed_at) ELSE NULL END
      `).run(String(studentId), milestone_id, status, status === 'completed' ? new Date().toISOString() : null);

      if (status === 'completed') {
        markPriorMilestonesCompleted(db, studentId, milestone_id);
      }
    }

    const updatedStudent = db.prepare('SELECT completed_milestones, in_consolidation_milestones, skipped_milestones FROM students WHERE id = ?').get(studentId);
    res.json({
      success: true,
      milestone_id,
      new_status: status,
      completed_milestones: JSON.parse(updatedStudent?.completed_milestones || '[]'),
      in_consolidation_milestones: JSON.parse(updatedStudent?.in_consolidation_milestones || '[]'),
      skipped_milestones: JSON.parse(updatedStudent?.skipped_milestones || '[]')
    });
  } catch (error) {
    console.error('Error al actualizar estado del hito:', error);
    res.status(500).json({ error: 'Error al actualizar estado del hito' });
  }
});

const BOOK_ORDER = ['F2F_STR', 'F2F_ELEM', 'F2F_PRE', 'F2F_INT', 'F2F_UPP', 'F2F_ADV', 'INT0', 'INT1', 'INT2', 'INT3', 'PSG1', 'PSG2'];

function markPriorMilestonesCompleted(db, studentId, milestoneId, nowIso = new Date().toISOString()) {
  if (!milestoneId || milestoneId === 'ON-DEMAND') return { updated: 0, milestone: null };
  const target = db.prepare('SELECT * FROM curriculum_milestones WHERE milestone_id = ?').get(milestoneId);
  if (!target) return { updated: 0, milestone: null };

  const studentKey = String(studentId);
  db.prepare(`
    INSERT OR IGNORE INTO student_curriculum_progress (student_id, milestone_id, status)
    SELECT ?, milestone_id, 'pending' FROM curriculum_milestones WHERE book_code = ?
  `).run(studentKey, target.book_code);

  const priorRows = db.prepare(`
    SELECT m.milestone_id
    FROM curriculum_milestones m
    LEFT JOIN student_curriculum_progress p
      ON p.milestone_id = m.milestone_id AND p.student_id = ?
    WHERE m.book_code = ?
      AND m.sequence_order < ?
      AND COALESCE(p.status, 'pending') = 'pending'
  `).all(studentKey, target.book_code, target.sequence_order);

  if (priorRows.length > 0) {
    const stmtUpsert = db.prepare(`
      INSERT INTO student_curriculum_progress (student_id, milestone_id, status, completed_at)
      VALUES (?, ?, 'completed', ?)
      ON CONFLICT(student_id, milestone_id) DO UPDATE SET
        status = 'completed',
        completed_at = COALESCE(completed_at, excluded.completed_at)
    `);
    for (const r of priorRows) {
      stmtUpsert.run(studentKey, r.milestone_id, nowIso);
    }

    const student = db.prepare('SELECT completed_milestones, in_consolidation_milestones FROM students WHERE id = ?').get(studentId);
    if (student) {
      const completed = new Set(JSON.parse(student.completed_milestones || '[]'));
      const inConsolidation = new Set(JSON.parse(student.in_consolidation_milestones || '[]'));
      for (const r of priorRows) {
        completed.add(r.milestone_id);
        inConsolidation.delete(r.milestone_id);
      }
      db.prepare(`
        UPDATE students
        SET completed_milestones = ?, in_consolidation_milestones = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(JSON.stringify(Array.from(completed)), JSON.stringify(Array.from(inConsolidation)), studentId);
    }
  }

  return { updated: priorRows.length, milestone: target };
}

function setStudentLastGeneratedMilestone(db, studentId, milestoneId) {
  if (!milestoneId || milestoneId === 'ON-DEMAND') return;
  const exists = db.prepare('SELECT 1 FROM curriculum_milestones WHERE milestone_id = ?').get(milestoneId);
  if (!exists) return;
  db.prepare(`
    UPDATE students
    SET last_generated_milestone_id = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(milestoneId, studentId);
}

function mapCefrToBook(level, availableBooks = null) {
  const norm = String(level || '').trim().toUpperCase();
  let mapped = 'F2F_STR';
  if (norm === 'F2F_STR' || norm === 'A0' || norm === 'A0-A1' || norm === 'STARTER') mapped = 'F2F_STR';
  else if (norm === 'F2F_ELEM') mapped = 'F2F_ELEM';
  else if (norm === 'F2F_PRE') mapped = 'F2F_PRE';
  else if (norm === 'F2F_INT') mapped = 'F2F_INT';
  else if (norm === 'F2F_UPP') mapped = 'F2F_UPP';
  else if (norm === 'F2F_ADV') mapped = 'F2F_ADV';
  else if (norm === 'A1') {
    mapped = (availableBooks && availableBooks.has('F2F_ELEM')) ? 'F2F_ELEM' : 'INT0';
  }
  else if (norm === 'A2' || norm === 'A1-A2' || norm === 'A2+') {
    mapped = (availableBooks && availableBooks.has('F2F_PRE')) ? 'F2F_PRE' : 'INT1';
  }
  else if (norm === 'B1' || norm === 'A2-B1' || norm === 'B1+') {
    mapped = (availableBooks && availableBooks.has('F2F_INT')) ? 'F2F_INT' : (norm === 'B1+' ? 'INT3' : 'INT2');
  }
  else if (norm === 'B2' || norm === 'B1-B2') {
    mapped = (availableBooks && availableBooks.has('F2F_UPP')) ? 'F2F_UPP' : 'PSG1';
  }
  else if (norm === 'C1' || norm === 'B2-C1' || norm === 'C1-C2') {
    mapped = (availableBooks && availableBooks.has('F2F_ADV')) ? 'F2F_ADV' : 'PSG2';
  }

  if (availableBooks && availableBooks.size > 0 && !availableBooks.has(mapped)) {
    const orderedMatch = BOOK_ORDER.find(code => availableBooks.has(code));
    return orderedMatch || Array.from(availableBooks)[0];
  }
  return mapped;
}

app.get('/api/students/:id/curriculum-progress', (req, res) => {
  try {
    const db = getDatabase();
    const student = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id);
    if (!student) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }

    const studentKey = String(student.id);
    const requestedBook = (req.query.book || '').toUpperCase();
    const availableBookRows = db.prepare('SELECT book_code FROM curriculum_milestones GROUP BY book_code ORDER BY MIN(sequence_order) ASC').all();
    const availableBooks = new Set(availableBookRows.map(r => r.book_code));
    const recommendedBook = mapCefrToBook(student.target_cefr_level, availableBooks);

    // Asegurar cola inicializada en student_curriculum_progress sin alterar curriculum_milestones
    db.prepare(`
      INSERT OR IGNORE INTO student_curriculum_progress (student_id, milestone_id, status)
      SELECT ?, milestone_id, 'pending' FROM curriculum_milestones
    `).run(studentKey);

    let sql = `
      SELECT m.*, COALESCE(p.status, 'pending') AS progress_status, p.completed_at, p.lesson_id
      FROM curriculum_milestones m
      LEFT JOIN student_curriculum_progress p
        ON p.milestone_id = m.milestone_id AND p.student_id = ?
    `;
    const params = [studentKey];
    if (BOOK_ORDER.includes(requestedBook)) {
      sql += ' WHERE m.book_code = ?';
      params.push(requestedBook);
    }
    sql += ` ORDER BY CASE m.book_code
      WHEN 'F2F_STR' THEN 1 WHEN 'F2F_ELEM' THEN 2 WHEN 'F2F_PRE' THEN 3 WHEN 'F2F_INT' THEN 4 WHEN 'F2F_UPP' THEN 5 WHEN 'F2F_ADV' THEN 6
      WHEN 'INT0' THEN 7 WHEN 'INT1' THEN 8 WHEN 'INT2' THEN 9 WHEN 'INT3' THEN 10 WHEN 'PSG1' THEN 11 WHEN 'PSG2' THEN 12 ELSE 13
    END, m.sequence_order ASC`;

    const rows = db.prepare(sql).all(...params);
    const pendingMilestones = [];
    const completedMilestones = [];
    const allMilestones = [];
    const bookTotals = {};
    let completedCount = 0;

    for (const r of rows) {
      bookTotals[r.book_code] = (bookTotals[r.book_code] || 0) + 1;
      if (r.progress_status === 'completed') {
        completedCount++;
        const hydrated = hydrateMilestoneRow(r, 'completed');
        completedMilestones.push(hydrated);
        allMilestones.push(hydrated);
      } else {
        const hydrated = hydrateMilestoneRow(r, r.progress_status || 'pending');
        pendingMilestones.push(hydrated);
        allMilestones.push(hydrated);
      }
    }

    const vocabCountRow = db.prepare('SELECT COUNT(*) as cnt FROM student_vocab_bank WHERE student_id = ?').get(studentKey);

    // Identificar el último hito generado para este alumno (columna dedicada o respaldo desde tabla lessons)
    let lastGeneratedId = student.last_generated_milestone_id || null;
    if (!lastGeneratedId) {
      const latestLessonRow = db.prepare(`
        SELECT milestone_id FROM lessons
        WHERE student_id = ? AND milestone_id IS NOT NULL AND milestone_id != 'ON-DEMAND'
        ORDER BY created_at DESC, rowid DESC
        LIMIT 1
      `).get(student.id);
      if (latestLessonRow?.milestone_id) {
        lastGeneratedId = latestLessonRow.milestone_id;
      }
    }
    const lastGeneratedMilestone = lastGeneratedId
      ? (allMilestones.find(m => m.milestone_id === lastGeneratedId) || null)
      : null;

    // Siguiente hito recomendado: priorizar el último hito generado como foco activo;
    // si no existe aún, tomar el primero pendiente del libro correspondiente al nivel.
    let nextRecommended = null;
    if (lastGeneratedMilestone) {
      nextRecommended = {
        ...lastGeneratedMilestone,
        reason: lastGeneratedMilestone.status === 'completed'
          ? `Último hito generado (${lastGeneratedMilestone.book_code} · Completado)`
          : `Último hito generado (${lastGeneratedMilestone.book_code} · Activo)`
      };
    } else if (pendingMilestones.length > 0) {
      const startIdx = Math.max(0, BOOK_ORDER.indexOf(recommendedBook));
      for (let i = startIdx; i < BOOK_ORDER.length; i++) {
        const candidate = pendingMilestones.find(m => m.book_code === BOOK_ORDER[i]);
        if (candidate) {
          nextRecommended = {
            ...candidate,
            reason: i === startIdx
              ? `Siguiente hito pendiente de ${candidate.book_code} (Nivel ${student.target_cefr_level || 'B1'})`
              : `Libro ${recommendedBook} completado — continúa en ${candidate.book_code}`
          };
          break;
        }
      }
      if (!nextRecommended) {
        nextRecommended = {
          ...pendingMilestones[0],
          reason: `Siguiente hito pendiente disponible (${pendingMilestones[0].book_code})`
        };
      }
    }

    // Ancla activa: el listado de pendientes del libro activo inicia desde el último hito generado o siguiente recomendado
    const activeAnchor = lastGeneratedMilestone || nextRecommended || null;
    const visiblePendingMilestones = pendingMilestones.filter(m => {
      if (
        activeAnchor &&
        Number.isFinite(activeAnchor.sequence_order) &&
        m.book_code === activeAnchor.book_code &&
        Number.isFinite(m.sequence_order) &&
        m.sequence_order < activeAnchor.sequence_order
      ) {
        return false;
      }
      return true;
    });

    const inConsolidationCount = visiblePendingMilestones.filter(m => m.status === 'in_consolidation').length;
    const skippedCount = visiblePendingMilestones.filter(m => m.status === 'skipped').length;
    const strictPendingCount = visiblePendingMilestones.filter(m => m.status === 'pending').length;

    const stats = {
      total: rows.length,
      completed: completedCount,
      in_consolidation: inConsolidationCount,
      skipped: skippedCount,
      pending: strictPendingCount,
      vocab_learned: vocabCountRow ? vocabCountRow.cnt : 0,
      percentage: Math.round((completedCount / (rows.length || 1)) * 100)
    };

    res.json({
      student_id: student.id,
      student_name: student.name,
      student_type: student.student_type,
      target_cefr_level: student.target_cefr_level || 'B1',
      recommended_book: recommendedBook,
      book_filter: BOOK_ORDER.includes(requestedBook) ? requestedBook : 'ALL',
      book_totals: bookTotals,
      stats,
      last_generated_milestone: lastGeneratedMilestone,
      next_recommended: nextRecommended,
      // Hitos pendientes (desde el hito activo/siguiente), completados y catálogo completo del estudiante (para selector Por Demanda sin pérdida)
      milestones: visiblePendingMilestones,
      completed_milestones: completedMilestones,
      all_milestones: allMilestones
    });
  } catch (error) {
    console.error('Error al obtener progreso curricular:', error);
    res.status(500).json({ error: 'Error al obtener progreso curricular' });
  }
});

app.get('/api/students/:id/vocab-bank', (req, res) => {
  try {
    const db = getDatabase();
    const studentKey = String(req.params.id);
    const rows = db.prepare('SELECT * FROM student_vocab_bank WHERE student_id = ? ORDER BY learned_at DESC').all(studentKey);
    res.json({ student_id: studentKey, count: rows.length, expressions: rows });
  } catch (error) {
    console.error('Error al obtener banco léxico:', error);
    res.status(500).json({ error: 'Error al obtener banco léxico' });
  }
});

// ==========================================
// PASO 3: GENERACIÓN Y APROBACIÓN DE LECCIONES
// ==========================================
app.post('/api/lessons/generate', async (req, res) => {
  const abortController = new AbortController();
  const onClientClose = () => {
    if (!res.writableEnded) {
      abortController.abort();
    }
  };
  res.on('close', onClientClose);

  try {
    const {
      student_id,
      milestone,
      on_demand,
      duration = 60,
      include_reading = true,
      include_listening = false,
      context_format = 'auto',
      vocab_activity_mode = 'both'
    } = req.body;

    if (!student_id) {
      return res.status(400).json({ error: 'Se requiere student_id' });
    }

    const db = getDatabase();
    const student = db.prepare('SELECT * FROM students WHERE id = ?').get(student_id);
    if (!student) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }

    const studentProfile = {
      ...student,
      lesson_focus: student.lesson_focus === 'profession' ? 'profession' : 'general',
      fossilized_errors: JSON.parse(student.fossilized_errors || '[]')
    };

    // Cargar hito atómico autoritativo desde curriculum_milestones (tanto en modo currículo como en Por Demanda con hito seleccionado)
    let resolvedMilestone = milestone;
    const requestedMilestoneId = on_demand?.milestone_id || (!on_demand ? milestone?.milestone_id : null);
    if (requestedMilestoneId) {
      const dbMilestone = db.prepare('SELECT * FROM curriculum_milestones WHERE milestone_id = ?').get(requestedMilestoneId);
      if (dbMilestone) {
        resolvedMilestone = hydrateMilestoneRow(dbMilestone, 'pending');
      }
    }

    // Obtener banco léxico ya aprendido por este estudiante (known_vocab_pool)
    const studentKey = String(student.id);
    const knownRows = db.prepare('SELECT expression FROM student_vocab_bank WHERE student_id = ?').all(studentKey);
    const isOnDemandMilestoneReview = !!(on_demand && on_demand.milestone_id && resolvedMilestone);
    const includeMilestoneVocab = isOnDemandMilestoneReview ? (on_demand.include_milestone_vocab === true) : true;

    if (isOnDemandMilestoneReview && !includeMilestoneVocab) {
      // Conservar toda la ficha estructural/gramatical, pero omitir el vocabulario temático del libro
      resolvedMilestone = {
        ...resolvedMilestone,
        target_vocab: [],
        vocab_rules: [],
        vocab_rules_json: '[]'
      };
    }

    const rawTargetVocab = Array.isArray(resolvedMilestone?.target_vocab) ? resolvedMilestone.target_vocab : [];
    const targetVocabLower = new Set(rawTargetVocab.map(e => String(e).toLowerCase().trim()));
    // Si es repaso Por Demanda con vocabulario del hito incluido, no excluir su propio vocabulario por haberlo visto antes
    const knownVocabPool = (isOnDemandMilestoneReview && includeMilestoneVocab)
      ? knownRows.map(r => r.expression).filter(e => !targetVocabLower.has(String(e).toLowerCase().trim()))
      : knownRows.map(r => r.expression);
    const knownSet = new Set(knownVocabPool.map(e => e.toLowerCase().trim()));

    // Vocabulario objetivo NUEVO: únicamente el vocab_set del hito (o [] si el tema libre genera su propio vocabulario)
    const newTargetVocab = (isOnDemandMilestoneReview && includeMilestoneVocab)
      ? rawTargetVocab
      : rawTargetVocab.filter(expr => !knownSet.has(String(expr).toLowerCase().trim()));

    const rawOnDemandDuration = on_demand
      ? (on_demand.duration_override ?? on_demand.duration_min ?? on_demand.duration)
      : null;
    const normalizedDuration = Number(rawOnDemandDuration ?? duration) === 90 ? 90 : 60;

    if (abortController.signal.aborted || res.writableEnded) {
      console.log('[Generate] Generación cancelada por el cliente antes de consultar IA.');
      return;
    }

    // Evitar repetir el mismo context_format en sesiones consecutivas del mismo alumno
    let lastContextFormat = null;
    try {
      const lastLesson = db.prepare(`
        SELECT content_json FROM lessons
        WHERE student_id = ?
        ORDER BY created_at DESC, rowid DESC
        LIMIT 1
      `).get(student.id);
      if (lastLesson && lastLesson.content_json) {
        const lastJson = JSON.parse(lastLesson.content_json);
        lastContextFormat = lastJson.context_format
          || lastJson.stage2_context_toolkit?.reading?.context_format
          || lastJson.stage2_context_toolkit?.reading?.format
          || lastJson.optional_reading?.text_type
          || null;
      }
    } catch (e) {}

    const BOOK_TO_CEFR = {
      F2F_STR: 'A0-A1',
      F2F_ELEM: 'A1',
      F2F_PRE: 'A2',
      F2F_INT: 'B1',
      F2F_UPP: 'B2',
      F2F_ADV: 'C1'
    };
    const normalizedOnDemand = on_demand ? {
      ...on_demand,
      level_code: on_demand.level_code ? String(on_demand.level_code).trim() : 'all',
      override_level: on_demand.override_level
        ? String(on_demand.override_level).trim()
        : (BOOK_TO_CEFR[String(on_demand.level_code || '').trim().toUpperCase()] || null),
      duration_min: normalizedDuration,
      duration_override: normalizedDuration
    } : null;

    const lessonDraft = await generateLessonWithAI({
      student: studentProfile,
      milestone: resolvedMilestone,
      onDemand: normalizedOnDemand,
      duration: normalizedDuration,
      newTargetVocab: newTargetVocab.length ? newTargetVocab : rawTargetVocab,
      knownVocabPool,
      includeReading: !!include_reading,
      includeListening: !!include_listening,
      contextFormat: context_format || 'auto',
      lastContextFormat,
      vocabActivityMode: vocab_activity_mode || 'both',
      signal: abortController.signal
    });

    // Si el cliente canceló justo cuando respondió la IA, descartar sin enviar ni persistir nada
    if (abortController.signal.aborted || res.writableEnded) {
      console.log('[Generate] Respuesta de IA descartada porque el cliente canceló la petición.');
      return;
    }

    // Registrar el último hito generado como foco activo y pasar los hitos previos pendientes de ese nivel a completados
    if (requestedMilestoneId && requestedMilestoneId !== 'ON-DEMAND') {
      markPriorMilestonesCompleted(db, student.id, requestedMilestoneId);
      setStudentLastGeneratedMilestone(db, student.id, requestedMilestoneId);
    }

    res.json({
      success: true,
      draft: lessonDraft
    });
  } catch (error) {
    if (error?.name === 'AbortError' || abortController.signal.aborted || res.writableEnded) {
      console.log('[Generate] Generación abortada limpiamente por cancelación del cliente.');
      if (!res.writableEnded) {
        res.status(499).json({ cancelled: true, error: 'Generación cancelada' });
      }
      return;
    }
    console.error('Error al generar lección con IA:', error);
    const statusCode = error?.statusCode || 500;
    res.status(statusCode).json({
      error: error.message || 'Error al generar la lección con IA',
      code: error?.code || 'AI_GENERATION_FAILED',
      ai_used: false,
      env_path: process.env.ENV_PATH || path.join(__dirname, '.env')
    });
  } finally {
    res.off('close', onClientClose);
  }
});

app.post('/api/lessons/approve', async (req, res) => {
  try {
    const db = getDatabase();
    const lessonData = req.body;

    if (!lessonData || !lessonData.student_id) {
      return res.status(400).json({ error: 'Datos de lección incompletos' });
    }

    const studentId = lessonData.student_id;
    const studentKey = String(studentId);
    const lessonId = lessonData.lesson_id || `lesson_${Date.now()}`;
    lessonData.lesson_id = lessonId;

    const studentRow = db.prepare('SELECT * FROM students WHERE id = ?').get(studentId);
    const studentLessonFocus = studentRow && studentRow.lesson_focus === 'profession' ? 'profession' : 'general';

    // 1. Compilar los archivos bundle (.html, .json)
    const bundleResult = compileLessonBundle(lessonData);

    // 1b. Respaldo automático dual (Local + Google Drive) para General English (lesson_focus === 'general')
    let backupResult = {
      enabled: false,
      reason: 'Estudiante en modo According to Profession (no se archiva en librería General English).'
    };
    if (studentLessonFocus === 'general') {
      const dual = await backupGeneralEnglishLesson({
        milestoneId: lessonData.milestone_id || 'ELT',
        lessonTitle: lessonData.lesson_title || 'Lesson',
        duration: lessonData.duration || 60,
        presentationPath: bundleResult.presentation_path,
        homeworkPath: bundleResult.homework_path
      });
      backupResult = {
        enabled: true,
        local: dual.local,
        drive: dual.drive,
        homeworkDrive: dual.homeworkDrive
      };
    }

    // 2. Guardar lección en tabla SQLite `lessons` (incluyendo rutas de respaldo local y Drive)
    const stmtLesson = db.prepare(`
      INSERT OR REPLACE INTO lessons (
        id, student_id, milestone_id, lesson_type, cefr_level,
        functional_cluster, communicative_function, target_grammar,
        target_vocabulary, oral_prompts, content_json, teacher_notes,
        presentation_path, homework_path, library_local_path, drive_file_id, drive_web_link, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `);

    stmtLesson.run(
      lessonId,
      studentId,
      lessonData.milestone_id || 'ON-DEMAND',
      lessonData.milestone_id === 'ON-DEMAND' ? 'on_demand' : 'curriculum',
      lessonData.cefr_level || 'B1',
      lessonData.functional_cluster || '',
      lessonData.stage1_discovery?.context_situation || lessonData.communicative_goal || '',
      lessonData.target_grammar || lessonData.core_focus || '',
      JSON.stringify(lessonData.summary?.vocabulary_list || []),
      JSON.stringify(lessonData.oral_prompts || []),
      JSON.stringify(lessonData),
      JSON.stringify(lessonData.teacher_notes || {}),
      bundleResult.presentation_path,
      bundleResult.homework_path,
      backupResult.enabled ? backupResult.local.relativePath : null,
      backupResult.enabled && backupResult.drive?.fileId ? backupResult.drive.fileId : null,
      backupResult.enabled && backupResult.drive?.webViewLink ? backupResult.drive.webViewLink : null
    );

    // 3. Guardar preguntas orales automáticamente en `speaking_bank` (evitando duplicados al recompilar)
    const oralPrompts = lessonData.oral_prompts || [];
    db.prepare('DELETE FROM speaking_bank WHERE lesson_id = ?').run(lessonId);
    const stmtSpeaking = db.prepare(`
      INSERT INTO speaking_bank (student_id, lesson_id, milestone_id, functional_cluster, prompt, mastery_status, created_at)
      VALUES (?, ?, ?, ?, ?, 'pending', CURRENT_TIMESTAMP)
    `);

    for (const prompt of oralPrompts) {
      if (typeof prompt === 'string' && prompt.trim()) {
        stmtSpeaking.run(
          studentId,
          lessonId,
          lessonData.milestone_id || 'ON-DEMAND',
          lessonData.functional_cluster || 'general_speaking',
          prompt.trim()
        );
      }
    }

    // 4. Actualizar progreso curricular individual (student_curriculum_progress) y banco léxico (student_vocab_bank)
    let vocabSavedCount = 0;
    const nowIso = new Date().toISOString();

    if (lessonData.milestone_id && lessonData.milestone_id !== 'ON-DEMAND') {
      const dbMilestone = db.prepare('SELECT * FROM curriculum_milestones WHERE milestone_id = ?').get(lessonData.milestone_id);

      if (dbMilestone) {
        // 4a. Marcar hitos previos pendientes de ese nivel como completados y este hito como completado
        markPriorMilestonesCompleted(db, studentId, lessonData.milestone_id, nowIso);
        setStudentLastGeneratedMilestone(db, studentId, lessonData.milestone_id);
        db.prepare(`
          INSERT INTO student_curriculum_progress (student_id, milestone_id, status, completed_at, lesson_id)
          VALUES (?, ?, 'completed', ?, ?)
          ON CONFLICT(student_id, milestone_id) DO UPDATE SET
            status = 'completed',
            completed_at = excluded.completed_at,
            lesson_id = excluded.lesson_id
        `).run(studentKey, lessonData.milestone_id, nowIso, lessonId);

        // 4b. Registrar las expresiones de target_vocab_json del hito en student_vocab_bank
        const targetVocab = JSON.parse(dbMilestone.target_vocab_json || '[]');
        const stmtVocab = db.prepare(`
          INSERT OR IGNORE INTO student_vocab_bank (student_id, vocab_set_id, expression, milestone_id, learned_at)
          VALUES (?, ?, ?, ?, ?)
        `);
        for (const expr of targetVocab) {
          const text = typeof expr === 'string' ? expr.trim() : (expr?.term || '').trim();
          if (text) {
            const info = stmtVocab.run(studentKey, dbMilestone.vocab_set_id, text, lessonData.milestone_id, nowIso);
            if (info.changes > 0) vocabSavedCount++;
          }
        }
      }

      // Mantener sincronizada la columna heredada students.completed_milestones
      const student = db.prepare('SELECT * FROM students WHERE id = ?').get(studentId);
      if (student) {
        let completed = new Set(JSON.parse(student.completed_milestones || '[]'));
        let inConsolidation = new Set(JSON.parse(student.in_consolidation_milestones || '[]'));
        completed.add(lessonData.milestone_id);
        inConsolidation.delete(lessonData.milestone_id);

        db.prepare(`
          UPDATE students
          SET completed_milestones = ?, in_consolidation_milestones = ?, updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(
          JSON.stringify(Array.from(completed)),
          JSON.stringify(Array.from(inConsolidation)),
          studentId
        );
      }
    }

    res.json({
      success: true,
      lesson_id: lessonId,
      message: 'Lección aprobada y paquete compilado exitosamente',
      urls: {
        presentation: `/api/lessons/${lessonId}/presentation`,
        homework: `/api/lessons/${lessonId}/homework`,
        metadata: `/api/lessons/${lessonId}/metadata`
      },
      oral_prompts_saved: oralPrompts.length,
      vocab_saved: vocabSavedCount,
      backup: backupResult
    });
  } catch (error) {
    console.error('Error al aprobar y compilar lección:', error);
    res.status(500).json({ error: 'Error al compilar lección: ' + error.message });
  }
});

// ==========================================
// DETECTOR DE LECCIONES EXISTENTES (SQLite + library/)
// ==========================================
function scanDiskLibraryLessons() {
  const results = [];
  const baseDir = path.join(libraryBaseDir, 'general_english');
  for (const dur of [60, 90]) {
    const folder = `${dur}min`;
    const fullDir = path.join(baseDir, folder);
    if (!fs.existsSync(fullDir)) continue;
    const files = fs.readdirSync(fullDir).filter(f => {
      const lower = f.toLowerCase();
      return lower.endsWith('.html') && !lower.endsWith('_homework.html');
    });
    for (const file of files) {
      const fullPath = path.join(fullDir, file);
      const stat = fs.statSync(fullPath);
      const codeMatch = file.match(/^((?:INT[0-3]|PSG[1-2]|F2F_STR|F2F_ELEM|F2F_PRE|F2F_INT|F2F_UPP|F2F_ADV)-U\d{2}[A-Z]+-\d+)_(.+)\.html$/i);
      const milestoneId = codeMatch ? codeMatch[1].toUpperCase() : 'ON-DEMAND';
      const titleFromFile = (codeMatch ? codeMatch[2] : file.replace(/\.html$/i, '')).replace(/_/g, ' ').trim();
      const relPath = path.posix.join('library', 'general_english', folder, file);
      const absPath = process.platform === 'win32' ? path.win32.resolve(fullPath) : path.resolve(fullPath);
      results.push({
        id: `disk_${folder}_${file}`,
        milestone_id: milestoneId,
        lesson_focus: 'general',
        duration: dur,
        lesson_title: titleFromFile,
        created_at: stat.mtime.toISOString(),
        library_local_path: relPath,
        library_absolute_path: absPath,
        drive_file_id: null,
        drive_web_link: null,
        preview_url: `/api/library/${encodeURIComponent(folder)}/${encodeURIComponent(file)}`,
        source: 'disk'
      });
    }
  }
  return results;
}

function collectExistingLessons(db) {
  const rows = db.prepare(`
    SELECT l.id, l.student_id, l.milestone_id, l.lesson_type, l.cefr_level,
           l.functional_cluster, l.communicative_function, l.content_json,
           l.presentation_path, l.library_local_path, l.drive_file_id, l.drive_web_link,
           l.created_at, s.lesson_focus AS student_focus
    FROM lessons l
    LEFT JOIN students s ON s.id = l.student_id
    ORDER BY l.created_at DESC
  `).all();

  const items = [];
  const seenDiskRelPaths = new Set();

  for (const r of rows) {
    let parsedContent = {};
    try {
      parsedContent = JSON.parse(r.content_json || '{}');
    } catch (e) {}

    const duration = Number(parsedContent.duration) === 90 ? 90 : 60;
    const title = parsedContent.lesson_title || r.communicative_function || r.milestone_id || 'Lesson';
    const focus = r.student_focus === 'profession' ? 'profession' : 'general';
    const hasPresentationFile = r.presentation_path && fs.existsSync(r.presentation_path);
    const localRel = r.library_local_path || null;
    const localFullPath = localRel ? path.resolve(outputBaseDir, localRel) : null;
    const hasLocalLibraryFile = !!(localFullPath && fs.existsSync(localFullPath));

    if (!hasPresentationFile && !hasLocalLibraryFile) continue;
    if (localRel) seenDiskRelPaths.add(localRel.replace(/\\/g, '/'));

    const resolvedAbsPath = hasLocalLibraryFile
      ? (process.platform === 'win32' ? path.win32.resolve(localFullPath) : path.resolve(localFullPath))
      : (hasPresentationFile
          ? (process.platform === 'win32' ? path.win32.resolve(r.presentation_path) : path.resolve(r.presentation_path))
          : null);

    const previewUrl = hasPresentationFile
      ? `/api/lessons/${encodeURIComponent(r.id)}/presentation`
      : `/api/library/${duration}min/${encodeURIComponent(path.basename(localRel))}`;

    const draftFilePath = path.join(bundlesBaseDir, String(r.id), 'lesson_draft.json');
    const hasEditableDraft = (parsedContent && Object.keys(parsedContent).length > 0) || fs.existsSync(draftFilePath);

    items.push({
      id: r.id,
      milestone_id: r.milestone_id || 'ON-DEMAND',
      lesson_focus: focus,
      duration,
      lesson_title: title,
      cefr_level: r.cefr_level || '',
      created_at: r.created_at,
      library_local_path: hasLocalLibraryFile ? localRel : null,
      library_absolute_path: resolvedAbsPath,
      drive_file_id: r.drive_file_id || null,
      drive_web_link: r.drive_web_link || null,
      preview_url: previewUrl,
      can_edit: hasEditableDraft,
      source: hasLocalLibraryFile ? 'sqlite+disk' : 'sqlite'
    });
  }

  // Añadir archivos en library/general_english/{60min,90min} que existan en disco aunque no estén ligados en SQLite
  for (const diskItem of scanDiskLibraryLessons()) {
    if (!seenDiskRelPaths.has(diskItem.library_local_path)) {
      items.push(diskItem);
    }
  }

  // Índice rápido por milestone_id y duración (priorizando registros más recientes / con respaldo local)
  const byMilestone = {};
  for (const it of items) {
    const mid = String(it.milestone_id || '').toUpperCase();
    if (!mid || mid === 'ON-DEMAND') continue;
    if (!byMilestone[mid]) byMilestone[mid] = {};
    const durKey = String(it.duration);
    if (!byMilestone[mid][durKey] || (!byMilestone[mid][durKey].library_local_path && it.library_local_path)) {
      byMilestone[mid][durKey] = it;
    }
  }

  return { lessons: items, by_milestone: byMilestone };
}

app.get('/api/lessons/existing', (req, res) => {
  try {
    const db = getDatabase();
    const data = collectExistingLessons(db);
    res.json({
      count: data.lessons.length,
      lessons: data.lessons,
      by_milestone: data.by_milestone
    });
  } catch (error) {
    console.error('Error al consultar lecciones existentes:', error);
    res.status(500).json({ error: 'Error al consultar lecciones existentes' });
  }
});

app.get('/api/lessons/check', (req, res) => {
  try {
    const db = getDatabase();
    const milestoneId = String(req.query.milestone_id || '').trim().toUpperCase();
    const duration = Number(req.query.duration) === 90 ? 90 : (Number(req.query.duration) === 60 ? 60 : null);
    const topic = String(req.query.topic || '').trim().toLowerCase();

    const data = collectExistingLessons(db);
    let match = null;
    let availableDurations = [];

    if (milestoneId && milestoneId !== 'ON-DEMAND') {
      const bucket = data.by_milestone[milestoneId] || {};
      availableDurations = Object.keys(bucket).map(k => Number(k)).sort((a, b) => a - b);
      if (duration && bucket[String(duration)]) {
        match = bucket[String(duration)];
      } else if (!duration) {
        match = bucket['60'] || bucket['90'] || null;
      }
    }

    // Búsqueda por tema similar (para sesiones por demanda o títulos coincidentes)
    if (!match && topic.length >= 3) {
      const tokens = topic.split(/\s+/).filter(w => w.length >= 3);
      const candidates = data.lessons.filter(l => {
        if (duration && l.duration !== duration) return false;
        const hay = `${l.lesson_title || ''} ${l.milestone_id || ''} ${l.library_local_path || ''}`.toLowerCase();
        if (hay.includes(topic)) return true;
        if (tokens.length >= 2) {
          const hits = tokens.filter(t => hay.includes(t)).length;
          return hits >= Math.ceil(tokens.length * 0.65);
        }
        return false;
      });
      if (candidates.length > 0) {
        match = candidates[0];
        availableDurations = Array.from(new Set(candidates.map(c => c.duration))).sort((a, b) => a - b);
      }
    }

    res.json({
      exists: !!match,
      match,
      available_durations: availableDurations
    });
  } catch (error) {
    console.error('Error al verificar lección existente:', error);
    res.status(500).json({ error: 'Error al verificar lección existente' });
  }
});

app.post('/api/library/reveal', (req, res) => {
  try {
    const db = getDatabase();
    const { library_local_path, lesson_id, milestone_id, duration } = req.body || {};

    const allowedRoots = [
      path.resolve(libraryBaseDir),
      path.resolve(bundlesBaseDir)
    ];

    const isInsideAllowedRoots = (absPath) => {
      const norm = path.resolve(absPath);
      return allowedRoots.some(root => norm.startsWith(root + path.sep));
    };

    let targetAbsPath = null;
    let driveLink = null;

    // 1. Si vino library_local_path explícito, validarlo primero
    if (library_local_path && typeof library_local_path === 'string') {
      const candidate = path.isAbsolute(library_local_path)
        ? path.resolve(library_local_path)
        : path.resolve(outputBaseDir, library_local_path);
      if (isInsideAllowedRoots(candidate) && fs.existsSync(candidate)) {
        targetAbsPath = candidate;
      }
    }

    // 2. Si no se encontró por ruta directa, buscar en SQLite + library/ por milestone_id/duration o lesson_id
    if (!targetAbsPath) {
      const existing = collectExistingLessons(db);
      let match = null;
      if (lesson_id) {
        match = existing.lessons.find(l => l.id === lesson_id) || null;
      }
      if (!match && milestone_id) {
        const mid = String(milestone_id).trim().toUpperCase();
        const bucket = existing.by_milestone[mid] || {};
        const durKey = Number(duration) === 90 ? '90' : (Number(duration) === 60 ? '60' : null);
        match = (durKey && bucket[durKey]) || bucket['60'] || bucket['90'] || null;
      }

      if (match) {
        driveLink = match.drive_web_link || null;
        if (match.library_local_path) {
          const c = path.resolve(outputBaseDir, match.library_local_path);
          if (isInsideAllowedRoots(c) && fs.existsSync(c)) {
            targetAbsPath = c;
          }
        }
        if (!targetAbsPath && match.id && !String(match.id).startsWith('disk_')) {
          const bundlePres = path.resolve(bundlesBaseDir, String(match.id), 'presentation.html');
          if (isInsideAllowedRoots(bundlePres) && fs.existsSync(bundlePres)) {
            targetAbsPath = bundlePres;
          }
        }
      }
    }

    if (!targetAbsPath) {
      if (driveLink) {
        return res.status(404).json({
          success: false,
          drive_only: true,
          drive_web_link: driveLink,
          error: 'Este archivo solo existe en Google Drive y no se encontró en disco local.'
        });
      }
      return res.status(404).json({
        success: false,
        error: 'Archivo no encontrado en el disco local (library/ o data/bundles/).'
      });
    }

    const normalizedAbs = process.platform === 'win32'
      ? path.win32.resolve(targetAbsPath)
      : path.normalize(targetAbsPath);
    if (process.platform === 'win32') {
      spawn('explorer.exe', [`/select,"${normalizedAbs}"`], {
        windowsVerbatimArguments: true,
        detached: true,
        stdio: 'ignore'
      }).unref();
    } else if (process.platform === 'darwin') {
      spawn('open', ['-R', normalizedAbs], { detached: true, stdio: 'ignore' }).unref();
    } else {
      spawn('xdg-open', [path.dirname(normalizedAbs)], { detached: true, stdio: 'ignore' }).unref();
    }

    const relDisplay = path.relative(outputBaseDir, normalizedAbs).replace(/\\/g, '/');
    res.json({
      success: true,
      path: relDisplay,
      absolute_path: normalizedAbs,
      message: `Archivo revelado en el Explorador: ${relDisplay}`
    });
  } catch (error) {
    console.error('Error al revelar archivo en el Explorador:', error);
    res.status(500).json({ success: false, error: 'No se pudo abrir la carpeta en el Explorador.' });
  }
});

app.get('/api/library/:duration/:filename', (req, res) => {
  const dur = req.params.duration === '90min' ? '90min' : (req.params.duration === '60min' ? '60min' : null);
  const safeName = path.basename(req.params.filename || '');
  if (!dur || !safeName.toLowerCase().endsWith('.html')) {
    return res.status(400).send('Ruta de biblioteca inválida');
  }
  const filePath = path.join(libraryBaseDir, 'general_english', dur, safeName);
  if (fs.existsSync(filePath)) {
    return res.sendFile(filePath);
  }
  return res.status(404).send('Archivo no encontrado en biblioteca local');
});

app.get('/api/lessons/:id/presentation', (req, res) => {
  const filePath = path.join(bundlesBaseDir, req.params.id, 'presentation.html');
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).send('Archivo presentation.html no encontrado');
  }
});

app.get('/api/lessons/:id/homework', (req, res) => {
  const filePath = path.join(bundlesBaseDir, req.params.id, 'homework.html');
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).send('Archivo homework.html no encontrado');
  }
});

app.get('/api/lessons/:id/metadata', (req, res) => {
  const filePath = path.join(bundlesBaseDir, req.params.id, 'metadata.json');
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).json({ error: 'metadata.json no encontrado' });
  }
});

// Recuperar borrador completo de una lección guardada para reabrirla en el editor por etapas
app.get('/api/lessons/:id/draft', (req, res) => {
  try {
    const lessonId = path.basename(String(req.params.id || '').trim());
    if (!lessonId) return res.status(400).json({ error: 'ID de lección inválido' });

    const db = getDatabase();
    const row = db.prepare('SELECT id, student_id, content_json FROM lessons WHERE id = ?').get(lessonId);
    let draft = null;

    if (row && row.content_json) {
      try {
        draft = JSON.parse(row.content_json);
      } catch (e) {}
    }

    if (!draft) {
      const draftPath = path.join(bundlesBaseDir, lessonId, 'lesson_draft.json');
      if (fs.existsSync(draftPath)) {
        draft = JSON.parse(fs.readFileSync(draftPath, 'utf-8'));
      }
    }

    if (!draft || typeof draft !== 'object') {
      return res.status(404).json({ error: 'No se encontró un borrador editable para esta lección.' });
    }

    draft.lesson_id = draft.lesson_id || lessonId;
    if (!draft.student_id && row?.student_id) draft.student_id = row.student_id;

    res.json({ success: true, lesson_id: draft.lesson_id, draft });
  } catch (error) {
    console.error('Error al cargar borrador editable:', error);
    res.status(500).json({ error: 'Error al cargar el borrador de la lección.' });
  }
});

app.get('/api/lessons/student/:id', (req, res) => {
  try {
    const db = getDatabase();
    const rows = db.prepare('SELECT id, milestone_id, lesson_type, cefr_level, functional_cluster, created_at FROM lessons WHERE student_id = ? ORDER BY created_at DESC').all();
    res.json(rows);
  } catch (error) {
    console.error('Error al obtener historial de lecciones:', error);
    res.status(500).json({ error: 'Error al obtener historial de lecciones' });
  }
});

// ==========================================
// PASO 4: BANCO DE SPEAKING & EVALUACIÓN ORAL
// ==========================================

// 1. Obtener todas las preguntas orales acumuladas de un estudiante (con filtros)
app.get('/api/students/:id/speaking-bank', (req, res) => {
  try {
    const db = getDatabase();
    const studentId = req.params.id;
    const { cluster, search, status } = req.query;

    let sql = 'SELECT * FROM speaking_bank WHERE student_id = ?';
    const params = [studentId];

    if (cluster && cluster !== 'all') {
      sql += ' AND functional_cluster = ?';
      params.push(cluster);
    }
    if (status && status !== 'all') {
      sql += ' AND mastery_status = ?';
      params.push(status);
    }
    if (search && search.trim()) {
      sql += ' AND prompt LIKE ?';
      params.push(`%${search.trim()}%`);
    }

    sql += ' ORDER BY created_at DESC';

    const rows = db.prepare(sql).all(...params);

    // Métricas del banco
    const allStudentRows = db.prepare('SELECT functional_cluster, mastery_status FROM speaking_bank WHERE student_id = ?').all(studentId);
    const clustersSet = new Set(allStudentRows.map(r => r.functional_cluster));
    const pendingCount = allStudentRows.filter(r => r.mastery_status !== 'mastered').length;
    const masteredCount = allStudentRows.filter(r => r.mastery_status === 'mastered').length;

    res.json({
      student_id: parseInt(studentId, 10),
      count: rows.length,
      stats: {
        total: allStudentRows.length,
        pending: pendingCount,
        mastered: masteredCount,
        clusters: Array.from(clustersSet)
      },
      prompts: rows
    });
  } catch (error) {
    console.error('Error al obtener banco de speaking:', error);
    res.status(500).json({ error: 'Error al obtener banco de speaking' });
  }
});

// 2. Agregar pregunta manual al banco de speaking
app.post('/api/students/:id/speaking-bank', (req, res) => {
  try {
    const db = getDatabase();
    const studentId = req.params.id;
    const { prompt, milestone_id = 'MANUAL', functional_cluster = 'general_speaking', mastery_status = 'pending' } = req.body;

    if (!prompt || !prompt.trim()) {
      return res.status(400).json({ error: 'La pregunta oral es obligatoria' });
    }

    const stmt = db.prepare(`
      INSERT INTO speaking_bank (student_id, lesson_id, milestone_id, functional_cluster, prompt, mastery_status, created_at)
      VALUES (?, NULL, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `);

    const result = stmt.run(
      studentId,
      milestone_id,
      functional_cluster,
      prompt.trim(),
      mastery_status === 'mastered' ? 'mastered' : 'pending'
    );

    const inserted = db.prepare('SELECT * FROM speaking_bank WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(inserted);
  } catch (error) {
    console.error('Error al añadir pregunta oral:', error);
    res.status(500).json({ error: 'Error al añadir pregunta al banco' });
  }
});

// 3. Actualizar estado de dominio o texto de una pregunta oral
app.put('/api/speaking-bank/:id', (req, res) => {
  try {
    const db = getDatabase();
    const promptId = req.params.id;
    const { prompt, functional_cluster, mastery_status } = req.body;

    const existing = db.prepare('SELECT * FROM speaking_bank WHERE id = ?').get(promptId);
    if (!existing) {
      return res.status(404).json({ error: 'Pregunta oral no encontrada' });
    }

    db.prepare(`
      UPDATE speaking_bank
      SET prompt = ?, functional_cluster = ?, mastery_status = ?
      WHERE id = ?
    `).run(
      prompt ? prompt.trim() : existing.prompt,
      functional_cluster ? functional_cluster.trim() : existing.functional_cluster,
      mastery_status || existing.mastery_status,
      promptId
    );

    const updated = db.prepare('SELECT * FROM speaking_bank WHERE id = ?').get(promptId);
    res.json(updated);
  } catch (error) {
    console.error('Error al actualizar pregunta oral:', error);
    res.status(500).json({ error: 'Error al actualizar pregunta oral' });
  }
});

// 4. Eliminar pregunta del banco
app.delete('/api/speaking-bank/:id', (req, res) => {
  try {
    const db = getDatabase();
    const promptId = req.params.id;
    db.prepare('DELETE FROM speaking_bank WHERE id = ?').run(promptId);
    res.json({ success: true, message: 'Pregunta eliminada del banco' });
  } catch (error) {
    console.error('Error al eliminar pregunta oral:', error);
    res.status(500).json({ error: 'Error al eliminar pregunta' });
  }
});

// 5. Motor de Propuesta de Evaluación Oral (Batería equilibrada de 6 a 8 preguntas)
app.get('/api/students/:id/speaking-assessment-proposal', (req, res) => {
  try {
    const db = getDatabase();
    const studentId = req.params.id;

    const student = db.prepare('SELECT name, target_cefr_level FROM students WHERE id = ?').get(studentId);
    if (!student) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }

    const allPrompts = db.prepare('SELECT * FROM speaking_bank WHERE student_id = ? ORDER BY created_at DESC').all(studentId);

    if (allPrompts.length === 0) {
      return res.json({
        student_name: student.name,
        target_cefr_level: student.target_cefr_level,
        count: 0,
        proposal: [],
        message: 'El estudiante aún no tiene preguntas en su Speaking Bank. Completa al menos una lección para acumular preguntas orales.'
      });
    }

    // ALGORITMO DE SELECCIÓN INTERLEAVED & ESPIRAL:
    // 1. Agrupar preguntas por functional_cluster.
    // 2. Priorizar preguntas 'pending' (por consolidar) sobre 'mastered'.
    // 3. Seleccionar de forma rotativa entre los clusters para asegurar variedad temática.
    // 4. Meta: entre 6 y 8 preguntas.
    const clustersMap = {};
    for (const p of allPrompts) {
      if (!clustersMap[p.functional_cluster]) {
        clustersMap[p.functional_cluster] = [];
      }
      clustersMap[p.functional_cluster].push(p);
    }

    // Ordenar preguntas dentro de cada cluster: primero 'pending', luego las más recientes
    for (const clus of Object.keys(clustersMap)) {
      clustersMap[clus].sort((a, b) => {
        if (a.mastery_status === 'pending' && b.mastery_status !== 'pending') return -1;
        if (a.mastery_status !== 'pending' && b.mastery_status === 'pending') return 1;
        return 0;
      });
    }

    const selected = [];
    const selectedIds = new Set();
    const clusterKeys = Object.keys(clustersMap);
    const targetCount = Math.min(8, Math.max(Math.min(6, allPrompts.length), allPrompts.length));

    let round = 0;
    while (selected.length < targetCount && round < 10) {
      let addedInRound = false;
      for (const clus of clusterKeys) {
        if (selected.length >= targetCount) break;
        const available = clustersMap[clus].filter(p => !selectedIds.has(p.id));
        if (available.length > 0) {
          const chosen = available[0];
          selected.push(chosen);
          selectedIds.add(chosen.id);
          addedInRound = true;
        }
      }
      if (!addedInRound) break;
      round++;
    }

    res.json({
      student_name: student.name,
      target_cefr_level: student.target_cefr_level,
      total_in_bank: allPrompts.length,
      count: selected.length,
      proposal: selected
    });
  } catch (error) {
    console.error('Error al generar propuesta de evaluación:', error);
    res.status(500).json({ error: 'Error al generar propuesta de evaluación' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'ELT Curriculum & Lesson Engine',
    stage: 'Etapa 1 / MVP (Paso 4: Speaking Bank & Oral Assessment)',
    timestamp: new Date().toISOString()
  });
});

function startServer(portOverride = PORT, host = '127.0.0.1') {
  return new Promise((resolve, reject) => {
    const server = app.listen(portOverride, host, () => {
      const addr = server.address();
      const actualPort = typeof addr === 'object' && addr ? addr.port : portOverride;
      console.log(`ELT Curriculum & Lesson Engine ejecutándose en http://${host}:${actualPort}`);
      resolve({ server, port: actualPort, app });
    });
    server.on('error', reject);
  });
}

if (require.main === module) {
  startServer(PORT, '127.0.0.1');
}

module.exports = {
  app,
  startServer
};
