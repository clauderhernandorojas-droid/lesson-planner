const fs = require('fs');
const path = require('path');

const bundlesDir = path.join(__dirname, '..', 'data', 'bundles');
if (!fs.existsSync(bundlesDir)) {
  fs.mkdirSync(bundlesDir, { recursive: true });
}

/**
 * Compila y guarda los 3 archivos del lesson_bundle:
 * 1. presentation.html (interactivo de 5 etapas para ELT Live, sin teacher_notes)
 * 2. homework.html (autocontenido todo-en-uno para el alumno)
 * 3. metadata.json (contrato técnico estandarizado)
 */
function compileLessonBundle(lessonData) {
  const lessonId = lessonData.lesson_id || `lesson_${Date.now()}`;
  const targetDir = path.join(bundlesDir, lessonId);

  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  // 1. Generar presentation.html
  const presentationHtml = generatePresentationHtml(lessonData);
  const presentationPath = path.join(targetDir, 'presentation.html');
  fs.writeFileSync(presentationPath, presentationHtml, 'utf-8');

  // 2. Generar homework.html
  const homeworkHtml = generateHomeworkHtml(lessonData);
  const homeworkPath = path.join(targetDir, 'homework.html');
  fs.writeFileSync(homeworkPath, homeworkHtml, 'utf-8');

  // 3. Generar metadata.json
  const metadata = {
    lesson_id: lessonId,
    student_id: lessonData.student_id,
    student_name: lessonData.student_name,
    student_type: lessonData.student_type || 'individual',
    duration: lessonData.duration || 60,
    milestone_id: lessonData.milestone_id,
    book_code: lessonData.book_code || lessonData.functional_cluster,
    cefr_level: lessonData.cefr_level,
    functional_cluster: lessonData.functional_cluster,
    target_grammar: lessonData.target_grammar,
    target_vocabulary: (lessonData.summary?.vocabulary_list || []).map(v => v.term || v),
    oral_prompts: lessonData.oral_prompts || [],
    generated_at: new Date().toISOString()
  };
  const metadataPath = path.join(targetDir, 'metadata.json');
  fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2), 'utf-8');

  return {
    lesson_id: lessonId,
    target_dir: targetDir,
    presentation_path: presentationPath,
    homework_path: homeworkPath,
    metadata_path: metadataPath,
    metadata
  };
}

/**
 * Barajado real (Fisher-Yates) para que la opción correcta no quede fija en índice 0
 */
