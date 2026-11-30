require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { initDatabase, getDatabase } = require('./data/db');
const { seedCurriculum111 } = require('./scripts/seed_curriculum_111');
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
    const seeded = seedCurriculum111(initDb);
    console.log(`[Curriculum] Sembrados ${seeded.total} hitos atómicos (INT3: ${seeded.INT3}, PSG1: ${seeded.PSG1}, PSG2: ${seeded.PSG2}).`);
  }
} catch (seedErr) {
  console.error('Error verificando/sembrando curriculum_milestones:', seedErr);
}

// Helper para mapear un registro de curriculum_milestones a objeto enriquecido (con compatibilidad UI)
function hydrateMilestoneRow(row, status = 'pending') {
  const subPieces = JSON.parse(row.sub_pieces_json || '[]');
  const targetVocab = JSON.parse(row.target_vocab_json || '[]');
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
// RUTAS DE CURRÍCULO MAESTRO (111 HITOS ATÓMICOS)
// ==========================================
app.get('/api/curriculum', (req, res) => {
  try {
    const db = getDatabase();
    const book = req.query.book;
    if (book && ['INT0', 'INT1', 'INT2', 'INT3', 'PSG1', 'PSG2'].includes(book.toUpperCase())) {
      const code = book.toUpperCase();
      const rows = db.prepare('SELECT * FROM curriculum_milestones WHERE book_code = ? ORDER BY sequence_order ASC').all(code);
      const milestones = rows.map(r => hydrateMilestoneRow(r, 'pending'));
      return res.json({ book_code: code, count: milestones.length, milestones });
    }

    const rows = db.prepare('SELECT * FROM curriculum_milestones ORDER BY sequence_order ASC').all();
    const grouped = { INT0: [], INT1: [], INT2: [], INT3: [], PSG1: [], PSG2: [] };
    for (const r of rows) {
      const hydrated = hydrateMilestoneRow(r, 'pending');
      if (!grouped[r.book_code]) grouped[r.book_code] = [];
      grouped[r.book_code].push(hydrated);
    }

    res.json({
      totalMilestones: rows.length,
      counts: { INT0: grouped.INT0.length, INT1: grouped.INT1.length, INT2: grouped.INT2.length, INT3: grouped.INT3.length, PSG1: grouped.PSG1.length, PSG2: grouped.PSG2.length },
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

    res.json({
      success: true,
      milestone_id,
      new_status: status,
      completed_milestones: Array.from(completed),
      in_consolidation_milestones: Array.from(inConsolidation),
      skipped_milestones: Array.from(skipped)
    });
  } catch (error) {
    console.error('Error al actualizar estado del hito:', error);
    res.status(500).json({ error: 'Error al actualizar estado del hito' });
  }
});

const BOOK_ORDER = ['INT0', 'INT1', 'INT2', 'INT3', 'PSG1', 'PSG2'];

function mapCefrToBook(level) {
  const norm = String(level || '').trim().toUpperCase();
  if (norm === 'A1') return 'INT0';
  if (norm === 'A2' || norm === 'A1-A2') return 'INT1';
  if (norm === 'B1' || norm === 'A2-B1') return 'INT2';
  if (norm === 'B1+') return 'INT3';
  if (norm === 'B2' || norm === 'B1-B2') return 'PSG1';
  if (norm === 'C1' || norm === 'B2-C1' || norm === 'C1-C2') return 'PSG2';
  return 'INT2';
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
    const recommendedBook = mapCefrToBook(student.target_cefr_level);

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
    sql += ' ORDER BY m.sequence_order ASC';

    const rows = db.prepare(sql).all(...params);
    const pendingMilestones = [];
    const bookTotals = { INT0: 0, INT1: 0, INT2: 0, INT3: 0, PSG1: 0, PSG2: 0 };
    let completedCount = 0;

    for (const r of rows) {
      if (bookTotals[r.book_code] !== undefined) {
        bookTotals[r.book_code]++;
      }
      if (r.progress_status === 'completed') {
        completedCount++;
      } else {
        pendingMilestones.push(hydrateMilestoneRow(r, 'pending'));
      }
    }

    const vocabCountRow = db.prepare('SELECT COUNT(*) as cnt FROM student_vocab_bank WHERE student_id = ?').get(studentKey);

    // Siguiente hito recomendado: primero del libro correspondiente al nivel del estudiante;
    // si ya completó ese libro, avanza automáticamente al siguiente libro en secuencia.
    let nextRecommended = null;
    if (pendingMilestones.length > 0) {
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

    const stats = {
      total: rows.length,
      completed: completedCount,
      pending: pendingMilestones.length,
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
      next_recommended: nextRecommended,
      // Solo los hitos pending disponibles para este estudiante
      milestones: pendingMilestones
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
      include_listening = false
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

    // Cargar hito atómico autoritativo desde curriculum_milestones si existe
    let resolvedMilestone = milestone;
    if (!on_demand && milestone?.milestone_id) {
      const dbMilestone = db.prepare('SELECT * FROM curriculum_milestones WHERE milestone_id = ?').get(milestone.milestone_id);
      if (dbMilestone) {
        resolvedMilestone = hydrateMilestoneRow(dbMilestone, 'pending');
      }
    }

    // Obtener banco léxico ya aprendido por este estudiante (known_vocab_pool)
    const studentKey = String(student.id);
    const knownRows = db.prepare('SELECT expression FROM student_vocab_bank WHERE student_id = ?').all(studentKey);
    const knownVocabPool = knownRows.map(r => r.expression);
    const knownSet = new Set(knownVocabPool.map(e => e.toLowerCase().trim()));

    // Vocabulario objetivo NUEVO: únicamente el vocab_set del hito (excluyendo ya aprendidas si coinciden)
    const rawTargetVocab = Array.isArray(resolvedMilestone?.target_vocab) ? resolvedMilestone.target_vocab : [];
    const newTargetVocab = rawTargetVocab.filter(expr => !knownSet.has(String(expr).toLowerCase().trim()));

    const normalizedDuration = Number(duration) === 90 ? 90 : 60;

    if (abortController.signal.aborted || res.writableEnded) {
      console.log('[Generate] Generación cancelada por el cliente antes de consultar IA.');
      return;
    }

    const lessonDraft = await generateLessonWithAI({
      student: studentProfile,
      milestone: resolvedMilestone,
      onDemand: on_demand,
      duration: normalizedDuration,
      newTargetVocab: newTargetVocab.length ? newTargetVocab : rawTargetVocab,
      knownVocabPool,
      includeReading: !!include_reading,
      includeListening: !!include_listening,
      signal: abortController.signal
    });

    // Si el cliente canceló justo cuando respondió la IA, descartar sin enviar ni persistir nada
    if (abortController.signal.aborted || res.writableEnded) {
      console.log('[Generate] Respuesta de IA descartada porque el cliente canceló la petición.');
      return;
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
    res.status(500).json({ error: 'Error al generar la lección: ' + error.message });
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
        presentationPath: bundleResult.presentation_path
      });
      backupResult = {
        enabled: true,
        local: dual.local,
        drive: dual.drive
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

    // 3. Guardar preguntas orales automáticamente en `speaking_bank`
    const oralPrompts = lessonData.oral_prompts || [];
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
        // 4a. Marcar milestone como completed en student_curriculum_progress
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

app.get('/api/lessons/:id/presentation', (req, res) => {
  const filePath = path.join(__dirname, 'data', 'bundles', req.params.id, 'presentation.html');
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).send('Archivo presentation.html no encontrado');
  }
});

app.get('/api/lessons/:id/homework', (req, res) => {
  const filePath = path.join(__dirname, 'data', 'bundles', req.params.id, 'homework.html');
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).send('Archivo homework.html no encontrado');
  }
});

app.get('/api/lessons/:id/metadata', (req, res) => {
  const filePath = path.join(__dirname, 'data', 'bundles', req.params.id, 'metadata.json');
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).json({ error: 'metadata.json no encontrado' });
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

app.listen(PORT, () => {
  console.log(`ELT Curriculum & Lesson Engine ejecutándose en http://localhost:${PORT}`);
});
