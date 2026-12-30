const fs = require('fs');
const path = require('path');

function getBundlesDir() {
  const dir = process.env.OUTPUT_DIR
    ? path.join(path.resolve(process.env.OUTPUT_DIR), 'bundles')
    : path.join(__dirname, '..', 'data', 'bundles');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

/**
 * Compila y guarda los 3 archivos del lesson_bundle:
 * 1. presentation.html (interactivo de 5 etapas para ELT Live, sin teacher_notes)
 * 2. homework.html (autocontenido todo-en-uno para el alumno)
 * 3. metadata.json (contrato técnico estandarizado)
 */
function compileLessonBundle(lessonData) {
  const lessonId = lessonData.lesson_id || `lesson_${Date.now()}`;
  const targetDir = path.join(getBundlesDir(), lessonId);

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

  // 4. Guardar borrador completo (lesson_draft.json) para poder reabrir en el editor por etapas
  const draftPath = path.join(targetDir, 'lesson_draft.json');
  fs.writeFileSync(draftPath, JSON.stringify({ ...lessonData, lesson_id: lessonId }, null, 2), 'utf-8');

  return {
    lesson_id: lessonId,
    target_dir: targetDir,
    presentation_path: presentationPath,
    homework_path: homeworkPath,
    metadata_path: metadataPath,
    draft_path: draftPath,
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
 * Fisher–Yates con guardia anti-alineación (desarreglo):
 * Garantiza que para >= 2 elementos ningún índice i comparta el mismo id que refArr[i].
 * Si hay exactamente 2 elementos, quedan obligatoriamente cruzados [1, 0].
 */
function derangeAgainst(arr, refArr = [], getId = (item) => item?.id) {
  if (!Array.isArray(arr) || arr.length < 2) return Array.isArray(arr) ? [...arr] : [];
  const n = arr.length;
  const refIds = refArr.map(getId);

  if (n === 2) {
    const first = arr.find(x => getId(x) !== refIds[0]);
    const second = arr.find(x => x !== first && getId(x) !== refIds[1]);
    if (first && second) return [first, second];
    return [arr[1], arr[0]];
  }

  for (let attempt = 0; attempt < 32; attempt++) {
    const candidate = shuffleArray(arr);
    let hasAlignment = false;
    for (let i = 0; i < n; i++) {
      if (getId(candidate[i]) === refIds[i]) {
        hasAlignment = true;
        break;
      }
    }
    if (!hasAlignment) return candidate;
  }

  // Fallback garantizado: algoritmo de Sattolo (ciclo único sin puntos fijos)
  const base = refArr.length === n ? [...refArr] : [...arr];
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * i);
    [base[i], base[j]] = [base[j], base[i]];
  }
  return base;
}

/**
 * Escapa HTML y aplica resaltado visual suave a fragmentos entre **dobles asteriscos**
 */
function formatHighlight(str) {
  const safe = escape(str || '');
  return safe.replace(/\*\*(.+?)\*\*/g, '<mark class="hl">$1</mark>');
}

/**
 * En Stage 1 (lectura/diálogo), resalta con <mark class="hl"> ÚNICAMENTE expresiones
 * exactas presentes en target_vocab (evitando marcar variantes o palabras ajenas).
 */
function formatVocabHighlight(str, allowedTerms) {
  const safe = escape(str || '');
  if (!Array.isArray(allowedTerms) || !allowedTerms.length) {
    return formatHighlight(str);
  }
  const allowedSet = new Set(
    allowedTerms
      .map(t => escape(String(t || '').trim()).toLowerCase())
      .filter(Boolean)
  );
  return safe.replace(/\*\*(.+?)\*\*/g, (_, inner) => {
    const norm = String(inner || '').trim().toLowerCase();
    return allowedSet.has(norm) ? `<mark class="hl">${inner}</mark>` : inner;
  });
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
 * Genera iniciales y color determinístico para avatares de hablantes en diálogos
 */
function getSpeakerVisual(speakerName, speakerIndexMap) {
  const clean = String(speakerName || 'Speaker').trim();
  const key = clean.toLowerCase();
  if (!speakerIndexMap.has(key)) {
    speakerIndexMap.set(key, speakerIndexMap.size);
  }
  const palette = [
    { bg: 'rgba(59, 130, 246, 0.22)', border: '#60a5fa', text: '#bfdbfe' },
    { bg: 'rgba(16, 185, 129, 0.22)', border: '#34d399', text: '#a7f3d0' },
    { bg: 'rgba(139, 92, 246, 0.22)', border: '#a78bfa', text: '#ddd6fe' },
    { bg: 'rgba(245, 158, 11, 0.22)', border: '#fbbf24', text: '#fde68a' },
    { bg: 'rgba(236, 72, 153, 0.22)', border: '#f472b6', text: '#fbcfe8' }
  ];
  const color = palette[speakerIndexMap.get(key) % palette.length];
  const parts = clean.split(/\s+/).filter(Boolean);
  const initials = parts.length >= 2
    ? (parts[0][0] + parts[1][0]).toUpperCase()
    : clean.slice(0, 2).toUpperCase();
  return { initials, color };
}

/**
 * Normaliza cualquier URL o ID parcial de fotografía para garantizar siempre un https:// absoluto válido.
 * Nunca permite nombres de archivo sueltos, rutas relativas ni IDs sin dominio (ej. "photo-...").
 */
function normalizePhotoUrl(rawUrl, fallbackUrl = 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80') {
  const s = String(rawUrl || '').trim();
  if (!s) return fallbackUrl;
  if (/^https:\/\//i.test(s)) return s;
  if (/^http:\/\//i.test(s)) return s.replace(/^http:\/\//i, 'https://');
  if (/^\/\//.test(s)) return `https:${s}`;
  if (/^images\.unsplash\.com\//i.test(s)) return `https://${s}`;
  const barePhoto = s.match(/^\/?(photo-[0-9a-zA-Z_-]+(?:\?.*)?)$/);
  if (barePhoto) {
    const piece = barePhoto[1];
    return piece.includes('?')
      ? `https://images.unsplash.com/${piece}`
      : `https://images.unsplash.com/${piece}?auto=format&fit=crop&w=1200&q=80`;
  }
  return fallbackUrl;
}

/**
 * Genera un data URI autocontenido (data:image/svg+xml) para respaldo offline 100 % inmune a rutas locales
 */
function buildSvgFallbackDataUri(c1 = '#2563eb', c2 = '#7c3aed', label = 'ELT Live Lesson') {
  const safeLabel = String(label || 'ELT Live Lesson').replace(/[<>&"']/g, '').slice(0, 48);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 420">` +
    `<defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/>` +
    `</linearGradient></defs>` +
    `<rect width="1200" height="420" fill="url(#g)"/>` +
    `<circle cx="1020" cy="95" r="150" fill="rgba(255,255,255,0.08)"/>` +
    `<circle cx="160" cy="360" r="190" fill="rgba(255,255,255,0.06)"/>` +
    `<text x="600" y="220" text-anchor="middle" fill="rgba(255,255,255,0.9)" font-family="Segoe UI,Arial,sans-serif" font-size="34" font-weight="700">${safeLabel}</text>` +
    `</svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

/**
 * Resuelve una fotografía editorial real (Unsplash CDN con https:// explícito) priorizando el escenario físico
 * concreto de `queryText` y el título de la lectura antes que palabras secundarias del cuerpo.
 */
function resolveEditorialPhoto(queryText, fallbackText = '', explicitUrl = '') {
  const primaryText = String(queryText || '').toLowerCase();
  const secondaryText = String(fallbackText || '').toLowerCase();

  const catalog = [
    { re: /\b(mountain|mountains|trail|hike|hiking|hiker|trek|trekking|wilderness|summit|forest|woods|camping|backpacker|backpack|valley|ridge|nature|wildlife|outdoor|outdoors|park|lake)\b/g, url: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1200&q=80', c1: '#059669', c2: '#0284c7' },
    { re: /\b(beach|ocean|sea|coast|island|surf|sunset|tropical|resort)\b/g, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80', c1: '#0284c7', c2: '#0d9488' },
    { re: /\b(travel|trip|road trip|vacation|airport|flight|train|passport|hotel|abroad|luggage|tourist|destination)\b/g, url: 'https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&w=1200&q=80', c1: '#0284c7', c2: '#059669' },
    { re: /\b(police|patrol|officer|safety|law|emergency|firefighter|security)\b/g, url: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1200&q=80', c1: '#1e40af', c2: '#0284c7' },
    { re: /\b(doctor|hospital|medical|clinic|nurse|medicine|pharmacy|dentist)\b/g, url: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=80', c1: '#0d9488', c2: '#2563eb' },
    { re: /\b(gym|fitness|running|runner|marathon|yoga|workout|sport|sports|soccer|cycling|swim|sleep|morning run)\b/g, url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=80', c1: '#059669', c2: '#2563eb' },
    { re: /\b(music|concert|band|guitar|piano|song|playlist|festival|stage|singer|studio)\b/g, url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80', c1: '#7c3aed', c2: '#db2777' },
    { re: /\b(movie|cinema|film|theater|television|tv show|popcorn|documentary|book|bookstore|novel)\b/g, url: 'https://images.unsplash.com/photo-1516534775068-ba3e7458af70?auto=format&fit=crop&w=1200&q=80', c1: '#4338ca', c2: '#d97706' },
    { re: /\b(shop|shopping|store|mall|market|fashion|clothes|clothing|boutique|bargain|retail)\b/g, url: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80', c1: '#db2777', c2: '#7c3aed' },
    { re: /\b(food|restaurant|dinner|kitchen|cook|cooking|chef|meal|lunch|breakfast|bakery|dining)\b/g, url: 'https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=1200&q=80', c1: '#ea580c', c2: '#7c3aed' },
    { re: /\b(campus|university|college|student|students|classroom|library|lecture|school|graduation|exam)\b/g, url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80', c1: '#2563eb', c2: '#0d9488' },
    { re: /\b(city|neighborhood|street|downtown|apartment|commute|subway|traffic|urban|skyline)\b/g, url: 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=1200&q=80', c1: '#1d4ed8', c2: '#0891b2' },
    { re: /\b(family|parent|parents|living room|home|house|roommate|weekend home|childhood|pet|dog|cat)\b/g, url: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1200&q=80', c1: '#3b82f6', c2: '#8b5cf6' },
    { re: /\b(tech|laptop|smartphone|app|digital|internet|social media|coding|computer|software|online)\b/g, url: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80', c1: '#4f46e5', c2: '#06b6d4' },
    { re: /\b(work|office|meeting|coworker|colleague|career|interview|job|teamwork|desk)\b/g, url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80', c1: '#2563eb', c2: '#4f46e5' },
    { re: /\b(coffee|cafe|café|friends|friend|chat|hangout|social|conversation|small talk)\b/g, url: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80', c1: '#2563eb', c2: '#7c3aed' }
  ];

  let bestEntry = null;
  let bestScore = 0;
  for (const entry of catalog) {
    const primaryHits = (primaryText.match(entry.re) || []).length;
    const secondaryHits = (secondaryText.match(entry.re) || []).length;
    const score = primaryHits * 4 + secondaryHits;
    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  const matched = bestEntry || {
    url: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80',
    c1: '#1d4ed8',
    c2: '#7c3aed'
  };

  const finalUrl = normalizePhotoUrl(explicitUrl, matched.url);
  return {
    url: finalUrl,
    grad: `linear-gradient(135deg, ${matched.c1}, ${matched.c2})`,
    fallbackDataUri: buildSvgFallbackDataUri(matched.c1, matched.c2, queryText || 'ELT Live Lesson')
  };
}

/**
 * Ilustración SVG vectorial autocontenida para respaldo offline o cabecera temática
 */
function renderContextHeroSvg(data, reading) {
  const haystack = [
    data.lesson_title,
    data.target_grammar,
    reading?.title,
    reading?.format,
    reading?.body
  ].join(' ').toLowerCase();

  let theme = 'dialogue';
  if (/travel|city|trip|abroad|vacation|hotel|neighborhood|airport|train|transport/.test(haystack)) {
    theme = 'travel';
  } else if (/tech|app|internet|phone|digital|screen|social media|online|movie|tv|music/.test(haystack)) {
    theme = 'tech';
  } else if (/career|job|work|office|client|police|doctor|hospital|school|campus|study|class|meeting/.test(haystack)) {
    theme = 'work';
  } else if (/sleep|routine|health|morning|habit|food|cook|sport|nature|animal|weather/.test(haystack)) {
    theme = 'daily';
  } else if (/story|news|past|mystery|memory|childhood|history|anecdote/.test(haystack)) {
    theme = 'story';
  }

  const svgs = {
    dialogue: `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="6" y="10" width="66" height="40" rx="12" fill="rgba(59,130,246,0.22)" stroke="#60a5fa" stroke-width="2"/>
      <path d="M22 50L16 62L32 50" fill="rgba(59,130,246,0.22)" stroke="#60a5fa" stroke-width="2" stroke-linejoin="round"/>
      <line x1="20" y1="25" x2="56" y2="25" stroke="#bfdbfe" stroke-width="3" stroke-linecap="round"/>
      <line x1="20" y1="36" x2="46" y2="36" stroke="#93c5fd" stroke-width="3" stroke-linecap="round"/>
      <rect x="48" y="38" width="66" height="38" rx="12" fill="rgba(139,92,246,0.24)" stroke="#a78bfa" stroke-width="2"/>
      <path d="M98 76L104 86L88 76" fill="rgba(139,92,246,0.24)" stroke="#a78bfa" stroke-width="2" stroke-linejoin="round"/>
      <line x1="62" y1="52" x2="98" y2="52" stroke="#ddd6fe" stroke-width="3" stroke-linecap="round"/>
      <line x1="62" y1="63" x2="86" y2="63" stroke="#c4b5fd" stroke-width="3" stroke-linecap="round"/>
    </svg>`,
    travel: `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="60" cy="45" r="34" fill="rgba(16,185,129,0.14)" stroke="#34d399" stroke-width="2"/>
      <ellipse cx="60" cy="45" rx="16" ry="34" stroke="#6ee7b7" stroke-width="1.8"/>
      <line x1="26" y1="45" x2="94" y2="45" stroke="#6ee7b7" stroke-width="1.8"/>
      <path d="M32 30C44 35 76 35 88 30" stroke="#34d399" stroke-width="1.5"/>
      <path d="M32 60C44 55 76 55 88 60" stroke="#34d399" stroke-width="1.5"/>
      <circle cx="92" cy="22" r="8" fill="rgba(59,130,246,0.3)" stroke="#60a5fa" stroke-width="2"/>
      <circle cx="92" cy="22" r="2.5" fill="#bfdbfe"/>
    </svg>`,
    tech: `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="16" y="14" width="88" height="54" rx="10" fill="rgba(59,130,246,0.16)" stroke="#60a5fa" stroke-width="2"/>
      <line x1="42" y1="78" x2="78" y2="78" stroke="#93c5fd" stroke-width="3" stroke-linecap="round"/>
      <line x1="60" y1="68" x2="60" y2="78" stroke="#93c5fd" stroke-width="3"/>
      <rect x="28" y="26" width="32" height="18" rx="4" fill="rgba(139,92,246,0.35)" stroke="#a78bfa" stroke-width="1.5"/>
      <line x1="68" y1="30" x2="92" y2="30" stroke="#bfdbfe" stroke-width="3" stroke-linecap="round"/>
      <line x1="68" y1="40" x2="86" y2="40" stroke="#6ee7b7" stroke-width="3" stroke-linecap="round"/>
      <line x1="28" y1="54" x2="92" y2="54" stroke="#334155" stroke-width="3" stroke-linecap="round"/>
    </svg>`,
    work: `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="18" y="24" width="84" height="52" rx="10" fill="rgba(139,92,246,0.18)" stroke="#a78bfa" stroke-width="2"/>
      <path d="M44 24V18C44 14.7 46.7 12 50 12H70C73.3 12 76 14.7 76 18V24" stroke="#c4b5fd" stroke-width="2"/>
      <line x1="18" y1="46" x2="102" y2="46" stroke="#a78bfa" stroke-width="1.8"/>
      <rect x="52" y="40" width="16" height="12" rx="3" fill="#3b82f6" stroke="#bfdbfe" stroke-width="1.5"/>
    </svg>`,
    daily: `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="60" cy="45" r="32" fill="rgba(245,158,11,0.14)" stroke="#fbbf24" stroke-width="2"/>
      <line x1="60" y1="45" x2="60" y2="25" stroke="#fde68a" stroke-width="3" stroke-linecap="round"/>
      <line x1="60" y1="45" x2="76" y2="52" stroke="#60a5fa" stroke-width="3" stroke-linecap="round"/>
      <circle cx="60" cy="45" r="4" fill="#fbbf24"/>
      <circle cx="24" cy="24" r="5" fill="rgba(16,185,129,0.35)" stroke="#34d399" stroke-width="1.5"/>
      <circle cx="96" cy="66" r="5" fill="rgba(139,92,246,0.35)" stroke="#a78bfa" stroke-width="1.5"/>
    </svg>`,
    story: `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M18 20H54C57.3 20 60 22.7 60 26V74C60 70.7 57.3 68 54 68H18V20Z" fill="rgba(59,130,246,0.18)" stroke="#60a5fa" stroke-width="2"/>
      <path d="M102 20H66C62.7 20 60 22.7 60 26V74C60 70.7 62.7 68 66 68H102V20Z" fill="rgba(139,92,246,0.18)" stroke="#a78bfa" stroke-width="2"/>
      <line x1="27" y1="34" x2="50" y2="34" stroke="#bfdbfe" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="27" y1="46" x2="48" y2="46" stroke="#93c5fd" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="70" y1="34" x2="93" y2="34" stroke="#ddd6fe" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="70" y1="46" x2="88" y2="46" stroke="#c4b5fd" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`
  };

  return svgs[theme] || svgs.dialogue;
}

/**
 * Paleta vibrante de insignias protagonistas (48x48px) con degradados vivos y bordes luminosos
 */
function getVibrantBadgeStyle(idx) {
  const palette = [
    { bg: 'linear-gradient(135deg, rgba(99, 102, 241, 0.34), rgba(59, 130, 246, 0.24))', border: '#818cf8', fg: '#e0e7ff', solid: '#4f46e5' },   // Indigo
    { bg: 'linear-gradient(135deg, rgba(16, 185, 129, 0.34), rgba(6, 182, 212, 0.24))', border: '#34d399', fg: '#d1fae5', solid: '#059669' },    // Emerald
    { bg: 'linear-gradient(135deg, rgba(245, 158, 11, 0.34), rgba(249, 115, 22, 0.24))', border: '#fbbf24', fg: '#fef3c7', solid: '#d97706' },   // Amber
    { bg: 'linear-gradient(135deg, rgba(236, 72, 153, 0.34), rgba(168, 85, 247, 0.24))', border: '#f472b6', fg: '#fce7f3', solid: '#db2777' },   // Rose
    { bg: 'linear-gradient(135deg, rgba(6, 182, 212, 0.34), rgba(59, 130, 246, 0.24))', border: '#22d3ee', fg: '#cffafe', solid: '#0891b2' }     // Cyan
  ];
  return palette[idx % palette.length];
}

/**
 * Icono SVG inline grande (22px) para tarjetas del Speaking Toolkit
 */
function renderToolkitIconSvg(idx) {
  const icons = [
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>`,
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3 7h7l-5.5 4.2 2 6.8L12 16l-6.5 4 2-6.8L2 9h7z"/></svg>`,
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`
  ];
  return icons[idx % icons.length];
}

/**
 * Elimina los marcadores ** de resaltado para lectura limpia en voz alta (speechSynthesis)
 */
function stripHighlights(str) {
  return String(str || '').replace(/\*\*(.+?)\*\*/g, '$1').trim();
}

/**
 * Normaliza el formato de apertura (context_format) manteniendo compatibilidad con mazos antiguos.
 */
function resolveContextFormat(reading, data = null) {
  const candidates = [
    reading?.context_format,
    data?.context_format,
    reading?.format,
    reading?.text_type
  ];
  for (const raw of candidates) {
    const s = String(raw || '').trim().toLowerCase();
    if (!s) continue;
    if (['chat_whatsapp', 'whatsapp', 'chat', 'messaging'].includes(s)) return 'chat_whatsapp';
    if (['email_thread', 'email', 'mail'].includes(s)) return 'email_thread';
    if (['ticket_log', 'ticket', 'support_ticket', 'case_log'].includes(s)) return 'ticket_log';
    if (['dialogue', 'short dialogue', 'everyday scene', 'realistic role exchange', 'conversation'].includes(s)) return 'dialogue';
    if (['passage', 'short passage', 'short opinion', 'reading', 'article', 'note'].includes(s)) return 'passage';
  }
  return isReadingDialogue(reading) ? 'dialogue' : 'passage';
}

function getContextFormatLabel(fmt) {
  switch (fmt) {
    case 'chat_whatsapp': return 'Chat · WhatsApp';
    case 'email_thread': return 'Email Thread';
    case 'ticket_log': return 'Ticket Log';
    case 'dialogue': return 'Dialogue';
    default: return 'Reading Passage';
  }
}

function deriveVocabGames(data, toolkit = []) {
  const modeRaw = String(data?.vocab_activity_mode || 'both').trim().toLowerCase();
  const mode = ['both', 'matching_pairs', 'flip_flashcards', 'none'].includes(modeRaw) ? modeRaw : 'both';
  if (mode === 'none') return { mode: 'none', matchingPairs: [], flashcards: [] };

  const rawGames = (data?.vocab_games && typeof data.vocab_games === 'object') ? data.vocab_games : {};
  let matchingPairs = Array.isArray(rawGames.matching_pairs)
    ? rawGames.matching_pairs
        .map((p, idx) => ({
          id: String(p?.id || `mp_${idx + 1}`),
          left: String(p?.left || p?.term || '').trim(),
          right: String(p?.right || p?.definition || p?.meaning || '').trim()
        }))
        .filter(p => p.left && p.right)
    : [];
  if (matchingPairs.length < 2) {
    matchingPairs = (Array.isArray(toolkit) ? toolkit : [])
      .filter(t => t && t.term && t.meaning)
      .slice(0, 6)
      .map((t, idx) => ({
        id: `mp_${idx + 1}`,
        left: String(t.term).trim(),
        right: String(t.meaning).trim()
      }));
  }

  let flashcards = Array.isArray(rawGames.flashcards)
    ? rawGames.flashcards
        .map((c, idx) => ({
          id: String(c?.id || `fc_${idx + 1}`),
          front: String(c?.front || c?.term || '').trim(),
          hint: String(c?.hint || c?.register || c?.group || '').trim(),
          back: String(c?.back || c?.meaning || '').trim(),
          example: String(c?.example || '').trim()
        }))
        .filter(c => c.front && c.back)
    : [];
  if (flashcards.length < 1) {
    flashcards = (Array.isArray(toolkit) ? toolkit : [])
      .filter(t => t && t.term)
      .map((t, idx) => ({
        id: `fc_${idx + 1}`,
        front: String(t.term).trim(),
        hint: String(t.register || t.group || '').trim(),
        back: String(t.meaning || '').trim(),
        example: String(t.example || '').trim()
      }));
  }

  return {
    mode,
    matchingPairs: (mode === 'both' || mode === 'matching_pairs') ? matchingPairs : [],
    flashcards: (mode === 'both' || mode === 'flip_flashcards') ? flashcards : []
  };
}

function renderVocabGamesPanel(vocabGames) {
  if (!vocabGames || vocabGames.mode === 'none') return '';
  const pairs = Array.isArray(vocabGames.matchingPairs) ? vocabGames.matchingPairs : [];
  const cards = Array.isArray(vocabGames.flashcards) ? vocabGames.flashcards : [];
  if (pairs.length < 2 && cards.length < 1) return '';

  const showMatchSection = pairs.length >= 2;
  const showFlashSection = cards.length >= 1;
  const leftShuffled = showMatchSection ? shuffleArray(pairs) : [];
  const rightShuffled = showMatchSection ? derangeAgainst(pairs, leftShuffled, p => p.id) : [];

  return `
    <div class="vocab-games-panel" id="vocab-games-panel">
      <div class="vg-header">
        <div>
          <h3 class="vg-title">🎮 Vocabulary Practice Lab</h3>
          <p class="vg-subtitle">Interactive recall activities (click only — no spacebar shortcuts).</p>
        </div>
      </div>

      ${showFlashSection ? `
        <div class="fc-collapsible ${showMatchSection ? 'has-sibling' : ''}" id="fc-collapsible-section">
          <button type="button" class="fc-collapse-toggle" id="btn-toggle-flashcards" aria-expanded="false" aria-controls="fc-collapsible-body">
            <span class="fc-collapse-label">🗂️ Show Flashcards (Reference)</span>
            <span class="fc-collapse-meta">${cards.length} ${cards.length === 1 ? 'card' : 'cards'}</span>
          </button>
          <div class="fc-collapsible-body" id="fc-collapsible-body" style="display:none;">
            <div class="fc-toolbar">
              <div class="fc-filters">
                <button type="button" class="vg-btn-ghost active" id="fc-filter-all">All (${cards.length})</button>
                <button type="button" class="vg-btn-ghost" id="fc-filter-review">Needs Review (<span id="fc-review-count">0</span>)</button>
              </div>
              <div class="fc-dir-toggle" role="group" aria-label="Flashcard direction">
                <button type="button" class="vg-btn-ghost active" id="fc-dir-def-first" data-fc-dir="def-first" aria-pressed="true">Definition &rarr; Term</button>
                <button type="button" class="vg-btn-ghost" id="fc-dir-term-first" data-fc-dir="term-first" aria-pressed="false">Term &rarr; Definition</button>
              </div>
              <span class="mp-pill" id="fc-counter-label">Card 1 of ${cards.length}</span>
            </div>
            <div class="fc-stage">
              <div class="fc-card is-def-first" id="fc-active-card" data-fc-count="${cards.length}">
                <div class="fc-card-top">
                  <span class="fc-hint" id="fc-hint-label">Definition</span>
                  <span class="fc-review-flag" id="fc-review-flag" style="display:none;">⚑ Marked for review</span>
                </div>
                <div class="fc-front-text" id="fc-front-text">${escape(cards[0].back)}</div>
                <div class="fc-back-area" id="fc-back-area" style="display:none;">
                  <div class="fc-back-meaning" id="fc-back-meaning">${escape(cards[0].front)}</div>
                  <div class="fc-back-example" id="fc-back-example" style="display:none;">${cards[0].example ? `"${escape(cards[0].example)}"` : ''}</div>
                </div>
              </div>
              <div class="fc-controls">
                <button type="button" class="vg-btn-ghost" id="fc-prev-btn">← Prev</button>
                <button type="button" class="vg-btn-primary" id="fc-flip-btn">👁️ Reveal Expression</button>
                <button type="button" class="vg-btn-review" id="fc-review-btn">⚑ Mark Needs Review</button>
                <button type="button" class="vg-btn-ghost" id="fc-next-btn">Next →</button>
              </div>
              <script type="application/json" id="fc-cards-data">${JSON.stringify(cards).replace(/</g, '\\u003c')}</script>
            </div>
          </div>
        </div>
      ` : ''}

      ${showMatchSection ? `
        <div class="vg-pane active" id="vg-pane-matching" data-vg-pane="matching">
          <div class="mp-toolbar">
            <div class="mp-stats">
              <span class="mp-pill" id="mp-matched-label">Matched: 0 / ${pairs.length}</span>
              <span class="mp-pill mp-pill-attempts" id="mp-attempts-label">Attempts: 0</span>
            </div>
            <button type="button" class="vg-btn-ghost" id="mp-reset-btn">↻ Shuffle &amp; Reset</button>
          </div>
          <div class="mp-grid">
            <div class="mp-col" id="mp-left-col">
              ${leftShuffled.map(p => `
                <button type="button" class="mp-tile mp-left" data-mp-side="left" data-mp-id="${escape(p.id)}">${escape(p.left)}</button>
              `).join('')}
            </div>
            <div class="mp-col" id="mp-right-col">
              ${rightShuffled.map(p => `
                <button type="button" class="mp-tile mp-right" data-mp-side="right" data-mp-id="${escape(p.id)}">${escape(p.right)}</button>
              `).join('')}
            </div>
          </div>
          <div class="mp-done-banner" id="mp-done-banner" style="display:none;">🎉 All pairs matched! Great recall.</div>
        </div>
      ` : ''}
    </div>
  `;
}

/**
 * Renderiza el bloque de contexto inicial (Etapa 1):
 * Soporta: dialogue, passage, chat_whatsapp (.ctx-wa), email_thread (.ctx-mail), ticket_log (.ctx-ticket).
 * Los 3 nuevos formatos NO incluyen botones de TTS ni voz.
 */
function renderContextReading(reading, allowedVocabTerms = [], forcedFormat = null) {
  if (!reading) return '';
  const speakerMap = new Map();
  const hl = (txt) => (Array.isArray(allowedVocabTerms) && allowedVocabTerms.length)
    ? formatVocabHighlight(txt, allowedVocabTerms)
    : formatHighlight(txt);

  const fmt = forcedFormat || resolveContextFormat(reading);

  // Parseo auxiliar reutilizable desde dialogue_turns o body plano
  const extractFallbackTurns = () => {
    if (Array.isArray(reading.dialogue_turns) && reading.dialogue_turns.length > 0) {
      return reading.dialogue_turns.map(t => ({ speaker: String(t.speaker || 'Speaker').trim(), text: String(t.text || '').trim() })).filter(t => t.text);
    }
    const rawBody = String(reading.body || '').trim();
    if (!rawBody) return [];
    const lines = rawBody.split(/\r?\n+/).map(s => s.trim()).filter(Boolean);
    const parsed = lines.map(line => {
      const m = line.match(/^([A-Z][a-zA-Z0-9 ._-]{0,24}):\s*(.+)$/);
      return m ? { speaker: m[1].trim(), text: m[2].trim() } : null;
    }).filter(Boolean);
    if (parsed.length >= 2) return parsed;
    return lines.map((line, i) => ({ speaker: i % 2 === 0 ? 'Contact' : 'You', text: line }));
  };

  // --- FORMATO 1: CHAT WHATSAPP (.ctx-wa, sin TTS) ---
  if (fmt === 'chat_whatsapp') {
    const meta = (reading.chat_meta && typeof reading.chat_meta === 'object') ? reading.chat_meta : {};
    const title = meta.title || reading.title || 'Chat';
    const subtitle = meta.subtitle || 'online';
    const { initials } = getSpeakerVisual(title, speakerMap);
    const messages = (Array.isArray(reading.messages) && reading.messages.length > 0)
      ? reading.messages
      : extractFallbackTurns().map((t, idx, arr) => {
          const firstSpeaker = arr[0]?.speaker || '';
          const isOut = t.speaker.toLowerCase() === 'you' || (firstSpeaker && t.speaker !== firstSpeaker && idx % 2 === 1);
          return {
            sender: t.speaker,
            side: isOut ? 'out' : 'in',
            time: `${10 + Math.floor(idx / 6)}:${String((12 + idx * 3) % 60).padStart(2, '0')}`,
            text: t.text,
            status: isOut ? 'read' : ''
          };
        });
    const intro = reading.body && reading.body.trim() && !reading.body.includes(':') && Array.isArray(reading.messages) && reading.messages.length
      ? `<p class="scene-intro">${escape(reading.body)}</p>`
      : '';

    return `
      ${intro}
      <div class="ctx-wa">
        <div class="ctx-wa-header">
          <div class="ctx-wa-avatar" aria-hidden="true">${escape(initials)}</div>
          <div class="ctx-wa-meta">
            <div class="ctx-wa-name">${escape(title)}</div>
            <div class="ctx-wa-status">${escape(subtitle)}</div>
          </div>
          <span class="ctx-wa-badge">WhatsApp</span>
        </div>
        <div class="ctx-wa-body">
          ${messages.map(m => {
            const isOut = m.side === 'out' || m.side === 'right';
            return `
              <div class="ctx-wa-row ${isOut ? 'is-out' : 'is-in'}">
                <div class="ctx-wa-bubble ${isOut ? 'out' : 'in'}">
                  ${!isOut && m.sender ? `<div class="ctx-wa-sender">${escape(m.sender)}</div>` : ''}
                  <div class="ctx-wa-text">${hl(m.text || '')}</div>
                  <div class="ctx-wa-foot">
                    ${m.time ? `<span>${escape(m.time)}</span>` : ''}
                    ${isOut ? `<span class="ctx-wa-ticks" aria-label="read">✓✓</span>` : ''}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  // --- FORMATO 2: EMAIL THREAD (.ctx-mail, sin TTS, collapsible/revealable via postMessage) ---
  if (fmt === 'email_thread') {
    const emails = (Array.isArray(reading.email_messages) && reading.email_messages.length > 0)
      ? reading.email_messages
      : (() => {
          const turns = extractFallbackTurns();
          if (turns.length >= 2) {
            return turns.map((t, idx) => ({
              from: t.speaker,
              to: turns[(idx + 1) % turns.length].speaker,
              subject: idx === 0 ? (reading.title || 'Quick question') : `Re: ${reading.title || 'Quick question'}`,
              date: idx === 0 ? 'Mon, 09:20' : `Mon, ${String(10 + idx).padStart(2, '0')}:05`,
              body: t.text
            }));
          }
          return [{
            from: 'Sender',
            to: 'You',
            subject: reading.title || 'Message',
            date: 'Today, 09:45',
            body: String(reading.body || '').trim()
          }];
        })();

    const threadSubject = emails[0]?.subject || reading.title || 'Email Thread';
    return `
      <div class="ctx-mail">
        <div class="ctx-mail-thread-bar">
          <span class="ctx-mail-icon" aria-hidden="true">✉️</span>
          <span class="ctx-mail-thread-subject">${escape(threadSubject)}</span>
          <span class="ctx-mail-count">${emails.length} ${emails.length === 1 ? 'message' : 'messages'}</span>
        </div>
        <div class="ctx-mail-list">
          ${emails.map((em, idx) => {
            const isLast = idx === emails.length - 1;
            const toggleId = `ctx-mail-${idx}`;
            return `
              <article class="ctx-mail-card ${isLast ? 'is-expanded' : ''}" data-ctx-card="${toggleId}">
                <div class="ctx-mail-header">
                  <div class="ctx-mail-field"><span class="ctx-mail-key">From</span><span class="ctx-mail-val">${escape(em.from || '')}</span></div>
                  <div class="ctx-mail-field"><span class="ctx-mail-key">To</span><span class="ctx-mail-val">${escape(em.to || '')}</span></div>
                  <div class="ctx-mail-field"><span class="ctx-mail-key">Subject</span><span class="ctx-mail-val">${escape(em.subject || threadSubject)}</span></div>
                  <div class="ctx-mail-field"><span class="ctx-mail-key">Date</span><span class="ctx-mail-val">${escape(em.date || '')}</span></div>
                </div>
                ${!isLast ? `
                  <button type="button" class="ctx-reveal-btn" data-ctx-toggle="${toggleId}" aria-expanded="false">▸ Show earlier message</button>
                ` : ''}
                <div class="ctx-mail-body" id="${toggleId}" style="display:${isLast ? 'block' : 'none'};">
                  ${hl(em.body || '').replace(/\r?\n/g, '<br>')}
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  // --- FORMATO 3: TICKET LOG (.ctx-ticket, sin TTS, cuerpo completo y resolución revelable via postMessage) ---
  if (fmt === 'ticket_log') {
    const meta = (reading.ticket_meta && typeof reading.ticket_meta === 'object') ? reading.ticket_meta : {};
    const ticketId = meta.id || 'REQ-204';
    const ticketTitle = meta.title || reading.title || 'Service Request';
    const status = meta.status || 'Open';
    const priority = meta.priority || 'Medium';
    const priorityKey = priority.toLowerCase().includes('high') ? 'high' : (priority.toLowerCase().includes('low') ? 'low' : 'medium');
    const statusKey = status.toLowerCase().includes('resolv') || status.toLowerCase().includes('close') ? 'resolved' : (status.toLowerCase().includes('prog') ? 'progress' : 'open');

    const rawNotes = Array.isArray(reading.ticket_notes)
      ? reading.ticket_notes
          .map(n => ({
            author: String(n?.author || n?.sender || 'User').trim(),
            role: String(n?.role || '').trim(),
            time: String(n?.time || '').trim(),
            type: String(n?.type || 'note').trim(),
            text: String(n?.text || n?.body || n?.message || n?.content || '').trim()
          }))
          .filter(n => n.text)
      : [];

    const rawBodyText = String(reading.body || '').trim();
    const explicitDescription = String(meta.description || meta.summary || '').trim();
    const notes = rawNotes.length > 0
      ? rawNotes
      : (rawBodyText
          ? extractFallbackTurns()
              .map((t, idx, arr) => ({
                author: t.speaker,
                role: idx === 0 ? 'Customer' : 'Support',
                time: `${String(9 + idx).padStart(2, '0')}:15`,
                type: (idx === arr.length - 1 && arr.length >= 3) ? 'resolution' : (idx === 0 ? 'note' : 'update'),
                text: String(t.text || '').trim()
              }))
              .filter(n => n.text)
          : []);

    const firstNoteText = notes[0]?.text || '';
    const ticketDescription = explicitDescription
      || (rawNotes.length > 0 && rawBodyText && rawBodyText !== firstNoteText ? rawBodyText : '');

    return `
      <div class="ctx-ticket">
        <div class="ctx-ticket-header">
          <div class="ctx-ticket-top-row">
            <span class="ctx-ticket-id">${escape(ticketId)}</span>
            <span class="ctx-ticket-pill status-${statusKey}">${escape(status)}</span>
            <span class="ctx-ticket-pill priority-${priorityKey}">Priority: ${escape(priority)}</span>
          </div>
          <div class="ctx-ticket-title">${escape(ticketTitle)}</div>
          <div class="ctx-ticket-meta-row">
            ${meta.category ? `<span><strong>Category:</strong> ${escape(meta.category)}</span>` : ''}
            ${meta.assignee ? `<span><strong>Assignee:</strong> ${escape(meta.assignee)}</span>` : ''}
            ${meta.created_at ? `<span><strong>Created:</strong> ${escape(meta.created_at)}</span>` : ''}
          </div>
        </div>
        ${ticketDescription ? `
          <div class="ctx-ticket-description">
            <div class="ctx-ticket-desc-label">📋 Description</div>
            <div class="ctx-ticket-desc-body">${hl(ticketDescription).replace(/\r?\n/g, '<br>')}</div>
          </div>
        ` : ''}
        <div class="ctx-ticket-notes">
          ${notes.length ? notes.map((n, idx) => {
            const isResolution = String(n.type || '').toLowerCase() === 'resolution';
            const toggleId = `ctx-ticket-note-${idx}`;
            return `
              <div class="ctx-ticket-note ${isResolution ? 'is-resolution' : ''}">
                <div class="ctx-ticket-note-head">
                  <div>
                    <span class="ctx-ticket-author">${escape(n.author || 'User')}</span>
                    ${n.role ? `<span class="ctx-ticket-role">${escape(n.role)}</span>` : ''}
                    ${isResolution ? `<span class="ctx-ticket-tag">Resolution</span>` : ''}
                  </div>
                  ${n.time ? `<span class="ctx-ticket-time">${escape(n.time)}</span>` : ''}
                </div>
                ${isResolution ? `
                  <button type="button" class="ctx-reveal-btn" data-ctx-toggle="${toggleId}" aria-expanded="false">👁️ Reveal resolution note</button>
                  <div class="ctx-ticket-note-text" id="${toggleId}" style="display:none;">${hl(n.text).replace(/\r?\n/g, '<br>')}</div>
                ` : `
                  <div class="ctx-ticket-note-text">${hl(n.text).replace(/\r?\n/g, '<br>')}</div>
                `}
              </div>
            `;
          }).join('') : `
            <div class="ctx-ticket-note">
              <div class="ctx-ticket-note-text">${hl(rawBodyText || ticketTitle).replace(/\r?\n/g, '<br>')}</div>
            </div>
          `}
        </div>
      </div>
    `;
  }

  // --- FORMATO 4: DIALOGUE (compatible con mazos existentes) ---
  const renderTurnRow = (speaker, text) => {
    const { initials, color } = getSpeakerVisual(speaker, speakerMap);
    const cleanSpoken = stripHighlights(text);
    return `
      <div class="dialogue-turn">
        <div class="turn-speaker-col">
          <span class="speaker-avatar" style="background:${color.bg}; border-color:${color.border}; color:${color.text};">${escape(initials)}</span>
          <span class="turn-speaker" style="color:${color.text};">${escape(speaker || 'Speaker')}</span>
        </div>
        <div class="turn-text">${hl(text || '')}</div>
        <button type="button" class="btn-speak" data-speak-text="${escape(cleanSpoken)}" title="Listen to pronunciation" aria-label="Listen to line">🔊</button>
      </div>
    `;
  };

  if (Array.isArray(reading.dialogue_turns) && reading.dialogue_turns.length > 0) {
    const intro = reading.body && reading.body.trim().length > 0 && !reading.body.includes(':')
      ? `<p class="scene-intro">${escape(reading.body)}</p>`
      : '';
    return `
      ${intro}
      <div class="dialogue-turns-box">
        ${reading.dialogue_turns.map(turn => renderTurnRow(turn.speaker || 'Speaker', turn.text || '')).join('')}
      </div>
    `;
  }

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
        ${parsedTurns.map(turn => renderTurnRow(turn.speaker, turn.text)).join('')}
      </div>
    `;
  }

  // --- FORMATO 5: PASSAGE ---
  const cleanPassage = stripHighlights(rawBody);
  return `
    <div class="reading-box">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:0.75rem; margin-bottom:0.75rem; padding-bottom:0.55rem; border-bottom:1px solid rgba(148,163,184,0.2);">
        <span style="font-size:0.74rem; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; color:var(--muted);">📖 Reading Passage</span>
        <button type="button" class="btn-speak" style="width:auto; padding:0 0.65rem; gap:0.35rem; font-size:0.78rem; font-weight:700;" data-speak-text="${escape(cleanPassage)}" title="Listen to the full passage" aria-label="Listen to passage">🔊 Listen</button>
      </div>
      <div>${hl(rawBody)}</div>
    </div>
  `;
}

/**
 * Determina si el bloque de lectura de Etapa 1 se renderiza realmente como diálogo por turnos o como pasaje narrativo
 */
function isReadingDialogue(reading) {
  if (!reading) return false;
  if (Array.isArray(reading.dialogue_turns) && reading.dialogue_turns.length > 0) return true;
  const rawBody = String(reading.body || '').trim();
  const speakerSplit = rawBody
    .split(/\r?\n|(?=(?:[A-Z][a-zA-Z0-9 ]{0,18}):\s)/)
    .map(s => s.trim())
    .filter(Boolean);
  const parsedTurns = speakerSplit.filter(line => /^([A-Z][a-zA-Z0-9 ]{0,18}):\s*(.+)$/.test(line));
  return parsedTurns.length >= 2;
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
          ${st.example ? `<span class="diagram-step-example">${formatHighlight(st.example)}</span>` : ''}
        </div>
        ${idx < steps.length - 1 ? `
          <span class="diagram-arrow" aria-hidden="true">
            <svg width="24" height="16" viewBox="0 0 24 16" fill="none"><path d="M2 8H20M20 8L14 3M20 8L14 13" stroke="#a78bfa" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </span>
        ` : ''}
      `).join('')}
    </div>
  `;
}

/**
 * Renderiza la tabla visual compacta opcional de Etapa 2 (table_summary: { headers, rows })
 */
function renderStage2TableSummary(tableSummary) {
  if (!tableSummary || !Array.isArray(tableSummary.headers) || !tableSummary.headers.length || !Array.isArray(tableSummary.rows) || !tableSummary.rows.length) {
    return '';
  }
  return `
    <div class="s2-summary-table-wrap">
      <table class="s2-summary-table">
        <thead>
          <tr>
            ${tableSummary.headers.map(h => `<th>${escape(h)}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${tableSummary.rows.map(row => `
            <tr>
              ${(Array.isArray(row) ? row : []).map(cell => `<td>${formatHighlight(cell)}</td>`).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

/**
 * Gráfico gramatical inteligente para Etapa 2:
 * - Si el hito trata de tiempos verbales o contrastes temporales → Timeline SVG (Past / Now / Future)
 * - Si trata de cláusulas, conectores, concordancia o patrones sintácticos → Bloques con flechas + contraste visual (Correct vs. Common Mistake / Singular vs. Plural)
 */
function renderSmartGrammarVisual(data, sDiscovery, pairs) {
  const grammarText = [
    data.target_grammar,
    data.core_focus,
    data.lesson_title,
    sDiscovery?.rule_formula
  ].join(' ').toLowerCase();

  const isTimelineTopic = /\b(simple past|past simple|past tense|past continuous|past perfect|past habitual|present perfect|future|continuous|progressive|used to|tense|since|already|yet|by the time|chronolog|time clause|ago)\b/.test(grammarText);
  const isAgreementTopic = /\b(relative pronoun|who\s*\/\s*that|agreement|quantifier|singular|plural|subject|each of|most of|none of|third person)\b/.test(grammarText);

  if (isTimelineTopic) {
    const hasFuture = /\b(future|will have|going to|by next)\b/.test(grammarText);
    const hasPresentLink = /\b(present perfect|since|for|already|yet|so far|just)\b/.test(grammarText);
    const hasPastPerfect = /\b(past perfect|by the time|before that|had \+)\b/.test(grammarText);

    const caption = hasFuture
      ? 'Timeline Focus: Looking ahead to a completed or ongoing point in the Future'
      : hasPastPerfect
        ? 'Timeline Focus: Earlier Past event anchored before a Later Past event'
        : hasPresentLink
          ? 'Timeline Focus: Past action connected directly to Now'
          : 'Timeline Focus: Anchoring events clearly across Past, Now, and Future';

    return `
      <div class="smart-grammar-box">
        <div class="smart-grammar-header">
          <span class="smart-badge timeline">⏱️ Visual Timeline</span>
          <span class="smart-caption">${escape(caption)}</span>
        </div>
        <div class="timeline-svg-wrap">
          <svg class="grammar-timeline-svg" viewBox="0 0 760 148" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Grammar Timeline">
            <defs>
              <linearGradient id="tlGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#3b82f6"/>
                <stop offset="50%" stop-color="#8b5cf6"/>
                <stop offset="100%" stop-color="#10b981"/>
              </linearGradient>
            </defs>
            <line x1="56" y1="84" x2="704" y2="84" stroke="url(#tlGrad)" stroke-width="5" stroke-linecap="round"/>
            <polygon points="704,84 689,75 689,93" fill="#10b981"/>

            ${hasPresentLink ? `
              <path d="M205 84 Q292 26 380 84" fill="none" stroke="#3b82f6" stroke-width="3.5" stroke-dasharray="7 5"/>
              <rect x="234" y="14" width="118" height="26" rx="13" class="tl-pill-bg" stroke="#3b82f6" stroke-width="1.5"/>
              <text x="293" y="31" text-anchor="middle" class="tl-pill-text" font-size="12" font-weight="800">LINK TO NOW</text>
            ` : hasPastPerfect ? `
              <path d="M135 84 Q200 28 265 84" fill="none" stroke="#8b5cf6" stroke-width="3.5" stroke-dasharray="7 5"/>
              <circle cx="135" cy="84" r="8" fill="#8b5cf6"/>
              <text x="135" y="42" text-anchor="middle" class="tl-accent-text" font-size="13" font-weight="800">1st Past</text>
              <circle cx="265" cy="84" r="8" fill="#3b82f6"/>
              <text x="265" y="42" text-anchor="middle" class="tl-past-text" font-size="13" font-weight="800">2nd Past</text>
            ` : hasFuture ? `
              <path d="M380 84 Q490 26 600 84" fill="none" stroke="#10b981" stroke-width="3.5" stroke-dasharray="7 5"/>
              <rect x="424" y="14" width="132" height="26" rx="13" class="tl-pill-bg-green" stroke="#10b981" stroke-width="1.5"/>
              <text x="490" y="31" text-anchor="middle" class="tl-future-text" font-size="12" font-weight="800">UP TO FUTURE</text>
            ` : `
              <path d="M200 84 Q290 36 380 84" fill="none" stroke="#3b82f6" stroke-width="3" stroke-dasharray="6 4"/>
            `}

            <!-- PAST marker -->
            <circle cx="200" cy="84" r="11" class="tl-node-bg" stroke="#3b82f6" stroke-width="4"/>
            <text x="200" y="122" text-anchor="middle" class="tl-past-text" font-size="14" font-weight="800">PAST</text>

            <!-- NOW marker -->
            <circle cx="380" cy="84" r="13" fill="#8b5cf6" stroke="#c4b5fd" stroke-width="3.5"/>
            <text x="380" y="122" text-anchor="middle" class="tl-accent-text" font-size="14" font-weight="800">NOW</text>

            <!-- FUTURE marker -->
            <circle cx="600" cy="84" r="11" class="tl-node-bg" stroke="#10b981" stroke-width="4"/>
            <text x="600" y="122" text-anchor="middle" class="tl-future-text" font-size="14" font-weight="800">FUTURE</text>
          </svg>
        </div>
        ${renderPatternDiagram(sDiscovery?.pattern_diagram)}
      </div>
    `;
  }

  // Structural / Clause / Agreement mode
  const targetSample = pairs && pairs[0] ? pairs[0].focused : (sDiscovery?.rule_formula || data.target_grammar || '');
  const watchOutText = sDiscovery?.what_unlocks_this?.watch_out || 'Avoid mixing excluded forms or breaking agreement.';

  return `
    <div class="smart-grammar-box">
      <div class="smart-grammar-header">
        <span class="smart-badge structure">${isAgreementTopic ? '🔗 Structure & Agreement Map' : '🧩 Pattern Structure Map'}</span>
        <span class="smart-caption">${isAgreementTopic ? 'Follow the agreement link across blocks' : 'Notice how each block locks into place'}</span>
      </div>
      ${renderPatternDiagram(sDiscovery?.pattern_diagram)}
      <div class="contrast-strip">
        <div class="contrast-card good">
          <div class="contrast-label">✔ ${isAgreementTopic ? 'Target Agreement / Natural Fit' : 'Natural Target Pattern'}</div>
          <div class="contrast-body">${formatHighlight(targetSample)}</div>
        </div>
        <div class="contrast-card warn">
          <div class="contrast-label">✘ ${isAgreementTopic ? 'Watch Agreement / Common Slip' : 'Common Mistake to Avoid'}</div>
          <div class="contrast-body">${escape(watchOutText)}</div>
        </div>
      </div>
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
  const vocabRules = Array.isArray(data.vocab_rules) ? data.vocab_rules : [];
  const vocabRulesHtml = vocabRules.length
    ? `
      <div class="vocab-rules-wrap">
        ${vocabRules.map(rule => `
          <div class="vocab-rule-card">
            <div class="vocab-rule-title">📌 ${escape(rule.title || 'Usage & Lexical Patterns')}</div>
            ${Array.isArray(rule.categories) && rule.categories.length ? `
              <ul class="vocab-rule-list">
                ${rule.categories.map(cat => `<li>${escape(cat)}</li>`).join('')}
              </ul>
            ` : ''}
            ${Array.isArray(rule.tips) && rule.tips.length ? `
              <div class="vocab-rule-tips">
                ${rule.tips.map(tip => {
                  const cleanTip = String(tip || '').trim();
                  const hasTipPrefix = /^tip\s*[!:—-]/i.test(cleanTip);
                  return `<div class="vocab-rule-tip">💡 ${hasTipPrefix ? escape(cleanTip) : `<strong>TIP!</strong> ${escape(cleanTip)}`}</div>`;
                }).join('')}
              </div>
            ` : ''}
          </div>
        `).join('')}
      </div>
    `
    : '';

  const sDiscovery = data.stage1_discovery || {};
  const rawPracticeItems = data.stage2_controlled_practice || [];
  const tierMeta = {
    1: { key: 'multiple_choice', title: 'Step 1 · Recognize', subtitle: 'Choose the right form' },
    2: { key: 'fill_gap', title: 'Step 2 · Complete', subtitle: 'Fill the key structure' },
    3: { key: 'fix_sentence', title: 'Step 3 · Fix', subtitle: 'Spot & correct the error' }
  };
  const practiceItems = rawPracticeItems.map((item, idx) => {
    const itemType = resolveItemType(item);
    const tier = Number(item.tier) || (itemType === 'fix_sentence' ? 3 : (itemType === 'fill_gap' ? 2 : 1));
    return { ...item, _tier: tier, _origIdx: idx };
  }).sort((a, b) => a._tier - b._tier || a._origIdx - b._origIdx);
  const totalPracticeCount = practiceItems.length;
  const allowedStage1VocabTerms = toolkit.map(t => t.term).filter(Boolean);
  const guidedTurns = data.stage3_semi_controlled || [];
  const openTalk = data.stage4_free_production || {};
  const listening = data.optional_listening || null;
  const knownVocabSupport = Array.isArray(data.known_vocab_pool) ? data.known_vocab_pool.slice(0, 8) : [];
  const resolvedMilestoneCode = String(data.milestone_id || 'ELT').trim();
  const durationLabel = `${Number(data.duration) === 90 ? 90 : 60} min`;

  const scenePhoto = resolveEditorialPhoto(
    `${data.scene_photo_query || ''} ${reading?.title || ''}`,
    `${reading?.body || ''} ${data.lesson_title || ''}`,
    data.scene_photo_url || ''
  );
  const missionPhoto = resolveEditorialPhoto(
    `${data.mission_photo_query || ''} ${guidedTurns[0]?.scenario_title || ''}`,
    `${openTalk.real_life_scenario || ''} ${reading?.title || ''}`,
    data.mission_photo_url || ''
  );
  const contextFormat = resolveContextFormat(reading, data);
  const contextFormatLabel = getContextFormatLabel(contextFormat);
  const isNoTtsFormat = ['chat_whatsapp', 'email_thread', 'ticket_log'].includes(contextFormat);
  const showHeroMedia = !isNoTtsFormat || Boolean(data.scene_photo_url);
  const vocabGames = deriveVocabGames(data, toolkit);
  const vocabGamesHtml = renderVocabGamesPanel(vocabGames);
  const hasExplicitVocabMode = data?.vocab_activity_mode !== undefined && data?.vocab_activity_mode !== null && String(data.vocab_activity_mode).trim() !== '';
  const hasExplicitVocabGames = !!(data?.vocab_games && typeof data.vocab_games === 'object' && (
    (Array.isArray(data.vocab_games.matching_pairs) && data.vocab_games.matching_pairs.length > 0) ||
    (Array.isArray(data.vocab_games.flashcards) && data.vocab_games.flashcards.length > 0)
  ));
  const hasActiveVocabActivity = (hasExplicitVocabMode && vocabGames.mode !== 'none' && !!vocabGamesHtml) || (hasExplicitVocabGames && !!vocabGamesHtml);
  const showStage1Questions = !hasActiveVocabActivity && Array.isArray(reading?.questions) && reading.questions.length > 0;
  const stage1IsDialogue = contextFormat === 'dialogue';
  const stage1IntroInstruction = contextFormat === 'chat_whatsapp'
    ? 'Read the chat exchange carefully and notice how the highlighted expressions work in quick everyday messages.'
    : (contextFormat === 'email_thread'
      ? 'Read the email thread and expand earlier messages if needed. Notice how the highlighted expressions fit real written exchanges.'
      : (contextFormat === 'ticket_log'
        ? 'Review the ticket details and timeline notes, then reveal the resolution note when ready.'
        : (stage1IsDialogue
          ? 'Read or act out the scene first and notice the highlighted expressions in action. Click 🔊 on any dialogue line to hear natural English pronunciation.'
          : 'Read the short passage carefully and notice the highlighted expressions in context. Click 🔊 Listen if you want to hear the passage read aloud.')));
  const heroFallbackSvg = renderContextHeroSvg(data, reading);
  const toolkitAccents = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b'];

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

    main { flex: 1; width: 100%; display: flex; flex-direction: column; align-items: center; padding: 1.85rem 1.25rem 3.5rem; }
    .slide-stage { display: none; width: 94%; max-width: 1280px; margin: 0 auto; animation: fadeIn 0.25s ease; }
    .slide-stage.active { display: block; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }

    .stage-heading-row { display: flex; align-items: center; gap: 1rem; margin-bottom: 0.65rem; }
    .stage-icon-badge {
      width: 48px;
      height: 48px;
      border-radius: 13px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      border: 1.5px solid var(--badge-border, #818cf8);
      background: var(--badge-bg, linear-gradient(135deg, rgba(99, 102, 241, 0.34), rgba(59, 130, 246, 0.24)));
      color: var(--badge-fg, #e0e7ff);
      box-shadow: 0 6px 18px rgba(15, 23, 42, 0.28);
    }
    .stage-icon-badge svg { width: 26px; height: 26px; }
    .discovery-icon-badge {
      width: 46px;
      height: 46px;
      border-radius: 12px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      background: linear-gradient(135deg, rgba(245, 158, 11, 0.34), rgba(249, 115, 22, 0.24));
      border: 1.5px solid #fbbf24;
      color: #fef3c7;
      box-shadow: 0 4px 14px rgba(245, 158, 11, 0.22);
    }
    .discovery-icon-badge svg { width: 25px; height: 25px; }
    body.day-mode .discovery-icon-badge { color: #b45309 !important; }

    /* Native 🔊 SpeechSynthesis Pronunciation Button */
    .btn-speak {
      background: rgba(59, 130, 246, 0.14);
      border: 1px solid rgba(96, 165, 250, 0.35);
      color: #93c5fd;
      width: 32px;
      height: 32px;
      border-radius: 8px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.92rem;
      cursor: pointer;
      flex-shrink: 0;
      transition: all 0.18s ease;
    }
    .btn-speak:hover { background: var(--primary); color: #ffffff; border-color: var(--primary); transform: scale(1.06); }
    .btn-speak.speaking { background: var(--success); color: #ffffff; border-color: var(--success); box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.28); }
    body.day-mode .btn-speak { background: #eff6ff; border-color: #93c5fd; color: #1d4ed8; }
    body.day-mode .btn-speak:hover { background: #2563eb; color: #ffffff; }

    .theme-toggle-btn {
      background: rgba(148, 163, 184, 0.14);
      border: 1px solid var(--border);
      color: var(--text);
      padding: 0.28rem 0.65rem;
      border-radius: 7px;
      font-size: 0.74rem;
      font-weight: 700;
      cursor: pointer;
      margin-left: 0.25rem;
      white-space: nowrap;
      transition: all 0.2s ease;
    }
    .theme-toggle-btn:hover { border-color: var(--primary); background: rgba(59, 130, 246, 0.18); }

    /* Stage 1 Split Hero (Bright, Unobstructed Photo 280px + Clean Editorial Copy) */
    .split-hero {
      display: grid;
      grid-template-columns: 1.1fr 1fr;
      min-height: 280px;
      border-radius: 18px;
      overflow: hidden;
      margin-bottom: 1.65rem;
      border: 1px solid var(--border);
      background: var(--card-inner);
      box-shadow: 0 14px 34px rgba(0, 0, 0, 0.24);
    }
    @media (max-width: 820px) { .split-hero { grid-template-columns: 1fr; } }
    .split-hero.no-media { grid-template-columns: 1fr; min-height: auto; }
    .split-hero.no-media .split-hero-copy { padding: 1.35rem 1.7rem; }
    .split-hero-copy {
      padding: 1.9rem 2.1rem;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 0.65rem;
    }
    .split-hero-copy .stage-title { margin-bottom: 0.15rem; font-size: 1.9rem; line-height: 1.22; }
    .split-hero-copy p { font-size: 0.98rem; color: var(--muted); line-height: 1.6; }
    .split-hero-media {
      position: relative;
      min-height: 280px;
      overflow: hidden;
      background: #0f172a;
    }
    .photo-hero-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 25%;
      display: block;
    }
    .photo-fallback-svg {
      display: none;
      width: 100%;
      height: 100%;
      align-items: center;
      justify-content: center;
      padding: 1.25rem 2rem;
    }
    .photo-fallback-svg svg { width: 135px; height: 100px; opacity: 0.94; filter: drop-shadow(0 6px 14px rgba(0,0,0,0.3)); }
    .photo-hero-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(0deg, rgba(15, 23, 42, 0.72) 0%, rgba(15, 23, 42, 0.18) 55%, rgba(15, 23, 42, 0.04) 100%);
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      padding: 1.15rem 1.5rem;
    }
    .photo-hero-overlay .stage-title { color: #ffffff; text-shadow: 0 2px 10px rgba(0,0,0,0.55); margin-bottom: 0.2rem; }
    .photo-hero-overlay p { color: #f1f5f9; font-size: 0.92rem; max-width: 720px; text-shadow: 0 1px 6px rgba(0,0,0,0.55); }

    .stage-photo-strip {
      position: relative;
      width: 100%;
      height: 175px;
      border-radius: 15px;
      overflow: hidden;
      margin-bottom: 1.1rem;
      border: 1px solid var(--border);
      box-shadow: 0 10px 26px rgba(0, 0, 0, 0.25);
    }
    .mission-photo-panel {
      position: relative;
      width: 100%;
      height: 215px;
      border-radius: 15px;
      overflow: hidden;
      margin-bottom: 1.15rem;
      border: 1px solid rgba(96, 165, 250, 0.4);
      box-shadow: 0 10px 26px rgba(0, 0, 0, 0.25);
    }

    /* Panoramic Multi-Column Layouts (Stages 1, 3, 4) */
    .stage1-context-grid {
      display: grid;
      grid-template-columns: 1.65fr 1fr;
      gap: 1.4rem;
      align-items: start;
      margin-bottom: 2rem;
    }
    .stage1-context-grid.single-col { grid-template-columns: 1fr; }
    @media (max-width: 960px) { .stage1-context-grid { grid-template-columns: 1fr; } }

    .s3-panoramic-layout,
    .s4-panoramic-layout {
      display: grid;
      grid-template-columns: 360px 1fr;
      gap: 1.65rem;
      align-items: start;
    }
    @media (max-width: 980px) {
      .s3-panoramic-layout,
      .s4-panoramic-layout { grid-template-columns: 1fr; }
    }
    .s3-sidebar,
    .s4-sidebar {
      background: var(--card-inner);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .s3-main,
    .s4-main { min-width: 0; }

    /* Timeline SVG theme-aware classes */
    .tl-node-bg { fill: #0f172a; }
    .tl-pill-bg { fill: rgba(59, 130, 246, 0.22); }
    .tl-pill-bg-green { fill: rgba(16, 185, 129, 0.22); }
    .tl-pill-text { fill: #bfdbfe; }
    .tl-past-text { fill: #93c5fd; }
    .tl-accent-text { fill: #ddd6fe; }
    .tl-future-text { fill: #6ee7b7; }

    /* ==========================================
       DAY MODE PALETTE (body.day-mode)
       ========================================== */
    body.day-mode {
      --bg: #f1f5f9;
      --card-bg: #ffffff;
      --card-inner: #f8fafc;
      --text: #0f172a;
      --muted: #475569;
      --border: #cbd5e1;
    }
    body.day-mode header { background: #ffffff; box-shadow: 0 2px 10px rgba(15, 23, 42, 0.06); }
    body.day-mode .teacher-pace-bar { background: #f8fafc; border-color: #cbd5e1; }
    body.day-mode .pace-label { color: #6d28d9; }
    body.day-mode #counter { color: #1d4ed8; background: rgba(59, 130, 246, 0.12); border-color: rgba(59, 130, 246, 0.3); }
    body.day-mode .badge-duration { color: #047857; background: rgba(16, 185, 129, 0.14); border-color: rgba(16, 185, 129, 0.35); }
    body.day-mode .deck-card { box-shadow: 0 8px 26px rgba(15, 23, 42, 0.08); }
    body.day-mode .stage-pill { color: #6d28d9; background: rgba(139, 92, 246, 0.12); border-color: rgba(139, 92, 246, 0.3); }
    body.day-mode mark.hl { background: rgba(37, 99, 235, 0.14); color: #1d4ed8; border-bottom-color: rgba(37, 99, 235, 0.45); }
    body.day-mode .reading-box,
    body.day-mode .turn-text,
    body.day-mode .qc-prompt,
    body.day-mode .card-prompt,
    body.day-mode .trigger-card,
    body.day-mode .pair-text.foc,
    body.day-mode .diagram-step-text,
    body.day-mode .teacher-cue-box { color: #0f172a; }
    body.day-mode .dialogue-turn { background: #ffffff; border-color: #e2e8f0; }
    body.day-mode .turn-speaker { color: #1d4ed8 !important; }
    body.day-mode .speaker-avatar { color: #0f172a !important; }
    body.day-mode .questions-box { background: #eff6ff; border-color: #bfdbfe; }
    body.day-mode .questions-box h4 { color: #1d4ed8 !important; }
    body.day-mode .questions-box ol { color: #1e293b !important; }
    body.day-mode .toolkit-section-title,
    body.day-mode .toolkit-term { color: #0f172a; }
    body.day-mode .toolkit-group-title { color: #1d4ed8; }
    body.day-mode .vocab-rule-card { background: #f8fafc; border-color: #93c5fd; border-left-color: #0284c7; }
    body.day-mode .vocab-rule-title { color: #0369a1; }
    body.day-mode .vocab-rule-list { color: #1e293b; }
    body.day-mode .vocab-rule-tips { border-top-color: #cbd5e1; }
    body.day-mode .vocab-rule-tip { color: #92400e; }
    body.day-mode .toolkit-card { background: #ffffff; box-shadow: 0 3px 10px rgba(15, 23, 42, 0.05); }
    body.day-mode .toolkit-meaning { color: #334155; }
    body.day-mode .toolkit-example { background: #f1f5f9; color: #1e40af; }
    body.day-mode .toolkit-register-pill { color: #6d28d9; background: rgba(139, 92, 246, 0.12); }
    body.day-mode .quick-check-panel { background: #f8fafc; border-color: #93c5fd; }
    body.day-mode .quick-check-panel h3 { color: #1d4ed8 !important; }
    body.day-mode .bank-chip { color: #1d4ed8; background: #eff6ff; border-color: #93c5fd; }
    body.day-mode .pair-label.std { background: #e2e8f0; color: #475569; }
    body.day-mode .pair-label.foc { background: #dbeafe; color: #1d4ed8; border-color: #93c5fd; }
    body.day-mode .discovery-box { background: #fffbeb; border-color: #fcd34d; }
    body.day-mode .discovery-title { color: #b45309; }
    body.day-mode .discovery-list { color: #78350f; }
    body.day-mode .s2-step-header { color: #0f172a; }
    body.day-mode .s2-step-num { background: #dbeafe; color: #1d4ed8; border-color: #93c5fd; }
    body.day-mode .s2-mini-situation { background: #eff6ff; border-color: #93c5fd; color: #1e293b; }
    body.day-mode .s2-mini-situation-label { color: #1d4ed8; }
    body.day-mode .takeaway-content { background: #f8fafc; border-color: #c4b5fd; }
    body.day-mode .takeaway-content h3 { color: #1d4ed8 !important; }
    body.day-mode .takeaway-content p { color: #1e293b !important; }
    body.day-mode .smart-grammar-box { background: #ffffff; border-color: #c4b5fd; }
    body.day-mode .smart-badge.timeline { background: #dbeafe; color: #1d4ed8; }
    body.day-mode .smart-badge.structure { background: #ede9fe; color: #6d28d9; }
    body.day-mode .timeline-svg-wrap { background: #f8fafc; border-color: #cbd5e1; }
    body.day-mode .tl-node-bg { fill: #ffffff; }
    body.day-mode .tl-pill-bg { fill: #dbeafe; }
    body.day-mode .tl-pill-bg-green { fill: #d1fae5; }
    body.day-mode .tl-pill-text,
    body.day-mode .tl-past-text { fill: #1d4ed8; }
    body.day-mode .tl-accent-text { fill: #6d28d9; }
    body.day-mode .tl-future-text { fill: #047857; }
    body.day-mode .diagram-flow { background: #f8fafc; border-color: #a78bfa; }
    body.day-mode .diagram-node { background: #ffffff; box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06); }
    body.day-mode .diagram-step-label { color: #1d4ed8; }
    body.day-mode .diagram-step-example { color: #334155; border-top-color: #e2e8f0; }
    body.day-mode .s2-summary-table-wrap { border-color: #cbd5e1; background: #ffffff; }
    body.day-mode .s2-summary-table th { background: #eff6ff; color: #1d4ed8; border-bottom-color: #bfdbfe; }
    body.day-mode .s2-summary-table td { color: #1e293b; border-bottom-color: #e2e8f0; }
    body.day-mode .contrast-card.good { background: #ecfdf5; border-color: #6ee7b7; color: #065f46; }
    body.day-mode .contrast-card.good .contrast-label { color: #047857; }
    body.day-mode .contrast-card.warn { background: #fef2f2; border-color: #fca5a5; color: #991b1b; }
    body.day-mode .contrast-card.warn .contrast-label { color: #b91c1c; }
    body.day-mode .unlock-item { background: #ffffff; border-color: #cbd5e1; color: #1e293b; }
    body.day-mode .formula-badge { background: #ede9fe; color: #5b21b6; }
    body.day-mode .s3-score-top span { color: #0f172a !important; }
    body.day-mode .s3-score-pill { color: #047857; background: #d1fae5; }
    body.day-mode .progress-track,
    body.day-mode .checklist-meter-bar { background: #e2e8f0; border-color: #cbd5e1; }
    body.day-mode .card-counter { color: #1d4ed8; }
    body.day-mode .type-badge { color: #6d28d9; background: #ede9fe; }
    body.day-mode .tier-pill { color: #0369a1; background: #e0f2fe; border-color: #7dd3fc; }
    body.day-mode .s3-tier-label { color: #334155; }
    body.day-mode .buggy-box { background: #fef2f2; color: #991b1b; }
    body.day-mode .option-btn { background: #ffffff; color: #0f172a; }
    body.day-mode .option-btn:hover { background: #eff6ff; }
    body.day-mode .option-btn.correct { background: #d1fae5; color: #065f46; }
    body.day-mode .option-btn.wrong { background: #fee2e2; color: #991b1b; }
    body.day-mode .ans-box { background: #ecfdf5; color: #065f46; }
    body.day-mode .teacher-cue-box { background: #eff6ff; border-color: #bfdbfe; border-left-color: #2563eb; }
    body.day-mode .raw-cues-box { background: #fffbeb; border-color: #f59e0b; }
    body.day-mode .raw-cues-list { color: #78350f; }
    body.day-mode .s4-optional-vocab-ref { background: #f8fafc; border-color: #cbd5e1; }
    body.day-mode .s4-optional-vocab-title { color: #0369a1; }
    body.day-mode .s4-optional-vocab-title span { color: #475569; }
    body.day-mode .s4-ref-chip { background: #ffffff; color: #1e293b; border-color: #cbd5e1; }
    body.day-mode .s4-bridge-box { background: #ecfdf5; border-color: #6ee7b7; color: #065f46; }
    body.day-mode .s4-bridge-title { color: #047857; }
    body.day-mode .s4-toolkit-box { background: #f5f3ff; border-color: #c4b5fd; }
    body.day-mode .kw-tag { background: #ede9fe; color: #5b21b6; border-color: #c4b5fd; }
    body.day-mode .scenario-group-pill { color: #047857; background: #d1fae5; }
    body.day-mode .case-box { background: #eff6ff; border-color: #93c5fd; color: #0f172a; }
    body.day-mode .mission-badge { color: #1d4ed8; }
    body.day-mode .trigger-num { background: #dbeafe; color: #1d4ed8; }
    body.day-mode .checklist-panel { background: #f8fafc; border-color: #c4b5fd; }
    body.day-mode .checklist-progress { color: #047857; background: #d1fae5; }
    body.day-mode .check-item { background: #ffffff; border-color: #e2e8f0; color: #1e293b; }
    body.day-mode .check-item.checked { background: #ecfdf5; border-color: #6ee7b7; color: #047857; }
    body.day-mode .recycled-chip { background: #ffffff; color: #475569; }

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

    /* Stage 1: Context (Hero SVG + Reading or Turn-by-Turn Dialogue with Avatars) + Speaking Toolkit + Quick Check */
    .stage1-hero {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.5rem;
      background: linear-gradient(135deg, rgba(59, 130, 246, 0.14), rgba(139, 92, 246, 0.12));
      border: 1px solid rgba(96, 165, 250, 0.3);
      border-radius: 14px;
      padding: 1.25rem 1.5rem;
      margin-bottom: 1.25rem;
    }
    .stage1-hero-text { flex: 1; min-width: 0; }
    .stage1-hero-art { width: 118px; height: 88px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
    .stage1-hero-art svg { width: 100%; height: 100%; filter: drop-shadow(0 6px 14px rgba(15, 23, 42, 0.45)); }
    @media (max-width: 600px) { .stage1-hero { flex-direction: column-reverse; align-items: flex-start; } .stage1-hero-art { width: 92px; height: 70px; } }

    .format-badge { display: inline-block; font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #6ee7b7; background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.35); padding: 0.2rem 0.55rem; border-radius: 5px; margin-bottom: 0.5rem; }
    .scene-intro { font-size: 0.92rem; color: var(--muted); margin-bottom: 0.85rem; }
    .reading-box { background: var(--card-inner); padding: 1.5rem 1.65rem; border-radius: 12px; line-height: 1.75; font-size: 1.02rem; margin-bottom: 1.35rem; border: 1px solid var(--border); color: #e2e8f0; }

    .dialogue-turns-box {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      background: var(--card-inner);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 1.35rem 1.5rem;
      margin-bottom: 1.35rem;
    }
    .dialogue-turn {
      display: grid;
      grid-template-columns: 145px 1fr 36px;
      gap: 0.85rem;
      align-items: center;
      padding: 0.65rem 0.85rem;
      border-radius: 10px;
      background: rgba(30, 41, 59, 0.52);
      border: 1px solid rgba(51, 65, 85, 0.6);
    }
    @media (max-width: 580px) { .dialogue-turn { grid-template-columns: 1fr 36px; gap: 0.35rem; } .turn-speaker-col { grid-column: 1 / -1; } }
    .turn-speaker-col { display: flex; align-items: center; gap: 0.55rem; }
    .speaker-avatar {
      width: 30px;
      height: 30px;
      border-radius: 999px;
      border: 1.5px solid #60a5fa;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.74rem;
      font-weight: 800;
      flex-shrink: 0;
    }
    .turn-speaker { font-weight: 800; color: #93c5fd; font-size: 0.9rem; }
    .turn-text { font-size: 0.99rem; color: #f1f5f9; line-height: 1.6; }

    .questions-box { background: rgba(59, 130, 246, 0.07); border: 1px solid rgba(59, 130, 246, 0.25); padding: 1.15rem 1.4rem; border-radius: 10px; margin-bottom: 2rem; }

    .toolkit-section-title { font-size: 1.25rem; font-weight: 800; color: #f8fafc; margin-bottom: 0.35rem; }
    .vocab-rules-wrap { display: flex; flex-direction: column; gap: 0.85rem; margin: 1rem 0 1.35rem; }
    .vocab-rule-card { background: rgba(15, 23, 42, 0.86); border: 1px solid rgba(59, 130, 246, 0.35); border-left: 4px solid #38bdf8; border-radius: 11px; padding: 1rem 1.25rem; }
    .vocab-rule-title { font-size: 0.96rem; font-weight: 800; color: #7dd3fc; margin-bottom: 0.45rem; }
    .vocab-rule-list { padding-left: 1.25rem; color: #e2e8f0; font-size: 0.92rem; line-height: 1.58; margin-bottom: 0.45rem; }
    .vocab-rule-list li { margin-bottom: 0.2rem; }
    .vocab-rule-tips { display: flex; flex-direction: column; gap: 0.35rem; border-top: 1px dashed rgba(148, 163, 184, 0.28); padding-top: 0.55rem; margin-top: 0.35rem; }
    .vocab-rule-tip { font-size: 0.88rem; color: #fde68a; line-height: 1.48; }
    .toolkit-group { margin-top: 1.25rem; }
    .toolkit-group-title { font-size: 0.82rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #93c5fd; margin-bottom: 0.7rem; }
    .toolkit-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.15rem; }
    @media (max-width: 1024px) { .toolkit-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 660px) { .toolkit-grid { grid-template-columns: 1fr; } }
    .toolkit-card {
      background: linear-gradient(180deg, rgba(15, 23, 42, 0.95), rgba(15, 23, 42, 0.82));
      border: 1px solid var(--border);
      border-top: 4px solid var(--tk-accent, #6366f1);
      border-radius: 14px;
      padding: 1.25rem 1.35rem;
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
      transition: transform 0.18s ease, border-color 0.18s ease;
    }
    .toolkit-card:hover { transform: translateY(-2px); border-color: var(--tk-accent, #6366f1); }
    .toolkit-card-top { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
    .toolkit-top-right { display: flex; align-items: center; gap: 0.4rem; }
    .toolkit-icon {
      width: 48px;
      height: 48px;
      border-radius: 13px;
      background: var(--badge-bg, linear-gradient(135deg, rgba(99, 102, 241, 0.34), rgba(59, 130, 246, 0.24)));
      border: 1.5px solid var(--badge-border, #818cf8);
      color: var(--badge-fg, #e0e7ff);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      box-shadow: 0 6px 16px rgba(15, 23, 42, 0.25);
    }
    .toolkit-icon svg { width: 26px; height: 26px; }
    body.day-mode .toolkit-icon,
    body.day-mode .stage-icon-badge,
    body.day-mode .s4-scenario-icon { color: var(--badge-solid, #4f46e5) !important; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08); }
    .toolkit-register-pill { font-size: 0.68rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; padding: 0.18rem 0.55rem; border-radius: 999px; background: rgba(139, 92, 246, 0.18); color: #d8b4fe; border: 1px solid rgba(139, 92, 246, 0.32); }
    .toolkit-term { font-size: 1.12rem; font-weight: 800; color: #f8fafc; letter-spacing: -0.01em; }
    .toolkit-meaning { font-size: 0.93rem; color: #cbd5e1; line-height: 1.5; }
    .toolkit-example { font-size: 0.9rem; color: #93c5fd; font-style: italic; background: rgba(30, 41, 59, 0.55); border-left: 3px solid var(--tk-accent, #3b82f6); padding: 0.5rem 0.7rem; border-radius: 0 7px 7px 0; margin-top: 0.15rem; }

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

    /* Stage 2: Guided Discovery (3-Step Inductive Sequence) */
    .s2-step-block { margin-bottom: 1.45rem; }
    .s2-step-header { display: flex; align-items: center; gap: 0.65rem; font-size: 0.92rem; font-weight: 800; color: #f1f5f9; margin-bottom: 0.75rem; letter-spacing: 0.01em; }
    .s2-step-num { display: inline-flex; align-items: center; justify-content: center; font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; padding: 0.2rem 0.6rem; border-radius: 999px; background: rgba(59, 130, 246, 0.2); color: #93c5fd; border: 1px solid rgba(96, 165, 250, 0.4); }
    .s2-mini-situation { background: rgba(59, 130, 246, 0.09); border: 1px solid rgba(59, 130, 246, 0.3); border-left: 4px solid var(--primary); border-radius: 10px; padding: 0.9rem 1.15rem; margin-bottom: 0.95rem; font-size: 0.98rem; color: #e2e8f0; line-height: 1.6; }
    .s2-mini-situation-label { font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #93c5fd; margin-bottom: 0.28rem; }
    .pairs-grid { display: grid; grid-template-columns: 1fr; gap: 0.95rem; margin-bottom: 0.25rem; }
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

    .smart-grammar-box { margin: 1.25rem 0; padding: 1.15rem 1.25rem; background: rgba(15, 23, 42, 0.72); border: 1px solid rgba(139, 92, 246, 0.4); border-radius: 12px; }
    .smart-grammar-header { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 0.85rem; }
    .smart-badge { font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; padding: 0.22rem 0.65rem; border-radius: 999px; }
    .smart-badge.timeline { background: rgba(59, 130, 246, 0.2); color: #93c5fd; border: 1px solid rgba(96, 165, 250, 0.45); }
    .smart-badge.structure { background: rgba(139, 92, 246, 0.2); color: #ddd6fe; border: 1px solid rgba(167, 139, 250, 0.45); }
    .smart-caption { font-size: 0.82rem; color: var(--muted); }
    .timeline-svg-wrap { background: rgba(30, 41, 59, 0.55); border: 1px solid rgba(51, 65, 85, 0.85); border-radius: 10px; padding: 0.7rem 0.85rem; margin-bottom: 0.9rem; }
    .contrast-strip { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 0.8rem; margin-top: 0.9rem; }
    .contrast-card { padding: 0.85rem 1rem; border-radius: 9px; font-size: 0.9rem; line-height: 1.5; }
    .contrast-card.good { background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(16, 185, 129, 0.38); color: #d1fae5; }
    .contrast-card.warn { background: rgba(239, 68, 68, 0.11); border: 1px solid rgba(239, 68, 68, 0.36); color: #fee2e2; }
    .contrast-label { font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.35rem; }
    .contrast-card.good .contrast-label { color: #6ee7b7; }
    .contrast-card.warn .contrast-label { color: #fca5a5; }

    .diagram-flow { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 0.65rem; margin: 0.75rem 0 0.25rem; padding: 1.05rem; background: rgba(30, 41, 59, 0.55); border: 1px dashed rgba(139, 92, 246, 0.45); border-radius: 10px; }
    .diagram-node { background: var(--card-bg); border: 1px solid var(--primary); border-radius: 9px; padding: 0.65rem 1rem; display: flex; flex-direction: column; align-items: center; text-align: center; min-width: 145px; }
    .diagram-step-label { font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #93c5fd; margin-bottom: 0.2rem; }
    .diagram-step-text { font-size: 0.95rem; font-weight: 700; color: #f8fafc; }
    .diagram-step-example { font-size: 0.84rem; font-style: italic; color: #cbd5e1; margin-top: 0.4rem; padding-top: 0.35rem; border-top: 1px dashed rgba(148, 163, 184, 0.32); line-height: 1.4; }
    .s2-summary-table-wrap { margin: 1rem 0 0.25rem; overflow-x: auto; border-radius: 10px; border: 1px solid rgba(99, 102, 241, 0.35); background: rgba(15, 23, 42, 0.72); }
    .s2-summary-table { width: 100%; border-collapse: collapse; font-size: 0.9rem; text-align: left; }
    .s2-summary-table th { padding: 0.65rem 0.9rem; font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #93c5fd; background: rgba(59, 130, 246, 0.14); border-bottom: 1px solid rgba(99, 102, 241, 0.32); }
    .s2-summary-table td { padding: 0.65rem 0.9rem; color: #e2e8f0; border-bottom: 1px solid rgba(51, 65, 85, 0.65); line-height: 1.48; vertical-align: top; }
    .s2-summary-table tbody tr:last-child td { border-bottom: none; }
    .diagram-arrow { display: inline-flex; align-items: center; justify-content: center; }

    .unlocks-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.95rem; margin-top: 1.15rem; }
    @media (max-width: 860px) { .unlocks-grid { grid-template-columns: 1fr; } }
    .unlock-item { background: rgba(30, 41, 59, 0.65); padding: 0.9rem 1.15rem; border-radius: 8px; border-left: 4px solid var(--primary); font-size: 0.94rem; }
    .unlock-item.gold { border-left-color: #fbbf24; }
    .unlock-item.watch { border-left-color: #f87171; }
    .formula-badge { background: linear-gradient(135deg, rgba(59, 130, 246, 0.16), rgba(139, 92, 246, 0.16)); border: 1px solid var(--accent); padding: 0.85rem 1.15rem; border-radius: 9px; text-align: center; font-size: 1.02rem; font-weight: 700; color: #c4b5fd; margin-top: 1.15rem; }

    /* Stage 3 & Stage 4: Navigable Cards + Live Score Bar */
    .s3-score-bar {
      background: var(--card-inner);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 0.85rem 1.15rem;
      margin-bottom: 1.15rem;
    }
    .s3-score-top { display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; flex-wrap: wrap; font-size: 0.84rem; margin-bottom: 0.5rem; }
    .s3-score-pill { font-weight: 700; color: #6ee7b7; background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.35); padding: 0.16rem 0.6rem; border-radius: 999px; font-size: 0.78rem; }
    .progress-track { width: 100%; height: 9px; background: rgba(30, 41, 59, 0.95); border-radius: 999px; overflow: hidden; border: 1px solid rgba(51, 65, 85, 0.8); }
    .progress-fill { height: 100%; width: 0%; background: linear-gradient(90deg, #3b82f6, #10b981); border-radius: 999px; transition: width 0.35s ease; }

    .card-nav-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.75rem; }
    .stepper { display: flex; gap: 0.35rem; align-items: center; flex-wrap: wrap; }
    .step-dot { width: 32px; height: 32px; border-radius: 8px; border: 1px solid var(--border); background: var(--card-inner); color: var(--muted); font-size: 0.82rem; font-weight: 700; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s; }
    .step-dot:hover { border-color: var(--primary); color: var(--text); }
    .step-dot.active { background: var(--primary); color: white; border-color: var(--primary); }
    .step-dot.dot-correct { background: rgba(16, 185, 129, 0.24); border-color: var(--success); color: #6ee7b7; }
    .step-dot.dot-wrong { background: rgba(239, 68, 68, 0.2); border-color: var(--danger); color: #fca5a5; }
    .step-dot.active.dot-correct, .step-dot.active.dot-wrong { box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.45); }
    .s3-tier-groups { display: flex; flex-direction: column; gap: 0.7rem; }
    .s3-tier-group { display: flex; flex-direction: column; gap: 0.35rem; }
    .s3-tier-label { font-size: 0.7rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #93c5fd; }
    .tier-pill { font-size: 0.69rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; padding: 0.18rem 0.55rem; border-radius: 999px; background: rgba(14, 165, 233, 0.16); color: #7dd3fc; border: 1px solid rgba(56, 189, 248, 0.38); }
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

    /* Stage 4: Guided Turns (Contextual Header + 3 Distinct Zones) */
    .s4-scenario-header { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1rem; padding-bottom: 0.85rem; border-bottom: 1px solid rgba(51, 65, 85, 0.75); }
    .s4-scenario-icon {
      width: 50px;
      height: 50px;
      border-radius: 14px;
      background: var(--badge-bg, linear-gradient(135deg, rgba(16, 185, 129, 0.34), rgba(6, 182, 212, 0.24)));
      border: 1.5px solid var(--badge-border, #34d399);
      color: var(--badge-fg, #d1fae5);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      box-shadow: 0 6px 16px rgba(15, 23, 42, 0.25);
    }
    .s4-scenario-icon svg { width: 26px; height: 26px; }
    .scenario-group-pill { font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #6ee7b7; background: rgba(16, 185, 129, 0.14); border: 1px solid rgba(16, 185, 129, 0.32); padding: 0.18rem 0.55rem; border-radius: 5px; }
    .teacher-cue-box { background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.28); border-left: 4px solid var(--primary); padding: 1.05rem 1.25rem; border-radius: 10px; margin-bottom: 0.95rem; font-size: 1.04rem; color: #f8fafc; }
    .raw-cues-box { background: rgba(245, 158, 11, 0.08); border: 1px dashed rgba(245, 158, 11, 0.45); padding: 1rem 1.2rem; border-radius: 10px; margin-bottom: 0.95rem; }
    .raw-cues-list { padding-left: 1.25rem; color: #fde68a; font-size: 0.96rem; line-height: 1.65; }
    .s4-optional-vocab-ref { background: rgba(15, 23, 42, 0.55); border: 1px solid rgba(148, 163, 184, 0.25); border-radius: 11px; padding: 0.8rem 1.05rem; margin-bottom: 1.15rem; }
    .s4-optional-vocab-title { font-size: 0.78rem; font-weight: 800; color: #7dd3fc; letter-spacing: 0.02em; margin-bottom: 0.55rem; }
    .s4-optional-vocab-title span { font-weight: 500; color: var(--muted); }
    .s4-optional-vocab-chips { display: flex; flex-wrap: wrap; gap: 0.4rem; }
    .s4-ref-chip { background: rgba(30, 41, 59, 0.78); color: #e2e8f0; border: 1px solid rgba(148, 163, 184, 0.3); font-size: 0.79rem; font-weight: 600; padding: 0.22rem 0.62rem; border-radius: 999px; }
    .s4-bridge-box { background: rgba(16, 185, 129, 0.08); border: 1px dashed rgba(16, 185, 129, 0.42); padding: 0.9rem 1.15rem; border-radius: 10px; color: #d1fae5; font-size: 0.95rem; }
    .s4-bridge-title { font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #6ee7b7; margin-bottom: 0.35rem; }
    .s4-toolkit-box { background: rgba(139, 92, 246, 0.08); border: 1px solid rgba(139, 92, 246, 0.32); padding: 0.9rem 1.15rem; border-radius: 10px; }
    .keywords-badge { display: flex; flex-wrap: wrap; gap: 0.45rem; margin-top: 0.45rem; }
    .kw-tag { background: rgba(139, 92, 246, 0.22); color: #e9d5ff; border: 1px solid rgba(167, 139, 250, 0.42); font-size: 0.82rem; font-weight: 600; padding: 0.26rem 0.7rem; border-radius: 999px; }

    /* Stage 4 Passive Teacher-Paced Indicator & Hidden Model Answer */
    .turn-passive-row { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-top: 0.5rem; pointer-events: none; user-select: none; }
    .turn-passive-pill { width: 32px; height: 32px; border-radius: 8px; border: 1px solid var(--border); background: var(--card-bg); color: var(--muted); font-size: 0.8rem; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; }
    .turn-passive-pill.active { background: var(--primary); border-color: var(--primary); color: #ffffff; }
    .turn-passive-pill.done { background: rgba(16, 185, 129, 0.2); border-color: var(--success); color: #6ee7b7; }
    .turn-passive-status { font-size: 0.84rem; font-weight: 700; color: #93c5fd; margin-top: 0.35rem; }
    .turn-model-answer-box {
      display: none;
      margin-top: 1rem;
      padding: 1rem 1.25rem;
      background: rgba(16, 185, 129, 0.14);
      border: 1px solid rgba(16, 185, 129, 0.42);
      border-left: 4px solid var(--success);
      border-radius: 10px;
      color: #d1fae5;
      font-size: 1rem;
      line-height: 1.6;
      animation: fadeIn 0.28s ease;
    }
    .turn-model-answer-box.revealed { display: block; }
    .turn-model-label { font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #6ee7b7; margin-bottom: 0.35rem; }
    body.day-mode .turn-model-answer-box { background: #ecfdf5; border-color: #6ee7b7; color: #065f46; }
    body.day-mode .turn-model-label { color: #047857; }
    body.day-mode .turn-passive-status { color: #1d4ed8; }
    body.day-mode .turn-passive-pill.done { background: #d1fae5; color: #047857; }

    /* Stage 5 Progressive Sample Responses (Teacher-Paced Only) */
    .trigger-card-wrap { display: flex; flex-direction: column; flex: 1; gap: 0.55rem; }
    .trigger-samples-box {
      display: none;
      margin-top: 0.35rem;
      padding: 0.8rem 1rem;
      background: rgba(16, 185, 129, 0.12);
      border: 1px solid rgba(16, 185, 129, 0.38);
      border-left: 3.5px solid var(--success);
      border-radius: 9px;
      animation: fadeIn 0.28s ease;
    }
    .trigger-samples-box.revealed { display: block; }
    .trigger-samples-label { font-size: 0.7rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #6ee7b7; margin-bottom: 0.35rem; }
    .trigger-samples-list { padding-left: 1.15rem; font-size: 0.92rem; color: #d1fae5; line-height: 1.55; }
    body.day-mode .trigger-samples-box { background: #ecfdf5; border-color: #6ee7b7; }
    body.day-mode .trigger-samples-label { color: #047857; }
    body.day-mode .trigger-samples-list { color: #065f46; }

    /* Stage 5: Open Talk Mission Cards + Visual Progress Meter */
    .open-talk-layout { display: grid; grid-template-columns: 1.35fr 1fr; gap: 1.5rem; align-items: start; }
    @media (max-width: 820px) { .open-talk-layout { grid-template-columns: 1fr; } }
    .case-box {
      background: linear-gradient(135deg, rgba(59, 130, 246, 0.14), rgba(139, 92, 246, 0.12));
      border: 1px solid rgba(96, 165, 250, 0.42);
      padding: 1.3rem 1.45rem;
      border-radius: 14px;
      margin-bottom: 1.35rem;
      font-size: 1.03rem;
      line-height: 1.65;
    }
    .mission-badge { display: inline-flex; align-items: center; gap: 0.35rem; font-size: 0.7rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: #93c5fd; margin-bottom: 0.45rem; }
    .trigger-card {
      display: flex;
      align-items: flex-start;
      gap: 0.85rem;
      background: var(--card-inner);
      border: 1px solid var(--border);
      border-left: 3.5px solid var(--primary);
      border-radius: 11px;
      padding: 1.05rem 1.2rem;
      margin-bottom: 0.85rem;
      font-size: 0.99rem;
      color: #f1f5f9;
      line-height: 1.55;
    }
    .trigger-num {
      width: 26px;
      height: 26px;
      border-radius: 999px;
      background: rgba(59, 130, 246, 0.2);
      border: 1px solid rgba(96, 165, 250, 0.45);
      color: #bfdbfe;
      font-size: 0.8rem;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-top: 0.08rem;
    }
    .checklist-panel { background: var(--card-inner); border: 1px solid rgba(139, 92, 246, 0.4); border-radius: 14px; padding: 1.35rem; }
    .checklist-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.55rem; }
    .checklist-progress { font-size: 0.78rem; font-weight: 700; color: #6ee7b7; background: rgba(16, 185, 129, 0.16); border: 1px solid rgba(16, 185, 129, 0.35); padding: 0.2rem 0.55rem; border-radius: 999px; }
    .checklist-meter-bar { width: 100%; height: 8px; background: rgba(30, 41, 59, 0.95); border-radius: 999px; overflow: hidden; margin-bottom: 0.9rem; border: 1px solid rgba(51, 65, 85, 0.8); }
    .checklist-meter-fill { height: 100%; width: 0%; background: linear-gradient(90deg, #8b5cf6, #10b981); border-radius: 999px; transition: width 0.3s ease; }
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

    /* ==========================================
       OPENING CONTEXT FORMATS (.ctx-wa, .ctx-mail, .ctx-ticket) — NO TTS
       ========================================== */
    .ctx-reveal-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      background: rgba(59, 130, 246, 0.14);
      border: 1px solid rgba(96, 165, 250, 0.4);
      color: #bfdbfe;
      font-size: 0.78rem;
      font-weight: 700;
      padding: 0.32rem 0.72rem;
      border-radius: 7px;
      cursor: pointer;
      margin-bottom: 0.55rem;
    }
    .ctx-reveal-btn:hover { background: rgba(59, 130, 246, 0.24); }

    /* WhatsApp Chat */
    .ctx-wa {
      border-radius: 14px;
      overflow: hidden;
      border: 1px solid rgba(16, 185, 129, 0.35);
      background: #0b141a;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28);
    }
    .ctx-wa-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.7rem 1rem;
      background: #202c33;
      border-bottom: 1px solid rgba(148, 163, 184, 0.16);
    }
    .ctx-wa-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: #00a884;
      color: #ffffff;
      font-weight: 800;
      font-size: 0.82rem;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .ctx-wa-meta { flex: 1; min-width: 0; }
    .ctx-wa-name { font-size: 0.92rem; font-weight: 700; color: #e9edef; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .ctx-wa-status { font-size: 0.73rem; color: #8696a0; }
    .ctx-wa-badge { font-size: 0.68rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #6ee7b7; background: rgba(0, 168, 132, 0.18); border: 1px solid rgba(0, 168, 132, 0.45); padding: 0.16rem 0.5rem; border-radius: 999px; }
    .ctx-wa-body {
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.55rem;
      background-color: #0b141a;
      background-image: radial-gradient(rgba(148, 163, 184, 0.08) 1px, transparent 1px);
      background-size: 16px 16px;
    }
    .ctx-wa-row { display: flex; }
    .ctx-wa-row.is-in { justify-content: flex-start; }
    .ctx-wa-row.is-out { justify-content: flex-end; }
    .ctx-wa-bubble {
      max-width: 82%;
      padding: 0.55rem 0.8rem 0.4rem;
      border-radius: 10px;
      font-size: 0.95rem;
      line-height: 1.48;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
    }
    .ctx-wa-bubble.in { background: #202c33; color: #e9edef; border-top-left-radius: 2px; }
    .ctx-wa-bubble.out { background: #005c4b; color: #e9edef; border-top-right-radius: 2px; }
    .ctx-wa-sender { font-size: 0.72rem; font-weight: 700; color: #53bdeb; margin-bottom: 0.18rem; }
    .ctx-wa-foot { display: flex; justify-content: flex-end; align-items: center; gap: 0.3rem; font-size: 0.67rem; color: rgba(233, 237, 239, 0.65); margin-top: 0.22rem; }
    .ctx-wa-ticks { color: #53bdeb; font-weight: 700; letter-spacing: -0.08em; }

    /* Email Thread */
    .ctx-mail {
      border-radius: 14px;
      overflow: hidden;
      border: 1px solid var(--border);
      background: var(--card-inner);
    }
    .ctx-mail-thread-bar {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      padding: 0.75rem 1rem;
      background: rgba(59, 130, 246, 0.12);
      border-bottom: 1px solid var(--border);
    }
    .ctx-mail-thread-subject { flex: 1; font-size: 0.96rem; font-weight: 800; color: #f8fafc; }
    .ctx-mail-count { font-size: 0.72rem; font-weight: 700; color: #93c5fd; background: rgba(59, 130, 246, 0.16); border: 1px solid rgba(96, 165, 250, 0.35); padding: 0.16rem 0.52rem; border-radius: 999px; }
    .ctx-mail-list { padding: 0.85rem; display: flex; flex-direction: column; gap: 0.8rem; }
    .ctx-mail-card { background: var(--card-bg); border: 1px solid var(--border); border-radius: 10px; padding: 0.85rem 1rem; }
    .ctx-mail-header {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.32rem 0.85rem;
      padding-bottom: 0.6rem;
      margin-bottom: 0.65rem;
      border-bottom: 1px solid rgba(148, 163, 184, 0.22);
      font-size: 0.82rem;
    }
    @media (max-width: 640px) { .ctx-mail-header { grid-template-columns: 1fr; } }
    .ctx-mail-field { display: flex; gap: 0.4rem; min-width: 0; }
    .ctx-mail-key { font-weight: 800; color: #93c5fd; min-width: 52px; flex-shrink: 0; }
    .ctx-mail-val { color: #e2e8f0; overflow-wrap: anywhere; }
    .ctx-mail-body { font-size: 0.96rem; line-height: 1.6; color: #f1f5f9; }

    /* Ticket Log */
    .ctx-ticket {
      border-radius: 14px;
      overflow: hidden;
      border: 1px solid rgba(139, 92, 246, 0.38);
      background: var(--card-inner);
    }
    .ctx-ticket-header {
      padding: 0.95rem 1.1rem;
      background: rgba(15, 23, 42, 0.9);
      border-bottom: 1px solid var(--border);
    }
    .ctx-ticket-top-row { display: flex; align-items: center; gap: 0.45rem; flex-wrap: wrap; margin-bottom: 0.45rem; }
    .ctx-ticket-id { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.78rem; font-weight: 800; color: #c4b5fd; background: rgba(139, 92, 246, 0.18); border: 1px solid rgba(139, 92, 246, 0.4); padding: 0.14rem 0.5rem; border-radius: 6px; }
    .ctx-ticket-pill { font-size: 0.7rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; padding: 0.16rem 0.52rem; border-radius: 999px; border: 1px solid transparent; }
    .ctx-ticket-pill.status-open { background: rgba(59, 130, 246, 0.18); color: #93c5fd; border-color: rgba(59, 130, 246, 0.4); }
    .ctx-ticket-pill.status-progress { background: rgba(245, 158, 11, 0.18); color: #fde68a; border-color: rgba(245, 158, 11, 0.4); }
    .ctx-ticket-pill.status-resolved { background: rgba(16, 185, 129, 0.18); color: #6ee7b7; border-color: rgba(16, 185, 129, 0.4); }
    .ctx-ticket-pill.priority-high { background: rgba(239, 68, 68, 0.18); color: #fca5a5; border-color: rgba(239, 68, 68, 0.4); }
    .ctx-ticket-pill.priority-medium { background: rgba(245, 158, 11, 0.14); color: #fcd34d; border-color: rgba(245, 158, 11, 0.35); }
    .ctx-ticket-pill.priority-low { background: rgba(148, 163, 184, 0.16); color: #cbd5e1; border-color: rgba(148, 163, 184, 0.35); }
    .ctx-ticket-title { font-size: 1.02rem; font-weight: 800; color: #f8fafc; margin-bottom: 0.35rem; }
    .ctx-ticket-meta-row { display: flex; flex-wrap: wrap; gap: 0.4rem 1rem; font-size: 0.78rem; color: #94a3b8; }
    .ctx-ticket-description { padding: 0.85rem 1rem; background: rgba(59, 130, 246, 0.08); border-bottom: 1px dashed rgba(148, 163, 184, 0.25); }
    .ctx-ticket-desc-label { font-size: 0.71rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #93c5fd; margin-bottom: 0.28rem; }
    .ctx-ticket-desc-body { font-size: 0.94rem; line-height: 1.56; color: #e2e8f0; }
    .ctx-ticket-notes { padding: 0.9rem 1rem; display: flex; flex-direction: column; gap: 0.65rem; }
    .ctx-ticket-note { background: var(--card-bg); border: 1px solid var(--border); border-left: 3px solid #6366f1; border-radius: 9px; padding: 0.72rem 0.9rem; }
    .ctx-ticket-note.is-resolution { border-left-color: #10b981; }
    .ctx-ticket-note-head { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem; flex-wrap: wrap; }
    .ctx-ticket-author { font-size: 0.84rem; font-weight: 800; color: #e2e8f0; }
    .ctx-ticket-role { font-size: 0.7rem; color: #94a3b8; margin-left: 0.35rem; }
    .ctx-ticket-tag { font-size: 0.67rem; font-weight: 800; text-transform: uppercase; color: #6ee7b7; background: rgba(16, 185, 129, 0.16); border: 1px solid rgba(16, 185, 129, 0.35); padding: 0.1rem 0.42rem; border-radius: 999px; margin-left: 0.4rem; }
    .ctx-ticket-time { font-size: 0.73rem; color: #94a3b8; }
    .ctx-ticket-note-text { font-size: 0.94rem; line-height: 1.55; color: #f1f5f9; }

    /* Day mode overrides for .ctx-wa, .ctx-mail, .ctx-ticket */
    body.day-mode .ctx-reveal-btn { background: #eff6ff; border-color: #93c5fd; color: #1d4ed8; }
    body.day-mode .ctx-wa { border-color: #6ee7b7; background: #efeae2; box-shadow: 0 4px 16px rgba(15, 23, 42, 0.08); }
    body.day-mode .ctx-wa-header { background: #008069; border-bottom-color: rgba(0, 0, 0, 0.08); }
    body.day-mode .ctx-wa-avatar { background: #ffffff; color: #008069; }
    body.day-mode .ctx-wa-status { color: rgba(255, 255, 255, 0.85); }
    body.day-mode .ctx-wa-badge { background: rgba(255, 255, 255, 0.2); border-color: rgba(255, 255, 255, 0.45); color: #ffffff; }
    body.day-mode .ctx-wa-body { background-color: #efeae2; background-image: radial-gradient(rgba(15, 23, 42, 0.06) 1px, transparent 1px); }
    body.day-mode .ctx-wa-bubble.in { background: #ffffff; color: #111b21; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.12); }
    body.day-mode .ctx-wa-bubble.out { background: #d9fdd3; color: #111b21; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.12); }
    body.day-mode .ctx-wa-sender { color: #0284c7; }
    body.day-mode .ctx-wa-foot { color: #667781; }
    body.day-mode .ctx-wa-ticks { color: #53bdeb; }
    body.day-mode .ctx-mail-thread-bar { background: #eff6ff; }
    body.day-mode .ctx-mail-thread-subject { color: #0f172a; }
    body.day-mode .ctx-mail-count { color: #1d4ed8; background: #dbeafe; border-color: #93c5fd; }
    body.day-mode .ctx-mail-key { color: #1d4ed8; }
    body.day-mode .ctx-mail-val, body.day-mode .ctx-mail-body { color: #1e293b; }
    body.day-mode .ctx-ticket-header { background: #f8fafc; }
    body.day-mode .ctx-ticket-id { color: #6d28d9; background: #ede9fe; border-color: #c4b5fd; }
    body.day-mode .ctx-ticket-title, body.day-mode .ctx-ticket-author { color: #0f172a; }
    body.day-mode .ctx-ticket-meta-row, body.day-mode .ctx-ticket-role, body.day-mode .ctx-ticket-time { color: #475569; }
    body.day-mode .ctx-ticket-description { background: #eff6ff; border-bottom-color: #cbd5e1; }
    body.day-mode .ctx-ticket-desc-label { color: #1d4ed8; }
    body.day-mode .ctx-ticket-desc-body { color: #1e293b; }
    body.day-mode .ctx-ticket-note-text { color: #1e293b; }
    body.day-mode .ctx-ticket-pill.status-open { color: #1d4ed8; background: #dbeafe; border-color: #93c5fd; }
    body.day-mode .ctx-ticket-pill.status-progress { color: #92400e; background: #fef3c7; border-color: #fcd34d; }
    body.day-mode .ctx-ticket-pill.status-resolved { color: #065f46; background: #d1fae5; border-color: #6ee7b7; }
    body.day-mode .ctx-ticket-pill.priority-high { color: #b91c1c; background: #fee2e2; border-color: #fca5a5; }
    body.day-mode .ctx-ticket-pill.priority-medium { color: #92400e; background: #fef3c7; border-color: #fcd34d; }
    body.day-mode .ctx-ticket-pill.priority-low { color: #334155; background: #e2e8f0; border-color: #cbd5e1; }
    body.day-mode .ctx-ticket-tag { color: #065f46; background: #d1fae5; border-color: #6ee7b7; }

    /* ==========================================
       GAMIFIED VOCABULARY PRACTICE LAB (NO SPACEBAR SHORTCUTS)
       ========================================== */
    .vocab-games-panel {
      margin-top: 1.85rem;
      padding: 1.35rem 1.5rem;
      background: rgba(15, 23, 42, 0.86);
      border: 1px solid rgba(139, 92, 246, 0.38);
      border-radius: 14px;
    }
    .vg-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 0.85rem; flex-wrap: wrap; margin-bottom: 1rem; }
    .vg-title { font-size: 1.08rem; font-weight: 800; color: #c4b5fd; margin: 0 0 0.2rem; }
    .vg-subtitle { font-size: 0.82rem; color: var(--muted); margin: 0; }
    .vg-tabs { display: flex; gap: 0.4rem; flex-wrap: wrap; }
    .vg-tab-btn { background: var(--card-bg); border: 1px solid var(--border); color: var(--muted); padding: 0.38rem 0.78rem; border-radius: 8px; font-size: 0.8rem; font-weight: 700; cursor: pointer; }
    .vg-tab-btn.active { background: var(--accent); border-color: var(--accent); color: #ffffff; }
    .vg-pane { display: none; }
    .vg-pane.active { display: block; }
    .mp-toolbar, .fc-toolbar { display: flex; justify-content: space-between; align-items: center; gap: 0.65rem; flex-wrap: wrap; margin-bottom: 0.85rem; }
    .mp-stats, .fc-filters, .fc-dir-toggle { display: flex; gap: 0.45rem; flex-wrap: wrap; align-items: center; }
    .fc-dir-toggle .vg-btn-ghost { font-size: 0.74rem; padding: 0.26rem 0.58rem; }
    .mp-pill { font-size: 0.76rem; font-weight: 700; color: #6ee7b7; background: rgba(16, 185, 129, 0.14); border: 1px solid rgba(16, 185, 129, 0.35); padding: 0.2rem 0.6rem; border-radius: 999px; }
    .mp-pill-attempts { color: #bfdbfe; background: rgba(59, 130, 246, 0.14); border-color: rgba(59, 130, 246, 0.35); }
    .vg-btn-ghost { background: var(--card-bg); border: 1px solid var(--border); color: var(--text); padding: 0.36rem 0.75rem; border-radius: 8px; font-size: 0.79rem; font-weight: 700; cursor: pointer; }
    .vg-btn-ghost:hover, .vg-btn-ghost.active { border-color: var(--primary); color: #93c5fd; }
    .vg-btn-primary { background: var(--primary); border: 1px solid var(--primary); color: #ffffff; padding: 0.42rem 0.9rem; border-radius: 8px; font-size: 0.82rem; font-weight: 700; cursor: pointer; }
    .vg-btn-review { background: rgba(245, 158, 11, 0.16); border: 1px solid rgba(245, 158, 11, 0.45); color: #fde68a; padding: 0.42rem 0.85rem; border-radius: 8px; font-size: 0.82rem; font-weight: 700; cursor: pointer; }
    .vg-btn-review.is-marked { background: rgba(245, 158, 11, 0.32); border-color: #f59e0b; color: #fffbeb; }
    .mp-grid { display: grid; grid-template-columns: 1fr 1.25fr; gap: 0.75rem; }
    @media (max-width: 720px) { .mp-grid { grid-template-columns: 1fr; } }
    .mp-col { display: flex; flex-direction: column; gap: 0.48rem; }
    .mp-tile { text-align: left; background: var(--card-bg); border: 1px solid var(--border); color: var(--text); padding: 0.62rem 0.85rem; border-radius: 9px; font-size: 0.86rem; font-weight: 600; cursor: pointer; transition: all 0.16s; line-height: 1.4; }
    .mp-tile:hover:not(:disabled) { border-color: var(--primary); }
    .mp-tile.selected { border-color: #38bdf8; background: rgba(56, 189, 248, 0.18); box-shadow: 0 0 0 1px #38bdf8; }
    .mp-tile.matched { border-color: #10b981; background: rgba(16, 185, 129, 0.16); color: #6ee7b7; cursor: default; }
    .mp-tile.wrong { border-color: #ef4444; background: rgba(239, 68, 68, 0.2); color: #fca5a5; }
    .mp-done-banner { margin-top: 0.8rem; padding: 0.6rem 0.9rem; border-radius: 9px; background: rgba(16, 185, 129, 0.16); border: 1px solid rgba(16, 185, 129, 0.4); color: #6ee7b7; font-size: 0.88rem; font-weight: 700; text-align: center; }
    .fc-card { background: var(--card-bg); border: 1px solid rgba(139, 92, 246, 0.4); border-radius: 12px; padding: 1.35rem 1.5rem; min-height: 145px; display: flex; flex-direction: column; justify-content: center; gap: 0.55rem; margin-bottom: 0.85rem; }
    .fc-card.is-flipped { border-color: #10b981; }
    .fc-card-top { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; }
    .fc-hint { font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #a78bfa; }
    .fc-review-flag { font-size: 0.72rem; font-weight: 800; color: #fde68a; background: rgba(245, 158, 11, 0.2); border: 1px solid rgba(245, 158, 11, 0.45); padding: 0.12rem 0.48rem; border-radius: 999px; }
    .fc-front-text { font-size: 1.32rem; font-weight: 800; color: #f8fafc; line-height: 1.38; }
    .fc-card.is-def-first .fc-front-text { font-size: 1.12rem; font-weight: 700; }
    .fc-back-area { border-top: 1px dashed rgba(148, 163, 184, 0.28); padding-top: 0.65rem; }
    .fc-back-meaning { font-size: 1rem; font-weight: 700; color: #6ee7b7; margin-bottom: 0.3rem; }
    .fc-back-example { font-size: 0.88rem; font-style: italic; color: #cbd5e1; }
    .fc-controls { display: flex; gap: 0.5rem; flex-wrap: wrap; justify-content: center; }
    .fc-collapsible.has-sibling { margin-bottom: 1.15rem; padding-bottom: 1rem; border-bottom: 1px dashed rgba(148, 163, 184, 0.28); }
    .fc-collapse-toggle {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
      background: rgba(139, 92, 246, 0.14);
      border: 1px dashed rgba(167, 139, 250, 0.55);
      color: #ddd6fe;
      padding: 0.62rem 0.95rem;
      border-radius: 10px;
      font-size: 0.86rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.18s ease;
    }
    .fc-collapse-toggle:hover { background: rgba(139, 92, 246, 0.24); border-color: #a78bfa; color: #ffffff; }
    .fc-collapse-toggle[aria-expanded="true"] { background: rgba(139, 92, 246, 0.22); border-style: solid; }
    .fc-collapse-meta { font-size: 0.74rem; font-weight: 700; opacity: 0.85; background: rgba(15, 23, 42, 0.45); padding: 0.12rem 0.52rem; border-radius: 999px; }
    .fc-collapsible-body { margin-top: 0.85rem; }

    body.day-mode .vocab-games-panel { background: #f8fafc; border-color: #c4b5fd; }
    body.day-mode .fc-collapse-toggle { background: #f5f3ff; border-color: #a78bfa; color: #6d28d9; }
    body.day-mode .fc-collapse-toggle:hover { background: #ede9fe; color: #5b21b6; }
    body.day-mode .fc-collapse-meta { background: #ede9fe; color: #5b21b6; }
    body.day-mode .vg-title { color: #6d28d9; }
    body.day-mode .mp-pill { color: #065f46; background: #d1fae5; border-color: #6ee7b7; }
    body.day-mode .mp-pill-attempts { color: #1d4ed8; background: #dbeafe; border-color: #93c5fd; }
    body.day-mode .mp-tile { background: #ffffff; color: #0f172a; }
    body.day-mode .mp-tile.selected { background: #e0f2fe; border-color: #0284c7; }
    body.day-mode .mp-tile.matched { background: #d1fae5; border-color: #10b981; color: #065f46; }
    body.day-mode .mp-tile.wrong { background: #fee2e2; border-color: #ef4444; color: #991b1b; }
    body.day-mode .fc-front-text { color: #0f172a; }
    body.day-mode .fc-back-meaning { color: #047857; }
    body.day-mode .fc-back-example { color: #334155; }
    body.day-mode .vg-btn-review { color: #92400e; background: #fef3c7; border-color: #fcd34d; }
    body.day-mode .vg-btn-review.is-marked { color: #78350f; background: #fde68a; border-color: #d97706; }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <div class="brand-top">
        <span class="badge-code">${escape(resolvedMilestoneCode)}</span>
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
      <button type="button" class="theme-toggle-btn" id="btn-theme-toggle" title="Switch Day / Night Mode">☀️ Modo Día</button>
    </nav>
  </header>

  <main>
    <!-- STAGE 1: INITIAL CONTEXT (HERO SVG + READING OR DIALOGUE WITH AVATARS) + SPEAKING TOOLKIT -->
    <section id="stage-1" class="slide-stage active">
      <div class="deck-card">
        <span class="stage-pill">Stage 1 • Context &amp; Speaking Toolkit</span>

        ${reading ? `
          <div class="split-hero ${showHeroMedia ? '' : 'no-media'}">
            <div class="split-hero-copy">
              <div><span class="format-badge">${escape(contextFormatLabel)}</span></div>
              <h2 class="stage-title">${escape(reading.title || 'In Context')}</h2>
              <p>${escape(stage1IntroInstruction)}</p>
            </div>
            ${showHeroMedia ? `
              <div class="split-hero-media">
                <img class="photo-hero-img" src="${scenePhoto.url}" referrerpolicy="no-referrer" alt="${escape(reading.title || 'Lesson scene')}" data-fallback-svg="${scenePhoto.fallbackDataUri}" onerror="this.onerror=null;this.src=this.dataset.fallbackSvg;">
              </div>
            ` : ''}
          </div>
          <div class="stage1-context-grid ${showStage1Questions ? '' : 'single-col'}">
            <div>
              ${renderContextReading(reading, allowedStage1VocabTerms, contextFormat)}
            </div>
            ${showStage1Questions ? `
              <div class="questions-box" style="margin-bottom:0;">
                <h4 style="color: #93c5fd; margin-bottom: 0.65rem; font-size: 1.02rem;">💬 Quick Analysis &amp; Opinion:</h4>
                <ol style="padding-left: 1.35rem; font-size: 0.98rem; color: #e2e8f0; line-height: 1.7;">
                  ${reading.questions.map(q => `<li style="margin-bottom:0.45rem;">${escape(q.question || q)}</li>`).join('')}
                </ol>
              </div>
            ` : ''}
          </div>
        ` : `<h2 class="stage-title">Speaking Toolkit</h2>`}

        <div>
          <h3 class="toolkit-section-title">🧰 Speaking Toolkit</h3>
          <p style="font-size: 0.92rem; color: var(--muted); margin-bottom: 0.75rem;">
            Key expressions for this lesson, seen in context before we unpack the pattern:
          </p>

          ${vocabRulesHtml}

          ${groupedToolkit.map(([groupName, items], gIdx) => `
            <div class="toolkit-group">
              <div class="toolkit-group-title">${escape(groupName)}</div>
              <div class="toolkit-grid">
                ${items.map((v, vIdx) => {
                  const badge = getVibrantBadgeStyle(gIdx * 2 + vIdx);
                  return `
                  <div class="toolkit-card" style="--tk-accent: ${badge.solid}; --badge-bg: ${badge.bg}; --badge-border: ${badge.border}; --badge-fg: ${badge.fg}; --badge-solid: ${badge.solid};">
                    <div class="toolkit-card-top">
                      ${!isNoTtsFormat ? `<span class="toolkit-icon" aria-hidden="true">${renderToolkitIconSvg(gIdx * 3 + vIdx)}</span>` : ''}
                      <div class="toolkit-top-right">
                        <span class="toolkit-register-pill">${escape(v.register || 'Everyday · Spoken')}</span>
                        ${!isNoTtsFormat ? `<button type="button" class="btn-speak" data-speak-text="${escape(v.term || '')}" title="Listen to pronunciation" aria-label="Pronounce ${escape(v.term || '')}">🔊</button>` : ''}
                      </div>
                    </div>
                    <span class="toolkit-term">${escape(v.term || '')}</span>
                    <span class="toolkit-meaning">${escape(v.meaning || '')}</span>
                    <span class="toolkit-example">"${escape(v.example || '')}"</span>
                  </div>
                `;
                }).join('')}
              </div>
            </div>
          `).join('')}
        </div>

        ${vocabGamesHtml}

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
        <div class="stage-heading-row">
          <span class="stage-icon-badge" style="--badge-bg: rgba(99,102,241,0.2); --badge-border: #6366f1; --badge-fg: #818cf8; --badge-solid: #4f46e5;" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
          </span>
          <h2 class="stage-title" style="margin-bottom:0;">${escape(data.lesson_title || 'Target Pattern Analysis')}</h2>
        </div>
        <!-- STEP 1: Mini-Situation + Visible Contrast -->
        <div class="s2-step-block">
          <div class="s2-step-header">
            <span class="s2-step-num">Step 1</span>
            <span>Mini-Situation &amp; Visible Contrast</span>
          </div>
          ${(sDiscovery.mini_situation || sDiscovery.context_situation) ? `
            <div class="s2-mini-situation">
              <div class="s2-mini-situation-label">🎬 Scene</div>
              <div>${formatHighlight(sDiscovery.mini_situation || sDiscovery.context_situation)}</div>
            </div>
          ` : ''}
          <div class="pairs-grid">
            ${pairs.map(p => `
              <div class="pair-card">
                <div class="pair-line">
                  <span class="pair-label std">${escape(p.label_a || 'Standard')}</span>
                  <span class="pair-text">${formatHighlight(p.standard)}</span>
                </div>
                <div class="pair-line">
                  <span class="pair-label foc">${escape(p.label_b || 'Target')}</span>
                  <span class="pair-text foc">${formatHighlight(p.focused)}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- STEP 2: Short Stepped Inductive Questions -->
        <div class="s2-step-block">
          <div class="s2-step-header">
            <span class="s2-step-num">Step 2</span>
            <span>Spot the Pattern</span>
          </div>
          <div class="discovery-box" style="margin-bottom:0;">
            <div style="display:flex; align-items:flex-start; gap:1rem;">
              <span class="discovery-icon-badge" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>
              </span>
              <div style="flex:1;">
                <div class="discovery-title">Discuss with Your Teacher:</div>
                <ol class="discovery-list">
                  ${questions.map(q => `<li>${escape(q)}</li>`).join('')}
                </ol>
              </div>
            </div>
          </div>
        </div>

        <!-- STEP 3: Visual Mini-Summary (Hidden Until Revealed) -->
        <div class="s2-step-block" style="margin-bottom:0;">
          <div class="s2-step-header">
            <span class="s2-step-num">Step 3</span>
            <span>Visual Mini-Summary</span>
          </div>
          <button type="button" class="btn-reveal-takeaway" id="btn-toggle-takeaway">
            💡 Show Visual Mini-Summary
          </button>

          <div class="takeaway-content" id="box-takeaway">
            <h3 style="font-size: 1.1rem; color: #93c5fd; margin-bottom: 0.45rem;">How it works:</h3>
            <p style="font-size: 0.97rem; line-height: 1.65; color: #e2e8f0;">
              ${formatHighlight(sDiscovery.how_it_works || '')}
            </p>

            ${renderSmartGrammarVisual(data, sDiscovery, pairs)}
            ${renderStage2TableSummary(sDiscovery.table_summary)}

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
      </div>
    </section>

    <!-- STAGE 3: CONTROLLED PRACTICE (MIXED, SHUFFLED, SAFE data-* CHECK HANDLERS) -->
    <section id="stage-3" class="slide-stage">
      <div class="deck-card">
        <span class="stage-pill">Stage 3 • Controlled Practice</span>
        <div class="stage-heading-row">
          <span class="stage-icon-badge" style="--badge-bg: rgba(16,185,129,0.2); --badge-border: #10b981; --badge-fg: #34d399; --badge-solid: #059669;" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          </span>
          <h2 class="stage-title" style="margin-bottom:0;">Choose, Complete &amp; Fix</h2>
        </div>
        <p class="stage-desc" id="s3-pace-desc">${totalPracticeCount} items across 3 progressive steps (Recognize, Complete &amp; Fix). Check your answer and compare the note.</p>

        <div class="s3-panoramic-layout">
          <aside class="s3-sidebar">
            <div class="s3-score-bar" style="margin-bottom:0;" aria-live="polite">
              <div class="s3-score-top">
                <span style="font-weight: 700; color: #e2e8f0;">🎯 Practice Accuracy</span>
                <span class="s3-score-pill" id="s3-score-label">0 / ${totalPracticeCount} correct (0%)</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" id="s3-progress-fill"></div>
              </div>
            </div>

            <div class="s3-tier-groups" id="s3-stepper">
              ${[1, 2, 3].map(tierNum => {
                const itemsInTier = practiceItems
                  .map((it, i) => ({ it, i }))
                  .filter(entry => entry.it._tier === tierNum);
                if (!itemsInTier.length) return '';
                return `
                  <div class="s3-tier-group">
                    <div class="s3-tier-label">${escape(tierMeta[tierNum].title)}</div>
                    <div class="stepper">
                      ${itemsInTier.map(({ i }, localIdx) => `
                        <button type="button" class="step-dot ${i === 0 ? 'active' : ''}" data-s3-jump="${i}" data-tier="${tierNum}" title="${escape(tierMeta[tierNum].title)}">${localIdx + 1}</button>
                      `).join('')}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <button type="button" class="toggle-view-btn" id="btn-toggle-s3-view" style="width:100%;">View All at Once</button>
          </aside>

          <div class="s3-main">
            <div id="s3-cards-container">
          ${practiceItems.map((item, idx) => {
            const itemType = resolveItemType(item);
            const tierInfo = tierMeta[item._tier] || tierMeta[1];
            const typeLabel = itemType === 'fix_sentence' ? 'Fix the Sentence' : (itemType === 'fill_gap' ? 'Fill the Gap' : 'Multiple Choice');
            const shuffledOptions = shuffleArray(item.options || []);
            const shuffledBank = shuffleArray((item.word_bank && item.word_bank.length) ? item.word_bank : (item.options || []));

            return `
            <div class="nav-card s3-card ${idx !== 0 ? 'card-hidden' : ''}" data-idx="${idx}" data-type="${itemType}" data-tier="${item._tier}">
              <div class="card-meta-row">
                <div style="display:flex; align-items:center; gap:0.45rem; flex-wrap:wrap;">
                  <span class="tier-pill">${escape(tierInfo.title)}</span>
                  <span class="card-counter" data-s3-card-counter>Item ${idx + 1} of ${totalPracticeCount}</span>
                </div>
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
          <span style="font-size: 0.85rem; color: var(--muted); font-weight: 600;" id="s3-counter-label">Item 1 of ${totalPracticeCount}</span>
          <button type="button" class="card-nav-btn" id="s3-forward-btn" ${totalPracticeCount <= 1 ? 'disabled' : ''}>Continue →</button>
        </div>
          </div>
        </div>
      </div>
    </section>

    <!-- STAGE 4: GUIDED TURNS (SENTENCE FRAMES + PERSONAL CHOICE + GRADUAL RELEASE) -->
    <section id="stage-4" class="slide-stage">
      <div class="deck-card">
        <span class="stage-pill">Stage 4 • Guided Turns</span>
        <div class="stage-heading-row" style="margin-bottom: 1.15rem;">
          <span class="stage-icon-badge" style="--badge-bg: linear-gradient(135deg, rgba(245,158,11,0.34), rgba(249,115,22,0.24)); --badge-border: #fbbf24; --badge-fg: #fef3c7; --badge-solid: #d97706;" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="13" x2="13" y2="13"/></svg>
          </span>
          <h2 class="stage-title" style="margin-bottom:0;">Share Your Own Response</h2>
        </div>

        ${toolkit.length ? `
          <div class="s4-optional-vocab-ref">
            <div class="s4-optional-vocab-title">🧰 Optional Vocabulary Reference <span>— Use any expression that fits your real life</span></div>
            <div class="s4-optional-vocab-chips">
              ${toolkit.map(t => `<span class="s4-ref-chip">${escape(t.term || '')}</span>`).join('')}
            </div>
          </div>
        ` : ''}

        <div class="s4-panoramic-layout">
          <aside class="s4-sidebar">
            <div class="stage-photo-strip" style="margin-bottom:0;">
              <img class="photo-hero-img" src="${missionPhoto.url}" referrerpolicy="no-referrer" alt="Guided conversation scenario" data-fallback-svg="${missionPhoto.fallbackDataUri}" onerror="this.onerror=null;this.src=this.dataset.fallbackSvg;">
              <div class="photo-hero-overlay">
                <p style="font-size:0.86rem;">Listen to the teacher cue, pick a sentence starter, and finish it with your own real idea.</p>
              </div>
            </div>

            <div>
              <div style="font-size:0.74rem; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; color:var(--muted);">Teacher-Paced Progress</div>
              <div class="turn-passive-status" id="s4-sidebar-status">Turn 1 of ${guidedTurns.length}</div>
              <div class="turn-passive-row" id="s4-passive-pills" aria-hidden="true">
                ${guidedTurns.map((_, i) => `
                  <span class="turn-passive-pill ${i === 0 ? 'active' : ''}">${i + 1}</span>
                `).join('')}
              </div>
            </div>
          </aside>

          <div class="s4-main">
            <div id="s4-cards-container">
          ${guidedTurns.map((turn, idx) => {
            const isBridge = turn.is_bridge_turn === true || idx === guidedTurns.length - 1;
            const cue = String(turn.teacher_cue || turn.context || '').trim() || (
              isBridge ? 'Spot the mistake in this question, fix it out loud, and ask me!' : ''
            );
            const rawChips = (Array.isArray(turn.target_toolkit) && turn.target_toolkit.length)
              ? turn.target_toolkit
              : ((Array.isArray(turn.suggested_toolkit) && turn.suggested_toolkit.length)
                  ? turn.suggested_toolkit
                  : (Array.isArray(turn.mandatory_keywords) ? turn.mandatory_keywords : []));
            const chips = isBridge ? rawChips.slice(0, 1) : rawChips.slice(0, 2);
            const sentenceFrames = isBridge
              ? (Array.isArray(turn.sentence_frames) && turn.sentence_frames.length
                  ? turn.sentence_frames.slice(0, 1)
                  : [])
              : (Array.isArray(turn.sentence_frames) && turn.sentence_frames.length
                  ? turn.sentence_frames.slice(0, 2)
                  : ['In my own experience, ...', 'When it comes to this, I usually...']);
            const bridgeCue = isBridge
              ? (String(turn.bridge_cue || '').trim() || 'Speak freely with your own real idea or question!')
              : '';
            const sampleResponse = turn.sample_response || turn.model_answer || 'One natural way to respond using today\'s target structure.';
            const turnBadge = getVibrantBadgeStyle(idx);
            return `
            <div class="nav-card s4-card ${idx !== 0 ? 'card-hidden' : ''}" data-idx="${idx}">
              <div class="s4-scenario-header">
                <span class="s4-scenario-icon" style="--badge-bg:${turnBadge.bg}; --badge-border:${turnBadge.border}; --badge-fg:${turnBadge.fg}; --badge-solid:${turnBadge.solid};" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
                </span>
                <div style="flex:1; min-width:0;">
                  <div class="card-meta-row" style="margin-bottom:0.2rem;">
                    <span class="card-counter">Turn ${idx + 1} of ${guidedTurns.length}${isBridge ? ' · Bridge to Open Talk' : ''}</span>
                    ${turn.scenario_group ? `<span class="scenario-group-pill">${escape(turn.scenario_group)}</span>` : ''}
                  </div>
                  <div style="font-size: 1.06rem; font-weight: 800; color: var(--text);">${escape(turn.scenario_title || '')}</div>
                </div>
              </div>
              <div class="teacher-cue-box">
                <div style="font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #93c5fd; margin-bottom: 0.35rem;">🎙️ Teacher Cue</div>
                ${escape(cue)}
              </div>
              ${isBridge ? `
                ${sentenceFrames.length ? `
                  <div class="raw-cues-box">
                    <div style="font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #fbbf24; margin-bottom: 0.45rem;">🔧 Fix Aloud &amp; Ask Your Teacher</div>
                    <ul class="raw-cues-list" style="list-style: none; padding-left: 0; display: flex; flex-direction: column; gap: 0.45rem;">
                      ${sentenceFrames.map(sf => `<li style="padding: 0.45rem 0.7rem; border-radius: 7px; background: rgba(245, 158, 11, 0.1); border-left: 3px solid #f59e0b;">${escape(sf)}</li>`).join('')}
                    </ul>
                  </div>
                ` : `
                  <div class="s4-bridge-box">
                    <div class="s4-bridge-title">🌉 Bridge to Open Talk — Speak Freely</div>
                    <div>${escape(bridgeCue)}</div>
                  </div>
                `}
                ${chips.length ? `
                  <div class="s4-toolkit-box" style="margin-top:0.75rem;">
                    <div style="font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #d8b4fe;">🧰 Target Toolkit</div>
                    <div class="keywords-badge">
                      ${chips.map(kw => `<span class="kw-tag">${escape(kw)}</span>`).join('')}
                    </div>
                  </div>
                ` : ''}
              ` : `
                <div class="raw-cues-box">
                  <div style="font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #fbbf24; margin-bottom: 0.45rem;">🧩 Sentence Frames (Personal Choice — complete with your own real idea)</div>
                  <ul class="raw-cues-list" style="list-style: none; padding-left: 0; display: flex; flex-direction: column; gap: 0.45rem;">
                    ${sentenceFrames.map(sf => `<li style="padding: 0.45rem 0.7rem; border-radius: 7px; background: rgba(245, 158, 11, 0.1); border-left: 3px solid #f59e0b;">“${escape(sf)}”</li>`).join('')}
                  </ul>
                </div>
                ${chips.length ? `
                  <div class="s4-toolkit-box">
                    <div style="font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #d8b4fe;">🧰 Target Toolkit (Max 2 Expressions)</div>
                    <div class="keywords-badge">
                      ${chips.map(kw => `<span class="kw-tag">${escape(kw)}</span>`).join('')}
                    </div>
                  </div>
                ` : ''}
              `}
              <div class="turn-model-answer-box" id="s4-model-${idx}">
                <div class="turn-model-label">💡 Sample Possible Response (One of many valid answers)</div>
                <div>${formatHighlight(sampleResponse)}</div>
              </div>
            </div>
          `;
          }).join('')}
            </div>

            ${guidedTurns.length ? `
            <div class="card-controls" id="s4-card-controls">
              <button type="button" class="card-nav-btn" id="s4-back-btn" disabled>← Earlier</button>
              <span style="font-size: 0.85rem; color: var(--muted); font-weight: 600;" id="s4-counter-label">Turn 1 of ${guidedTurns.length}</span>
              <button type="button" class="card-nav-btn" id="s4-forward-btn" ${guidedTurns.length === 0 ? 'disabled' : ''}>Continue →</button>
            </div>
            ` : ''}
          </div>
        </div>
      </div>
    </section>

    <!-- STAGE 5: OPEN TALK + LIVE CHECKLIST (NO TEACHER DEBRIEF) -->
    <section id="stage-5" class="slide-stage">
      <div class="deck-card">
        <span class="stage-pill">Stage 5 • Open Talk (${durationLabel})</span>
        <div class="stage-heading-row" style="margin-bottom: 1.15rem;">
          <span class="stage-icon-badge" style="--badge-bg: rgba(236,72,153,0.2); --badge-border: #ec4899; --badge-fg: #f472b6; --badge-solid: #db2777;" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
          </span>
          <h2 class="stage-title" style="margin-bottom:0;">Real-Life Conversation</h2>
        </div>

        <div class="open-talk-layout">
          <div>
            <div class="mission-photo-panel">
              <img class="photo-hero-img" src="${missionPhoto.url}" referrerpolicy="no-referrer" alt="Real-life speaking mission" data-fallback-svg="${missionPhoto.fallbackDataUri}" onerror="this.onerror=null;this.src=this.dataset.fallbackSvg;">
              <div class="photo-hero-overlay">
                <div class="mission-badge" style="color: #93c5fd;">🎯 Speaking Mission</div>
                <h3 style="color: #ffffff; font-size: 1.2rem; font-weight: 800;">Live Conversation Challenge</h3>
              </div>
            </div>
            <div class="case-box">
              <div>${escape(openTalk.real_life_scenario || '')}</div>
            </div>
            <h3 style="font-size: 1.05rem; font-weight: 800; color: #93c5fd; margin-bottom: 0.75rem;">💬 Conversation Triggers:</h3>
            ${(openTalk.discussion_tasks || []).map((t, i) => {
              const promptText = (t && typeof t === 'object') ? (t.prompt || t.question || t.text || '') : String(t || '');
              const parallelSamples = Array.isArray(openTalk.trigger_sample_responses?.[i]) ? openTalk.trigger_sample_responses[i] : [];
              const objSamples = (t && typeof t === 'object' && Array.isArray(t.sample_responses)) ? t.sample_responses : [];
              const samples = (parallelSamples.length ? parallelSamples : objSamples).filter(Boolean).slice(0, 2);
              const finalSamples = samples.length
                ? samples
                : [`Use today's target pattern and 1–2 Toolkit expressions to give a natural, personal answer.`];
              return `
              <div class="trigger-card">
                <span class="trigger-num">${i + 1}</span>
                <div class="trigger-card-wrap">
                  <span>${escape(promptText)}</span>
                  <div class="trigger-samples-box" data-trigger-idx="${i}">
                    <div class="trigger-samples-label">💬 Sample Responses</div>
                    <ul class="trigger-samples-list">
                      ${finalSamples.map(sr => `<li>${formatHighlight(sr)}</li>`).join('')}
                    </ul>
                  </div>
                </div>
              </div>
            `;
            }).join('')}
          </div>

          <div class="checklist-panel">
            <div class="checklist-header">
              <h3 style="font-size: 1rem; font-weight: 800; color: #c4b5fd;">✅ Live Speaking Checklist</h3>
              <span class="checklist-progress" id="checklist-progress">0 / ${checklistItems.length} (0%)</span>
            </div>
            <div class="checklist-meter-bar">
              <div class="checklist-meter-fill" id="checklist-meter-fill"></div>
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
    // NATIVE ELT LIVE INTEGRATION API + TEACHER-PACED SUB-STEPS (window)
    // ==========================================
    const stages = Array.from(document.querySelectorAll('.slide-stage'));
    const tabBtns = Array.from(document.querySelectorAll('.tab-btn'));
    const s4Cards = Array.from(document.querySelectorAll('.s4-card'));
    const s4PassivePills = Array.from(document.querySelectorAll('#s4-passive-pills .turn-passive-pill'));
    const s5SampleBoxes = Array.from(document.querySelectorAll('.trigger-samples-box'));

    const deckState = {
      slideIndex: 0,
      turnIndex: 0,
      turnAnswerRevealed: false,
      openTalkRevealedCount: 0,
      takeawayOpen: false,
      revealedIds: [],
      ctxExpandedIds: [],
      vocabActiveTab: 'matching',
      matchingLeftOrder: Array.from(document.querySelectorAll('#mp-left-col .mp-tile')).map(t => t.dataset.mpId),
      matchingRightOrder: Array.from(document.querySelectorAll('#mp-right-col .mp-tile')).map(t => t.dataset.mpId),
      matchingMatchedIds: [],
      matchingAttempts: 0,
      flashcardsOpen: false,
      flashcardIndex: 0,
      flashcardFlipped: false,
      flashcardDirection: 'def-first',
      flashcardNeedsReview: []
    };
    let isApplyingRemoteDeckState = false;

    function emitDeckStatePostMessage() {
      if (isApplyingRemoteDeckState) return;
      try {
        if (window.parent && window.parent !== window && typeof window.parent.postMessage === 'function') {
          window.parent.postMessage({
            type: 'ELT_DECK_STATE',
            source: 'lesson-planner-deck',
            state: window.getDeckState()
          }, '*');
        }
      } catch (e) {}
    }

    function applyCtxExpandedState() {
      const openSet = new Set(deckState.ctxExpandedIds || []);
      document.querySelectorAll('[data-ctx-toggle]').forEach(btn => {
        const targetId = btn.dataset.ctxToggle;
        const el = document.getElementById(targetId);
        const isOpen = openSet.has(targetId);
        if (el) el.style.display = isOpen ? 'block' : 'none';
        btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        if (targetId.startsWith('ctx-ticket-note-')) {
          btn.textContent = isOpen ? '🙈 Hide resolution note' : '👁️ Reveal resolution note';
        } else {
          btn.textContent = isOpen ? '▾ Hide earlier message' : '▸ Show earlier message';
        }
      });
    }

    function applyTakeawayAndReveals() {
      const box = document.getElementById('box-takeaway');
      const btnT = document.getElementById('btn-toggle-takeaway');
      if (box) box.style.display = deckState.takeawayOpen ? 'block' : 'none';
      if (btnT) {
        btnT.innerHTML = deckState.takeawayOpen
          ? '🙈 Hide Pattern &amp; What Unlocks This?'
          : '💡 Show Pattern &amp; What Unlocks This?';
      }
      const revSet = new Set(deckState.revealedIds || []);
      document.querySelectorAll('.reveal-ans-btn').forEach(btn => {
        const el = document.getElementById(btn.dataset.revealId);
        if (el) el.style.display = revSet.has(btn.dataset.revealId) ? 'block' : 'none';
      });
    }

    window.currentSlide = 1;

    function renderDeckState(shouldScroll = true) {
      const maxSlide = Math.max(0, stages.length - 1);
      deckState.slideIndex = Math.max(0, Math.min(maxSlide, Number(deckState.slideIndex) || 0));

      const maxTurn = Math.max(0, s4Cards.length - 1);
      deckState.turnIndex = Math.max(0, Math.min(maxTurn, Number(deckState.turnIndex) || 0));
      deckState.turnAnswerRevealed = !!deckState.turnAnswerRevealed;
      deckState.openTalkRevealedCount = Math.max(0, Math.min(s5SampleBoxes.length, Number(deckState.openTalkRevealedCount) || 0));

      // 1. Active Stage & Tab
      stages.forEach((s, i) => s.classList.toggle('active', i === deckState.slideIndex));
      tabBtns.forEach((b, i) => b.classList.toggle('active', i === deckState.slideIndex));
      window.currentSlide = deckState.slideIndex + 1;

      // 2. Stage 4 Turn & Model Answer Reveal (Teacher-Paced Only)
      s4Cards.forEach((card, i) => {
        const isCurrent = i === deckState.turnIndex;
        card.classList.toggle('card-hidden', !isCurrent);
        const modelEl = document.getElementById('s4-model-' + i);
        if (modelEl) {
          modelEl.classList.toggle('revealed', isCurrent && deckState.turnAnswerRevealed);
        }
      });
      s4PassivePills.forEach((pill, i) => {
        pill.classList.toggle('active', i === deckState.turnIndex);
        pill.classList.toggle('done', i < deckState.turnIndex || (i === deckState.turnIndex && deckState.turnAnswerRevealed));
      });
      const s4Lbl = document.getElementById('s4-counter-label');
      const s4SidebarLbl = document.getElementById('s4-sidebar-status');
      const s4TurnText = s4Cards.length > 0
        ? ('Turn ' + (deckState.turnIndex + 1) + ' of ' + s4Cards.length + (deckState.turnAnswerRevealed ? ' · Sample Shown' : ''))
        : '';
      if (s4Lbl && s4TurnText) s4Lbl.textContent = s4TurnText;
      if (s4SidebarLbl && s4TurnText) s4SidebarLbl.textContent = s4TurnText;
      const s4BackCtrl = document.getElementById('s4-back-btn');
      const s4FwdCtrl = document.getElementById('s4-forward-btn');
      if (s4BackCtrl) s4BackCtrl.disabled = deckState.turnIndex <= 0 && !deckState.turnAnswerRevealed;
      if (s4FwdCtrl) s4FwdCtrl.disabled = s4Cards.length === 0 || (deckState.turnIndex >= s4Cards.length - 1 && deckState.turnAnswerRevealed);

      // 3. Stage 5 Progressive Sample Responses Reveal (Teacher-Paced Only)
      s5SampleBoxes.forEach((box, i) => {
        box.classList.toggle('revealed', i < deckState.openTalkRevealedCount);
      });

      // 4. ELT Live #counter
      const counterEl = document.getElementById('counter');
      if (counterEl) {
        let label = window.currentSlide + ' / ' + stages.length;
        if (deckState.slideIndex === 3 && s4Cards.length > 0) {
          label += ' · Turn ' + (deckState.turnIndex + 1) + (deckState.turnAnswerRevealed ? 'b' : 'a');
        } else if (deckState.slideIndex === 4 && s5SampleBoxes.length > 0) {
          label += ' · ' + deckState.openTalkRevealedCount + '/' + s5SampleBoxes.length;
        }
        counterEl.textContent = label;
      }

      if (shouldScroll) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      emitDeckStatePostMessage();
    }

    window.getDeckState = function() {
      return {
        slideIndex: deckState.slideIndex,
        currentSlide: window.currentSlide,
        turnIndex: deckState.turnIndex,
        turnAnswerRevealed: deckState.turnAnswerRevealed,
        openTalkRevealedCount: deckState.openTalkRevealedCount,
        takeawayOpen: !!deckState.takeawayOpen,
        revealedIds: Array.isArray(deckState.revealedIds) ? deckState.revealedIds.slice() : [],
        ctxExpandedIds: Array.isArray(deckState.ctxExpandedIds) ? deckState.ctxExpandedIds.slice() : [],
        vocabActiveTab: deckState.vocabActiveTab || 'matching',
        matchingLeftOrder: Array.isArray(deckState.matchingLeftOrder) ? deckState.matchingLeftOrder.slice() : [],
        matchingRightOrder: Array.isArray(deckState.matchingRightOrder) ? deckState.matchingRightOrder.slice() : [],
        matchingMatchedIds: Array.isArray(deckState.matchingMatchedIds) ? deckState.matchingMatchedIds.slice() : [],
        matchingAttempts: Number(deckState.matchingAttempts) || 0,
        flashcardsOpen: !!deckState.flashcardsOpen,
        flashcardIndex: Number(deckState.flashcardIndex) || 0,
        flashcardFlipped: !!deckState.flashcardFlipped,
        flashcardDirection: deckState.flashcardDirection === 'term-first' ? 'term-first' : 'def-first',
        flashcardNeedsReview: Array.isArray(deckState.flashcardNeedsReview) ? deckState.flashcardNeedsReview.slice() : []
      };
    };

    window.setDeckState = function(nextState) {
      if (!nextState || typeof nextState !== 'object') return;
      isApplyingRemoteDeckState = true;
      try {
        if (nextState.slideIndex !== undefined) {
          deckState.slideIndex = Number(nextState.slideIndex) || 0;
        } else if (nextState.currentSlide !== undefined) {
          deckState.slideIndex = (Number(nextState.currentSlide) || 1) - 1;
        }
        if (nextState.turnIndex !== undefined) deckState.turnIndex = Number(nextState.turnIndex) || 0;
        if (nextState.turnAnswerRevealed !== undefined) deckState.turnAnswerRevealed = !!nextState.turnAnswerRevealed;
        if (nextState.openTalkRevealedCount !== undefined) deckState.openTalkRevealedCount = Number(nextState.openTalkRevealedCount) || 0;
        if (nextState.takeawayOpen !== undefined) deckState.takeawayOpen = !!nextState.takeawayOpen;
        if (Array.isArray(nextState.revealedIds)) deckState.revealedIds = nextState.revealedIds.slice();
        if (Array.isArray(nextState.ctxExpandedIds)) deckState.ctxExpandedIds = nextState.ctxExpandedIds.slice();
        if (nextState.vocabActiveTab) deckState.vocabActiveTab = String(nextState.vocabActiveTab);
        if (Array.isArray(nextState.matchingLeftOrder)) deckState.matchingLeftOrder = nextState.matchingLeftOrder.slice();
        if (Array.isArray(nextState.matchingRightOrder)) deckState.matchingRightOrder = nextState.matchingRightOrder.slice();
        if (Array.isArray(nextState.matchingMatchedIds)) deckState.matchingMatchedIds = nextState.matchingMatchedIds.slice();
        if (nextState.matchingAttempts !== undefined) deckState.matchingAttempts = Number(nextState.matchingAttempts) || 0;
        if (nextState.flashcardsOpen !== undefined) deckState.flashcardsOpen = !!nextState.flashcardsOpen;
        if (nextState.flashcardIndex !== undefined) deckState.flashcardIndex = Number(nextState.flashcardIndex) || 0;
        if (nextState.flashcardFlipped !== undefined) deckState.flashcardFlipped = !!nextState.flashcardFlipped;
        if (nextState.flashcardDirection === 'def-first' || nextState.flashcardDirection === 'term-first') {
          deckState.flashcardDirection = nextState.flashcardDirection;
        }
        if (Array.isArray(nextState.flashcardNeedsReview)) deckState.flashcardNeedsReview = nextState.flashcardNeedsReview.slice();

        applyCtxExpandedState();
        applyTakeawayAndReveals();
        if (typeof window.__syncVocabGamesUI === 'function') window.__syncVocabGamesUI();
        renderDeckState(false);
      } finally {
        isApplyingRemoteDeckState = false;
      }
    };

    window.addEventListener('message', (evt) => {
      const msg = evt && evt.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'ELT_DECK_SET_STATE' && msg.state) {
        window.setDeckState(msg.state);
      }
    });

    window.show = function(indexBase0, subState) {
      const idx = Math.max(0, Math.min(stages.length - 1, Number(indexBase0) || 0));
      deckState.slideIndex = idx;
      if (subState && typeof subState === 'object') {
        if (subState.turnIndex !== undefined) deckState.turnIndex = Number(subState.turnIndex) || 0;
        if (subState.turnAnswerRevealed !== undefined) deckState.turnAnswerRevealed = !!subState.turnAnswerRevealed;
        if (subState.openTalkRevealedCount !== undefined) deckState.openTalkRevealedCount = Number(subState.openTalkRevealedCount) || 0;
      } else {
        if (idx === 3) {
          deckState.turnIndex = 0;
          deckState.turnAnswerRevealed = false;
        } else if (idx === 4) {
          deckState.openTalkRevealedCount = 0;
        }
      }
      renderDeckState(true);
    };

    window.goToSlide = function(numBase1, subState) {
      window.show((Number(numBase1) || 1) - 1, subState);
    };

    window.next = function() {
      // Stage-level advance for Host ← Prev / Next → bar (internal Stage 4 turns use #s4-back-btn / #s4-forward-btn)
      if (deckState.slideIndex === 4 && s5SampleBoxes.length > 0) {
        if (deckState.openTalkRevealedCount < s5SampleBoxes.length) {
          deckState.openTalkRevealedCount++;
          renderDeckState(false);
          return;
        }
      }
      if (deckState.slideIndex < stages.length - 1) {
        window.show(deckState.slideIndex + 1);
      }
    };

    window.prev = function() {
      if (deckState.slideIndex === 4) {
        if (deckState.openTalkRevealedCount > 0) {
          deckState.openTalkRevealedCount--;
          renderDeckState(false);
          return;
        }
      }
      if (deckState.slideIndex > 0) {
        window.show(deckState.slideIndex - 1);
      }
    };

    const s4BackBtn = document.getElementById('s4-back-btn');
    const s4FwdBtn = document.getElementById('s4-forward-btn');
    if (s4BackBtn) {
      s4BackBtn.addEventListener('click', () => {
        if (deckState.turnAnswerRevealed) {
          deckState.turnAnswerRevealed = false;
          renderDeckState(false);
          return;
        }
        if (deckState.turnIndex > 0) {
          deckState.turnIndex--;
          deckState.turnAnswerRevealed = true;
          renderDeckState(false);
        }
      });
    }
    if (s4FwdBtn) {
      s4FwdBtn.addEventListener('click', () => {
        if (s4Cards.length === 0) return;
        if (!deckState.turnAnswerRevealed) {
          deckState.turnAnswerRevealed = true;
          renderDeckState(false);
          return;
        }
        if (deckState.turnIndex < s4Cards.length - 1) {
          deckState.turnIndex++;
          deckState.turnAnswerRevealed = false;
          renderDeckState(false);
        }
      });
    }

    tabBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => window.show(idx));
    });

    window.show(0);

    // ==========================================
    // DAY / NIGHT MODE TOGGLE (localStorage)
    // ==========================================
    const themeToggleBtn = document.getElementById('btn-theme-toggle');
    function applyDeckTheme(mode) {
      const isDay = mode === 'day';
      document.body.classList.toggle('day-mode', isDay);
      if (themeToggleBtn) {
        themeToggleBtn.textContent = isDay ? '🌙 Modo Noche' : '☀️ Modo Día';
      }
    }
    try {
      const savedTheme = localStorage.getItem('elt_deck_theme');
      if (savedTheme === 'day') applyDeckTheme('day');
    } catch (e) {}
    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', () => {
        const nextMode = document.body.classList.contains('day-mode') ? 'night' : 'day';
        applyDeckTheme(nextMode);
        try { localStorage.setItem('elt_deck_theme', nextMode); } catch (e) {}
      });
    }

    ${!isNoTtsFormat ? `
    // ==========================================
    // ENHANCED NATIVE TTS (🔊 window.speechSynthesis — Smart Voice Selection)
    // ==========================================
    let cachedVoices = [];
    let activeSpeakBtn = null;

    function loadVoices() {
      if (!('speechSynthesis' in window) || !window.speechSynthesis.getVoices) return [];
      cachedVoices = window.speechSynthesis.getVoices() || [];
      return cachedVoices;
    }
    loadVoices();
    if ('speechSynthesis' in window && typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    function pickBestEnglishVoice() {
      const voices = cachedVoices.length ? cachedVoices : loadVoices();
      const english = voices.filter(v => /^en[-_]/i.test(v.lang || ''));
      if (!english.length) return null;

      const scoreVoice = (v) => {
        const name = String(v.name || '');
        const lang = String(v.lang || '');
        let score = 0;
        if (/^en-US/i.test(lang)) score += 20;
        else if (/^en-GB/i.test(lang)) score += 16;
        if (/Natural|Neural|Enhanced|Premium/i.test(name)) score += 45;
        if (/Google/i.test(name)) score += 35;
        if (/Microsoft/i.test(name)) score += 25;
        if (/Aria|Guy|Daniel|Sonia|Jenny|Libby|Samantha/i.test(name)) score += 30;
        if (/compact|espeak/i.test(name)) score -= 30;
        return score;
      };

      return english.slice().sort((a, b) => scoreVoice(b) - scoreVoice(a))[0];
    }

    document.querySelectorAll('.btn-speak').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!('speechSynthesis' in window)) return;
        const text = (btn.dataset.speakText || '').trim();
        if (!text) return;

        // Si el mismo botón está sonando, detener limpiamente
        if (activeSpeakBtn === btn && window.speechSynthesis.speaking) {
          window.speechSynthesis.cancel();
          btn.classList.remove('speaking');
          activeSpeakBtn = null;
          return;
        }

        try {
          window.speechSynthesis.cancel();
          document.querySelectorAll('.btn-speak.speaking').forEach(b => b.classList.remove('speaking'));

          const utter = new SpeechSynthesisUtterance(text);
          const bestVoice = pickBestEnglishVoice();
          if (bestVoice) {
            utter.voice = bestVoice;
            utter.lang = bestVoice.lang;
          } else {
            utter.lang = 'en-US';
          }
          utter.rate = 0.96;
          utter.pitch = 1.0;

          activeSpeakBtn = btn;
          btn.classList.add('speaking');
          const clearActive = () => {
            btn.classList.remove('speaking');
            if (activeSpeakBtn === btn) activeSpeakBtn = null;
          };
          utter.onend = clearActive;
          utter.onerror = clearActive;
          window.speechSynthesis.speak(utter);
        } catch (err) {
          btn.classList.remove('speaking');
          activeSpeakBtn = null;
        }
      });
    });
    ` : `// TTS disabled for visual context format (${contextFormat}).`}

    // ==========================================
    // STAGE 1: REVEALABLE CONTEXT ITEMS (.ctx-mail / .ctx-ticket) + VOCAB GAMES (NO SPACEBAR)
    // ==========================================
    document.querySelectorAll('[data-ctx-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.ctxToggle;
        const idx = deckState.ctxExpandedIds.indexOf(targetId);
        if (idx >= 0) deckState.ctxExpandedIds.splice(idx, 1);
        else deckState.ctxExpandedIds.push(targetId);
        applyCtxExpandedState();
        emitDeckStatePostMessage();
      });
    });

    (function initVocabGames() {
      const panel = document.getElementById('vocab-games-panel');
      if (!panel) return;

      const vgTabs = Array.from(panel.querySelectorAll('.vg-tab-btn'));
      const vgPanes = Array.from(panel.querySelectorAll('.vg-pane'));
      const syncTabUI = () => {
        if (vgTabs.length) {
          vgTabs.forEach(t => t.classList.toggle('active', t.dataset.vgTab === deckState.vocabActiveTab));
          vgPanes.forEach(p => p.classList.toggle('active', p.dataset.vgPane === deckState.vocabActiveTab));
        }
      };
      vgTabs.forEach(tab => {
        tab.addEventListener('click', () => {
          deckState.vocabActiveTab = tab.dataset.vgTab;
          syncTabUI();
          emitDeckStatePostMessage();
        });
      });

      // Matching Pairs
      const mpLeftCol = document.getElementById('mp-left-col');
      const mpRightCol = document.getElementById('mp-right-col');
      const mpMatchedLbl = document.getElementById('mp-matched-label');
      const mpAttemptsLbl = document.getElementById('mp-attempts-label');
      const mpDoneBanner = document.getElementById('mp-done-banner');
      const mpResetBtn = document.getElementById('mp-reset-btn');
      let selectedLeft = null;
      let selectedRight = null;

      const totalPairs = mpLeftCol ? mpLeftCol.querySelectorAll('.mp-tile').length : 0;
      const fyShuffle = (list) => {
        const copy = list.slice();
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
        }
        return copy;
      };
      const derangeIds = (ids, refIds) => {
        const n = ids.length;
        if (n < 2) return ids.slice();
        if (n === 2) {
          const first = ids.find(id => id !== refIds[0]);
          const second = ids.find(id => id !== first && id !== refIds[1]);
          if (first !== undefined && second !== undefined) return [first, second];
          return [ids[1], ids[0]];
        }
        for (let attempt = 0; attempt < 32; attempt++) {
          const cand = fyShuffle(ids);
          let aligned = false;
          for (let i = 0; i < n; i++) {
            if (cand[i] === refIds[i]) { aligned = true; break; }
          }
          if (!aligned) return cand;
        }
        // Fallback garantizado: Sattolo (ciclo único sin puntos fijos)
        const base = refIds.length === n ? refIds.slice() : ids.slice();
        for (let i = n - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * i);
          const tmp = base[i]; base[i] = base[j]; base[j] = tmp;
        }
        return base;
      };
      const applyColOrder = (col, orderIds) => {
        if (!col || !Array.isArray(orderIds) || !orderIds.length) return;
        const byId = new Map();
        Array.from(col.children).forEach(el => {
          if (el.dataset && el.dataset.mpId) byId.set(el.dataset.mpId, el);
        });
        const appended = new Set();
        orderIds.forEach(id => {
          const el = byId.get(id);
          if (el && !appended.has(id)) {
            col.appendChild(el);
            appended.add(id);
          }
        });
        byId.forEach((el, id) => {
          if (!appended.has(id)) col.appendChild(el);
        });
      };
      const syncMatchingUI = () => {
        if (!mpLeftCol || !mpRightCol) return;
        applyColOrder(mpLeftCol, deckState.matchingLeftOrder);
        applyColOrder(mpRightCol, deckState.matchingRightOrder);
        const matchedSet = new Set(deckState.matchingMatchedIds || []);
        panel.querySelectorAll('.mp-tile').forEach(tile => {
          const isMatched = matchedSet.has(tile.dataset.mpId);
          tile.classList.toggle('matched', isMatched);
          tile.disabled = isMatched;
          if (isMatched) tile.classList.remove('selected', 'wrong');
        });
        if (mpMatchedLbl) mpMatchedLbl.textContent = 'Matched: ' + matchedSet.size + ' / ' + totalPairs;
        if (mpAttemptsLbl) mpAttemptsLbl.textContent = 'Attempts: ' + (Number(deckState.matchingAttempts) || 0);
        if (mpDoneBanner) mpDoneBanner.style.display = (totalPairs > 0 && matchedSet.size >= totalPairs) ? 'block' : 'none';
      };

      const checkPair = () => {
        if (!selectedLeft || !selectedRight) return;
        deckState.matchingAttempts = (Number(deckState.matchingAttempts) || 0) + 1;
        if (selectedLeft.dataset.mpId === selectedRight.dataset.mpId) {
          const id = selectedLeft.dataset.mpId;
          if (!deckState.matchingMatchedIds.includes(id)) deckState.matchingMatchedIds.push(id);
          selectedLeft = null;
          selectedRight = null;
          syncMatchingUI();
          emitDeckStatePostMessage();
        } else {
          const a = selectedLeft;
          const b = selectedRight;
          a.classList.add('wrong');
          b.classList.add('wrong');
          selectedLeft = null;
          selectedRight = null;
          syncMatchingUI();
          emitDeckStatePostMessage();
          setTimeout(() => {
            a.classList.remove('selected', 'wrong');
            b.classList.remove('selected', 'wrong');
          }, 520);
        }
      };

      panel.querySelectorAll('.mp-tile').forEach(tile => {
        tile.addEventListener('click', () => {
          if (tile.disabled) return;
          const side = tile.dataset.mpSide;
          if (side === 'left') {
            panel.querySelectorAll('.mp-tile.mp-left').forEach(t => t.classList.remove('selected'));
            selectedLeft = tile;
          } else {
            panel.querySelectorAll('.mp-tile.mp-right').forEach(t => t.classList.remove('selected'));
            selectedRight = tile;
          }
          tile.classList.add('selected');
          checkPair();
        });
      });

      if (mpResetBtn && mpLeftCol && mpRightCol) {
        mpResetBtn.addEventListener('click', () => {
          const allIds = Array.from(mpLeftCol.querySelectorAll('.mp-tile')).map(t => t.dataset.mpId);
          const nextLeft = fyShuffle(allIds);
          const nextRight = derangeIds(allIds, nextLeft);
          deckState.matchingLeftOrder = nextLeft;
          deckState.matchingRightOrder = nextRight;
          deckState.matchingMatchedIds = [];
          deckState.matchingAttempts = 0;
          selectedLeft = null;
          selectedRight = null;
          panel.querySelectorAll('.mp-tile').forEach(k => {
            k.classList.remove('selected', 'wrong', 'matched');
            k.disabled = false;
          });
          syncMatchingUI();
          emitDeckStatePostMessage();
        });
      }

      // Flip Flashcards (click-only, NO spacebar)
      const fcDataEl = document.getElementById('fc-cards-data');
      let fcCards = [];
      try { fcCards = fcDataEl ? JSON.parse(fcDataEl.textContent || '[]') : []; } catch (e) { fcCards = []; }
      let fcFilterReviewOnly = false;

      const fcCardEl = document.getElementById('fc-active-card');
      const fcHintEl = document.getElementById('fc-hint-label');
      const fcFlagEl = document.getElementById('fc-review-flag');
      const fcFrontEl = document.getElementById('fc-front-text');
      const fcBackAreaEl = document.getElementById('fc-back-area');
      const fcBackMeaningEl = document.getElementById('fc-back-meaning');
      const fcBackExampleEl = document.getElementById('fc-back-example');
      const fcCounterEl = document.getElementById('fc-counter-label');
      const fcReviewCountEl = document.getElementById('fc-review-count');
      const fcFlipBtn = document.getElementById('fc-flip-btn');
      const fcReviewBtn = document.getElementById('fc-review-btn');
      const fcPrevBtn = document.getElementById('fc-prev-btn');
      const fcNextBtn = document.getElementById('fc-next-btn');
      const fcFilterAllBtn = document.getElementById('fc-filter-all');
      const fcFilterRevBtn = document.getElementById('fc-filter-review');
      const fcDirDefBtn = document.getElementById('fc-dir-def-first');
      const fcDirTermBtn = document.getElementById('fc-dir-term-first');

      const getVisibleFcIndices = () => {
        if (!fcFilterReviewOnly) return fcCards.map((_, i) => i);
        const revSet = new Set(deckState.flashcardNeedsReview || []);
        return fcCards.map((_, i) => i).filter(i => revSet.has(i));
      };

      const syncFlashcardsUI = () => {
        if (!fcCards.length || !fcCardEl) return;
        const revSet = new Set(deckState.flashcardNeedsReview || []);
        if (fcReviewCountEl) fcReviewCountEl.textContent = String(revSet.size);
        let visible = getVisibleFcIndices();
        if (!visible.length && fcFilterReviewOnly) {
          fcFilterReviewOnly = false;
          visible = fcCards.map((_, i) => i);
        }
        if (fcFilterAllBtn) fcFilterAllBtn.classList.toggle('active', !fcFilterReviewOnly);
        if (fcFilterRevBtn) fcFilterRevBtn.classList.toggle('active', fcFilterReviewOnly);

        let pos = visible.indexOf(deckState.flashcardIndex);
        if (pos < 0) {
          pos = 0;
          deckState.flashcardIndex = visible[0];
        }
        const cardIdx = visible[pos];
        const card = fcCards[cardIdx];
        const isMarked = revSet.has(cardIdx);

        const isDefFirst = deckState.flashcardDirection !== 'term-first';
        if (fcDirDefBtn) {
          fcDirDefBtn.classList.toggle('active', isDefFirst);
          fcDirDefBtn.setAttribute('aria-pressed', isDefFirst ? 'true' : 'false');
        }
        if (fcDirTermBtn) {
          fcDirTermBtn.classList.toggle('active', !isDefFirst);
          fcDirTermBtn.setAttribute('aria-pressed', !isDefFirst ? 'true' : 'false');
        }

        if (fcHintEl) fcHintEl.textContent = isDefFirst ? 'Definition' : (card.hint || 'Expression');
        if (fcFrontEl) fcFrontEl.textContent = isDefFirst ? (card.back || '') : (card.front || '');
        if (fcBackMeaningEl) fcBackMeaningEl.textContent = isDefFirst ? (card.front || '') : (card.back || '');
        if (fcBackExampleEl) {
          fcBackExampleEl.textContent = card.example ? ('"' + card.example + '"') : '';
          fcBackExampleEl.style.display = (deckState.flashcardFlipped && card.example) ? 'block' : 'none';
        }
        if (fcBackAreaEl) fcBackAreaEl.style.display = deckState.flashcardFlipped ? 'block' : 'none';
        fcCardEl.classList.toggle('is-flipped', !!deckState.flashcardFlipped);
        fcCardEl.classList.toggle('is-def-first', isDefFirst);
        if (fcFlagEl) fcFlagEl.style.display = isMarked ? 'inline-flex' : 'none';
        if (fcFlipBtn) {
          fcFlipBtn.textContent = isDefFirst
            ? (deckState.flashcardFlipped ? '🙈 Hide Expression' : '👁️ Reveal Expression')
            : (deckState.flashcardFlipped ? '🙈 Hide Meaning' : '👁️ Reveal Meaning');
        }
        if (fcReviewBtn) {
          fcReviewBtn.classList.toggle('is-marked', isMarked);
          fcReviewBtn.textContent = isMarked ? '✓ Marked for Review' : '⚑ Mark Needs Review';
        }
        if (fcCounterEl) fcCounterEl.textContent = 'Card ' + (pos + 1) + ' of ' + visible.length;
        if (fcPrevBtn) fcPrevBtn.disabled = pos <= 0;
        if (fcNextBtn) fcNextBtn.disabled = pos >= visible.length - 1;
      };

      if (fcFlipBtn) fcFlipBtn.addEventListener('click', () => {
        deckState.flashcardFlipped = !deckState.flashcardFlipped;
        syncFlashcardsUI();
        emitDeckStatePostMessage();
      });
      if (fcReviewBtn) fcReviewBtn.addEventListener('click', () => {
        const idx = deckState.flashcardIndex;
        const pos = deckState.flashcardNeedsReview.indexOf(idx);
        if (pos >= 0) deckState.flashcardNeedsReview.splice(pos, 1);
        else deckState.flashcardNeedsReview.push(idx);
        syncFlashcardsUI();
        emitDeckStatePostMessage();
      });
      if (fcPrevBtn) fcPrevBtn.addEventListener('click', () => {
        const visible = getVisibleFcIndices();
        const pos = visible.indexOf(deckState.flashcardIndex);
        if (pos > 0) {
          deckState.flashcardIndex = visible[pos - 1];
          deckState.flashcardFlipped = false;
          syncFlashcardsUI();
          emitDeckStatePostMessage();
        }
      });
      if (fcNextBtn) fcNextBtn.addEventListener('click', () => {
        const visible = getVisibleFcIndices();
        const pos = visible.indexOf(deckState.flashcardIndex);
        if (pos >= 0 && pos < visible.length - 1) {
          deckState.flashcardIndex = visible[pos + 1];
          deckState.flashcardFlipped = false;
          syncFlashcardsUI();
          emitDeckStatePostMessage();
        }
      });
      if (fcFilterAllBtn) fcFilterAllBtn.addEventListener('click', () => {
        fcFilterReviewOnly = false;
        deckState.flashcardFlipped = false;
        syncFlashcardsUI();
      });
      if (fcFilterRevBtn) fcFilterRevBtn.addEventListener('click', () => {
        if (!deckState.flashcardNeedsReview.length) return;
        fcFilterReviewOnly = true;
        deckState.flashcardFlipped = false;
        syncFlashcardsUI();
      });

      const setFlashcardDirection = (dir) => {
        const nextDir = dir === 'term-first' ? 'term-first' : 'def-first';
        if (deckState.flashcardDirection === nextDir && !deckState.flashcardFlipped) return;
        deckState.flashcardDirection = nextDir;
        deckState.flashcardFlipped = false;
        syncFlashcardsUI();
        emitDeckStatePostMessage();
      };
      if (fcDirDefBtn) fcDirDefBtn.addEventListener('click', () => setFlashcardDirection('def-first'));
      if (fcDirTermBtn) fcDirTermBtn.addEventListener('click', () => setFlashcardDirection('term-first'));

      const fcToggleBtn = document.getElementById('btn-toggle-flashcards');
      const fcCollapsibleBody = document.getElementById('fc-collapsible-body');
      const syncFlashcardsOpenUI = () => {
        if (!fcToggleBtn || !fcCollapsibleBody) return;
        const isOpen = !!deckState.flashcardsOpen;
        fcCollapsibleBody.style.display = isOpen ? 'block' : 'none';
        fcToggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        const labelEl = fcToggleBtn.querySelector('.fc-collapse-label');
        if (labelEl) {
          labelEl.textContent = isOpen ? '🙈 Hide Flashcards (Reference)' : '🗂️ Show Flashcards (Reference)';
        }
      };
      if (fcToggleBtn) {
        fcToggleBtn.addEventListener('click', () => {
          deckState.flashcardsOpen = !deckState.flashcardsOpen;
          syncFlashcardsOpenUI();
          emitDeckStatePostMessage();
        });
      }

      window.__syncVocabGamesUI = () => {
        syncTabUI();
        syncMatchingUI();
        syncFlashcardsOpenUI();
        syncFlashcardsUI();
      };
      window.__syncVocabGamesUI();
    })();

    // ==========================================
    // STAGE 2: REVEAL PATTERN & WHAT UNLOCKS THIS
    // ==========================================
    const btnToggleTakeaway = document.getElementById('btn-toggle-takeaway');
    if (btnToggleTakeaway) {
      btnToggleTakeaway.addEventListener('click', () => {
        deckState.takeawayOpen = !deckState.takeawayOpen;
        applyTakeawayAndReveals();
        emitDeckStatePostMessage();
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
        .replace(/\\s+/g, ' ');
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

        // Si el Check pertenece a Stage 3, actualizar barra de progreso de aciertos
        const parentS3Card = btn.closest('.s3-card');
        if (parentS3Card && typeof window.__recordS3Result === 'function') {
          window.__recordS3Result(Number(parentS3Card.dataset.idx), isRight);
        }
      });
    });

    // ==========================================
    // STAGE 3: 3-TIER CONTROLLED PRACTICE (6 CORE + 6 OPTIONAL TOGGLE)
    // ==========================================
    let currentPracticePos = 0;
    let practiceViewAll = false;
    const s3Cards = Array.from(document.querySelectorAll('.s3-card'));
    const s3Dots = Array.from(document.querySelectorAll('#s3-stepper .step-dot'));
    const s3Results = {};

    function updateS3ScoreUI() {
      const total = s3Cards.length || 1;
      const correctCount = s3Cards.filter(c => s3Results[Number(c.dataset.idx)] === true).length;
      const pct = Math.round((correctCount / total) * 100);
      const lbl = document.getElementById('s3-score-label');
      const fill = document.getElementById('s3-progress-fill');
      if (lbl) lbl.textContent = correctCount + ' / ' + total + ' correct (' + pct + '%)';
      if (fill) fill.style.width = pct + '%';
    }

    window.__recordS3Result = function(idx, isCorrect) {
      if (isNaN(idx)) return;
      s3Results[idx] = !!isCorrect;
      const dot = s3Dots.find(d => Number(d.dataset.s3Jump) === idx);
      if (dot) {
        dot.classList.toggle('dot-correct', !!isCorrect);
        dot.classList.toggle('dot-wrong', !isCorrect);
      }
      updateS3ScoreUI();
    };

    function updatePracticeUI() {
      if (currentPracticePos >= s3Cards.length) currentPracticePos = Math.max(0, s3Cards.length - 1);

      s3Cards.forEach((c, pos) => {
        const counterEl = c.querySelector('[data-s3-card-counter]');
        if (counterEl) counterEl.textContent = 'Item ' + (pos + 1) + ' of ' + s3Cards.length;
      });

      const controls = document.getElementById('s3-card-controls');
      if (practiceViewAll) {
        s3Cards.forEach(c => c.classList.remove('card-hidden'));
        if (controls) controls.style.display = 'none';
        s3Dots.forEach(d => d.classList.remove('active'));
      } else {
        if (controls) controls.style.display = 'flex';
        const currentCard = s3Cards[currentPracticePos] || null;
        const currentOrigIdx = currentCard ? Number(currentCard.dataset.idx) : -1;
        s3Cards.forEach(c => {
          const origIdx = Number(c.dataset.idx);
          c.classList.toggle('card-hidden', origIdx !== currentOrigIdx);
        });
        s3Dots.forEach(d => d.classList.toggle('active', Number(d.dataset.s3Jump) === currentOrigIdx));
        const backBtn = document.getElementById('s3-back-btn');
        const fwdBtn = document.getElementById('s3-forward-btn');
        const lbl = document.getElementById('s3-counter-label');
        if (backBtn) backBtn.disabled = currentPracticePos <= 0;
        if (fwdBtn) fwdBtn.disabled = currentPracticePos >= s3Cards.length - 1;
        if (lbl) lbl.textContent = 'Item ' + (currentPracticePos + 1) + ' of ' + s3Cards.length;
      }
      updateS3ScoreUI();
    }

    s3Dots.forEach(dot => {
      dot.addEventListener('click', () => {
        const targetOrigIdx = Number(dot.dataset.s3Jump);
        const pos = s3Cards.findIndex(c => Number(c.dataset.idx) === targetOrigIdx);
        if (pos >= 0) currentPracticePos = pos;
        if (practiceViewAll) {
          practiceViewAll = false;
          const vBtn = document.getElementById('btn-toggle-s3-view');
          if (vBtn) vBtn.textContent = 'View All at Once';
        }
        updatePracticeUI();
      });
    });
    const s3Back = document.getElementById('s3-back-btn');
    const s3Fwd = document.getElementById('s3-forward-btn');
    const s3Toggle = document.getElementById('btn-toggle-s3-view');
    if (s3Back) s3Back.addEventListener('click', () => { if (currentPracticePos > 0) { currentPracticePos--; updatePracticeUI(); } });
    if (s3Fwd) s3Fwd.addEventListener('click', () => { if (currentPracticePos < s3Cards.length - 1) { currentPracticePos++; updatePracticeUI(); } });
    if (s3Toggle) s3Toggle.addEventListener('click', () => {
      practiceViewAll = !practiceViewAll;
      s3Toggle.textContent = practiceViewAll ? 'Card by Card View' : 'View All at Once';
      updatePracticeUI();
    });
    updatePracticeUI();

    // Interactive Multiple Choice & Answer Reveal
    document.querySelectorAll('.option-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const isCorrect = btn.dataset.correct === 'true';
        btn.classList.add(isCorrect ? 'correct' : 'wrong');
        const parentS3Card = btn.closest('.s3-card');
        if (parentS3Card && typeof window.__recordS3Result === 'function') {
          window.__recordS3Result(Number(parentS3Card.dataset.idx), isCorrect);
        }
      });
    });

    document.querySelectorAll('.reveal-ans-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const revId = btn.dataset.revealId;
        const el = document.getElementById(revId);
        if (!el) return;
        const willOpen = el.style.display !== 'block';
        const idx = deckState.revealedIds.indexOf(revId);
        if (willOpen && idx < 0) deckState.revealedIds.push(revId);
        else if (!willOpen && idx >= 0) deckState.revealedIds.splice(idx, 1);
        el.style.display = willOpen ? 'block' : 'none';
        emitDeckStatePostMessage();
      });
    });

    // ==========================================
    // STAGE 5: INTERACTIVE SPEAKING CHECKLIST + PROGRESS METER
    // ==========================================
    document.querySelectorAll('#speaking-checklist input[type="checkbox"]').forEach(chk => {
      chk.addEventListener('change', () => {
        const row = document.getElementById('chk-row-' + chk.dataset.chkIdx);
        if (row) row.classList.toggle('checked', chk.checked);
        const total = document.querySelectorAll('#speaking-checklist input[type="checkbox"]').length || 1;
        const checkedCount = document.querySelectorAll('#speaking-checklist input[type="checkbox"]:checked').length;
        const pct = Math.round((checkedCount / total) * 100);
        const progEl = document.getElementById('checklist-progress');
        const meterEl = document.getElementById('checklist-meter-fill');
        if (progEl) progEl.textContent = checkedCount + ' / ' + total + ' (' + pct + '%)';
        if (meterEl) meterEl.style.width = pct + '%';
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
  const hwVocab = Array.isArray(data.homework_vocab_exercises) ? data.homework_vocab_exercises : [];
  const hwGrammar = Array.isArray(data.homework_grammar_exercises) ? data.homework_grammar_exercises : [];
  const hasSplitHw = hwVocab.length > 0 || hwGrammar.length > 0;
  const legacyHwExercises = Array.isArray(data.homework_exercises) ? data.homework_exercises : [];
  const oralPrompts = data.oral_prompts || [];
  const toolkit = (data.stage2_context_toolkit?.speaking_toolkit && data.stage2_context_toolkit.speaking_toolkit.length)
    ? data.stage2_context_toolkit.speaking_toolkit
    : (sum.vocabulary_list || []);
  const groupedToolkit = groupToolkit(toolkit);
  const vocabRules = Array.isArray(data.vocab_rules) ? data.vocab_rules : [];
  const resolvedMilestoneCode = String(data.milestone_id || 'ELT').trim();
  const durationLabel = `${Number(data.duration) === 90 ? 90 : 60} min`;

  const renderHwItem = (ex, globalIdx, displayNum) => {
    const itemType = resolveItemType(ex);
    const typeLabel = itemType === 'fix_sentence' ? 'Fix the Sentence' : (itemType === 'fill_gap' ? 'Fill the Gap' : 'Multiple Choice');
    const shuffledOptions = shuffleArray(ex.options || []);
    const shuffledBank = shuffleArray((ex.word_bank && ex.word_bank.length) ? ex.word_bank : (ex.options || []));

    return `
      <div class="quiz-item" data-id="${globalIdx}" data-type="${itemType}" data-correct="${escape(ex.correct_answer)}" data-explanation="${escape(ex.explanation || '')}">
        <div class="quiz-header-row">
          <span style="font-size: 0.8rem; font-weight: 700; color: #93c5fd;">Item ${displayNum}</span>
          <span class="type-badge">${typeLabel}</span>
        </div>
        <div class="quiz-prompt">${escape(ex.prompt)}</div>

        ${itemType === 'multiple_choice' ? `
          <div class="quiz-options">
            ${shuffledOptions.map(opt => `
              <label class="quiz-label">
                <input type="radio" name="q_${globalIdx}" value="${escape(opt)}">
                <span>${escape(opt)}</span>
              </label>
            `).join('')}
          </div>
        ` : ''}

        ${itemType === 'fill_gap' ? `
          ${shuffledBank.length ? `
            <div class="word-bank">
              ${shuffledBank.map(w => `
                <button type="button" class="bank-chip" data-hw-target="hw_input_${globalIdx}" data-insert-text="${escape(w)}">${escape(w)}</button>
              `).join('')}
            </div>
          ` : ''}
          <input type="text" class="hw-text-input" id="hw_input_${globalIdx}" placeholder="Type or click a form from the bank...">
        ` : ''}

        ${itemType === 'fix_sentence' ? `
          ${ex.buggy_sentence ? `<div class="buggy-box">✏️ <strong>Fix this sentence:</strong> "${escape(ex.buggy_sentence)}"</div>` : ''}
          <input type="text" class="hw-text-input" id="hw_input_${globalIdx}" value="${escape(ex.buggy_sentence || '')}" placeholder="Edit the sentence to fix the mistake...">
        ` : ''}

        <div class="feedback-note" id="feedback_${globalIdx}"></div>
      </div>
    `;
  };

  let runningIdx = 0;
  const hwFormItemsHtml = hasSplitHw
    ? `
      ${hwVocab.length ? `
        <div class="hw-part-block">
          <div class="hw-part-header part-a">🧩 Part A — Vocabulary &amp; Lexical Patterns (${hwVocab.length} items)</div>
          ${hwVocab.map((ex, i) => renderHwItem(ex, runningIdx++, i + 1)).join('')}
        </div>
      ` : ''}
      ${hwGrammar.length ? `
        <div class="hw-part-block">
          <div class="hw-part-header part-b">⚙️ Part B — Grammar &amp; Core Structure Mastery (${hwGrammar.length} items)</div>
          ${hwGrammar.map((ex, i) => renderHwItem(ex, runningIdx++, i + 1)).join('')}
        </div>
      ` : ''}
    `
    : legacyHwExercises.map((ex, i) => renderHwItem(ex, runningIdx++, i + 1)).join('');

  const vocabRulesHtml = vocabRules.length
    ? `
      <div class="vocab-rules-wrap">
        ${vocabRules.map(rule => `
          <div class="vocab-rule-card">
            <div class="vocab-rule-title">📌 ${escape(rule.title || 'Usage & Lexical Patterns')}</div>
            ${Array.isArray(rule.categories) && rule.categories.length ? `
              <ul class="vocab-rule-list">
                ${rule.categories.map(cat => `<li>${escape(cat)}</li>`).join('')}
              </ul>
            ` : ''}
            ${Array.isArray(rule.tips) && rule.tips.length ? `
              <div class="vocab-rule-tips">
                ${rule.tips.map(tip => {
                  const cleanTip = String(tip || '').trim();
                  const hasTipPrefix = /^tip\s*[!:—-]/i.test(cleanTip);
                  return `<div class="vocab-rule-tip">💡 ${hasTipPrefix ? escape(cleanTip) : `<strong>TIP!</strong> ${escape(cleanTip)}`}</div>`;
                }).join('')}
              </div>
            ` : ''}
          </div>
        `).join('')}
      </div>
    `
    : '';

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
    .vocab-rules-wrap { display: flex; flex-direction: column; gap: 0.85rem; margin-bottom: 1.35rem; }
    .vocab-rule-card { background: rgba(15, 23, 42, 0.82); border: 1px solid rgba(59, 130, 246, 0.35); border-left: 4px solid #38bdf8; border-radius: 10px; padding: 1rem 1.2rem; }
    .vocab-rule-title { font-size: 0.94rem; font-weight: 700; color: #7dd3fc; margin-bottom: 0.45rem; }
    .vocab-rule-list { padding-left: 1.25rem; color: #e2e8f0; font-size: 0.9rem; line-height: 1.55; margin-bottom: 0.5rem; }
    .vocab-rule-tips { display: flex; flex-direction: column; gap: 0.35rem; border-top: 1px dashed rgba(148, 163, 184, 0.25); padding-top: 0.5rem; margin-top: 0.35rem; }
    .vocab-rule-tip { font-size: 0.86rem; color: #fde68a; line-height: 1.45; }
    .hw-part-block { margin-bottom: 1.65rem; }
    .hw-part-header { font-size: 1rem; font-weight: 800; padding: 0.65rem 1rem; border-radius: 9px; margin-bottom: 1rem; letter-spacing: 0.01em; }
    .hw-part-header.part-a { background: rgba(16, 185, 129, 0.14); border: 1px solid rgba(16, 185, 129, 0.38); color: #6ee7b7; }
    .hw-part-header.part-b { background: rgba(99, 102, 241, 0.16); border: 1px solid rgba(129, 140, 248, 0.42); color: #c7d2fe; }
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
    .prompt-box { background: var(--card-inner); border-left: 4px solid var(--accent); padding: 1rem 1.25rem; border-radius: 8px; margin-bottom: 1rem; font-size: 1rem; color: #f1f5f9; line-height: 1.55; }
    .prompt-question { margin-bottom: 0.65rem; }
    .prompt-textarea { width: 100%; min-height: 78px; resize: vertical; background: var(--card-bg); border: 1px solid var(--border); color: var(--text); padding: 0.7rem 0.9rem; border-radius: 8px; font-size: 0.94rem; line-height: 1.5; font-family: inherit; }
    .prompt-textarea:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 2px rgba(139, 92, 246, 0.25); }
    .prompt-save-status { font-size: 0.76rem; color: #6ee7b7; min-height: 1.1rem; margin-top: 0.3rem; text-align: right; }
    .speaking-actions-bar { display: flex; align-items: center; gap: 0.65rem; flex-wrap: wrap; margin-top: 1rem; padding-top: 0.85rem; border-top: 1px dashed rgba(148, 163, 184, 0.28); }
    .btn-speaking-action { background: rgba(139, 92, 246, 0.2); border: 1px solid rgba(167, 139, 250, 0.45); color: #e9d5ff; padding: 0.55rem 1rem; border-radius: 8px; font-size: 0.86rem; font-weight: 700; cursor: pointer; transition: all 0.18s; }
    .btn-speaking-action:hover { background: var(--accent); color: #ffffff; border-color: var(--accent); }
    .btn-speaking-action.secondary { background: rgba(59, 130, 246, 0.16); border-color: rgba(96, 165, 250, 0.42); color: #bfdbfe; }
    .btn-speaking-action.secondary:hover { background: var(--primary); color: #ffffff; border-color: var(--primary); }
    .speaking-action-feedback { font-size: 0.82rem; color: #6ee7b7; font-weight: 600; }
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
      ${vocabRulesHtml}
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
        ${hwFormItemsHtml}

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
        Draft your answers below using today's structure and Speaking Toolkit. Your notes save automatically in this browser so you can bring them to class:
      </p>
      ${oralPrompts.map((prompt, i) => `
        <div class="prompt-box" data-prompt-index="${i}" data-prompt-text="${escape(prompt)}">
          <div class="prompt-question"><strong>Question ${i + 1}:</strong> "${escape(prompt)}"</div>
          <textarea class="prompt-textarea" id="oral_ans_${i}" data-oral-idx="${i}" rows="3" placeholder="Write your own answer here..."></textarea>
          <div class="prompt-save-status" id="oral_status_${i}"></div>
        </div>
      `).join('')}
      ${oralPrompts.length ? `
        <div class="speaking-actions-bar">
          <button type="button" class="btn-speaking-action" id="btn-copy-oral">📋 Copy My Answers</button>
          <button type="button" class="btn-speaking-action secondary" id="btn-download-oral-txt">⬇️ Download .txt</button>
          <span class="speaking-action-feedback" id="oral-action-feedback"></span>
        </div>
      ` : ''}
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
        .replace(/\\s+/g, ' ');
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

    // ==========================================
    // SECTION 4: SPEAKING BANK AUTO-SAVE (localStorage) + COPY / DOWNLOAD .TXT
    // ==========================================
    const hwLessonKey = 'elt_hw_' + ${JSON.stringify(String(data.lesson_id || resolvedMilestoneCode || 'lesson').replace(/[^a-zA-Z0-9_-]/g, '_'))};
    const hwTitleLabel = ${JSON.stringify(`${resolvedMilestoneCode} — ${data.lesson_title || 'Speaking Bank Answers'}`)};
    const hwFilePrefix = ${JSON.stringify(String(resolvedMilestoneCode || 'lesson').replace(/[^a-zA-Z0-9_-]/g, '_'))};

    document.querySelectorAll('.prompt-textarea[data-oral-idx]').forEach(ta => {
      const idx = ta.dataset.oralIdx;
      const storageKey = hwLessonKey + '_oral_' + idx;
      const statusEl = document.getElementById('oral_status_' + idx);

      try {
        const saved = window.localStorage.getItem(storageKey);
        if (saved !== null) {
          ta.value = saved;
          if (statusEl && saved.trim()) statusEl.textContent = '✓ Saved locally';
        }
      } catch (e) {}

      let saveTimer = null;
      ta.addEventListener('input', () => {
        try {
          window.localStorage.setItem(storageKey, ta.value);
          if (statusEl) {
            statusEl.textContent = ta.value.trim() ? '✓ Saved automatically' : '';
            clearTimeout(saveTimer);
            if (ta.value.trim()) {
              saveTimer = setTimeout(() => { statusEl.textContent = '✓ Saved locally'; }, 1400);
            }
          }
        } catch (e) {
          if (statusEl) statusEl.textContent = '';
        }
      });
    });

    function buildOralSummaryText() {
      const lines = [hwTitleLabel, '='.repeat(Math.min(60, hwTitleLabel.length)), ''];
      document.querySelectorAll('.prompt-box[data-prompt-index]').forEach((box, i) => {
        const qText = box.dataset.promptText || '';
        const ta = box.querySelector('.prompt-textarea');
        const ans = ta ? ta.value.trim() : '';
        lines.push('Question ' + (i + 1) + ': ' + qText);
        lines.push('My Answer: ' + (ans || '(not answered yet)'));
        lines.push('');
      });
      return lines.join('\\n').trim() + '\\n';
    }

    const oralFeedbackEl = document.getElementById('oral-action-feedback');
    const btnCopyOral = document.getElementById('btn-copy-oral');
    if (btnCopyOral) {
      btnCopyOral.addEventListener('click', async () => {
        const text = buildOralSummaryText();
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
          } else {
            const tmp = document.createElement('textarea');
            tmp.value = text;
            document.body.appendChild(tmp);
            tmp.select();
            document.execCommand('copy');
            document.body.removeChild(tmp);
          }
          if (oralFeedbackEl) {
            oralFeedbackEl.textContent = '✓ Answers copied to clipboard!';
            setTimeout(() => { oralFeedbackEl.textContent = ''; }, 2400);
          }
        } catch (e) {
          if (oralFeedbackEl) oralFeedbackEl.textContent = 'Could not copy automatically.';
        }
      });
    }

    const btnDownloadOral = document.getElementById('btn-download-oral-txt');
    if (btnDownloadOral) {
      btnDownloadOral.addEventListener('click', () => {
        const text = buildOralSummaryText();
        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = hwFilePrefix + '_speaking_answers.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        if (oralFeedbackEl) {
          oralFeedbackEl.textContent = '✓ Downloaded .txt summary!';
          setTimeout(() => { oralFeedbackEl.textContent = ''; }, 2400);
        }
      });
    }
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
