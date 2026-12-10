const fs = require('fs');
const path = require('path');

function resolveDbPath() {
  return process.env.DB_PATH
    ? path.resolve(process.env.DB_PATH)
    : path.join(__dirname, 'elt_engine.db');
}

let dbInstance = null;

function getDatabase() {
  if (dbInstance) return dbInstance;

  const dbPath = resolveDbPath();
  const dbDir = path.dirname(dbPath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  try {
    const { DatabaseSync } = require('node:sqlite');
    dbInstance = new DatabaseSync(dbPath);
    dbInstance.exec('PRAGMA foreign_keys = ON;');
    dbInstance.exec('PRAGMA journal_mode = WAL;');
    return dbInstance;
  } catch (err) {
    try {
      const Database = require('better-sqlite3');
      dbInstance = new Database(dbPath);
      dbInstance.pragma('foreign_keys = ON');
      dbInstance.pragma('journal_mode = WAL');
      return dbInstance;
    } catch (fallbackErr) {
      console.error('Error inicializando SQLite:', err.message, fallbackErr.message);
      throw new Error('No se pudo inicializar SQLite. Se requiere Node 22+ (node:sqlite) o better-sqlite3.');
    }
  }
}

function initDatabase() {
  const db = getDatabase();

  const ddl = `
    -- Tabla de Estudiantes
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      student_type TEXT DEFAULT 'individual',
      lesson_focus TEXT DEFAULT 'general',
      profession TEXT,
      interests TEXT,
      target_cefr_level TEXT NOT NULL DEFAULT 'A2-B1',
      fossilized_errors TEXT DEFAULT '[]',
      completed_milestones TEXT DEFAULT '[]',
      in_consolidation_milestones TEXT DEFAULT '[]',
      skipped_milestones TEXT DEFAULT '[]',
      last_generated_milestone_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Tabla de Lecciones Generadas
    CREATE TABLE IF NOT EXISTS lessons (
      id TEXT PRIMARY KEY,
      student_id INTEGER NOT NULL,
      milestone_id TEXT NOT NULL,
      lesson_type TEXT DEFAULT 'curriculum',
      cefr_level TEXT NOT NULL,
      functional_cluster TEXT,
      communicative_function TEXT,
      target_grammar TEXT,
      target_vocabulary TEXT DEFAULT '[]',
      oral_prompts TEXT DEFAULT '[]',
      content_json TEXT NOT NULL,
      teacher_notes TEXT,
      presentation_path TEXT,
      homework_path TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
    );

    -- Tabla de Banco Acumulativo de Preguntas Orales
    CREATE TABLE IF NOT EXISTS speaking_bank (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      lesson_id TEXT,
      milestone_id TEXT NOT NULL,
      functional_cluster TEXT NOT NULL,
      prompt TEXT NOT NULL,
      mastery_status TEXT DEFAULT 'pending', -- 'pending' (por reforzar) o 'mastered' (dominada)
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
      FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE SET NULL
    );

    -- Tabla de Catálogo Maestro de Hitos Atómicos (Plantilla Viva)
    CREATE TABLE IF NOT EXISTS curriculum_milestones (
      milestone_id TEXT PRIMARY KEY,
      book_code TEXT NOT NULL,
      sequence_order INTEGER NOT NULL,
      cefr_level TEXT NOT NULL,
      source_ref TEXT NOT NULL,
      communicative_goal TEXT NOT NULL,
      core_focus TEXT NOT NULL,
      sub_pieces_json TEXT NOT NULL,
      out_of_scope TEXT NOT NULL,
      vocab_set_id TEXT NOT NULL,
      target_vocab_json TEXT NOT NULL,
      vocab_rules_json TEXT DEFAULT '[]'
    );

    -- Tabla de Progreso Curricular Individual por Estudiante
    CREATE TABLE IF NOT EXISTS student_curriculum_progress (
      student_id TEXT NOT NULL,
      milestone_id TEXT NOT NULL REFERENCES curriculum_milestones(milestone_id),
      status TEXT NOT NULL DEFAULT 'pending',
      completed_at TEXT NULL,
      lesson_id TEXT NULL,
      PRIMARY KEY (student_id, milestone_id)
    );

    -- Tabla de Banco Léxico Cubierto por Estudiante
    CREATE TABLE IF NOT EXISTS student_vocab_bank (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id TEXT NOT NULL,
      vocab_set_id TEXT NOT NULL,
      expression TEXT NOT NULL,
      milestone_id TEXT NOT NULL,
      learned_at TEXT NOT NULL,
      UNIQUE (student_id, expression)
    );

    -- Índices para optimizar consultas rápidas
    CREATE INDEX IF NOT EXISTS idx_students_level ON students(target_cefr_level);
    CREATE INDEX IF NOT EXISTS idx_lessons_student ON lessons(student_id);
    CREATE INDEX IF NOT EXISTS idx_lessons_milestone ON lessons(milestone_id);
    CREATE INDEX IF NOT EXISTS idx_speaking_bank_student ON speaking_bank(student_id);
    CREATE INDEX IF NOT EXISTS idx_speaking_bank_cluster ON speaking_bank(functional_cluster);
    CREATE INDEX IF NOT EXISTS idx_milestones_book ON curriculum_milestones(book_code, sequence_order);
    CREATE INDEX IF NOT EXISTS idx_scp_student_status ON student_curriculum_progress(student_id, status);
    CREATE INDEX IF NOT EXISTS idx_svb_student ON student_vocab_bank(student_id);
  `;

  db.exec(ddl);

  // Migraciones seguras para columnas agregadas
  try {
    const studentCols = db.prepare("PRAGMA table_info(students)").all();
    if (!studentCols.some(c => c.name === 'student_type')) {
      db.exec("ALTER TABLE students ADD COLUMN student_type TEXT DEFAULT 'individual'");
    }
    if (!studentCols.some(c => c.name === 'lesson_focus')) {
      db.exec("ALTER TABLE students ADD COLUMN lesson_focus TEXT DEFAULT 'general'");
    }
    if (!studentCols.some(c => c.name === 'last_generated_milestone_id')) {
      db.exec("ALTER TABLE students ADD COLUMN last_generated_milestone_id TEXT");
    }
  } catch (e) {}

  try {
    const speakingCols = db.prepare("PRAGMA table_info(speaking_bank)").all();
    if (!speakingCols.some(c => c.name === 'mastery_status')) {
      db.exec("ALTER TABLE speaking_bank ADD COLUMN mastery_status TEXT DEFAULT 'pending'");
    }
  } catch (e) {}

  try {
    const lessonCols = db.prepare("PRAGMA table_info(lessons)").all();
    if (!lessonCols.some(c => c.name === 'library_local_path')) {
      db.exec("ALTER TABLE lessons ADD COLUMN library_local_path TEXT");
    }
    if (!lessonCols.some(c => c.name === 'drive_file_id')) {
      db.exec("ALTER TABLE lessons ADD COLUMN drive_file_id TEXT");
    }
    if (!lessonCols.some(c => c.name === 'drive_web_link')) {
      db.exec("ALTER TABLE lessons ADD COLUMN drive_web_link TEXT");
    }
  } catch (e) {}

  try {
    const milestoneCols = db.prepare("PRAGMA table_info(curriculum_milestones)").all();
    if (!milestoneCols.some(c => c.name === 'vocab_rules_json')) {
      db.exec("ALTER TABLE curriculum_milestones ADD COLUMN vocab_rules_json TEXT DEFAULT '[]'");
    }
  } catch (e) {}

  return db;
}

module.exports = {
  get dbPath() {
    return resolveDbPath();
  },
  resolveDbPath,
  getDatabase,
  initDatabase
};