function shuffleArray(arr) {
  if (!Array.isArray(arr)) return [];
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Escapa HTML y aplica resaltado visual suave a fragmentos entre **dobles asteriscos**
 */
function formatHighlight(str) {
  const safe = escape(str || '');
  return safe.replace(/\*\*(.+?)\*\*/g, '<mark class="hl">$1</mark>');
}

/**
 * Agrupa las expresiones del Speaking Toolkit por función / matiz
 */
function groupToolkit(toolkitList) {
  const groups = new Map();
  (toolkitList || []).forEach(item => {
    const g = item.group || 'Core Speaking Expressions';
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(item);
  });
  return Array.from(groups.entries());
}

/**
 * Renderiza el bloque de contexto inicial (Etapa 1):
 * Si es diálogo (dialogue_turns o líneas "Speaker: ..."), separa claramente cada intervención por hablante.
 */
function renderContextReading(reading) {
  if (!reading) return '';

  // 1. Caso preferido: dialogue_turns estructurado [{ speaker, text }]
  if (Array.isArray(reading.dialogue_turns) && reading.dialogue_turns.length > 0) {
    const intro = reading.body && reading.body.trim().length > 0 && !reading.body.includes(':')
      ? `<p class="scene-intro">${escape(reading.body)}</p>`
      : '';
    return `
      ${intro}
      <div class="dialogue-turns-box">
        ${reading.dialogue_turns.map(turn => `
          <div class="dialogue-turn">
            <span class="turn-speaker">${escape(turn.speaker || 'Speaker')}:</span>
            <span class="turn-text">${formatHighlight(turn.text || '')}</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  // 2. Auto-detección de diálogo en texto plano con turnos "Speaker A: ..."
  const rawBody = String(reading.body || '').trim();
  const speakerSplit = rawBody
    .split(/\r?\n|(?=(?:[A-Z][a-zA-Z0-9 ]{0,18}):\s)/)
    .map(s => s.trim())
    .filter(Boolean);

  const parsedTurns = speakerSplit
    .map(line => {
      const m = line.match(/^([A-Z][a-zA-Z0-9 ]{0,18}):\s*(.+)$/);
      return m ? { speaker: m[1].trim(), text: m[2].trim() } : null;
    })
    .filter(Boolean);

  if (parsedTurns.length >= 2) {
    return `
      <div class="dialogue-turns-box">
        ${parsedTurns.map(turn => `
          <div class="dialogue-turn">
            <span class="turn-speaker">${escape(turn.speaker)}:</span>
            <span class="turn-text">${formatHighlight(turn.text)}</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  // 3. Texto corrido (pasaje corto / opinión / nota)
  return `
    <div class="reading-box">
      ${formatHighlight(rawBody)}
    </div>
  `;
}

/**
 * Renderiza el diagrama visual ligero de pasos/componentes (HTML/CSS)
 */
function renderPatternDiagram(diagramSteps) {
  const steps = Array.isArray(diagramSteps) && diagramSteps.length
    ? diagramSteps
    : [
        { label: '1. Setup', text: 'Context / Trigger' },
        { label: '2. Pattern', text: 'Target Structure' },
        { label: '3. Message', text: 'Core Idea' }
      ];

  return `
    <div class="diagram-flow">
      ${steps.map((st, idx) => `
        <div class="diagram-node">
          <span class="diagram-step-label">${escape(st.label || `Step ${idx + 1}`)}</span>
          <span class="diagram-step-text">${escape(st.text || '')}</span>
        </div>
        ${idx < steps.length - 1 ? '<span class="diagram-arrow" aria-hidden="true">→</span>' : ''}
      `).join('')}
    </div>
  `;
}

/**
 * Normaliza el tipo de ejercicio cerrado
 */
function resolveItemType(item) {
  const t = (item?.type || '').toLowerCase();
  if (t === 'fix_sentence' || item?.buggy_sentence) return 'fix_sentence';
  if (t === 'fill_gap') return 'fill_gap';
  return 'multiple_choice';
}

/**
 * Plantilla de presentación interactiva de 5 etapas (presentation.html):
 * Etapa 1: Contexto inicial (lectura/diálogo por hablante) + Speaking Toolkit + Quick Check
 * Etapa 2: Análisis de la estructura objetivo (Guided Discovery)
 * Etapa 3: Práctica controlada mixta (barajada, Check sin errores de comillas)
 * Etapa 4: Turnos guiados (SOLO raw cues sin conjugar)
 * Etapa 5: Conversación abierta (Open Talk) + Checklist en vivo
 */
function generatePresentationHtml(data) {
  const ctxToolkit = data.stage2_context_toolkit || {};
  const reading = ctxToolkit.reading || data.optional_reading || null;
  const toolkit = (ctxToolkit.speaking_toolkit && ctxToolkit.speaking_toolkit.length)
    ? ctxToolkit.speaking_toolkit
    : (data.summary?.vocabulary_list || []);
  const groupedToolkit = groupToolkit(toolkit);
  const toolkitCheck = Array.isArray(ctxToolkit.toolkit_check) ? ctxToolkit.toolkit_check.slice(0, 5) : [];
  const shuffledToolkitBank = shuffleArray(toolkit.map(t => t.term).filter(Boolean));

  const sDiscovery = data.stage1_discovery || {};
  const practiceItems = data.stage2_controlled_practice || [];
  const guidedTurns = data.stage3_semi_controlled || [];
  const openTalk = data.stage4_free_production || {};
  const listening = data.optional_listening || null;
  const knownVocabSupport = Array.isArray(data.known_vocab_pool) ? data.known_vocab_pool.slice(0, 8) : [];
  const durationLabel = `${Number(data.duration) === 90 ? 90 : 60} min`;

  const totalSlides = 5 + (listening ? 1 : 0);

  const unlocks = sDiscovery.what_unlocks_this || {
    triggers: 'Use when you need this exact nuance in everyday or workplace speech.',
    golden_rule: 'Keep the pattern clean and stick to the core structure.',
    watch_out: 'Avoid adding extra helper words or mixing unrelated tenses.'
  };

  let pairs = sDiscovery.contrasted_pairs;
  if (!pairs || !pairs.length) {
    if (sDiscovery.contrasted_examples && sDiscovery.contrasted_examples.length) {
      pairs = sDiscovery.contrasted_examples.slice(0, 3).map((ex, i) => {
        if (typeof ex === 'string' && ex.includes('→')) {
          const parts = ex.split('→');
          return {
            standard: parts[0].replace(/^Standard:\s*"?/i, '').replace(/"?\s*$/, ''),
            focused: parts[1].replace(/^(With\s+(emphasis|focus)|Focused|Target):\s*"?/i, '').replace(/"?\s*$/, '')
          };
        }
        return { standard: `Plain phrasing ${i + 1}`, focused: String(ex) };
      });
    } else {
      pairs = [
        { standard: 'Plain statement 1', focused: '**Target pattern** example 1' },
        { standard: 'Plain statement 2', focused: '**Target pattern** example 2' },
        { standard: 'Plain statement 3', focused: '**Target pattern** example 3' }
      ];
    }
  }

  const questions = (sDiscovery.observation_questions && sDiscovery.observation_questions.length)
    ? sDiscovery.observation_questions
    : [
        sDiscovery.socratic_guiding_question || 'Look at the highlighted parts from Stage 1: what pattern do you notice?',
        'How does this pattern change the meaning or tone in conversation?'
      ];

  const checklistItems = (openTalk.speaking_checklist && openTalk.speaking_checklist.length)
    ? openTalk.speaking_checklist
    : [
        sDiscovery.rule_formula || data.target_grammar,
        ...toolkit.slice(0, 6).map(t => t.term)
      ].filter(Boolean);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escape(data.lesson_title || 'ELT Lesson')} — Presentation Deck</title>
  <style>
    :root {
      --bg: #0b1120;
      --card-bg: #1e293b;
      --card-inner: #0f172a;
      --primary: #3b82f6;
      --accent: #8b5cf6;
      --text: #f8fafc;
      --muted: #94a3b8;
      --success: #10b981;
      --warning: #f59e0b;
      --danger: #ef4444;
      --border: #334155;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background: var(--bg); color: var(--text); min-height: 100vh; display: flex; flex-direction: column; overflow-x: hidden; line-height: 1.65; }

    mark.hl {
      background: rgba(59, 130, 246, 0.24);
      color: #bfdbfe;
      padding: 0.08rem 0.35rem;
      border-radius: 5px;
      font-weight: 600;
      border-bottom: 1px solid rgba(147, 197, 253, 0.45);
    }

    header {
      background: var(--card-bg);
      border-bottom: 1px solid var(--border);
      padding: 0.85rem 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: sticky;
      top: 0;
      z-index: 100;
      gap: 1.25rem;
      flex-wrap: wrap;
    }
    .brand { display: flex; flex-direction: column; gap: 0.2rem; max-width: 460px; }
    .brand-top { display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; }
    .badge-code { background: var(--primary); color: white; font-weight: 700; padding: 0.2rem 0.55rem; border-radius: 6px; font-size: 0.76rem; letter-spacing: 0.04em; }
    .badge-duration { background: rgba(16, 185, 129, 0.16); color: #6ee7b7; border: 1px solid rgba(16, 185, 129, 0.35); font-weight: 700; padding: 0.18rem 0.5rem; border-radius: 6px; font-size: 0.74rem; }
    .lesson-title { font-size: 1.1rem; font-weight: 700; color: var(--text); }
    .lesson-subtitle { font-size: 0.82rem; color: var(--muted); line-height: 1.4; }

    /* Teacher Pace Bar + ELT Live #counter */
    .teacher-pace-bar {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      flex-wrap: wrap;
      background: rgba(15, 23, 42, 0.78);
      border: 1px solid var(--border);
      padding: 0.35rem 0.65rem;
      border-radius: 10px;
    }
    .pace-label { font-size: 0.68rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #a78bfa; padding: 0 0.3rem; }
    #counter {
      font-size: 0.76rem;
      font-weight: 700;
      color: #93c5fd;
      background: rgba(59, 130, 246, 0.16);
      border: 1px solid rgba(59, 130, 246, 0.35);
      padding: 0.22rem 0.55rem;
      border-radius: 6px;
      margin-left: 0.2rem;
      white-space: nowrap;
    }
    .tab-btn {
      background: transparent;
      border: 1px solid transparent;
      color: var(--muted);
      padding: 0.35rem 0.68rem;
      border-radius: 7px;
      font-size: 0.78rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .tab-btn:hover { color: var(--text); border-color: var(--border); background: rgba(59, 130, 246, 0.08); }
    .tab-btn.active { background: var(--primary); color: white; border-color: var(--primary); box-shadow: 0 2px 8px rgba(59, 130, 246, 0.35); }

    main { flex: 1; display: flex; align-items: flex-start; justify-content: center; padding: 2.25rem 1.5rem 3.5rem; }
    .slide-stage { display: none; width: 100%; max-width: 980px; animation: fadeIn 0.25s ease; }
    .slide-stage.active { display: block; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }

    .deck-card {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 2.25rem 2.5rem;
      box-shadow: 0 12px 30px rgba(0,0,0,0.35);
    }
    @media (max-width: 640px) { .deck-card { padding: 1.5rem; } }

    .stage-pill { display: inline-block; font-size: 0.74rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #c4b5fd; background: rgba(139, 92, 246, 0.18); border: 1px solid rgba(139, 92, 246, 0.32); padding: 0.25rem 0.65rem; border-radius: 6px; margin-bottom: 0.75rem; }
    .stage-title { font-size: 1.6rem; font-weight: 800; margin-bottom: 0.5rem; color: var(--text); }
    .stage-desc { font-size: 0.98rem; color: var(--muted); margin-bottom: 1.65rem; line-height: 1.65; }

    /* Stage 1: Context (Reading or Turn-by-Turn Dialogue) + Speaking Toolkit + Quick Check */
    .format-badge { display: inline-block; font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #6ee7b7; background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.35); padding: 0.2rem 0.55rem; border-radius: 5px; margin-bottom: 0.6rem; }
    .scene-intro { font-size: 0.92rem; color: var(--muted); margin-bottom: 0.85rem; }
    .reading-box { background: var(--card-inner); padding: 1.5rem 1.65rem; border-radius: 12px; line-height: 1.75; font-size: 1.02rem; margin-bottom: 1.35rem; border: 1px solid var(--border); color: #e2e8f0; }

    .dialogue-turns-box {
      display: flex;
      flex-direction: column;
      gap: 0.7rem;
      background: var(--card-inner);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 1.35rem 1.5rem;
      margin-bottom: 1.35rem;
    }
    .dialogue-turn {
      display: grid;
      grid-template-columns: 95px 1fr;
      gap: 0.85rem;
      align-items: baseline;
      padding: 0.55rem 0.75rem;
      border-radius: 8px;
      background: rgba(30, 41, 59, 0.45);
    }
    @media (max-width: 560px) { .dialogue-turn { grid-template-columns: 1fr; gap: 0.2rem; } }
    .turn-speaker { font-weight: 800; color: #93c5fd; font-size: 0.92rem; }
    .turn-text { font-size: 0.99rem; color: #f1f5f9; line-height: 1.6; }

    .questions-box { background: rgba(59, 130, 246, 0.07); border: 1px solid rgba(59, 130, 246, 0.25); padding: 1.15rem 1.4rem; border-radius: 10px; margin-bottom: 2rem; }

    .toolkit-section-title { font-size: 1.25rem; font-weight: 800; color: #f8fafc; margin-bottom: 0.35rem; }
    .toolkit-group { margin-top: 1.2rem; }
    .toolkit-group-title { font-size: 0.82rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #93c5fd; margin-bottom: 0.7rem; }
    .toolkit-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 0.9rem; }
    .toolkit-card { background: var(--card-inner); border: 1px solid var(--border); border-radius: 10px; padding: 1.05rem 1.15rem; display: flex; flex-direction: column; gap: 0.35rem; }
    .toolkit-term { font-size: 1.02rem; font-weight: 700; color: #bfdbfe; }
    .toolkit-meaning { font-size: 0.88rem; color: #cbd5e1; }
    .toolkit-example { font-size: 0.86rem; color: #94a3b8; font-style: italic; border-top: 1px solid rgba(51, 65, 85, 0.6); padding-top: 0.4rem; margin-top: 0.2rem; }

    /* Quick Toolkit Check */
    .quick-check-panel { margin-top: 2rem; padding: 1.5rem 1.65rem; background: rgba(15, 23, 42, 0.85); border: 1px solid rgba(59, 130, 246, 0.38); border-radius: 14px; }
    .word-bank { display: flex; flex-wrap: wrap; gap: 0.45rem; margin: 0.75rem 0 1.15rem; }
    .bank-chip { background: rgba(59, 130, 246, 0.16); border: 1px solid rgba(59, 130, 246, 0.4); color: #bfdbfe; font-size: 0.82rem; font-weight: 600; padding: 0.28rem 0.7rem; border-radius: 999px; cursor: pointer; transition: all 0.18s; }
    .bank-chip:hover { background: var(--primary); color: white; border-color: var(--primary); }
    .qc-item { padding: 0.85rem 1rem; background: var(--card-bg); border: 1px solid var(--border); border-radius: 9px; margin-bottom: 0.75rem; }
    .qc-prompt { font-size: 0.95rem; color: #f1f5f9; margin-bottom: 0.55rem; }
    .input-action-row { display: flex; gap: 0.55rem; flex-wrap: wrap; align-items: center; }
    .gap-input { flex: 1; min-width: 210px; background: var(--card-inner); border: 1px solid var(--border); color: var(--text); padding: 0.55rem 0.85rem; border-radius: 7px; font-size: 0.92rem; }
    .gap-input:focus { outline: none; border-color: var(--primary); box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.25); }
    .btn-check-inline { background: var(--primary); color: white; border: none; padding: 0.55rem 1rem; border-radius: 7px; font-size: 0.84rem; font-weight: 600; cursor: pointer; }
    .btn-check-inline:hover { background: #2563eb; }
    .inline-feedback { display: none; margin-top: 0.55rem; font-size: 0.86rem; padding: 0.55rem 0.8rem; border-radius: 6px; line-height: 1.45; }

    /* Stage 2: Guided Discovery */
    .pairs-grid { display: grid; grid-template-columns: 1fr; gap: 0.95rem; margin-bottom: 1.5rem; }
    .pair-card { background: var(--card-inner); border: 1px solid var(--border); border-radius: 12px; padding: 1.15rem 1.4rem; display: flex; flex-direction: column; gap: 0.68rem; }
    .pair-line { display: flex; align-items: flex-start; gap: 0.85rem; font-size: 1.03rem; }
    .pair-label { font-size: 0.7rem; font-weight: 700; text-transform: uppercase; padding: 0.22rem 0.55rem; border-radius: 5px; min-width: 92px; text-align: center; margin-top: 0.18rem; flex-shrink: 0; }
    .pair-label.std { background: rgba(148, 163, 184, 0.14); color: #94a3b8; }
    .pair-label.foc { background: rgba(59, 130, 246, 0.22); color: #93c5fd; border: 1px solid rgba(59, 130, 246, 0.4); }
    .pair-text.foc { font-weight: 500; color: #f8fafc; }

    .discovery-box { background: rgba(245, 158, 11, 0.08); border: 1px solid rgba(245, 158, 11, 0.3); border-radius: 12px; padding: 1.25rem 1.45rem; margin-bottom: 1.6rem; }
    .discovery-title { font-size: 0.96rem; font-weight: 700; color: #fbbf24; margin-bottom: 0.55rem; }
    .discovery-list { padding-left: 1.35rem; font-size: 0.96rem; line-height: 1.65; color: #fde68a; }

    .btn-reveal-takeaway { background: linear-gradient(135deg, var(--primary), var(--accent)); color: white; border: none; padding: 0.8rem 1.55rem; font-size: 0.96rem; font-weight: 700; border-radius: 10px; cursor: pointer; display: inline-flex; align-items: center; gap: 0.5rem; transition: all 0.2s; }
    .btn-reveal-takeaway:hover { transform: translateY(-1px); box-shadow: 0 5px 16px rgba(59, 130, 246, 0.4); }
    .takeaway-content { display: none; margin-top: 1.5rem; padding: 1.65rem; background: var(--card-inner); border: 1px solid rgba(139, 92, 246, 0.45); border-radius: 14px; animation: fadeIn 0.3s ease; }

    .diagram-flow { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 0.65rem; margin: 1.25rem 0; padding: 1.1rem; background: rgba(30, 41, 59, 0.55); border: 1px dashed rgba(139, 92, 246, 0.45); border-radius: 10px; }
    .diagram-node { background: var(--card-bg); border: 1px solid var(--primary); border-radius: 9px; padding: 0.65rem 1rem; display: flex; flex-direction: column; align-items: center; text-align: center; min-width: 145px; }
    .diagram-step-label { font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #93c5fd; margin-bottom: 0.2rem; }
    .diagram-step-text { font-size: 0.95rem; font-weight: 700; color: #f8fafc; }
    .diagram-arrow { font-size: 1.25rem; font-weight: 800; color: #a78bfa; }

    .unlocks-grid { display: grid; grid-template-columns: 1fr; gap: 0.85rem; margin-top: 1.15rem; }
    .unlock-item { background: rgba(30, 41, 59, 0.65); padding: 0.9rem 1.15rem; border-radius: 8px; border-left: 4px solid var(--primary); font-size: 0.94rem; }
    .unlock-item.gold { border-left-color: #fbbf24; }
    .unlock-item.watch { border-left-color: #f87171; }
    .formula-badge { background: linear-gradient(135deg, rgba(59, 130, 246, 0.16), rgba(139, 92, 246, 0.16)); border: 1px solid var(--accent); padding: 0.85rem 1.15rem; border-radius: 9px; text-align: center; font-size: 1.02rem; font-weight: 700; color: #c4b5fd; margin-top: 1.15rem; }

    /* Stage 3 & Stage 4: Navigable Cards */
    .card-nav-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.75rem; }
    .stepper { display: flex; gap: 0.35rem; align-items: center; flex-wrap: wrap; }
    .step-dot { width: 32px; height: 32px; border-radius: 8px; border: 1px solid var(--border); background: var(--card-inner); color: var(--muted); font-size: 0.82rem; font-weight: 700; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s; }
    .step-dot:hover { border-color: var(--primary); color: var(--text); }
    .step-dot.active { background: var(--primary); color: white; border-color: var(--primary); }
    .toggle-view-btn { background: transparent; border: 1px solid var(--border); color: var(--muted); padding: 0.38rem 0.8rem; border-radius: 7px; font-size: 0.8rem; font-weight: 600; cursor: pointer; }
    .toggle-view-btn:hover { color: var(--text); border-color: var(--primary); }

    .nav-card { background: var(--card-inner); border: 1px solid var(--border); border-radius: 12px; padding: 1.6rem; margin-bottom: 1rem; }
    .nav-card.card-hidden { display: none; }
    .card-meta-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.85rem; gap: 0.5rem; flex-wrap: wrap; }
    .card-counter { font-size: 0.78rem; font-weight: 700; color: #93c5fd; text-transform: uppercase; letter-spacing: 0.05em; }
    .type-badge { font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; padding: 0.18rem 0.55rem; border-radius: 5px; background: rgba(139, 92, 246, 0.18); color: #d8b4fe; border: 1px solid rgba(139, 92, 246, 0.35); }
    .card-prompt { font-size: 1.1rem; font-weight: 600; margin-bottom: 1.1rem; color: #f8fafc; line-height: 1.55; }
    .buggy-box { background: rgba(239, 68, 68, 0.1); border-left: 4px solid var(--danger); color: #fecaca; padding: 0.85rem 1.1rem; border-radius: 8px; margin-bottom: 1rem; font-size: 1rem; }

    .options-grid { display: grid; grid-template-columns: 1fr; gap: 0.65rem; margin-bottom: 1.1rem; }
    .option-btn { background: var(--card-bg); border: 1px solid var(--border); color: var(--text); padding: 0.8rem 1.1rem; border-radius: 9px; font-size: 0.95rem; cursor: pointer; text-align: left; transition: all 0.2s; line-height: 1.45; }
    .option-btn:hover { border-color: var(--primary); background: rgba(59, 130, 246, 0.1); }
    .option-btn.correct { background: rgba(16, 185, 129, 0.22); border-color: var(--success); color: #6ee7b7; font-weight: 600; }
    .option-btn.wrong { background: rgba(239, 68, 68, 0.22); border-color: var(--danger); color: #fca5a5; }
    .reveal-ans-btn { background: transparent; border: 1px dashed var(--muted); color: var(--muted); font-size: 0.82rem; padding: 0.38rem 0.8rem; border-radius: 6px; cursor: pointer; transition: all 0.2s; margin-top: 0.5rem; }
    .reveal-ans-btn:hover { border-color: #93c5fd; color: #93c5fd; }
    .ans-box { display: none; margin-top: 0.85rem; font-size: 0.92rem; color: #6ee7b7; padding: 0.85rem 1.1rem; background: rgba(16, 185, 129, 0.12); border-radius: 8px; border-left: 3px solid var(--success); line-height: 1.55; }

    .card-controls { display: flex; justify-content: space-between; align-items: center; margin-top: 1.1rem; }
    .card-nav-btn { background: var(--card-inner); border: 1px solid var(--border); color: var(--text); padding: 0.5rem 1.15rem; border-radius: 8px; font-size: 0.88rem; font-weight: 600; cursor: pointer; transition: all 0.2s; }
    .card-nav-btn:hover:not(:disabled) { background: var(--primary); border-color: var(--primary); }
    .card-nav-btn:disabled { opacity: 0.38; cursor: not-allowed; }

    /* Stage 4: Guided Turns (Raw Unconjugated Cues Only) */
    .scenario-group-pill { font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #6ee7b7; background: rgba(16, 185, 129, 0.14); border: 1px solid rgba(16, 185, 129, 0.32); padding: 0.18rem 0.55rem; border-radius: 5px; }
    .teacher-cue-box { background: rgba(59, 130, 246, 0.1); border-left: 4px solid var(--primary); padding: 1.1rem 1.3rem; border-radius: 8px; margin-bottom: 1rem; font-size: 1.05rem; color: #f8fafc; }
    .raw-cues-box { background: rgba(245, 158, 11, 0.08); border: 1px dashed rgba(245, 158, 11, 0.45); padding: 1rem 1.2rem; border-radius: 9px; margin-bottom: 1rem; }
    .raw-cues-list { padding-left: 1.25rem; color: #fde68a; font-size: 0.96rem; line-height: 1.65; }
    .keywords-badge { display: flex; flex-wrap: wrap; gap: 0.45rem; margin-top: 0.5rem; }
    .kw-tag { background: rgba(139, 92, 246, 0.2); color: #d8b4fe; border: 1px solid rgba(139, 92, 246, 0.35); font-size: 0.8rem; font-weight: 600; padding: 0.25rem 0.65rem; border-radius: 6px; }

    /* Stage 5: Open Talk + Interactive Checklist */
    .open-talk-layout { display: grid; grid-template-columns: 1.35fr 1fr; gap: 1.5rem; align-items: start; }
    @media (max-width: 820px) { .open-talk-layout { grid-template-columns: 1fr; } }
    .case-box { background: rgba(59, 130, 246, 0.08); border: 1px solid rgba(59, 130, 246, 0.4); padding: 1.25rem 1.45rem; border-radius: 12px; margin-bottom: 1.35rem; font-size: 1.02rem; line-height: 1.65; }
    .trigger-card { background: var(--card-inner); border: 1px solid var(--border); border-radius: 10px; padding: 1rem 1.2rem; margin-bottom: 0.8rem; font-size: 0.98rem; color: #f1f5f9; }
    .checklist-panel { background: var(--card-inner); border: 1px solid rgba(139, 92, 246, 0.35); border-radius: 12px; padding: 1.35rem; }
    .checklist-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.9rem; }
    .checklist-progress { font-size: 0.78rem; font-weight: 700; color: #6ee7b7; background: rgba(16, 185, 129, 0.16); padding: 0.2rem 0.55rem; border-radius: 5px; }
    .check-item { display: flex; align-items: flex-start; gap: 0.65rem; padding: 0.6rem 0.75rem; border-radius: 8px; background: rgba(30, 41, 59, 0.55); border: 1px solid transparent; margin-bottom: 0.5rem; cursor: pointer; font-size: 0.9rem; color: #e2e8f0; transition: all 0.18s; }
    .check-item:hover { border-color: var(--primary); }
    .check-item.checked { background: rgba(16, 185, 129, 0.14); border-color: rgba(16, 185, 129, 0.4); color: #6ee7b7; text-decoration: line-through; }
    .check-item input { margin-top: 0.2rem; accent-color: var(--success); cursor: pointer; }

    .recycled-box { margin-top: 1.25rem; padding-top: 1rem; border-top: 1px solid var(--border); }
    .recycled-chip { display: inline-block; font-size: 0.76rem; color: #94a3b8; background: rgba(30, 41, 59, 0.7); border: 1px solid var(--border); padding: 0.18rem 0.5rem; border-radius: 5px; margin: 0.2rem 0.2rem 0 0; }

    /* Optional Listening */
    .dialogue-box { display: flex; flex-direction: column; gap: 0.75rem; margin-top: 1rem; background: var(--card-inner); padding: 1.25rem; border-radius: 10px; border: 1px solid var(--border); }
    .dialogue-row { display: flex; gap: 0.85rem; font-size: 0.98rem; line-height: 1.5; }
    .speaker-name { font-weight: 700; color: #93c5fd; min-width: 85px; }
    .emotion-cue { font-size: 0.8rem; color: #fbbf24; font-style: italic; min-width: 95px; }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <div class="brand-top">
        <span class="badge-code">${escape(data.milestone_id || 'ELT')}</span>
        <span class="badge-duration">${durationLabel}</span>
        <span class="lesson-title">${escape(data.lesson_title || 'Class Presentation')}</span>
      </div>
      ${data.subtitle ? `<span class="lesson-subtitle">${escape(data.subtitle)}</span>` : ''}
    </div>

    <!-- Teacher Pace Bar + ELT Live #counter (No student footer stage buttons) -->
    <nav class="teacher-pace-bar" aria-label="Teacher Pace">
      <span class="pace-label">Teacher Pace</span>
      <button class="tab-btn active" data-slide-idx="0">1. Context &amp; Toolkit</button>
      <button class="tab-btn" data-slide-idx="1">2. Discovery</button>
      <button class="tab-btn" data-slide-idx="2">3. Practice (${practiceItems.length})</button>
      <button class="tab-btn" data-slide-idx="3">4. Guided Turns (${guidedTurns.length})</button>
      <button class="tab-btn" data-slide-idx="4">5. Open Talk</button>
      ${listening ? '<button class="tab-btn" data-slide-idx="5">Listening</button>' : ''}
      <span id="counter">1 / ${totalSlides}</span>
    </nav>
  </header>

  <main>
    <!-- STAGE 1: INITIAL CONTEXT (READING OR TURN-BY-TURN DIALOGUE) + SPEAKING TOOLKIT -->
    <section id="stage-1" class="slide-stage active">
      <div class="deck-card">
        <span class="stage-pill">Stage 1 • Context &amp; Speaking Toolkit</span>

        ${reading ? `
          <span class="format-badge">${escape(reading.format || reading.text_type || 'Context')}</span>
          <h2 class="stage-title">${escape(reading.title || 'In Context')}</h2>
          ${renderContextReading(reading)}
          ${reading.questions && reading.questions.length ? `
            <div class="questions-box">
              <h4 style="color: #93c5fd; margin-bottom: 0.55rem; font-size: 0.98rem;">Quick Analysis &amp; Opinion:</h4>
              <ol style="padding-left: 1.35rem; font-size: 0.95rem; color: #e2e8f0; line-height: 1.65;">
                ${reading.questions.map(q => `<li>${escape(q.question || q)}</li>`).join('')}
              </ol>
            </div>
          ` : ''}
        ` : `<h2 class="stage-title">Speaking Toolkit</h2>`}

        <div>
          <h3 class="toolkit-section-title">🧰 Speaking Toolkit</h3>
          <p style="font-size: 0.92rem; color: var(--muted); margin-bottom: 0.75rem;">
            Key expressions for this lesson, seen in context before we unpack the pattern:
          </p>

          ${groupedToolkit.map(([groupName, items]) => `
            <div class="toolkit-group">
              <div class="toolkit-group-title">${escape(groupName)}</div>
              <div class="toolkit-grid">
                ${items.map(v => `
                  <div class="toolkit-card">
                    <span class="toolkit-term">${escape(v.term || '')}</span>
                    <span class="toolkit-meaning">${escape(v.meaning || '')}</span>
                    <span class="toolkit-example">"${escape(v.example || '')}"</span>
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>

        ${toolkitCheck.length ? `
        <div class="quick-check-panel">
          <h3 style="font-size: 1.12rem; font-weight: 800; color: #93c5fd; margin-bottom: 0.25rem;">⚡ Quick Toolkit Check</h3>
          <p style="font-size: 0.88rem; color: var(--muted);">
            Click an input box below, then type or click an expression from the Toolkit Word Bank:
          </p>
          <div class="word-bank">
            ${shuffledToolkitBank.map(term => `
              <button type="button" class="bank-chip" data-scope="qc" data-insert-text="${escape(term)}">${escape(term)}</button>
            `).join('')}
          </div>

          ${toolkitCheck.map((item, idx) => `
            <div class="qc-item">
              <div class="qc-prompt"><strong>${idx + 1}.</strong> ${escape(item.prompt)}</div>
              <div class="input-action-row">
                <input type="text" class="gap-input qc-input" id="qc-input-${idx}" data-scope="qc" placeholder="Type or click an expression above...">
                <button type="button" class="btn-check-inline" data-input-id="qc-input-${idx}" data-fb-id="qc-fb-${idx}" data-expected="${escape(item.correct_answer)}" data-explanation="${escape(item.explanation || '')}">Check</button>
              </div>
              <div class="inline-feedback" id="qc-fb-${idx}"></div>
            </div>
          `).join('')}
        </div>
        ` : ''}
      </div>
    </section>

    <!-- STAGE 2: TARGET STRUCTURE ANALYSIS (GUIDED DISCOVERY) -->
    <section id="stage-2" class="slide-stage">
      <div class="deck-card">
        <span class="stage-pill">Stage 2 • Guided Discovery</span>
        <h2 class="stage-title">${escape(data.lesson_title || 'Target Pattern Analysis')}</h2>
        <p class="stage-desc">${escape(sDiscovery.context_situation || '')}</p>

        <!-- 3 Contrasted Pairs pulled from Stage 1 -->
        <div class="pairs-grid">
          ${pairs.map(p => `
            <div class="pair-card">
              <div class="pair-line">
                <span class="pair-label std">Standard</span>
                <span class="pair-text">${formatHighlight(p.standard)}</span>
              </div>
              <div class="pair-line">
                <span class="pair-label foc">Target</span>
                <span class="pair-text foc">${formatHighlight(p.focused)}</span>
              </div>
            </div>
          `).join('')}
        </div>

        <!-- Guided Observation Questions -->
        <div class="discovery-box">
          <div class="discovery-title">🤔 Notice &amp; Discuss with Your Teacher:</div>
          <ol class="discovery-list">
            ${questions.map(q => `<li>${escape(q)}</li>`).join('')}
          </ol>
        </div>

        <!-- Hidden Pattern Reveal -->
        <button type="button" class="btn-reveal-takeaway" id="btn-toggle-takeaway">
          💡 Show Pattern &amp; What Unlocks This?
        </button>

        <div class="takeaway-content" id="box-takeaway">
          <h3 style="font-size: 1.1rem; color: #93c5fd; margin-bottom: 0.45rem;">How it works:</h3>
          <p style="font-size: 0.97rem; line-height: 1.65; color: #e2e8f0;">
            ${formatHighlight(sDiscovery.how_it_works || '')}
          </p>

          ${renderPatternDiagram(sDiscovery.pattern_diagram)}

          <h3 style="font-size: 1.05rem; color: #c4b5fd; margin-top: 1.25rem; margin-bottom: 0.6rem;">🔓 What Unlocks This?</h3>
          <div class="unlocks-grid">
            <div class="unlock-item">
              <strong style="color: #93c5fd;">⚡ Triggers:</strong> ${escape(unlocks.triggers || '')}
            </div>
            <div class="unlock-item gold">
              <strong style="color: #fbbf24;">⭐ Golden Rule:</strong> ${escape(unlocks.golden_rule || '')}
            </div>
            <div class="unlock-item watch">
              <strong style="color: #fca5a5;">⚠️ Watch Out:</strong> ${escape(unlocks.watch_out || '')}
            </div>
          </div>

          <div class="formula-badge">
            📐 ${escape(sDiscovery.rule_formula || data.target_grammar || '')}
          </div>
        </div>
      </div>
    </section>

    <!-- STAGE 3: CONTROLLED PRACTICE (MIXED, SHUFFLED, SAFE data-* CHECK HANDLERS) -->
    <section id="stage-3" class="slide-stage">
      <div class="deck-card">
        <span class="stage-pill">Stage 3 • Controlled Practice</span>
        <h2 class="stage-title">Choose, Complete &amp; Fix</h2>
        <p class="stage-desc">${practiceItems.length} focused items (${durationLabel} pace). Check your answer and compare the contrast note.</p>

        <div class="card-nav-header">
          <div class="stepper" id="s3-stepper">
            ${practiceItems.map((_, i) => `
              <button type="button" class="step-dot ${i === 0 ? 'active' : ''}" data-s3-jump="${i}">${i + 1}</button>
            `).join('')}
          </div>
          <button type="button" class="toggle-view-btn" id="btn-toggle-s3-view">View All at Once</button>
        </div>

        <div id="s3-cards-container">
          ${practiceItems.map((item, idx) => {
            const itemType = resolveItemType(item);
            const typeLabel = itemType === 'fix_sentence' ? 'Fix the Sentence' : (itemType === 'fill_gap' ? 'Fill the Gap' : 'Multiple Choice');
            const shuffledOptions = shuffleArray(item.options || []);
            const shuffledBank = shuffleArray((item.word_bank && item.word_bank.length) ? item.word_bank : (item.options || []));

            return `
            <div class="nav-card s3-card ${idx !== 0 ? 'card-hidden' : ''}" data-idx="${idx}" data-type="${itemType}">
              <div class="card-meta-row">
                <span class="card-counter">Item ${idx + 1} of ${practiceItems.length}</span>
                <span class="type-badge">${typeLabel}</span>
              </div>
              <div class="card-prompt">${escape(item.prompt)}</div>

              ${itemType === 'multiple_choice' ? `
                <div class="options-grid">
                  ${shuffledOptions.map(opt => `
                    <button type="button" class="option-btn" data-correct="${opt === item.correct_answer}">${escape(opt)}</button>
                  `).join('')}
                </div>
              ` : ''}

              ${itemType === 'fill_gap' ? `
                ${shuffledBank.length ? `
                  <div class="word-bank">
                    ${shuffledBank.map(w => `
                      <button type="button" class="bank-chip" data-target-id="s3-gap-${idx}" data-insert-text="${escape(w)}">${escape(w)}</button>
                    `).join('')}
                  </div>
                ` : ''}
                <div class="input-action-row" style="margin-bottom: 0.65rem;">
                  <input type="text" class="gap-input" id="s3-gap-${idx}" placeholder="Type or click a form from the bank...">
                  <button type="button" class="btn-check-inline" data-input-id="s3-gap-${idx}" data-fb-id="s3-fb-${idx}" data-expected="${escape(item.correct_answer)}" data-explanation="${escape(item.explanation || '')}">Check</button>
                </div>
                <div class="inline-feedback" id="s3-fb-${idx}"></div>
              ` : ''}

              ${itemType === 'fix_sentence' ? `
                ${item.buggy_sentence ? `<div class="buggy-box">✏️ <strong>Sentence to fix:</strong> "${escape(item.buggy_sentence)}"</div>` : ''}
                <div class="input-action-row" style="margin-bottom: 0.65rem;">
                  <input type="text" class="gap-input" id="s3-fix-${idx}" value="${escape(item.buggy_sentence || '')}" placeholder="Edit the sentence to fix the mistake...">
                  <button type="button" class="btn-check-inline" data-input-id="s3-fix-${idx}" data-fb-id="s3-fb-${idx}" data-expected="${escape(item.correct_answer)}" data-explanation="${escape(item.explanation || '')}">Check</button>
                </div>
                <div class="inline-feedback" id="s3-fb-${idx}"></div>
              ` : ''}

              <button type="button" class="reveal-ans-btn" data-reveal-id="ans-${idx}">👁️ Reveal Answer &amp; Contrast Note</button>
              <div class="ans-box" id="ans-${idx}">
                <strong>Best fit:</strong> ${escape(item.correct_answer)}<br>
                <span>${escape(item.explanation || '')}</span>
              </div>
            </div>
          `;
          }).join('')}
        </div>

        <div class="card-controls" id="s3-card-controls">
          <button type="button" class="card-nav-btn" id="s3-back-btn" disabled>← Earlier</button>
          <span style="font-size: 0.85rem; color: var(--muted); font-weight: 600;" id="s3-counter-label">Item 1 of ${practiceItems.length}</span>
          <button type="button" class="card-nav-btn" id="s3-forward-btn" ${practiceItems.length <= 1 ? 'disabled' : ''}>Continue →</button>
        </div>
      </div>
    </section>

    <!-- STAGE 4: GUIDED TURNS (RAW UNCONJUGATED CUES ONLY — NO SPOILED ANSWERS) -->
    <section id="stage-4" class="slide-stage">
      <div class="deck-card">
        <span class="stage-pill">Stage 4 • Guided Turns</span>
        <h2 class="stage-title">Build Your Own Response</h2>
        <p class="stage-desc">Listen to your teacher's cue and construct a natural 1–2 sentence reply from the raw cues below (conjugate the verbs and combine with the Toolkit yourself).</p>

        <div class="card-nav-header">
          <div class="stepper" id="s4-stepper">
            ${guidedTurns.map((_, i) => `
              <button type="button" class="step-dot ${i === 0 ? 'active' : ''}" data-s4-jump="${i}">${i + 1}</button>
            `).join('')}
          </div>
          <button type="button" class="toggle-view-btn" id="btn-toggle-s4-view">View All Turns</button>
        </div>

        <div id="s4-cards-container">
          ${guidedTurns.map((turn, idx) => {
            const cue = turn.teacher_cue || turn.context || '';
            const rawCues = Array.isArray(turn.raw_cues) && turn.raw_cues.length
              ? turn.raw_cues
              : [turn.student_goal || 'Build your reply from today\'s target pattern.'];
            const chips = (turn.suggested_toolkit && turn.suggested_toolkit.length)
              ? turn.suggested_toolkit
              : (turn.mandatory_keywords || []);
            return `
            <div class="nav-card s4-card ${idx !== 0 ? 'card-hidden' : ''}" data-idx="${idx}">
              <div class="card-meta-row">
                <span class="card-counter">Turn ${idx + 1} of ${guidedTurns.length}</span>
                ${turn.scenario_group ? `<span class="scenario-group-pill">${escape(turn.scenario_group)}</span>` : ''}
              </div>
              <div style="font-size: 1.05rem; font-weight: 700; color: #f8fafc; margin-bottom: 0.85rem;">${escape(turn.scenario_title || '')}</div>
              <div class="teacher-cue-box">
                <div style="font-size: 0.74rem; font-weight: 700; text-transform: uppercase; color: #93c5fd; margin-bottom: 0.3rem;">Teacher Cue</div>
                ${escape(cue)}
              </div>
              <div class="raw-cues-box">
                <div style="font-size: 0.74rem; font-weight: 700; text-transform: uppercase; color: #fbbf24; margin-bottom: 0.4rem;">Raw Cues (unconjugated — build your sentence)</div>
                <ul class="raw-cues-list">
                  ${rawCues.map(rc => `<li>${escape(rc)}</li>`).join('')}
                </ul>
              </div>
              ${chips.length ? `
                <div style="font-size: 0.78rem; color: var(--muted); margin-bottom: 0.3rem;">Toolkit expressions to weave in:</div>
                <div class="keywords-badge">
                  ${chips.map(kw => `<span class="kw-tag">${escape(kw)}</span>`).join('')}
                </div>
              ` : ''}
            </div>
          `;
          }).join('')}
        </div>

        <div class="card-controls" id="s4-card-controls">
          <button type="button" class="card-nav-btn" id="s4-back-btn" disabled>← Earlier</button>
          <span style="font-size: 0.85rem; color: var(--muted); font-weight: 600;" id="s4-counter-label">Turn 1 of ${guidedTurns.length}</span>
          <button type="button" class="card-nav-btn" id="s4-forward-btn" ${guidedTurns.length <= 1 ? 'disabled' : ''}>Continue →</button>
        </div>
      </div>
    </section>

    <!-- STAGE 5: OPEN TALK + LIVE CHECKLIST (NO TEACHER DEBRIEF) -->
    <section id="stage-5" class="slide-stage">
      <div class="deck-card">
        <span class="stage-pill">Stage 5 • Open Talk (${durationLabel})</span>
        <h2 class="stage-title">Real-Life Conversation</h2>

        <div class="open-talk-layout">
          <div>
            <div class="case-box">
              ${escape(openTalk.real_life_scenario || '')}
            </div>
            <h3 style="font-size: 1.05rem; font-weight: 700; color: #93c5fd; margin-bottom: 0.75rem;">Conversation Triggers:</h3>
            ${(openTalk.discussion_tasks || []).map((t, i) => `
              <div class="trigger-card">
                <strong style="color: #93c5fd;">${i + 1}.</strong> ${escape(t)}
              </div>
            `).join('')}
          </div>

          <div class="checklist-panel">
            <div class="checklist-header">
              <h3 style="font-size: 1rem; font-weight: 700; color: #c4b5fd;">✅ Live Speaking Checklist</h3>
              <span class="checklist-progress" id="checklist-progress">0 / ${checklistItems.length} used</span>
            </div>
            <p style="font-size: 0.82rem; color: var(--muted); margin-bottom: 0.85rem;">
              Check off patterns and expressions as you use them naturally:
            </p>
            <div id="speaking-checklist">
              ${checklistItems.map((item, idx) => `
                <label class="check-item" id="chk-row-${idx}">
                  <input type="checkbox" data-chk-idx="${idx}">
                  <span>${escape(item)}</span>
                </label>
              `).join('')}
            </div>

            ${knownVocabSupport.length ? `
              <div class="recycled-box">
                <div style="font-size: 0.74rem; font-weight: 700; text-transform: uppercase; color: var(--muted); margin-bottom: 0.35rem;">Optional Recycled Expressions (from past lessons)</div>
                <div>
                  ${knownVocabSupport.map(expr => `<span class="recycled-chip">${escape(expr)}</span>`).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    </section>

    <!-- OPTIONAL LISTENING -->
    ${listening ? `
    <section id="stage-listening" class="slide-stage">
      <div class="deck-card">
        <span class="stage-pill">Optional Module • Expressive Dialogue</span>
        <h2 class="stage-title">${escape(listening.title || 'Micro-Dialogue')}</h2>
        <p style="color: var(--muted); font-size: 0.92rem; margin-bottom: 1rem;">${escape(listening.context || '')}</p>
        <div class="dialogue-box">
          ${(listening.dialogue_lines || []).map(l => `
            <div class="dialogue-row">
              <span class="speaker-name">${escape(l.speaker)}</span>
              <span class="emotion-cue">${escape(l.emotion || '')}</span>
              <span>"${escape(l.text)}"</span>
            </div>
          `).join('')}
        </div>
        <div style="margin-top: 1.25rem;">
          <h4 style="color: #93c5fd; font-size: 0.95rem; margin-bottom: 0.45rem;">Follow-up Discussion:</h4>
          <ul style="padding-left: 1.35rem; font-size: 0.92rem; color: var(--muted); line-height: 1.65;">
            ${(listening.follow_up_questions || []).map(q => `<li>${escape(q)}</li>`).join('')}
          </ul>
        </div>
      </div>
    </section>
    ` : ''}
  </main>

  <script>
    // ==========================================
    // NATIVE ELT LIVE INTEGRATION API (window)
    // ==========================================
    const stages = Array.from(document.querySelectorAll('.slide-stage'));
    const tabBtns = Array.from(document.querySelectorAll('.tab-btn'));

    window.currentSlide = 1;

    window.show = function(indexBase0) {
      const idx = Math.max(0, Math.min(stages.length - 1, Number(indexBase0) || 0));
      stages.forEach((s, i) => s.classList.toggle('active', i === idx));
      tabBtns.forEach((b, i) => b.classList.toggle('active', i === idx));
      window.currentSlide = idx + 1;
      const counterEl = document.getElementById('counter');
      if (counterEl) {
        counterEl.textContent = window.currentSlide + ' / ' + stages.length;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.goToSlide = function(numBase1) {
      window.show((Number(numBase1) || 1) - 1);
    };

    window.next = function() {
      if (window.currentSlide < stages.length) {
        window.show(window.currentSlide);
      }
    };

    window.prev = function() {
      if (window.currentSlide > 1) {
        window.show(window.currentSlide - 2);
      }
    };

    tabBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => window.show(idx));
    });

    window.show(0);

    // ==========================================
    // STAGE 2: REVEAL PATTERN & WHAT UNLOCKS THIS
    // ==========================================
    const btnToggleTakeaway = document.getElementById('btn-toggle-takeaway');
    if (btnToggleTakeaway) {
      btnToggleTakeaway.addEventListener('click', () => {
        const box = document.getElementById('box-takeaway');
        if (!box) return;
        const isOpen = box.style.display === 'block';
        box.style.display = isOpen ? 'none' : 'block';
        btnToggleTakeaway.innerHTML = isOpen
          ? '💡 Show Pattern &amp; What Unlocks This?'
          : '🙈 Hide Pattern &amp; What Unlocks This?';
      });
    }

    // ==========================================
    // SAFE DATA-ATTRIBUTE HANDLERS FOR ALL CHECK & WORD BANK BUTTONS
    // ==========================================
    const activeInputs = {};
    document.querySelectorAll('.gap-input[data-scope]').forEach(inp => {
      inp.addEventListener('focus', () => {
        activeInputs[inp.dataset.scope] = inp;
      });
    });

    document.querySelectorAll('.bank-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const text = chip.dataset.insertText || chip.textContent || '';
        const targetId = chip.dataset.targetId;
        const scope = chip.dataset.scope;
        let target = null;
        if (targetId) {
          target = document.getElementById(targetId);
        } else if (scope) {
          target = activeInputs[scope] || document.querySelector('.' + scope + '-input');
        }
        if (target) {
          target.value = text;
          target.focus();
        }
      });
    });

    function normalizeAnswer(str) {
      return String(str || '')
        .trim()
        .toLowerCase()
        .replace(/[“”"'.,!?;:]/g, '')
        .replace(/\s+/g, ' ');
    }

    document.querySelectorAll('.btn-check-inline').forEach(btn => {
      btn.addEventListener('click', () => {
        const inputEl = document.getElementById(btn.dataset.inputId);
        const fbEl = document.getElementById(btn.dataset.fbId);
        if (!inputEl || !fbEl) return;

        const expected = btn.dataset.expected || '';
        const explanation = btn.dataset.explanation || '';
        const isRight = normalizeAnswer(inputEl.value) === normalizeAnswer(expected);

        fbEl.style.display = 'block';
        fbEl.textContent = '';

        const statusStrong = document.createElement('strong');
        if (isRight) {
          fbEl.style.background = 'rgba(16, 185, 129, 0.16)';
          fbEl.style.color = '#6ee7b7';
          statusStrong.textContent = '✔ Correct! ';
          fbEl.appendChild(statusStrong);
        } else {
          fbEl.style.background = 'rgba(239, 68, 68, 0.16)';
          fbEl.style.color = '#fca5a5';
          fbEl.appendChild(document.createTextNode('✘ Best fit: '));
          statusStrong.textContent = expected;
          fbEl.appendChild(statusStrong);
          fbEl.appendChild(document.createTextNode('. '));
        }

        if (explanation) {
          const em = document.createElement('em');
          em.textContent = explanation;
          fbEl.appendChild(em);
        }
      });
    });

    // ==========================================
    // STAGE 3: CONTROLLED PRACTICE CARDS
    // ==========================================
    let currentPracticeIdx = 0;
    let practiceViewAll = false;
    const s3Cards = Array.from(document.querySelectorAll('.s3-card'));
    const s3Dots = Array.from(document.querySelectorAll('#s3-stepper .step-dot'));

    function updatePracticeUI() {
      const controls = document.getElementById('s3-card-controls');
      if (practiceViewAll) {
        s3Cards.forEach(c => c.classList.remove('card-hidden'));
        if (controls) controls.style.display = 'none';
        s3Dots.forEach(d => d.classList.remove('active'));
      } else {
        if (controls) controls.style.display = 'flex';
        s3Cards.forEach((c, i) => c.classList.toggle('card-hidden', i !== currentPracticeIdx));
        s3Dots.forEach((d, i) => d.classList.toggle('active', i === currentPracticeIdx));
        const backBtn = document.getElementById('s3-back-btn');
        const fwdBtn = document.getElementById('s3-forward-btn');
        const lbl = document.getElementById('s3-counter-label');
        if (backBtn) backBtn.disabled = currentPracticeIdx === 0;
        if (fwdBtn) fwdBtn.disabled = currentPracticeIdx >= s3Cards.length - 1;
        if (lbl) lbl.textContent = 'Item ' + (currentPracticeIdx + 1) + ' of ' + s3Cards.length;
      }
    }

    s3Dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        currentPracticeIdx = idx;
        if (practiceViewAll) {
          practiceViewAll = false;
          document.getElementById('btn-toggle-s3-view').textContent = 'View All at Once';
        }
        updatePracticeUI();
      });
    });
    const s3Back = document.getElementById('s3-back-btn');
    const s3Fwd = document.getElementById('s3-forward-btn');
    const s3Toggle = document.getElementById('btn-toggle-s3-view');
    if (s3Back) s3Back.addEventListener('click', () => { if (currentPracticeIdx > 0) { currentPracticeIdx--; updatePracticeUI(); } });
    if (s3Fwd) s3Fwd.addEventListener('click', () => { if (currentPracticeIdx < s3Cards.length - 1) { currentPracticeIdx++; updatePracticeUI(); } });
    if (s3Toggle) s3Toggle.addEventListener('click', () => {
      practiceViewAll = !practiceViewAll;
      s3Toggle.textContent = practiceViewAll ? 'Card by Card View' : 'View All at Once';
      updatePracticeUI();
    });

    // ==========================================
    // STAGE 4: GUIDED TURNS CARDS
    // ==========================================
    let currentTurnIdx = 0;
    let turnViewAll = false;
    const s4Cards = Array.from(document.querySelectorAll('.s4-card'));
    const s4Dots = Array.from(document.querySelectorAll('#s4-stepper .step-dot'));

    function updateTurnUI() {
      const controls = document.getElementById('s4-card-controls');
      if (turnViewAll) {
        s4Cards.forEach(c => c.classList.remove('card-hidden'));
        if (controls) controls.style.display = 'none';
        s4Dots.forEach(d => d.classList.remove('active'));
      } else {
        if (controls) controls.style.display = 'flex';
        s4Cards.forEach((c, i) => c.classList.toggle('card-hidden', i !== currentTurnIdx));
        s4Dots.forEach((d, i) => d.classList.toggle('active', i === currentTurnIdx));
        const backBtn = document.getElementById('s4-back-btn');
        const fwdBtn = document.getElementById('s4-forward-btn');
        const lbl = document.getElementById('s4-counter-label');
        if (backBtn) backBtn.disabled = currentTurnIdx === 0;
        if (fwdBtn) fwdBtn.disabled = currentTurnIdx >= s4Cards.length - 1;
        if (lbl) lbl.textContent = 'Turn ' + (currentTurnIdx + 1) + ' of ' + s4Cards.length;
      }
    }

    s4Dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        currentTurnIdx = idx;
        if (turnViewAll) {
          turnViewAll = false;
          document.getElementById('btn-toggle-s4-view').textContent = 'View All Turns';
        }
        updateTurnUI();
      });
    });
    const s4Back = document.getElementById('s4-back-btn');
    const s4Fwd = document.getElementById('s4-forward-btn');
    const s4Toggle = document.getElementById('btn-toggle-s4-view');
    if (s4Back) s4Back.addEventListener('click', () => { if (currentTurnIdx > 0) { currentTurnIdx--; updateTurnUI(); } });
    if (s4Fwd) s4Fwd.addEventListener('click', () => { if (currentTurnIdx < s4Cards.length - 1) { currentTurnIdx++; updateTurnUI(); } });
    if (s4Toggle) s4Toggle.addEventListener('click', () => {
      turnViewAll = !turnViewAll;
      s4Toggle.textContent = turnViewAll ? 'Turn by Turn View' : 'View All Turns';
      updateTurnUI();
    });

    // Interactive Multiple Choice & Answer Reveal
    document.querySelectorAll('.option-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const isCorrect = btn.dataset.correct === 'true';
        btn.classList.add(isCorrect ? 'correct' : 'wrong');
      });
    });

    document.querySelectorAll('.reveal-ans-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const el = document.getElementById(btn.dataset.revealId);
        if (el) el.style.display = el.style.display === 'block' ? 'none' : 'block';
      });
    });

    // ==========================================
    // STAGE 5: INTERACTIVE SPEAKING CHECKLIST
    // ==========================================
    document.querySelectorAll('#speaking-checklist input[type="checkbox"]').forEach(chk => {
      chk.addEventListener('change', () => {
        const row = document.getElementById('chk-row-' + chk.dataset.chkIdx);
        if (row) row.classList.toggle('checked', chk.checked);
        const total = document.querySelectorAll('#speaking-checklist input[type="checkbox"]').length;
        const checkedCount = document.querySelectorAll('#speaking-checklist input[type="checkbox"]:checked').length;
        const progEl = document.getElementById('checklist-progress');
        if (progEl) progEl.textContent = checkedCount + ' / ' + total + ' used';
      });
    });
  </script>
</body>
</html>`;
}

/**
 * Plantilla de tarea interactiva todo-en-uno con variedad de ítems y opciones barajadas (homework.html)
 */
function generateHomeworkHtml(data) {
  const sum = data.summary || {};
  const sDiscovery = data.stage1_discovery || {};
  const hwExercises = (data.homework_exercises || []).slice(0, 6);
  const oralPrompts = data.oral_prompts || [];
  const toolkit = (data.stage2_context_toolkit?.speaking_toolkit && data.stage2_context_toolkit.speaking_toolkit.length)
    ? data.stage2_context_toolkit.speaking_toolkit
    : (sum.vocabulary_list || []);
  const groupedToolkit = groupToolkit(toolkit.slice(0, 8));
  const durationLabel = `${Number(data.duration) === 90 ? 90 : 60} min`;

  const unlocks = sum.what_unlocks_this || sDiscovery.what_unlocks_this || {
    triggers: 'Use when you need this exact nuance in everyday or workplace speech.',
    golden_rule: 'Keep the pattern clean and stick to the core structure.',
    watch_out: 'Avoid adding extra helper words or mixing unrelated tenses.'
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escape(data.milestone_id || 'ELT')} — Interactive Homework &amp; Summary</title>
  <style>
    :root {
      --bg: #0b1120;
      --card-bg: #1e293b;
      --card-inner: #0f172a;
      --primary: #3b82f6;
      --accent: #8b5cf6;
      --text: #f8fafc;
      --muted: #94a3b8;
      --success: #10b981;
      --warning: #f59e0b;
      --danger: #ef4444;
      --border: #334155;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background: var(--bg); color: var(--text); padding: 2.5rem 1.5rem; line-height: 1.65; }
    .container { max-width: 980px; margin: 0 auto; display: flex; flex-direction: column; gap: 2rem; }

    .header-card { background: linear-gradient(135deg, #1e293b, #283548); border: 1px solid var(--border); border-radius: 16px; padding: 1.85rem 2.25rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1.25rem; box-shadow: 0 10px 25px rgba(0,0,0,0.3); }
    .badge-m { font-size: 0.85rem; font-weight: 700; background: var(--primary); color: white; padding: 0.25rem 0.65rem; border-radius: 6px; }
    .badge-level { font-size: 0.8rem; font-weight: 600; background: rgba(139, 92, 246, 0.2); color: #c4b5fd; border: 1px solid var(--accent); padding: 0.2rem 0.55rem; border-radius: 6px; }
    .badge-dur { font-size: 0.78rem; font-weight: 700; background: rgba(16, 185, 129, 0.16); color: #6ee7b7; border: 1px solid rgba(16, 185, 129, 0.35); padding: 0.2rem 0.55rem; border-radius: 6px; }

    .section-card { background: var(--card-bg); border: 1px solid var(--border); border-radius: 16px; padding: 2rem 2.25rem; box-shadow: 0 8px 20px rgba(0,0,0,0.25); }
    .section-title { font-size: 1.35rem; font-weight: 800; margin-bottom: 1.25rem; display: flex; align-items: center; gap: 0.6rem; color: var(--text); }

    .rule-box { background: rgba(59, 130, 246, 0.1); border-left: 4px solid var(--primary); padding: 1.15rem 1.35rem; border-radius: 8px; margin-bottom: 1.25rem; font-size: 1.02rem; line-height: 1.65; }
    .diagram-flow { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 0.65rem; margin: 1.15rem 0 1.35rem; padding: 1rem; background: rgba(15, 23, 42, 0.65); border: 1px dashed rgba(139, 92, 246, 0.45); border-radius: 10px; }
    .diagram-node { background: var(--card-bg); border: 1px solid var(--primary); border-radius: 9px; padding: 0.6rem 0.95rem; display: flex; flex-direction: column; align-items: center; text-align: center; min-width: 145px; }
    .diagram-step-label { font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #93c5fd; margin-bottom: 0.2rem; }
    .diagram-step-text { font-size: 0.93rem; font-weight: 700; color: #f8fafc; }
    .diagram-arrow { font-size: 1.2rem; font-weight: 800; color: #a78bfa; }

    .unlocks-grid { display: grid; grid-template-columns: 1fr; gap: 0.85rem; margin-bottom: 1.25rem; }
    .unlock-item { background: var(--card-inner); padding: 0.95rem 1.25rem; border-radius: 8px; border-left: 4px solid var(--primary); font-size: 0.95rem; line-height: 1.55; }
    .unlock-item.gold { border-left-color: #fbbf24; }
    .unlock-item.watch { border-left-color: #f87171; }
    .mistake-box { background: rgba(239, 68, 68, 0.1); border-left: 4px solid var(--danger); padding: 0.95rem 1.25rem; border-radius: 8px; margin-top: 1rem; font-size: 0.94rem; color: #fca5a5; }

    .toolkit-group { margin-top: 1.15rem; }
    .toolkit-group-title { font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #93c5fd; margin-bottom: 0.65rem; }
    .vocab-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(265px, 1fr)); gap: 1rem; }
    .vocab-card { background: var(--card-inner); border: 1px solid var(--border); border-radius: 10px; padding: 1.1rem 1.2rem; display: flex; flex-direction: column; gap: 0.38rem; }
    .vocab-term { font-size: 1.04rem; font-weight: 700; color: #bfdbfe; }
    .vocab-meaning { font-size: 0.9rem; color: #cbd5e1; }
    .vocab-example { font-size: 0.88rem; color: #94a3b8; font-style: italic; border-top: 1px solid rgba(51, 65, 85, 0.6); padding-top: 0.4rem; margin-top: 0.2rem; }

    .quiz-item { background: var(--card-inner); border: 1px solid var(--border); border-radius: 10px; padding: 1.25rem; margin-bottom: 1.15rem; }
    .quiz-header-row { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; margin-bottom: 0.6rem; flex-wrap: wrap; }
    .type-badge { font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; padding: 0.18rem 0.55rem; border-radius: 5px; background: rgba(139, 92, 246, 0.18); color: #d8b4fe; border: 1px solid rgba(139, 92, 246, 0.35); }
    .quiz-prompt { font-size: 1.02rem; font-weight: 600; margin-bottom: 0.85rem; color: #f8fafc; }
    .quiz-options { display: flex; flex-direction: column; gap: 0.5rem; }
    .quiz-label { display: flex; align-items: center; gap: 0.75rem; background: var(--card-bg); border: 1px solid var(--border); padding: 0.68rem 0.95rem; border-radius: 8px; font-size: 0.94rem; cursor: pointer; transition: all 0.2s; }
    .quiz-label:hover { border-color: var(--primary); background: rgba(59, 130, 246, 0.08); }
    .word-bank { display: flex; flex-wrap: wrap; gap: 0.45rem; margin-bottom: 0.75rem; }
    .bank-chip { background: rgba(59, 130, 246, 0.16); border: 1px solid rgba(59, 130, 246, 0.4); color: #bfdbfe; font-size: 0.8rem; font-weight: 600; padding: 0.25rem 0.65rem; border-radius: 999px; cursor: pointer; }
    .bank-chip:hover { background: var(--primary); color: white; border-color: var(--primary); }
    .buggy-box { background: rgba(239, 68, 68, 0.1); border-left: 4px solid var(--danger); color: #fecaca; padding: 0.75rem 1rem; border-radius: 7px; margin-bottom: 0.75rem; font-size: 0.95rem; }
    .hw-text-input { width: 100%; background: var(--card-bg); border: 1px solid var(--border); color: var(--text); padding: 0.65rem 0.9rem; border-radius: 8px; font-size: 0.94rem; }
    .hw-text-input:focus { outline: none; border-color: var(--primary); box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.25); }
    .feedback-note { margin-top: 0.65rem; font-size: 0.88rem; display: none; padding: 0.6rem 0.9rem; border-radius: 6px; line-height: 1.5; }

    .btn-check-all { background: linear-gradient(135deg, var(--primary), var(--accent)); color: white; border: none; padding: 0.85rem 1.85rem; font-size: 1rem; font-weight: 700; border-radius: 9px; cursor: pointer; margin-top: 0.75rem; transition: all 0.2s; }
    .btn-check-all:hover { transform: translateY(-1px); box-shadow: 0 4px 15px rgba(59, 130, 246, 0.4); }
    .score-banner { display: none; margin-top: 1.25rem; padding: 1.1rem; border-radius: 10px; font-weight: 700; font-size: 1.1rem; text-align: center; }

    .speaking-card { background: linear-gradient(135deg, rgba(139, 92, 246, 0.12), rgba(30, 41, 59, 0.95)); border: 1px solid rgba(139, 92, 246, 0.4); border-radius: 16px; padding: 2rem 2.25rem; box-shadow: 0 8px 20px rgba(0,0,0,0.25); }
    .prompt-box { background: var(--card-inner); border-left: 4px solid var(--accent); padding: 1rem 1.25rem; border-radius: 8px; margin-bottom: 0.85rem; font-size: 1rem; color: #f1f5f9; line-height: 1.55; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header-card">
      <div>
        <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.4rem;">
          <span class="badge-m">${escape(data.milestone_id || 'ELT')}</span>
          <span class="badge-level">${escape(data.cefr_level || 'CEFR')}</span>
          <span class="badge-dur">${durationLabel}</span>
        </div>
        <h1 style="font-size: 1.55rem; font-weight: 800; color: #f8fafc; margin-bottom: 0.25rem;">
          ${escape(data.lesson_title || 'Consolidation & Homework')}
        </h1>
        ${data.subtitle ? `<p style="font-size: 0.94rem; color: #cbd5e1; margin-bottom: 0.35rem;">${escape(data.subtitle)}</p>` : ''}
        <p style="font-size: 0.85rem; color: var(--muted);">Assigned to: <strong>${escape(data.student_name || 'Student')}</strong></p>
      </div>
      <div style="text-align: right; font-size: 0.82rem; color: var(--muted);">
        Interactive Self-Contained Pack<br>
        <em>No login or extra tools required</em>
      </div>
    </div>

    <div class="section-card">
      <h2 class="section-title">⚡ 1. Quick Summary &amp; What Unlocks This?</h2>
      <div class="rule-box">
        <strong style="color: #93c5fd;">Core Takeaway:</strong><br>
        ${escape(sum.grammar_rule_30s || data.target_grammar || '')}
      </div>

      ${renderPatternDiagram(sDiscovery.pattern_diagram)}

      <div class="unlocks-grid">
        <div class="unlock-item"><strong style="color: #93c5fd;">⚡ Triggers:</strong> ${escape(unlocks.triggers || '')}</div>
        <div class="unlock-item gold"><strong style="color: #fbbf24;">⭐ Golden Rule:</strong> ${escape(unlocks.golden_rule || '')}</div>
        <div class="unlock-item watch"><strong style="color: #fca5a5;">⚠️ Watch Out:</strong> ${escape(unlocks.watch_out || '')}</div>
      </div>

      <div style="margin-bottom: 0.75rem; font-size: 0.96rem;">
        <strong style="color: #93c5fd;">Model Examples:</strong>
        <ul style="padding-left: 1.35rem; margin-top: 0.4rem; color: #cbd5e1; line-height: 1.65;">
          ${(sum.real_examples || []).map(ex => `<li>${escape(ex)}</li>`).join('')}
        </ul>
      </div>

      ${sum.common_mistake_avoid ? `
      <div class="mistake-box">
        <strong>⚠️ Common Mistake to Avoid:</strong> ${escape(sum.common_mistake_avoid)}
      </div>
      ` : ''}
    </div>

    <div class="section-card">
      <h2 class="section-title">🧰 2. Speaking Toolkit</h2>
      <p style="font-size: 0.92rem; color: var(--muted); margin-bottom: 0.75rem;">
        High-value expressions grouped by function so you can reuse them naturally:
      </p>
      ${groupedToolkit.map(([groupName, items]) => `
        <div class="toolkit-group">
          <div class="toolkit-group-title">${escape(groupName)}</div>
          <div class="vocab-grid">
            ${items.map(v => `
              <div class="vocab-card">
                <span class="vocab-term">${escape(v.term || '')}</span>
                <span class="vocab-meaning">${escape(v.meaning || '')}</span>
                <span class="vocab-example">"${escape(v.example || '')}"</span>
              </div>
            `).join('')}
          </div>
        </div>
      `).join('')}
    </div>

    <div class="section-card">
      <h2 class="section-title">✍️ 3. Interactive Self-Checking Practice</h2>
      <p style="font-size: 0.92rem; color: var(--muted); margin-bottom: 1.25rem;">
        Complete the mixed items below. Click "Check My Answers" for your score and contrast notes.
      </p>

      <form id="hw-form">
        ${hwExercises.map((ex, idx) => {
          const itemType = resolveItemType(ex);
          const typeLabel = itemType === 'fix_sentence' ? 'Fix the Sentence' : (itemType === 'fill_gap' ? 'Fill the Gap' : 'Multiple Choice');
          const shuffledOptions = shuffleArray(ex.options || []);
          const shuffledBank = shuffleArray((ex.word_bank && ex.word_bank.length) ? ex.word_bank : (ex.options || []));

          return `
          <div class="quiz-item" data-id="${idx}" data-type="${itemType}" data-correct="${escape(ex.correct_answer)}" data-explanation="${escape(ex.explanation || '')}">
            <div class="quiz-header-row">
              <span style="font-size: 0.8rem; font-weight: 700; color: #93c5fd;">Item ${idx + 1}</span>
              <span class="type-badge">${typeLabel}</span>
            </div>
            <div class="quiz-prompt">${escape(ex.prompt)}</div>

            ${itemType === 'multiple_choice' ? `
              <div class="quiz-options">
                ${shuffledOptions.map(opt => `
                  <label class="quiz-label">
                    <input type="radio" name="q_${idx}" value="${escape(opt)}">
                    <span>${escape(opt)}</span>
                  </label>
                `).join('')}
              </div>
            ` : ''}

            ${itemType === 'fill_gap' ? `
              ${shuffledBank.length ? `
                <div class="word-bank">
                  ${shuffledBank.map(w => `
                    <button type="button" class="bank-chip" data-hw-target="hw_input_${idx}" data-insert-text="${escape(w)}">${escape(w)}</button>
                  `).join('')}
                </div>
              ` : ''}
              <input type="text" class="hw-text-input" id="hw_input_${idx}" placeholder="Type or click a form from the bank...">
            ` : ''}

            ${itemType === 'fix_sentence' ? `
              ${ex.buggy_sentence ? `<div class="buggy-box">✏️ <strong>Fix this sentence:</strong> "${escape(ex.buggy_sentence)}"</div>` : ''}
              <input type="text" class="hw-text-input" id="hw_input_${idx}" value="${escape(ex.buggy_sentence || '')}" placeholder="Edit the sentence to fix the mistake...">
            ` : ''}

            <div class="feedback-note" id="feedback_${idx}"></div>
          </div>
        `;
        }).join('')}

        <button type="button" class="btn-check-all" id="btn-grade">Check My Answers</button>
      </form>

      <div class="score-banner" id="score-banner"></div>

      ${data.homework_production_prompt ? `
      <div style="margin-top: 1.75rem; background: rgba(15, 23, 42, 0.85); border: 1px solid rgba(245, 158, 11, 0.35); padding: 1.35rem; border-radius: 10px;">
        <h4 style="color: #fbbf24; font-size: 1rem; margin-bottom: 0.4rem;">🎙️ Real-World Application Challenge:</h4>
        <p style="font-size: 0.96rem; color: #f1f5f9; line-height: 1.6;">${escape(data.homework_production_prompt)}</p>
      </div>
      ` : ''}
    </div>

    <div class="speaking-card">
      <h2 style="font-size: 1.3rem; font-weight: 700; color: #d8b4fe; margin-bottom: 0.5rem;">🗣️ 4. Speaking Bank Prompts (Keep Handy)</h2>
      <p style="font-size: 0.92rem; color: var(--muted); margin-bottom: 1.25rem;">
        These questions are saved in your Speaking Bank. Practice answering them out loud before your next oral review:
      </p>
      ${oralPrompts.map((prompt, i) => `
        <div class="prompt-box"><strong>Question ${i + 1}:</strong> "${escape(prompt)}"</div>
      `).join('')}
    </div>
  </div>

  <script>
    document.querySelectorAll('.bank-chip[data-hw-target]').forEach(chip => {
      chip.addEventListener('click', () => {
        const el = document.getElementById(chip.dataset.hwTarget);
        if (el) {
          el.value = chip.dataset.insertText || chip.textContent || '';
          el.focus();
        }
      });
    });

    function normalizeAns(str) {
      return String(str || '')
        .trim()
        .toLowerCase()
        .replace(/[“”"'.,!?;:]/g, '')
        .replace(/\s+/g, ' ');
    }

    document.getElementById('btn-grade').addEventListener('click', () => {
      const items = document.querySelectorAll('.quiz-item');
      let score = 0;

      items.forEach(item => {
        const idx = item.dataset.id;
        const type = item.dataset.type || 'multiple_choice';
        const correct = item.dataset.correct || '';
        const explanation = item.dataset.explanation || '';
        const feedbackEl = document.getElementById('feedback_' + idx);

        let userVal = '';
        if (type === 'multiple_choice') {
          const selected = item.querySelector('input[name="q_' + idx + '"]:checked');
          userVal = selected ? selected.value : '';
        } else {
          const inputEl = document.getElementById('hw_input_' + idx);
          userVal = inputEl ? inputEl.value : '';
        }

        const isCorrect = type === 'multiple_choice'
          ? (userVal === correct)
          : (normalizeAns(userVal) === normalizeAns(correct));

        feedbackEl.style.display = 'block';
        feedbackEl.textContent = '';

        const strong = document.createElement('strong');
        if (isCorrect) {
          score++;
          feedbackEl.style.background = 'rgba(16, 185, 129, 0.15)';
          feedbackEl.style.color = '#6ee7b7';
          strong.textContent = '✔ Correct! ';
          feedbackEl.appendChild(strong);
        } else {
          feedbackEl.style.background = 'rgba(239, 68, 68, 0.15)';
          feedbackEl.style.color = '#fca5a5';
          feedbackEl.appendChild(document.createTextNode('✘ Best fit: '));
          strong.textContent = correct;
          feedbackEl.appendChild(strong);
          feedbackEl.appendChild(document.createTextNode('. '));
        }
        if (explanation) {
          const em = document.createElement('em');
          em.textContent = explanation;
          feedbackEl.appendChild(em);
        }
      });

      const banner = document.getElementById('score-banner');
      banner.style.display = 'block';
      const pct = Math.round((score / (items.length || 1)) * 100);
      if (pct >= 75) {
        banner.style.background = 'rgba(16, 185, 129, 0.2)';
        banner.style.color = '#6ee7b7';
        banner.textContent = '🎉 Great job! ' + score + ' / ' + items.length + ' correct (' + pct + '%)';
      } else {
        banner.style.background = 'rgba(245, 158, 11, 0.2)';
        banner.style.color = '#fde68a';
        banner.textContent = 'Keep practicing: ' + score + ' / ' + items.length + ' correct (' + pct + '%). Review the contrast notes above.';
      }
    });
  </script>
</body>
</html>`;
}

function escape(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

module.exports = {
  compileLessonBundle
};
