const crypto = require('crypto');

const CONTEXT_FORMATS = ['dialogue', 'passage', 'chat_whatsapp', 'email_thread', 'ticket_log'];

function normalizeContextFormatToken(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (['chat_whatsapp', 'whatsapp', 'chat', 'messaging'].includes(s)) return 'chat_whatsapp';
  if (['email_thread', 'email', 'mail'].includes(s)) return 'email_thread';
  if (['ticket_log', 'ticket', 'support_ticket', 'case_log'].includes(s)) return 'ticket_log';
  if (['dialogue', 'short dialogue', 'everyday scene', 'realistic role exchange', 'conversation'].includes(s)) return 'dialogue';
  if (['passage', 'short passage', 'short opinion', 'reading', 'article', 'note'].includes(s)) return 'passage';
  return null;
}

/**
 * Motor de Generación de Lecciones con IA (Compatible con OpenAI / OpenRouter / Gemini API)
 * Soporta catálogo atómico de hitos, duración 60 min vs 90 min, banco léxico conocido y 5 etapas.
 */
async function generateLessonWithAI({
  student,
  milestone,
  onDemand,
  duration = 60,
  newTargetVocab = [],
  knownVocabPool = [],
  includeReading = true,
  includeListening = false,
  contextFormat = 'auto',
  lastContextFormat = null,
  vocabActivityMode = 'both',
  signal = null
}) {
  const apiKey = process.env.API_KEY;
  const baseUrl = (process.env.API_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const modelName = process.env.MODEL_NAME || 'gpt-4o-mini';

  const rawOnDemandDuration = onDemand
    ? (onDemand.duration_override ?? onDemand.duration_min ?? onDemand.duration)
    : null;
  const sessionDuration = Number(rawOnDemandDuration ?? duration) === 90 ? 90 : 60;
  const is90 = sessionDuration === 90;

  // Datos del objetivo (hito atómico del catálogo maestro, híbrido Por Demanda + hito BD, o sesión libre)
  const hasDbMilestone = !!(milestone && milestone.milestone_id);
  const customTopic = String(onDemand?.topic || '').trim();
  const customFunction = String(onDemand?.functionDesc || '').trim();
  const isOnDemandHybrid = !!(onDemand && hasDbMilestone);
  const includeMilestoneVocab = isOnDemandHybrid ? (onDemand.include_milestone_vocab === true) : true;
  const isCurriculum = hasDbMilestone;

  const BOOK_TO_CEFR = {
    F2F_STR: 'A0-A1',
    F2F_ELEM: 'A1',
    F2F_PRE: 'A2',
    F2F_INT: 'B1',
    F2F_UPP: 'B2',
    F2F_ADV: 'C1'
  };
  const overrideLevelCode = String(onDemand?.level_code || '').trim().toUpperCase();
  const explicitOverrideCefr = String(onDemand?.override_level || BOOK_TO_CEFR[overrideLevelCode] || '').trim() || null;

  const level = explicitOverrideCefr
    || (isCurriculum ? (milestone.cefr_level || student.target_cefr_level || 'B2') : (student.target_cefr_level || 'B2'));
  const targetId = isCurriculum ? milestone.milestone_id : 'ON-DEMAND';
  const bookCode = isCurriculum
    ? (milestone.book_code || milestone.functional_cluster || 'ELT')
    : ((overrideLevelCode && overrideLevelCode !== 'ALL') ? overrideLevelCode : 'ON-DEMAND');
  const coreFocus = isCurriculum
    ? (milestone.core_focus || milestone.target_grammar || '')
    : (onDemand?.grammar || 'Target functional language for the topic');
  const sourceRef = isOnDemandHybrid
    ? (includeMilestoneVocab ? `${customTopic || 'Custom Session'} (based on ${milestone.source_ref || milestone.milestone_id})` : (customTopic || 'Custom Session'))
    : (isCurriculum ? (milestone.source_ref || milestone.thematic_domain || '') : (customTopic || 'Custom Session'));
  const communicativeGoal = isOnDemandHybrid
    ? (customFunction || `Use ${coreFocus} naturally in the context of: ${customTopic}${includeMilestoneVocab && milestone.communicative_goal ? ` (building on: ${milestone.communicative_goal})` : ''}`)
    : (isCurriculum
        ? (milestone.communicative_goal || milestone.communicative_function || '')
        : (customFunction || `Communicate naturally about ${customTopic || 'this topic'} using ${coreFocus}`));
  const subPieces = isCurriculum && Array.isArray(milestone.sub_pieces) ? milestone.sub_pieces : [];
  const outOfScope = isCurriculum && milestone.out_of_scope
    ? milestone.out_of_scope
    : 'Avoid overloading with unrelated grammar tenses or academic linguistic jargon.';
  const vocabSetId = (isCurriculum && includeMilestoneVocab) ? (milestone.vocab_set_id || `VS-${targetId}`) : 'VS-ON-DEMAND';
  const isUnitReview = /-U\d{2}R-\d+$/i.test(targetId) || /Review\s*&\s*(Progress Portfolio|End of Course)/i.test(sourceRef);
  const unitReviewRule = isUnitReview
    ? `\n- UNIT REVIEW & PROGRESS PORTFOLIO MODE (INTERLEAVING): This is an integrative consolidation lesson combining lessons A, B, C, and D of the unit. Do NOT teach a single isolated rule or introduce new next-unit grammar. Interleave structures and vocabulary from A–D across Stage 1 (cohesive recap context), Stage 2 (compact side-by-side synthesis contrasting A–D), Stage 3 (12 interleaved items mixing A, B, C, and D across all 3 tiers so the learner chooses the right form in context), Stage 4 (natural multi-skill turns), and Stage 5 (real-life conversation + Progress Portfolio Can-Do self-assessment with 3–4 concrete "I can..." statements in "speaking_checklist").`
    : '';

  const closedNewVocab = !includeMilestoneVocab
    ? []
    : (Array.isArray(newTargetVocab) && newTargetVocab.length
      ? newTargetVocab
      : (Array.isArray(milestone?.target_vocab) ? milestone.target_vocab : []));
  const vocabRules = (isCurriculum && includeMilestoneVocab)
    ? (Array.isArray(milestone.vocab_rules)
      ? milestone.vocab_rules
      : (() => { try { return JSON.parse(milestone.vocab_rules_json || '[]'); } catch { return []; } })())
    : [];

  const isPair = student.student_type === 'pair';
  const studentModeDesc = isPair
    ? 'PAIR OF STUDENTS (2 learners interacting simultaneously; design turns and open talk for two active speakers).'
    : 'INDIVIDUAL STUDENT (1-on-1 with the teacher acting as conversation partner).';

  const lessonFocus = student.lesson_focus === 'profession' ? 'profession' : 'general';
  const isProfessionFocus = lessonFocus === 'profession';
  const rawProfession = (student.profession || '').trim();
  const rawInterests = (student.interests || '').trim();

  const fossilizedErrors = (student.fossilized_errors || []).join('; ') || 'None specified.';
  const forcedFormat = normalizeContextFormatToken(contextFormat);
  const lastFormat = normalizeContextFormatToken(lastContextFormat);
  const candidateFormats = lastFormat
    ? CONTEXT_FORMATS.filter(f => f !== lastFormat)
    : CONTEXT_FORMATS;
  const chosenFormat = forcedFormat || candidateFormats[Math.floor(Math.random() * candidateFormats.length)];
  const isDialogueFormat = chosenFormat === 'dialogue';
  const normalizedVocabActivityMode = ['both', 'matching_pairs', 'flip_flashcards', 'none'].includes(String(vocabActivityMode || '').trim().toLowerCase())
    ? String(vocabActivityMode).trim().toLowerCase()
    : 'both';

  const contextFormatInstructionMap = {
    dialogue: 'Turn-by-turn spoken conversation in "dialogue_turns" ([{ "speaker", "text" }]).',
    passage: 'Cohesive prose narrative/opinion in "body" (weave ONLY 4-6 exact new_target_vocab items in **double asterisks**).',
    chat_whatsapp: 'Mobile chat exchange in "chat_meta" ({ "title", "subtitle" }) and "messages" ([{ "sender", "side": "in"|"out", "time": "14:05", "text": "...", "status": "read" }]).',
    email_thread: 'Realistic email chain of 2 messages in "email_messages" ([{ "from", "to", "subject", "date", "body" }]). Keep sender/subject natural to the lesson context.',
    ticket_log: 'Realistic everyday scheduling, delivery, or billing ticket/request log in "ticket_meta" ({ "id": "DEL-204", "title", "description", "status": "Open"|"In Progress"|"Resolved", "priority": "Low"|"Medium"|"High", "assignee", "category", "created_at" }) and 2-4 "ticket_notes" ([{ "author", "role", "time", "text", "type": "note"|"update"|"resolution" }]).'
  };
  const contextFormatSpec = contextFormatInstructionMap[chosenFormat] || contextFormatInstructionMap.passage;

  // Dimensionamiento explícito según 60 min vs 90 min
  const practiceCount = 12; // 3 escalones × 4 ítems (2 core + 2 optional por escalón)
  const toolkitCheckCount = is90 ? 5 : 4;
  const guidedTurnsCount = is90 ? 6 : 4;
  const openTalkCount = is90 ? 4 : 3;
  const hwPartCount = 8; // 16 ítems en total: 8 Part A (vocabulario) + 8 Part B (gramática/core_focus)

  const durationSpec = is90
    ? `90-MINUTE SESSION:
       - Keep the EXACT SAME core_focus, out_of_scope, and closed new_target_vocab pack (do NOT add extra grammar topics).
       - Stage 1 Context: richer detail (130-170 words or 8-10 dialogue turns) + Speaking Toolkit + ${toolkitCheckCount} Quick Toolkit Check items.
       - Stage 3 Controlled Practice: EXACTLY 12 tiered core_focus items (3 tiers × 4 items: 2 core + 2 optional per tier).
       - Stage 4 Guided Turns: EXACTLY 6 turns (2 mini-scenarios: 3 turns in Scenario 1, 3 turns in Scenario 2) with NO mandatory toolkit chips ("suggested_toolkit": [] on every turn; Turns 1-5: 2 natural sentence starters; Turn 6 final turn: oral fix + real question with 1 buggy question in "sentence_frames").
       - Stage 5 Open Talk: broader (${openTalkCount} triggers including contrast, debate/stance, or practical application).`
    : `60-MINUTE SESSION:
       - Keep the EXACT SAME core_focus, out_of_scope, and closed new_target_vocab pack.
       - Stage 1 Context: brief & agile (90-120 words or 6-8 dialogue turns) + Speaking Toolkit + ${toolkitCheckCount} Quick Toolkit Check items.
       - Stage 3 Controlled Practice: EXACTLY 12 tiered core_focus items (3 tiers × 4 items: 2 core + 2 optional per tier; 6 core shown by default + 6 optional toggleable).
       - Stage 4 Guided Turns: EXACTLY 4 turns with NO mandatory toolkit chips ("suggested_toolkit": [] on every turn; Turns 1-3: 2 natural sentence starters; Turn 4 final turn: oral fix + real question with 1 buggy question in "sentence_frames").
       - Stage 5 Open Talk: direct (${openTalkCount} real-life conversation triggers).`;

  const focusRuleText = customTopic
    ? `2. PROGRAM FOCUS — CUSTOM ON-DEMAND TOPIC ("${customTopic}"):
   - Keep the milestone's core_focus, sub_pieces, out_of_scope, and CEFR level (${level}) 100% INTACT.
   - Build ALL 5 stages (Stage 1 context, Stage 2 discovery, Stage 3 practice, Stage 4 Guided Turns, and Stage 5 Open Talk) strictly around the custom requested topic/situation: "${customTopic}".${!includeMilestoneVocab ? `\n   - TOPIC-NATIVE VOCABULARY ONLY: Build the Speaking Toolkit (10-14 natural ${level} collocations/expressions) and Homework Part A EXCLUSIVELY with vocabulary natural to "${customTopic}" — NEVER import unrelated textbook unit vocabulary.` : '\n   - Integrate the milestone\'s closed new_target_vocab pack naturally inside this custom topic.'}`
    : (isProfessionFocus
      ? `2. PROGRAM FOCUS — ACCORDING TO PROFESSION:
   - Keep the milestone's communicative_goal, core_focus, out_of_scope, and closed new_target_vocab pack 100% INTACT (never alter the curriculum or replace the closed vocab pack with technical jargon).
   - Actively use the student's real profession/role ("${rawProfession || 'not specified'}") and interests ("${rawInterests || 'everyday life'}") to theme ALL 5 stages (Stage 1 context, Stage 2 discovery, Stage 3 practice, Stage 4 Guided Turns, and Stage 5 Open Talk) realistically inside their actual work or academic environment (e.g., police officer, doctor, teacher, university student, executive, etc.).
   - If profession is not specified, rely on their interests and everyday life — NEVER force generic corporate office scenarios.`
      : `2. PROGRAM FOCUS — GENERAL ENGLISH (STRICTLY BOOK TOPIC & VARIED EVERYDAY CONTEXTS):
   - Build ALL 5 stages (Stage 1 context, Stage 2 discovery, Stage 3 practice, Stage 4 Guided Turns, and Stage 5 Open Talk) strictly around the milestone's natural book topic ("${communicativeGoal}" / "${sourceRef}") using varied, realistic everyday contexts (social life, travel, shopping, news, family, city life, technology, and daily decisions).
   - Do NOT use the student's interests, hobbies, or profession to theme any stage, reading passage, exercise, or discussion prompt.
   - NEVER use corporate/office scenarios, "Workplace Sync", "stakeholders", "KPIs", "executive presence", or business jargon.`);

  const systemPrompt = `You are a senior ELT curriculum architect and materials designer for young adults and adult learners (CEFR A1 to C1).
Produce a clean, self-contained 5-stage interactive lesson ready for ELT Live.

MANDATORY PEDAGOGICAL RULES:
1. CEFR LEXICAL GRADING (OXFORD 3000/5000) & PLAIN ENGLISH:
   - ALL student-facing content MUST be 100% English. NEVER alter "new_target_vocab", but grade ALL surrounding language (reading/dialogue, prompts, meanings, explanations, tips, teacher_cue, sentence_frames, sample_response) strictly to CEFR ${level}:
     * A0-A2: basic concrete A1-A2 Oxford 3000 words, short sentences, zero idioms or abstract nouns.
     * A2+-B1+: high-frequency A1-B1 Oxford 3000 words; avoid B2-C1 idioms or abstract/technical phrasing (e.g. no "career path", "work setup", "suits your personality").
     * B2-C1: level-appropriate Oxford 3000/5000 range, keeping explanations clear and natural.
   - Plain English: write short definitions and explanations using simpler words than the target item; ZERO academic/linguistic jargon or grammar metalanguage on student slides.
${focusRuleText}
3. STRICT SCOPE & SUB-PIECES:
   - Stay 100% inside "core_focus" and "sub_pieces"; cover every sub-piece in Stage 2 and Stage 3; strictly obey "out_of_scope".
4. CLOSED VOCABULARY PACK (100% COVERAGE) & KNOWN VOCAB POOL:
   - Use ONLY "new_target_vocab" (6-28 items) as NEW items in "speaking_toolkit" (2-4 groups, concise meanings). In Stage 1 reading/dialogue, weave ONLY 4-6 representative expressions naturally (do NOT cram 12-16 items into one short text); cover 100% of the pack across "speaking_toolkit", "toolkit_check", and "homework_vocab_exercises" (NEVER test "new_target_vocab" items or prepositions in Stage 3).
   - STRICT MORPHOSYNTACTIC AGREEMENT: Whenever inserting an expression from "new_target_vocab" into reading, dialogue, or exercises, the surrounding clause (subject, number, person, reflexive/possessive pronouns, articles) MUST agree 100% (e.g. inflect naturally to "work for himself" with "he", or use a 2nd-person clause "you" for exact **work for yourself** — NEVER pair a 3rd-person/plural subject with an uninflected chip).
   - LEXICAL PATTERNS & USAGE RULES: When "LEXICAL PATTERNS & USAGE RULES (FROM BOOK)" is non-empty, group "speaking_toolkit" by those categories, distribute "toolkit_check" evenly across distinct categories, and keep lexical/preposition rules ONLY in Stage 1 and "homework_vocab_exercises" (NEVER mix them into Stage 2, Stage 3, or Stage 4).
   - NEVER list "known_vocab_pool" items as new vocabulary in the Speaking Toolkit.
5. EXACT 5-STAGE FLOW:
   - Stage 1: Initial Context (reading or turn-by-turn "dialogue_turns" array of {speaker, text}; write natural prose or real conversation — NEVER copy dictionary shorthand like "sth", "sb", or slash options into running sentences, and never force expressions just to tick off a list; wrap ONLY natural exact "new_target_vocab" expressions in **double asterisks**) + Speaking Toolkit + Quick Toolkit Check.
   - Stage 2: Inductive Guided Discovery in 3 compact steps — 100% STRICTLY ISOLATED TO "core_focus" (NEVER mention Stage 1 vocab/preposition/article rules like "work for/as/in/with" or "a/an + jobs" in contrasts, structure map, "what_unlocks_this", or table):
     1) Mini-situation + visible contrast: a 1-2 line everyday "mini_situation" plus 2-3 clear contrast/example cards ("contrasted_pairs" with adaptive labels — two contrasted structures, form/use in context, or a functional micro-exchange — bolding what changes or what info is missing).
     2) Stepped inductive questions ("observation_questions"): 2-3 short, progressive plain-English questions citing exact words from Step 1 so the learner deduces the pattern without heavy metalanguage.
     3) Visual mini-summary (hidden until revealed): brief plain-English "how_it_works", "pattern_diagram" using generic formula blocks (e.g. "Wh- word + Verb (-s/-ed) + Object", "Wh- word + do/does/did + Subject + Base verb") with a direct concrete "example" on EVERY block, "what_unlocks_this" (triggers / golden_rule / watch_out — 100% about "core_focus"), and 1-line "rule_formula". Set "table_summary": null by default whenever "pattern_diagram" already contrasts the formulas + examples; use "table_summary" ONLY when "core_focus" requires a real person/conjugation/form matrix (e.g. I/you/we/they vs. he/she/it). NEVER invent extra subcategories not requested by "core_focus" (e.g. no 3rd "Detail question" row for Subject vs. Object questions).
   - Stage 3: Controlled Practice (EXACTLY 12 items — when the milestone has a grammar/functional "core_focus", 100% of all 12 items MUST test EXCLUSIVELY "core_focus" & "sub_pieces". Words from "new_target_vocab" may appear ONLY as background context in the sentence; STRICTLY FORBIDDEN to put the blank "___", "options", "word_bank", or "fix_sentence" error on any "new_target_vocab" preposition, article, or lexical expression!). Organize into 3 progressive tiers of 4 fixed items each:
     * Tier 1 ("tier": 1, "multiple_choice"): recognize & choose the correct "core_focus" form (no absurd distractors).
     * Tier 2 ("tier": 2, "fill_gap" with "word_bank"): complete the "core_focus" form/structure with support.
     * Tier 3 ("tier": 3, "fix_sentence" with "buggy_sentence"): detect & fix a typical "core_focus" error.
   - Stage 4: Guided Turns (EXACTLY ${guidedTurnsCount} turns — Natural Reciprocal Conversation, NO Mandatory Chips):
     * 100% "core_focus" & MILESTONE LEXICAL SCOPE: EVERY turn's "sentence_frames" and "sample_response" MUST directly produce today's "core_focus" structure using collocations/prepositions natural to the topic and "new_target_vocab" (NEVER odd/off-scope prepositions or awkward cutoffs like "... on...?"). When "core_focus" is about forming questions, EVERY turn's "teacher_cue" MUST invite the student to ASK a real question (ending in "?") to the teacher — NEVER produce awkward pseudo-cleft answers like "Who lives with me is...". Set "suggested_toolkit": [] on EVERY turn.
     * NATURAL RECIPROCITY & ZERO METALANGUAGE: Write warm, realistic "teacher_cue" prompts (ZERO grammar jargon) that build a genuine back-and-forth between teacher and student (the student shares their own real idea or directs/returns a real question to the teacher — no guessing fictional facts).
     * Turns 1 to ${guidedTurnsCount - 1}: natural "teacher_cue", 2 clean "sentence_frames", "suggested_toolkit": [], and a brief "sample_response" (1-2 natural sentences) directly following one of that turn's "sentence_frames".
     * Final Turn (Turn ${guidedTurnsCount} — Oral Fix & Real Exchange): "is_bridge_turn": true, "suggested_toolkit": [], non-empty "teacher_cue" asking the student to fix aloud ONE short question/sentence with a typical "core_focus" error (linked to today's topic) and ask/use it with the teacher, "sentence_frames": [EXACTLY 1 item showing that buggy question/sentence in quotes], and "sample_response" showing the corrected version ready to use.
   - Stage 5: Open Talk (${openTalkCount} genuine conversation questions, dilemmas, or decisions — NEVER mechanical textbook commands like "Ask your partner who..." or "Use [structure] to...") + 1-2 brief "trigger_sample_responses" per trigger + Live Speaking Checklist.
6. ${durationSpec}
7. STUDENT MODE: ${studentModeDesc}
8. FOSSILIZED ERRORS TO WATCH FOR: "${fossilizedErrors}".
9. TEACHER PRIVACY: Observation criteria, rubrics, and debrief belong ONLY in "teacher_notes", NEVER on student slides or homework.
10. STRICT JSON OUTPUT: Respond EXCLUSIVELY with valid JSON matching the schema below.${unitReviewRule}`;

  const userPrompt = `Generate a ${sessionDuration}-minute 5-stage lesson for this atomic milestone:

ATOMIC MILESTONE SPEC:
- Milestone ID: ${targetId}
- Book / Source: ${bookCode} (${sourceRef})
- CEFR Level: ${level}
- Communicative Goal: ${communicativeGoal}
- Core Focus (STRICT PERIMETER): ${coreFocus}
- Sub-pieces: ${subPieces.length ? JSON.stringify(subPieces) : 'Focus tightly on core_focus'}
- Out of Scope (STRICT EXCLUSIONS): ${outOfScope}
- Vocab Set ID: ${vocabSetId}
- new_target_vocab (CLOSED PACK OF NEW EXPRESSIONS — variable full pack, 100% covered across toolkit + Stage 1 reading/toolkit_check + homework_vocab_exercises; NEVER tested in Stage 3): ${closedNewVocab.length ? JSON.stringify(closedNewVocab) : `Generate 10-14 natural ${level} expressions/collocations specifically for "${customTopic || sourceRef || 'this topic'}"`}
- LEXICAL PATTERNS & USAGE RULES (FROM BOOK): ${vocabRules.length ? JSON.stringify(vocabRules) : '[]'}
- known_vocab_pool (ALREADY LEARNED — DO NOT REPEAT AS NEW IN TOOLKIT): ${knownVocabPool.length ? JSON.stringify(knownVocabPool.slice(0, 40)) : '[]'}

STUDENT PROFILE:
- Name: ${student.name}
- Mode: ${student.student_type || 'individual'}
- Program Focus: ${isProfessionFocus ? 'According to Profession' : 'General English — base the entire lesson strictly on the milestone\'s book topic and varied everyday contexts; ignore student hobbies/interests'}${isProfessionFocus ? `\n- Profession / Role: ${rawProfession || 'Not specified (use Interests and everyday life without forcing office contexts)'}\n- Interests: ${rawInterests || 'Everyday life, friends, travel, and personal interests'}` : ''}

STAGE 1 CONTEXT FORMAT: "${chosenFormat}" — ${contextFormatSpec} (NO TTS cues needed; weave ONLY 4-6 natural exact "new_target_vocab" expressions in **double asterisks**.)
OPTIONAL LISTENING TAB: ${includeListening ? 'YES' : 'NO'}

EXACT JSON SCHEMA:
{
  "lesson_title": "4 to 6 words focused on real communicative function",
  "subtitle": "1-2 short, conversational B1 English sentences explaining why this matters when speaking.",
  "duration": ${sessionDuration},
  "cefr_level": "${level}",
  "milestone_id": "${targetId}",
  "book_code": "${bookCode}",
  "functional_cluster": "${bookCode}",
  "context_format": "${chosenFormat}",
  "vocab_activity_mode": "${normalizedVocabActivityMode}",
  "target_grammar": "${coreFocus}",
  "vocab_set_id": "${vocabSetId}",
  "scene_photo_query": "3-5 concrete physical-setting English photography keywords taken DIRECTLY from the Stage 1 reading/dialogue location (e.g. mountain trail hiking forest, sunlit coffee shop friends, city subway commute, kitchen cooking dinner). NEVER use abstract nouns like habits, goals, growth, or communication.",
  "mission_photo_query": "3-5 concrete physical-setting English photography keywords taken DIRECTLY from the Stage 4/5 speaking scenario location (e.g. friends planning trip cafe map, hiking outdoors backpackers, bright living room family chat). NEVER use abstract nouns.",

  "stage2_context_toolkit": {
    "reading": {
      "format": "${chosenFormat}",
      "context_format": "${chosenFormat}",
      "is_dialogue": ${isDialogueFormat},
      "title": "Engaging title for the ${chosenFormat}",
      "body": "If passage: 90-170 words weaving ONLY 4-6 representative exact new_target_vocab expressions wrapped in **double asterisks** (never cram all items). Otherwise: short 1-line scene setter.",
      "dialogue_turns": ${isDialogueFormat ? `[
        { "speaker": "Alex", "text": "Turn 1 using **highlighted target language** naturally." },
        { "speaker": "Jordan", "text": "Turn 2 responding naturally with **highlighted toolkit expression**." }
      ]` : '[]'},${chosenFormat === 'chat_whatsapp' ? `
      "chat_meta": { "title": "Realistic group or contact name", "subtitle": "online" },
      "messages": [
        { "sender": "Maya", "side": "in", "time": "10:12", "text": "Incoming message using **highlighted target expression**." },
        { "sender": "You", "side": "out", "time": "10:13", "text": "Reply using **highlighted expression**.", "status": "read" }
      ],` : ''}${chosenFormat === 'email_thread' ? `
      "email_messages": [
        { "from": "Maya Perez <maya@mail.com>", "to": "Alex Lee <alex@mail.com>", "subject": "Natural everyday subject", "date": "Tue, 10:15", "body": "Concise email with **highlighted target expression**." },
        { "from": "Alex Lee <alex@mail.com>", "to": "Maya Perez <maya@mail.com>", "subject": "Re: Natural everyday subject", "date": "Tue, 11:02", "body": "Reply with **highlighted expression**." }
      ],` : ''}${chosenFormat === 'ticket_log' ? `
      "ticket_meta": { "id": "DEL-204", "title": "Late package delivery reschedule", "description": "Customer requested a new delivery window for order #4821.", "status": "In Progress", "priority": "Medium", "assignee": "Alex", "category": "Delivery", "created_at": "Today 09:30" },
      "ticket_notes": [
        { "author": "Maya", "role": "Customer", "time": "09:30", "type": "note", "text": "Initial note using **highlighted target expression**." },
        { "author": "Alex", "role": "Support", "time": "10:05", "type": "update", "text": "Follow-up note using **highlighted expression**." },
        { "author": "Alex", "role": "Support", "time": "10:40", "type": "resolution", "text": "Short resolution note summarizing the outcome." }
      ],` : ''}
      "questions": [
        { "question": "Comprehension or context question 1 in B1 English?", "suggested_answer": "Short model answer" },
        { "question": "Opinion or nuance question 2 in B1 English?", "suggested_answer": "Short model answer" }
      ]
    },
    "speaking_toolkit": [
      // Use ALL expressions from the closed new_target_vocab pack (variable full pack depending on the milestone, grouped into 2-4 clear categories with concise meanings)
      {
        "group": "Function / Nuance group",
        "register": "Conversational / Everyday / Polite",
        "term": "Exact expression from new_target_vocab",
        "meaning": "Short B1 meaning",
        "example": "Short natural example in B1 English"
      }
    ],
    "toolkit_check": [
      // EXACTLY ${toolkitCheckCount} fill_gap items using ONLY expressions from speaking_toolkit
      {
        "id": 1,
        "type": "fill_gap",
        "prompt": "Short natural sentence with ___ for one Speaking Toolkit expression.",
        "correct_answer": "exact expression from speaking_toolkit",
        "explanation": "1-line friendly B1 feedback."
      }
    ]
  },

  "stage1_discovery": {
    "mini_situation": "1-2 line everyday micro-scene from Stage 1 showing the target pattern in action.",
    "contrast_type": "structure_contrast | form_in_context | functional_exchange",
    "contrasted_pairs": [
      // 2-3 clear cards adapted to core_focus, bolding what changes or what info is missing
      {
        "label_a": "Short adaptive label (e.g. Option A / Asking about person / Context)",
        "standard": "First line with key piece in **double asterisks**.",
        "label_b": "Short adaptive label (e.g. Option B / Asking about place / Target)",
        "focused": "Second line with key piece in **double asterisks**."
      }
    ],
    "observation_questions": [
      // 2-3 short stepped questions citing exact words from contrasted_pairs (no heavy metalanguage)
      "Step 1 question: what changes or what info is missing?",
      "Step 2 question: what pattern do you notice?",
      "Step 3 question: when do we use each form?"
    ],
    "how_it_works": "2-3 short plain-English lines summarizing ONLY core_focus.",
    "pattern_diagram": [
      { "label": "Generic pattern label 1", "text": "Generic formula 1", "example": "Concrete example matching formula 1." },
      { "label": "Generic pattern label 2", "text": "Generic formula 2", "example": "Concrete example matching formula 2." }
    ],
    "table_summary": null, // Default null when pattern_diagram already contrasts formulas+examples; use { "headers": [...], "rows": [[...]] } ONLY for person/conjugation matrices (NO invented subcategories)
    "what_unlocks_this": {
      "triggers": "When you need core_focus (NO Stage 1 vocab rules).",
      "golden_rule": "1 short core_focus rule.",
      "watch_out": "1 common core_focus mistake."
    },
    "rule_formula": "Clean 1-line generic formula for core_focus."
  },

  "stage2_controlled_practice": [
    // EXACTLY 12 core_focus items in 3 tiers × 4 items (2 "core" + 2 "optional" per tier):
    // STRICT: 100% of blanks, options, and fix_sentence errors MUST test core_focus ONLY (NEVER a target_vocab preposition/expression).
    // Tier 1 (id 1-4): multiple_choice | Tier 2 (id 5-8): fill_gap | Tier 3 (id 9-12): fix_sentence
    {
      "id": 1,
      "tier": 1,
      "tier_role": "core",
      "type": "multiple_choice",
      "prompt": "Core-focus prompt with ___",
      "options": ["Option A", "Option B", "Option C"],
      "correct_answer": "Option B",
      "explanation": "1-line plain explanation."
    },
    {
      "id": 5,
      "tier": 2,
      "tier_role": "core",
      "type": "fill_gap",
      "prompt": "Core-focus sentence with ___",
      "word_bank": ["Form 1", "Form 2", "Form 3"],
      "options": ["Form 1", "Form 2", "Form 3"],
      "correct_answer": "Form 1",
      "explanation": "1-line plain explanation."
    },
    {
      "id": 9,
      "tier": 3,
      "tier_role": "core",
      "type": "fix_sentence",
      "prompt": "Fix the mistake in this sentence:",
      "buggy_sentence": "Realistic sentence with ONE core_focus error.",
      "correct_answer": "Clean corrected sentence.",
      "explanation": "1-line plain explanation."
    }
  ],

  "stage3_semi_controlled": [
    // EXACTLY ${guidedTurnsCount} guided turns (${is90 ? '6 turns: 3 in Scenario 1, 3 in Scenario 2' : '4 turns in 1 block'})
    // Always set "suggested_toolkit": [] on EVERY turn.
    // Final turn (Turn ${guidedTurnsCount}): "is_bridge_turn": true, non-empty "teacher_cue" (ask student to fix aloud & ask), "sentence_frames": ["\"Buggy core_focus question/sentence\""] (1 item), "sample_response": "Corrected question/sentence."
    {
      "turn_number": 1,
      "scenario_group": "${is90 ? (isProfessionFocus && rawProfession ? 'Scenario 1: Real-World Role Situation' : 'Scenario 1: Everyday Situation') : 'Live Guided Exchange'}",
      "scenario_title": "Turn 1: Short everyday label",
      "teacher_cue": "Natural conversational prompt from the teacher (ZERO grammar metalanguage).",
      "is_bridge_turn": false,
      "sentence_frames": ["Natural starter 1...", "Natural starter 2..."],
      "bridge_cue": "",
      "student_goal": "Complete one starter with your own real idea or question.",
      "suggested_toolkit": [],
      "sample_response": "1-2 brief natural sentences — one of many valid answers."
    }
  ],

  "stage4_free_production": {
    "real_life_scenario": "1-2 lines setting up a genuine ${sessionDuration}-minute conversation, dilemma, or decision ${isProfessionFocus && rawProfession ? `connected to the student's real role (${rawProfession}) and interests` : 'in an everyday, relatable real-life situation'} (NO mechanical textbook drill instructions).",
    "discussion_tasks": [
      // EXACTLY ${openTalkCount} genuine conversation questions, dilemmas, or real-life decisions (NEVER write "Ask your partner who..." or "Use [structure] to...")
      "Genuine conversation trigger 1",
      "Genuine conversation trigger 2",
      "Genuine conversation trigger 3"
    ],
    "trigger_sample_responses": [
      // EXACTLY ${openTalkCount} arrays (1-to-1 with discussion_tasks), each containing 1-2 brief, natural sample responses using today's target pattern & toolkit
      ["Brief natural sample response 1A for Trigger 1.", "Alternative brief sample response 1B for Trigger 1."],
      ["Brief natural sample response 2A for Trigger 2.", "Alternative brief sample response 2B for Trigger 2."],
      ["Brief natural sample response 3A for Trigger 3.", "Alternative brief sample response 3B for Trigger 3."]
    ],
    "speaking_checklist": [
      "Target pattern cue 1",
      "Target pattern cue 2",
      "Toolkit expression 1",
      "Toolkit expression 2",
      "Toolkit expression 3",
      "Toolkit expression 4"
    ]
  },

  "optional_listening": ${includeListening ? `{
    "title": "Dialogue title",
    "context": "1-line context",
    "dialogue_lines": [
      { "speaker": "Alex", "emotion": "[diplomatic]", "text": "Line 1" },
      { "speaker": "Jordan", "emotion": "[skeptical]", "text": "Line 2" }
    ],
    "follow_up_questions": ["Question 1", "Question 2"]
  }` : 'null'},

  "summary": {
    "grammar_rule_30s": "Quick B1 summary.",
    "what_unlocks_this": {
      "triggers": "Triggers",
      "golden_rule": "Golden rule",
      "watch_out": "Watch out"
    },
    "real_examples": ["Example 1", "Example 2"],
    "common_mistake_avoid": "1 practical mistake to avoid.",
    "vocabulary_list": [
      { "group": "Group", "term": "term", "meaning": "B1 meaning", "example": "B1 example" }
    ]
  },

  "homework_vocab_exercises": [
    // EXACTLY ${hwPartCount} items (100% focused on consolidating new_target_vocab & LEXICAL PATTERNS & USAGE RULES: preposition/particle contrast, collocations, usage fixes; mix multiple_choice, fill_gap with word_bank, fix_sentence; ALWAYS ensure strict grammatical agreement between sentence subject and expression chip!)
    {
      "id": 1,
      "type": "multiple_choice",
      "prompt": "Vocabulary / lexical-pattern prompt with ___",
      "options": ["Option A", "Option B", "Option C"],
      "correct_answer": "Option A",
      "explanation": "1-line B1 explanation citing the lexical rule."
    }
  ],
  "homework_grammar_exercises": [
    // EXACTLY ${hwPartCount} items (100% focused on mastering core_focus & sub_pieces, weaving new_target_vocab naturally; mix multiple_choice, fill_gap with word_bank, fix_sentence)
    {
      "id": 1,
      "type": "multiple_choice",
      "prompt": "Core grammar prompt with ___",
      "options": ["Option A", "Option B", "Option C"],
      "correct_answer": "Option A",
      "explanation": "1-line B1 grammar explanation."
    }
  ],
  "homework_production_prompt": "Guided 5-6 sentence written challenge combining today's core_focus and at least 3-4 expressions from new_target_vocab.",

  "oral_prompts": [
    "Speaking Bank Question 1",
    "Speaking Bank Question 2",
    "Speaking Bank Question 3"
  ],

  "teacher_notes": {
    "wrap_up_feedback_focus": "Teacher-only debrief criteria (NEVER shown to student).",
    "express_glossary": [
      { "term": "Term", "definition": "Teacher quick note", "example": "Example" }
    ],
    "answer_keys_explained": [
      { "item_id": 1, "answer": "Answer", "rationale": "Teacher rationale" }
    ],
    "rescue_questions": [
      "Rescue question 1",
      "Rescue question 2"
    ]
  }
}`;

  const fallbackParams = {
    student,
    milestone,
    onDemand,
    duration: sessionDuration,
    newTargetVocab: closedNewVocab,
    knownVocabPool,
    includeReading,
    includeListening,
    level,
    targetId,
    bookCode,
    sourceRef,
    communicativeGoal,
    coreFocus,
    outOfScope,
    vocabSetId,
    vocabRules,
    chosenFormat,
    isDialogueFormat,
    vocabActivityMode: normalizedVocabActivityMode
  };

  if (signal?.aborted) {
    const abortErr = new Error('Generación cancelada por el usuario');
    abortErr.name = 'AbortError';
    throw abortErr;
  }

  if (!apiKey || apiKey === 'your_api_key_here') {
    const envTarget = process.env.ENV_PATH || '.env';
    const err = new Error(
      `No hay API_KEY configurada en ${envTarget}. No se usó IA real (se bloqueó el respaldo genérico para evitar contenido incorrecto). Configura API_KEY en ${envTarget} y reinicia Lesson Planner.`
    );
    err.code = 'MISSING_API_KEY';
    err.statusCode = 503;
    throw err;
  }

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: modelName,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.7,
        response_format: { type: 'json_object' }
      }),
      signal: signal || undefined
    });

    if (signal?.aborted) {
      const abortErr = new Error('Generación cancelada por el usuario');
      abortErr.name = 'AbortError';
      throw abortErr;
    }

    if (!response.ok) {
      const errText = await response.text();
      const err = new Error(
        `Error de la API de IA (HTTP ${response.status}). No se usó IA real ni se generó contenido de respaldo genérico. Detalle: ${errText.slice(0, 220)}`
      );
      err.code = 'AI_API_ERROR';
      err.statusCode = 502;
      throw err;
    }

    const data = await response.json();
    if (signal?.aborted) {
      const abortErr = new Error('Generación cancelada por el usuario');
      abortErr.name = 'AbortError';
      throw abortErr;
    }

    const rawContent = data.choices[0].message.content;
    const cleanJson = rawContent.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleanJson);

    return normalizeLessonDraft(parsed, fallbackParams);
  } catch (error) {
    if (error?.name === 'AbortError' || signal?.aborted) {
      const abortErr = new Error('Generación cancelada por el usuario');
      abortErr.name = 'AbortError';
      throw abortErr;
    }
    if (error?.code === 'MISSING_API_KEY' || error?.code === 'AI_API_ERROR') {
      throw error;
    }
    const err = new Error(
      `No se pudo completar la generación con IA (${error.message}). No se usó respaldo genérico. Verifica tu conexión y API_KEY e inténtalo de nuevo.`
    );
    err.code = 'AI_GENERATION_FAILED';
    err.statusCode = 502;
    throw err;
  }
}

/**
 * Normaliza cualquier borrador generado por IA para garantizar compatibilidad total con
 * SQLite, app.js, bundle_compiler.js y las reglas de 5 etapas + 60/90 min + raw cues.
 */
function normalizeLessonDraft(parsed, ctx) {
  const {
    student, duration, newTargetVocab, knownVocabPool,
    level, targetId, bookCode, communicativeGoal, coreFocus, vocabSetId, chosenFormat
  } = ctx;
  const is90 = duration === 90;
  const practiceCap = 12;
  const turnsCap = is90 ? 6 : 4;
  const toolkitCheckCap = is90 ? 5 : 4;
  const hwPartCap = 8;

  parsed.lesson_id = `lesson_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  parsed.student_id = student.id;
  parsed.student_name = student.name;
  parsed.student_type = student.student_type || 'individual';
  parsed.duration = duration;
  parsed.cefr_level = level || parsed.cefr_level;
  parsed.milestone_id = targetId || parsed.milestone_id || 'ON-DEMAND';
  parsed.book_code = bookCode || parsed.book_code;
  parsed.functional_cluster = bookCode || parsed.functional_cluster;
  parsed.target_grammar = parsed.target_grammar || coreFocus;
  parsed.core_focus = coreFocus;
  parsed.vocab_set_id = vocabSetId;
  parsed.known_vocab_pool = Array.isArray(knownVocabPool) ? knownVocabPool.slice(0, 12) : [];

  parsed.lesson_title = parsed.lesson_title || communicativeGoal || 'Communicating Clearly in Context';
  parsed.subtitle = parsed.subtitle || 'Practice using this natural pattern and key expressions in real conversations.';

  // Etapa 1 (Contexto inicial + Speaking Toolkit + Quick Toolkit Check)
  parsed.stage2_context_toolkit = parsed.stage2_context_toolkit || {};
  if (!parsed.stage2_context_toolkit.reading && parsed.optional_reading) {
    parsed.stage2_context_toolkit.reading = {
      format: parsed.optional_reading.text_type || chosenFormat,
      is_dialogue: false,
      title: parsed.optional_reading.title || 'In Context',
      body: parsed.optional_reading.body || '',
      dialogue_turns: [],
      questions: parsed.optional_reading.questions || []
    };
  }
  const reading = parsed.stage2_context_toolkit.reading || {
    format: chosenFormat,
    context_format: chosenFormat,
    is_dialogue: false,
    title: 'Real Context',
    body: '',
    dialogue_turns: [],
    questions: []
  };
  const resolvedCtxFormat = normalizeContextFormatToken(
    reading.context_format || parsed.context_format || reading.format || chosenFormat
  ) || 'passage';
  reading.context_format = resolvedCtxFormat;
  reading.format = reading.format || resolvedCtxFormat;
  reading.is_dialogue = resolvedCtxFormat === 'dialogue';
  if (Array.isArray(reading.messages)) {
    reading.messages = reading.messages.map((m, idx) => ({
      sender: String(m?.sender || m?.speaker || (idx % 2 === 0 ? 'Alex' : 'Jordan')).trim(),
      side: m?.side === 'out' || m?.side === 'right' ? 'out' : (m?.side === 'in' || m?.side === 'left' ? 'in' : (idx % 2 === 0 ? 'in' : 'out')),
      time: String(m?.time || '').trim(),
      text: String(m?.text || '').trim(),
      status: String(m?.status || (m?.side === 'out' ? 'read' : '')).trim()
    })).filter(m => m.text);
  }
  if (Array.isArray(reading.email_messages)) {
    reading.email_messages = reading.email_messages.map(em => ({
      from: String(em?.from || 'Sender').trim(),
      to: String(em?.to || 'Recipient').trim(),
      subject: String(em?.subject || reading.title || 'Follow-up').trim(),
      date: String(em?.date || '').trim(),
      body: String(em?.body || '').trim()
    })).filter(em => em.body);
  }
  if (reading.ticket_meta && typeof reading.ticket_meta === 'object') {
    reading.ticket_meta = {
      id: String(reading.ticket_meta.id || 'REQ-101').trim(),
      title: String(reading.ticket_meta.title || reading.title || 'Request Log').trim(),
      description: String(reading.ticket_meta.description || reading.ticket_meta.summary || '').trim(),
      status: String(reading.ticket_meta.status || 'Open').trim(),
      priority: String(reading.ticket_meta.priority || 'Medium').trim(),
      assignee: String(reading.ticket_meta.assignee || '').trim(),
      category: String(reading.ticket_meta.category || '').trim(),
      created_at: String(reading.ticket_meta.created_at || '').trim()
    };
  }
  if (Array.isArray(reading.ticket_notes)) {
    reading.ticket_notes = reading.ticket_notes.map(n => ({
      author: String(n?.author || n?.sender || 'User').trim(),
      role: String(n?.role || '').trim(),
      time: String(n?.time || '').trim(),
      type: String(n?.type || 'note').trim(),
      text: String(n?.text || n?.body || n?.message || n?.content || '').trim()
    })).filter(n => n.text);
  }
  parsed.context_format = resolvedCtxFormat;
  parsed.vocab_activity_mode = ['both', 'matching_pairs', 'flip_flashcards', 'none'].includes(String(ctx.vocabActivityMode || parsed.vocab_activity_mode || '').toLowerCase())
    ? String(ctx.vocabActivityMode || parsed.vocab_activity_mode).toLowerCase()
    : 'both';
  parsed.stage2_context_toolkit.reading = reading;
  const fallbackBodyText = reading.body
    || (Array.isArray(reading.dialogue_turns) && reading.dialogue_turns.length ? reading.dialogue_turns.map(t => `${t.speaker}: ${t.text}`).join('\n') : '')
    || (Array.isArray(reading.messages) && reading.messages.length ? reading.messages.map(m => `${m.sender}: ${m.text}`).join('\n') : '')
    || (Array.isArray(reading.email_messages) && reading.email_messages.length ? reading.email_messages.map(em => `From: ${em.from}\nSubject: ${em.subject}\n${em.body}`).join('\n\n') : '')
    || (Array.isArray(reading.ticket_notes) && reading.ticket_notes.length ? reading.ticket_notes.map(n => `${n.author}: ${n.text}`).join('\n') : '');
  parsed.optional_reading = {
    title: reading.title,
    text_type: resolvedCtxFormat,
    body: fallbackBodyText,
    questions: reading.questions || []
  };

  // Filtrar known_vocab_pool fuera del Speaking Toolkit nuevo si el modelo repitió alguna
  const knownLower = new Set((knownVocabPool || []).map(e => String(e).toLowerCase().trim()));
  let toolkit = Array.isArray(parsed.stage2_context_toolkit.speaking_toolkit) && parsed.stage2_context_toolkit.speaking_toolkit.length
    ? parsed.stage2_context_toolkit.speaking_toolkit
    : (Array.isArray(parsed.summary?.vocabulary_list) ? parsed.summary.vocabulary_list : []);

  const filteredToolkit = toolkit.filter(item => !knownLower.has(String(item.term || '').toLowerCase().trim()));
  if (filteredToolkit.length >= 4) toolkit = filteredToolkit;
  if (toolkit.length === 0 && newTargetVocab.length) {
    toolkit = newTargetVocab.map(expr => ({
      group: 'Core Expressions',
      term: expr,
      meaning: 'Useful expression for this topic',
      example: `Try using "${expr}" naturally in today's conversation.`
    }));
  }
  const toolkitCap = Math.max(18, newTargetVocab.length || 0, 30);
  parsed.stage2_context_toolkit.speaking_toolkit = toolkit.slice(0, toolkitCap).map(item => ({
    group: item.group || 'Core Speaking Expressions',
    term: item.term || '',
    meaning: item.meaning || '',
    example: item.example || ''
  }));

  if (Array.isArray(parsed.stage2_context_toolkit.toolkit_check) && parsed.stage2_context_toolkit.toolkit_check.length) {
    parsed.stage2_context_toolkit.toolkit_check = parsed.stage2_context_toolkit.toolkit_check.slice(0, toolkitCheckCap).map((item, idx) => ({
      id: item.id || (idx + 1),
      type: 'fill_gap',
      prompt: item.prompt || '',
      correct_answer: item.correct_answer || '',
      explanation: item.explanation || ''
    }));
  } else {
    parsed.stage2_context_toolkit.toolkit_check = parsed.stage2_context_toolkit.speaking_toolkit.slice(0, toolkitCheckCap).map((t, idx) => {
      const safeRegex = new RegExp(t.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const blanked = t.example && safeRegex.test(t.example)
        ? t.example.replace(safeRegex, '___')
        : `Complete with the right expression (meaning: ${t.meaning}): ___`;
      return {
        id: idx + 1,
        type: 'fill_gap',
        prompt: blanked,
        correct_answer: t.term,
        explanation: `"${t.term}" means ${t.meaning}.`
      };
    });
  }

  // Etapa 2 (Guided Discovery Inductivo en 3 pasos)
  parsed.stage1_discovery = parsed.stage1_discovery || {};
  const miniSit = String(parsed.stage1_discovery.mini_situation || parsed.stage1_discovery.context_situation || '').trim();
  parsed.stage1_discovery.mini_situation = miniSit;
  parsed.stage1_discovery.context_situation = miniSit;
  if (Array.isArray(parsed.stage1_discovery.contrasted_pairs) && parsed.stage1_discovery.contrasted_pairs.length) {
    parsed.stage1_discovery.contrasted_pairs = parsed.stage1_discovery.contrasted_pairs.slice(0, 3).map(p => ({
      label_a: String(p.label_a || 'Standard').trim(),
      standard: String(p.standard || '').trim(),
      label_b: String(p.label_b || 'Target').trim(),
      focused: String(p.focused || '').trim()
    }));
    if (!parsed.stage1_discovery.contrasted_examples) {
      parsed.stage1_discovery.contrasted_examples = parsed.stage1_discovery.contrasted_pairs.map(p =>
        `${p.label_a}: "${p.standard}" → ${p.label_b}: "${p.focused}"`
      );
    }
  } else if (parsed.stage1_discovery.contrasted_examples && !parsed.stage1_discovery.contrasted_pairs) {
    parsed.stage1_discovery.contrasted_pairs = parsed.stage1_discovery.contrasted_examples.slice(0, 3).map((ex, i) => ({
      label_a: 'Standard',
      standard: `Plain version ${i + 1}`,
      label_b: 'Target',
      focused: ex
    }));
  }
  parsed.stage1_discovery.observation_questions = (Array.isArray(parsed.stage1_discovery.observation_questions) && parsed.stage1_discovery.observation_questions.length)
    ? parsed.stage1_discovery.observation_questions.slice(0, 3)
    : [
        'Look at the bold words above: what changes between the two lines?',
        'When do we use each form in everyday speech?'
      ];
  parsed.stage1_discovery.socratic_guiding_question = parsed.stage1_discovery.socratic_guiding_question || parsed.stage1_discovery.observation_questions[0];
  parsed.stage1_discovery.how_it_works = parsed.stage1_discovery.how_it_works || `Use this pattern directly to express ${communicativeGoal.toLowerCase()}.`;
  if (!Array.isArray(parsed.stage1_discovery.pattern_diagram) || !parsed.stage1_discovery.pattern_diagram.length) {
    parsed.stage1_discovery.pattern_diagram = [
      { label: '1. Setup', text: 'Context / Trigger', example: '' },
      { label: '2. Pattern', text: 'Target Structure', example: '' },
      { label: '3. Message', text: 'Clear Idea', example: '' }
    ];
  } else {
    parsed.stage1_discovery.pattern_diagram = parsed.stage1_discovery.pattern_diagram.map((node, idx) => ({
      label: String(node?.label || `Step ${idx + 1}`).trim(),
      text: String(node?.text || '').trim(),
      example: String(node?.example || '').trim()
    }));
  }
  const rawTable = parsed.stage1_discovery.table_summary;
  if (rawTable && Array.isArray(rawTable.headers) && rawTable.headers.length && Array.isArray(rawTable.rows) && rawTable.rows.length) {
    parsed.stage1_discovery.table_summary = {
      headers: rawTable.headers.map(h => String(h || '').trim()),
      rows: rawTable.rows
        .filter(r => Array.isArray(r) && r.length)
        .map(r => r.map(cell => String(cell || '').trim()))
    };
  } else {
    parsed.stage1_discovery.table_summary = null;
  }
  parsed.stage1_discovery.what_unlocks_this = parsed.stage1_discovery.what_unlocks_this || {
    triggers: 'Situations where you need this exact nuance in everyday or workplace speech.',
    golden_rule: 'Keep the pattern clean and stick to the core structure.',
    watch_out: 'Avoid mixing unrelated tenses or adding extra helper words.'
  };
  parsed.stage1_discovery.rule_formula = parsed.stage1_discovery.rule_formula || coreFocus;
  parsed.stage1_discovery.key_usage_rule = parsed.stage1_discovery.key_usage_rule || parsed.stage1_discovery.what_unlocks_this.golden_rule;

  // Etapa 3 (Práctica controlada graduada en 3 escalones × 4 ítems fijos = 12 ítems)
  if (Array.isArray(parsed.stage2_controlled_practice)) {
    const normalizedPractice = parsed.stage2_controlled_practice.slice(0, practiceCap).map((item, idx) => {
      let normType = (item.type || 'multiple_choice').toLowerCase();
      if (['choose_pattern', 'best_choice', 'choice'].includes(normType)) normType = 'multiple_choice';
      if (['fix_order', 'error_spotting', 'rephrase', 'transformation'].includes(normType) && !item.options?.length) normType = 'fix_sentence';
      const tier = normType === 'fix_sentence' ? 3 : (normType === 'fill_gap' ? 2 : 1);
      return {
        ...item,
        id: item.id || (idx + 1),
        tier,
        tier_role: 'core',
        type: normType,
        word_bank: Array.isArray(item.word_bank) && item.word_bank.length ? item.word_bank : (item.options || [])
      };
    });
    // Ordenar por escalón (1 -> 2 -> 3)
    normalizedPractice.sort((a, b) => a.tier - b.tier);
    parsed.stage2_controlled_practice = normalizedPractice.map((item, idx) => ({
      ...item,
      id: idx + 1,
      tier_role: 'core'
    }));
  } else {
    parsed.stage2_controlled_practice = [];
  }

  // Etapa 4 (Guided Turns — Conversación Natural sin Chips Obligatorios por Turno)
  if (Array.isArray(parsed.stage3_semi_controlled)) {
    const slicedTurns = parsed.stage3_semi_controlled.slice(0, turnsCap);
    parsed.stage3_semi_controlled = slicedTurns.map((t, idx) => {
      const isLastTurn = idx === slicedTurns.length - 1;
      const cue = String(t.teacher_cue || t.context || '').trim() || (
        isLastTurn
          ? 'Spot the mistake in this question, fix it out loud, and ask me!'
          : 'Tell me about your own experience with this topic.'
      );
      // Stage 4 no asigna chips obligatorios por turno; el toolkit aparece como referencia libre arriba.
      const keywords = [];

      const rawFrames = Array.isArray(t.sentence_frames) && t.sentence_frames.length
        ? t.sentence_frames.map(f => String(f || '').trim()).filter(Boolean)
        : [];
      const sentenceFrames = isLastTurn
        ? (rawFrames.length ? rawFrames.slice(0, 1) : (String(t.bridge_cue || '').trim() ? [String(t.bridge_cue).trim()] : []))
        : (rawFrames.length ? rawFrames.slice(0, 2) : [`In my family, ...`, `In my daily life, ...`]);

      const bridgeCue = isLastTurn
        ? (String(t.bridge_cue || '').trim() || (sentenceFrames[0] || 'Fix the question aloud and ask your teacher!'))
        : '';

      const goal = isLastTurn
        ? 'Fix the question or sentence out loud and ask your teacher.'
        : (t.student_goal || 'Pick a sentence starter and finish it with your own real idea.');

      const sampleResp = t.sample_response || t.model_answer || 'One natural possible answer using today\'s target structure.';

      return {
        turn_number: t.turn_number || (idx + 1),
        scenario_group: t.scenario_group || (is90 ? (idx < 3 ? 'Scenario 1' : 'Scenario 2') : 'Guided Exchange'),
        scenario_title: t.scenario_title || `Turn ${idx + 1}`,
        teacher_cue: cue,
        is_bridge_turn: isLastTurn,
        sentence_frames: sentenceFrames,
        bridge_cue: bridgeCue,
        student_goal: goal,
        target_toolkit: keywords,
        suggested_toolkit: keywords,
        sample_response: sampleResp,
        model_answer: sampleResp,
        // Compatibilidad con modal de revisión en app.js
        context: cue,
        role_a: goal,
        role_b: cue,
        mandatory_keywords: keywords
      };
    });
  } else {
    parsed.stage3_semi_controlled = [];
  }

  // Etapa 5 (Open Talk + Checklist + Sample Responses progresivas + Privacidad docente)
  parsed.stage4_free_production = parsed.stage4_free_production || {};
  const rawTasks = Array.isArray(parsed.stage4_free_production.discussion_tasks)
    ? parsed.stage4_free_production.discussion_tasks.slice(0, is90 ? 5 : 3)
    : [];
  const extractedSamples = [];
  parsed.stage4_free_production.discussion_tasks = rawTasks.map((task, idx) => {
    if (task && typeof task === 'object') {
      if (Array.isArray(task.sample_responses)) {
        extractedSamples[idx] = task.sample_responses.filter(Boolean).slice(0, 2);
      }
      return task.prompt || task.question || task.text || '';
    }
    return String(task || '');
  });

  const providedSamples = Array.isArray(parsed.stage4_free_production.trigger_sample_responses)
    ? parsed.stage4_free_production.trigger_sample_responses
    : [];
  parsed.stage4_free_production.trigger_sample_responses = parsed.stage4_free_production.discussion_tasks.map((_, idx) => {
    const list = Array.isArray(providedSamples[idx]) && providedSamples[idx].length
      ? providedSamples[idx]
      : (Array.isArray(extractedSamples[idx]) && extractedSamples[idx].length ? extractedSamples[idx] : []);
    return list.slice(0, 2).map(s => String(s || '').trim()).filter(Boolean);
  });
  if (!Array.isArray(parsed.stage4_free_production.speaking_checklist) || !parsed.stage4_free_production.speaking_checklist.length) {
    parsed.stage4_free_production.speaking_checklist = [
      parsed.stage1_discovery.rule_formula || coreFocus,
      ...parsed.stage2_context_toolkit.speaking_toolkit.slice(0, 5).map(t => t.term)
    ].filter(Boolean);
  }

  parsed.teacher_notes = parsed.teacher_notes || {};
  if (parsed.stage4_free_production.wrap_up_feedback_focus) {
    parsed.teacher_notes.wrap_up_feedback_focus = parsed.stage4_free_production.wrap_up_feedback_focus;
    delete parsed.stage4_free_production.wrap_up_feedback_focus;
  }
  parsed.teacher_notes.express_glossary = parsed.teacher_notes.express_glossary || [];
  parsed.teacher_notes.answer_keys_explained = parsed.teacher_notes.answer_keys_explained || [];
  parsed.teacher_notes.rescue_questions = parsed.teacher_notes.rescue_questions || [];

  parsed.summary = parsed.summary || {};
  parsed.summary.grammar_rule_30s = parsed.summary.grammar_rule_30s || parsed.stage1_discovery.key_usage_rule;
  parsed.summary.what_unlocks_this = parsed.summary.what_unlocks_this || parsed.stage1_discovery.what_unlocks_this;
  parsed.summary.vocabulary_list = parsed.stage2_context_toolkit.speaking_toolkit;

  const normalizeHwList = (list, cap) => (Array.isArray(list) ? list.slice(0, cap) : []).map((item, idx) => {
    let normType = (item.type || 'multiple_choice').toLowerCase();
    if (['choose_pattern', 'best_choice', 'choice'].includes(normType)) normType = 'multiple_choice';
    if (['fix_order', 'error_spotting', 'rephrase', 'transformation'].includes(normType) && !item.options?.length) normType = 'fix_sentence';
    return {
      ...item,
      id: item.id || (idx + 1),
      type: normType,
      word_bank: Array.isArray(item.word_bank) && item.word_bank.length ? item.word_bank : (item.options || [])
    };
  });

  parsed.vocab_rules = Array.isArray(ctx.vocabRules) ? ctx.vocabRules : (Array.isArray(parsed.vocab_rules) ? parsed.vocab_rules : []);
  parsed.homework_vocab_exercises = normalizeHwList(parsed.homework_vocab_exercises, hwPartCap);
  parsed.homework_grammar_exercises = normalizeHwList(parsed.homework_grammar_exercises, hwPartCap);

  if (parsed.homework_vocab_exercises.length || parsed.homework_grammar_exercises.length) {
    parsed.homework_exercises = [
      ...parsed.homework_vocab_exercises,
      ...parsed.homework_grammar_exercises
    ];
  } else if (Array.isArray(parsed.homework_exercises)) {
    parsed.homework_exercises = normalizeHwList(parsed.homework_exercises, hwPartCap * 2);
  } else {
    parsed.homework_exercises = [];
  }
  parsed.oral_prompts = Array.isArray(parsed.oral_prompts) ? parsed.oral_prompts.slice(0, 3) : [];

  // Actividades gamificadas de vocabulario (derivadas automáticamente del Speaking Toolkit si no vienen explícitas)
  const toolkitForGames = parsed.stage2_context_toolkit.speaking_toolkit || [];
  if (!parsed.vocab_games || typeof parsed.vocab_games !== 'object') {
    parsed.vocab_games = {};
  }
  if (!Array.isArray(parsed.vocab_games.matching_pairs) || parsed.vocab_games.matching_pairs.length < 2) {
    parsed.vocab_games.matching_pairs = toolkitForGames
      .filter(t => t.term && t.meaning)
      .slice(0, 6)
      .map((t, idx) => ({
        id: `mp_${idx + 1}`,
        left: t.term,
        right: t.meaning
      }));
  }
  if (!Array.isArray(parsed.vocab_games.flashcards) || parsed.vocab_games.flashcards.length < 1) {
    parsed.vocab_games.flashcards = toolkitForGames
      .filter(t => t.term)
      .map((t, idx) => ({
        id: `fc_${idx + 1}`,
        front: t.term,
        hint: t.register || t.group || '',
        back: t.meaning || '',
        example: t.example || ''
      }));
  }

  return parsed;
}

/**
 * Generador local de respaldo (alta fidelidad, 5 etapas exactas, 60 vs 90 min, diálogo por hablante y raw cues)
 */
function generateLocalFallbackLesson(ctx) {
  const {
    student, duration = 60, newTargetVocab = [], knownVocabPool = [],
    includeListening = false, level, targetId, bookCode, communicativeGoal, coreFocus, vocabSetId
  } = ctx;

  const is90 = Number(duration) === 90;
  const lessonId = `lesson_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  const isProfessionFocus = student.lesson_focus === 'profession';
  const rawProfession = (student.profession || '').trim();
  const contextLabel = (isProfessionFocus && rawProfession) ? rawProfession : 'everyday life';

  const defaultToolkit = [
    { group: 'Managing Plans', term: 'tend to overlook', meaning: 'often forget or miss something by habit', example: 'People tend to overlook small details when planning a trip in a hurry.' },
    { group: 'Managing Plans', term: 'manage to pull off', meaning: 'succeed in doing something difficult', example: 'We managed to pull off a great weekend trip on a small budget.' },
    { group: 'Managing Plans', term: 'refuse to rush', meaning: 'firmly say no to doing something too fast', example: 'I refuse to rush a big decision without checking the details first.' },
    { group: 'Handling Conversations', term: 'avoid jumping in', meaning: 'stay away from interrupting or acting too fast', example: 'Good listeners avoid jumping in before the other person finishes.' },
    { group: 'Handling Conversations', term: 'risk losing trust', meaning: 'put people\'s confidence in you in danger', example: 'If you make promises you can\'t keep, you risk losing trust with friends.' },
    { group: 'Guiding Decisions', term: 'persuade someone to', meaning: 'convince someone to take an action', example: 'She persuaded her roommate to try a quieter study café.' }
  ];

  const speakingToolkit = (Array.isArray(newTargetVocab) && newTargetVocab.length >= 4)
    ? newTargetVocab.map((expr, idx) => ({
      group: idx < Math.ceil(newTargetVocab.length / 2) ? 'Core Action Expressions' : 'Nuance & Response Phrases',
      term: expr,
      meaning: `Natural expression for "${communicativeGoal || 'everyday communication'}"`,
      example: `In a natural conversation about ${contextLabel}, a speaker might use "${expr}" to make their point clear.`
    }))
    : defaultToolkit;

  const dialogueTurns = [
    { speaker: 'Maya', text: "Thanks for meeting up, Sam. Everyone wants to add three extra stops to Saturday's trip, and I **refuse to rush** the whole weekend." },
    { speaker: 'Sam', text: "I hear you. When people get excited, they **tend to overlook** how long the drive actually takes." },
    { speaker: 'Maya', text: "Exactly. If we promise an impossible schedule, we **risk losing trust** with the rest of the group." },
    { speaker: 'Sam', text: "Agreed. Let's **avoid jumping in** with a flat 'no', though. Maybe we can **persuade them to** visit the main town first and see how much time is left." },
    { speaker: 'Maya', text: "Smart idea. Remember **checking** the train map last month? That quick check saved us two hours." },
    { speaker: 'Sam', text: "Yes! And let's remember **to send** everyone a clear plan tonight so we **manage to pull off** a fun, relaxed trip." }
  ];
  if (is90) {
    dialogueTurns.push(
      { speaker: 'Maya', text: "I also tried **calling** the café by the lake earlier, and they said we can book a table for noon." },
      { speaker: 'Sam', text: "Perfect — then let's try **to confirm** the pickup time in our group chat before 8 p.m." }
    );
  }

  const toolkitCheckAll = speakingToolkit.slice(0, 5).map((t, idx) => ({
    id: idx + 1,
    type: 'fill_gap',
    prompt: idx === 0
      ? `When plans get busy, people often ___ small details.`
      : idx === 1
        ? `Even with a tight budget, we still ___ a memorable weekend.`
        : idx === 2
          ? `Because quality matters, I ___ the final decision.`
          : idx === 3
            ? `During a lively chat, try to ___ before the other person finishes.`
            : `If we promise impossible times, we ___ with the people counting on us.`,
    correct_answer: t.term,
    explanation: `"${t.term}" fits naturally here because it means: ${t.meaning}.`
  }));

  const allPracticeItems = [
    {
      id: 1,
      type: 'multiple_choice',
      prompt: `Choose the natural verb form: "Busy teams tend ___ small testing steps."`,
      options: ['to overlook', 'overlooking', 'overlook'],
      correct_answer: 'to overlook',
      explanation: "'Tend', 'manage', and 'refuse' are always followed by 'to + verb', not -ing."
    },
    {
      id: 2,
      type: 'fill_gap',
      prompt: `Complete with the right form: "If we overpromise, we risk ___ (lose) credibility."`,
      word_bank: ['losing', 'to lose', 'lose'],
      options: ['losing', 'to lose', 'lose'],
      correct_answer: 'losing',
      explanation: "'Avoid', 'risk', and 'resent' are always followed by verb + -ing."
    },
    {
      id: 3,
      type: 'fix_sentence',
      prompt: `Fix the verb-pattern mistake in this sentence:`,
      buggy_sentence: `The director persuaded the vendor extending the trial period.`,
      correct_answer: `The director persuaded the vendor to extend the trial period.`,
      explanation: "'Encourage', 'force', and 'persuade' need object + to + verb ('persuaded the vendor to extend')."
    },
    {
      id: 4,
      type: 'multiple_choice',
      prompt: `You want to say you have a memory of checking the file yesterday:`,
      options: [
        'I remember checking the file before we sent it.',
        'I remember to check the file before we sent it.',
        'I remember check the file before we sent it.'
      ],
      correct_answer: 'I remember checking the file before we sent it.',
      explanation: "'Remember + -ing' looks back at a past memory; 'remember + to' means not forgetting a task."
    },
    {
      id: 5,
      type: 'fill_gap',
      prompt: `Complete: "Please remember ___ (send) the updated timeline before 4 p.m."`,
      word_bank: ['to send', 'sending', 'send'],
      options: ['to send', 'sending', 'send'],
      correct_answer: 'to send',
      explanation: "Use 'remember + to + verb' for a responsibility you shouldn't forget to do."
    },
    {
      id: 6,
      type: 'fix_sentence',
      prompt: `Fix the verb-pattern mistake in this sentence:`,
      buggy_sentence: `She refused rushing the quality review before the launch.`,
      correct_answer: `She refused to rush the quality review before the launch.`,
      explanation: "'Refuse' takes 'to + verb' ('refused to rush'), unlike 'avoid' or 'risk' which take -ing."
    },
    {
      id: 7,
      type: 'multiple_choice',
      prompt: `The app is slow, so you suggest testing a different setting as an experiment:`,
      options: [
        'Try switching to the lighter view to see if it helps.',
        'Try to switch to the lighter view to see if it helps.',
        'Try switch to the lighter view to see if it helps.'
      ],
      correct_answer: 'Try switching to the lighter view to see if it helps.',
      explanation: "'Try + -ing' means testing an experiment; 'try + to' means making a difficult effort."
    },
    {
      id: 8,
      type: 'fill_gap',
      prompt: `Complete: "Good facilitators avoid ___ (jump) in before someone finishes."`,
      word_bank: ['jumping', 'to jump', 'jump'],
      options: ['jumping', 'to jump', 'jump'],
      correct_answer: 'jumping',
      explanation: "'Avoid' is always followed by -ing ('avoid jumping')."
    },
    {
      id: 9,
      type: 'fix_sentence',
      prompt: `Fix the verb-pattern mistake in this sentence:`,
      buggy_sentence: `Our manager encouraged us speaking up during the review.`,
      correct_answer: `Our manager encouraged us to speak up during the review.`,
      explanation: "'Encourage' follows the pattern encourage + person + to + verb."
    },
    {
      id: 10,
      type: 'multiple_choice',
      prompt: `We paused our meeting specifically in order to grab a coffee:`,
      options: [
        'We stopped to grab a quick coffee.',
        'We stopped grabbing a quick coffee.',
        'We stopped grab a quick coffee.'
      ],
      correct_answer: 'We stopped to grab a quick coffee.',
      explanation: "'Stop + to + verb' means pausing one activity to do another; 'stop + -ing' means quitting it."
    }
  ];

  // Guided Turns: Sentence Frames + Personal Choice (Gradual Release — último turno = puente a Open Talk)
  const rawGuidedTurns = [
    {
      turn_number: 1,
      scenario_group: is90 ? 'Scenario 1: Planning Together' : 'Guided Live Turns',
      scenario_title: 'Turn 1: Setting Realistic Boundaries',
      teacher_cue: `"When friends or family try to pack too many plans into one weekend, how do you usually react?"`,
      sentence_frames: [
        'When plans get too rushed, I usually refuse to...',
        'If I promise too much at once, I feel like I risk...'
      ],
      student_goal: 'Complete one of the sentence starters with your own real habit.',
      suggested_toolkit: [speakingToolkit[2]?.term || 'refuse to rush', speakingToolkit[4]?.term || 'risk losing trust'],
      sample_response: `When plans get too rushed, I usually refuse to say yes to everything because I don't want to risk losing trust if I cancel later.`
    },
    {
      turn_number: 2,
      scenario_group: is90 ? 'Scenario 1: Planning Together' : 'Guided Live Turns',
      scenario_title: 'Turn 2: Suggesting a Friendly Compromise',
      teacher_cue: `"If you disagree with a group plan, how do you suggest a better idea without sounding harsh?"`,
      sentence_frames: [
        'Instead of saying no right away, I try to avoid...',
        'Usually I can persuade people to...'
      ],
      student_goal: 'Choose a starter and finish it with your own communication style.',
      suggested_toolkit: [speakingToolkit[3]?.term || 'avoid jumping in', speakingToolkit[5]?.term || 'persuade someone to'],
      sample_response: `Instead of saying no right away, I try to avoid jumping in too fast — I listen first and then persuade everyone to pick one main plan.`
    },
    {
      turn_number: 3,
      scenario_group: is90 ? 'Scenario 1: Planning Together' : 'Guided Live Turns',
      scenario_title: 'Turn 3: Remembering Past vs. Future Details',
      teacher_cue: `"Are you good at keeping track of small details before a trip or big day, or do you sometimes forget?"`,
      sentence_frames: [
        'I clearly remember ... once, and it taught me a lesson.',
        'Before a busy day, I always remember to...'
      ],
      student_goal: 'Finish one starter with a real memory or personal habit.',
      suggested_toolkit: [speakingToolkit[1]?.term || 'manage to pull off'],
      sample_response: `Before a busy day, I always remember to double-check directions the night before so I manage to pull off a stress-free morning.`
    },
    {
      turn_number: 4,
      scenario_group: is90 ? 'Scenario 2: Everyday Habits & Tips' : 'Guided Live Turns',
      scenario_title: 'Turn 4: Spotting Everyday Habits',
      teacher_cue: `"What's one small detail people often forget when they're excited about a new plan?"`,
      sentence_frames: [
        'When people get excited, they tend to...',
        'I usually encourage my friends to...'
      ],
      student_goal: 'Share your own observation using one of the sentence starters.',
      suggested_toolkit: [speakingToolkit[0]?.term || 'tend to overlook'],
      sample_response: `When people get excited, they tend to overlook travel time, so I usually encourage everyone to leave fifteen minutes earlier.`
    },
    {
      turn_number: 5,
      scenario_group: 'Scenario 2: Everyday Habits & Tips',
      scenario_title: 'Turn 5: Testing a Better Routine',
      teacher_cue: `"When a daily habit or group routine stops working well, what kind of experiment do you like to try?"`,
      sentence_frames: [
        'Whenever something feels messy, I try ... to see if it helps.',
        'I decided to stop ... and my week immediately got calmer.'
      ],
      student_goal: 'Complete a starter with a real habit you changed or tested.',
      suggested_toolkit: [speakingToolkit[3]?.term || 'avoid jumping in'],
      sample_response: `Whenever my mornings feel rushed, I try packing my bag the night before and stop checking messages before breakfast.`
    },
    {
      turn_number: 6,
      scenario_group: 'Scenario 2: Everyday Habits & Tips',
      scenario_title: 'Turn 6: Bridge to Open Talk',
      teacher_cue: `"Think about a tricky plan you had to organize recently — how did you make it work?"`,
      sentence_frames: [],
      student_goal: 'Bridge to Open Talk: answer freely with your own real story using the single key expression.',
      suggested_toolkit: [speakingToolkit[1]?.term || 'manage to pull off'],
      sample_response: `Last month we planned a surprise dinner in two days, and by keeping the menu simple we managed to pull off a great night.`
    }
  ];

  const targetTurnCount = is90 ? 6 : 4;
  const allGuidedTurns = rawGuidedTurns.slice(0, targetTurnCount).map((t, idx) => {
    const isBridge = idx === targetTurnCount - 1;
    const kw = isBridge ? t.suggested_toolkit.slice(0, 1) : t.suggested_toolkit.slice(0, 2);
    return {
      ...t,
      turn_number: idx + 1,
      is_bridge_turn: isBridge,
      sentence_frames: isBridge ? [] : t.sentence_frames.slice(0, 2),
      bridge_cue: isBridge ? (kw[0] || coreFocus) : '',
      suggested_toolkit: kw,
      model_answer: t.sample_response,
      context: t.teacher_cue,
      role_a: t.student_goal,
      role_b: t.teacher_cue,
      mandatory_keywords: kw
    };
  });

  const openTriggers = (isProfessionFocus && rawProfession)
    ? [
      `Think of a recent situation as a ${rawProfession} when you had to say no or protect quality. How did you handle it?`,
      `What small detail do people in your field (${rawProfession}) tend to overlook when things get busy?`,
      `Describe a time you managed to pull off a tough challenge or persuaded someone to try a different approach.`
    ]
    : [
      `Think of a recent moment in everyday life when you had to say no to a rushed plan. How did you handle it?`,
      `What small details do people tend to overlook when planning a trip, event, or busy week?`,
      `Describe a time you managed to pull off something difficult or persuaded someone to try a different idea.`
    ];
  if (is90) {
    openTriggers.push(
      `Debate stance: Is it better to say yes to every plan and figure it out later, or refuse to rush when quality matters? Defend your view.`
    );
  }

  return {
    lesson_id: lessonId,
    lesson_title: `Choosing the Right Verb Pattern`,
    subtitle: `Use natural verb combinations (-ing vs. to) so your everyday choices, boundaries, and advice sound clear and effortless.`,
    duration: is90 ? 90 : 60,
    cefr_level: level,
    milestone_id: targetId,
    book_code: bookCode,
    functional_cluster: bookCode,
    target_grammar: coreFocus,
    core_focus: coreFocus,
    vocab_set_id: vocabSetId,
    scene_photo_query: (isProfessionFocus && rawProfession) ? `smiling ${rawProfession} talking bright natural light` : 'smiling friends talking sunlit coffee shop',
    mission_photo_query: (isProfessionFocus && rawProfession) ? `friendly ${rawProfession} discussion bright room` : 'happy friends planning weekend trip map',
    known_vocab_pool: (knownVocabPool || []).slice(0, 12),
    student_id: student.id,
    student_name: student.name,
    student_type: student.student_type || 'individual',

    stage2_context_toolkit: {
      reading: {
        format: 'short dialogue',
        is_dialogue: true,
        title: 'Quick Chat: Keeping Weekend Plans Realistic',
        body: 'Two friends talk over coffee about a packed weekend trip schedule.',
        dialogue_turns: dialogueTurns,
        questions: [
          { question: 'Why does Maya refuse to rush the weekend trip?', suggested_answer: 'She does not want to promise an impossible schedule or lose trust with the group.' },
          { question: 'What practical compromise does Sam suggest?', suggested_answer: 'Persuading their friends to visit the main town first and see how much time is left.' }
        ]
      },
      speaking_toolkit: speakingToolkit,
      toolkit_check: toolkitCheckAll.slice(0, is90 ? 5 : 4)
    },

    stage1_discovery: {
      context_situation: `Look back at Maya and Sam's conversation in Stage 1. Notice how different verbs lock onto either "to + verb" or "verb + -ing" — and how some change meaning.`,
      contrasted_pairs: [
        {
          standard: `They often miss small steps. / We shouldn't interrupt.`,
          focused: `They **tend to overlook** small steps. / Let's **avoid jumping in**.`
        },
        {
          standard: `We can convince them to start small.`,
          focused: `We can **persuade them to start** with the top report.`
        },
        {
          standard: `I have a memory of checking it. vs. Don't forget to send it.`,
          focused: `Remember **checking** the dashboard? vs. Remember **to send** the timeline.`
        }
      ],
      contrasted_examples: [
        `tend/manage/refuse + to vs. avoid/risk/resent + -ing`,
        `encourage/force/persuade + person + to`,
        `remember/stop/try + -ing (memory/experiment) vs. + to (task/effort)`
      ],
      observation_questions: [
        `In Pair 1, which verb takes "to + verb" and which verb takes "-ing"?`,
        `In Pair 2, what sits between "persuade" and "to start"?`,
        `In Pair 3, how does the meaning of "remember" change between "-ing" and "to"?`
      ],
      socratic_guiding_question: `How does the meaning of "remember" change between "-ing" and "to"?`,
      how_it_works: `Group verbs by habit: (1) decision verbs like **tend / manage / refuse** take **to + verb**; (2) reaction verbs like **avoid / risk / resent** take **-ing**; (3) influence verbs like **encourage / force / persuade** need **person + to + verb**; and (4) **stop / remember / try** shift meaning depending on **-ing** vs. **to**.`,
      pattern_diagram: [
        { label: '1. Decision (+ to)', text: 'tend / manage / refuse + to' },
        { label: '2. Reaction (+ -ing)', text: 'avoid / risk / resent + -ing' },
        { label: '3. Influence (+ obj + to)', text: 'persuade / encourage + person + to' },
        { label: '4. Meaning Shift', text: 'stop / remember / try (-ing vs. to)' }
      ],
      what_unlocks_this: {
        triggers: `Whenever two verbs meet in a sentence (e.g. "refuse + rush", "risk + lose", "persuade + team + test").`,
        golden_rule: `Let the FIRST verb decide whether the second verb is "to + verb", "-ing", or "person + to + verb".`,
        watch_out: `Never say "persuade + -ing" or "avoid + to" — and check if "remember/stop/try" refers to a past memory/experiment (-ing) or a task/goal (to).`
      },
      rule_formula: `Verb 1 decides: [to + verb] | [verb + -ing] | [person + to + verb]`,
      key_usage_rule: `Let the first verb decide whether the second verb takes "to", "-ing", or "person + to".`
    },

    stage2_controlled_practice: allPracticeItems.slice(0, is90 ? 10 : 6),
    stage3_semi_controlled: allGuidedTurns.slice(0, is90 ? 6 : 4),

    stage4_free_production: {
      real_life_scenario: (isProfessionFocus && rawProfession)
        ? `Let's connect today's patterns to your real experience as a ${rawProfession}. Use the triggers below and check off expressions as you use them naturally.`
        : `Let's connect today's patterns to everyday real-life decisions and plans. Use the triggers below and check off expressions as you use them naturally.`,
      discussion_tasks: openTriggers,
      trigger_sample_responses: openTriggers.map((_, i) => (
        i === 0
          ? [
            `Last month I refused to rush a big weekend plan because I didn't want to risk losing trust with my friends.`,
            `Whenever things get too packed, I avoid jumping in with a quick yes and suggest a calmer schedule instead.`
          ]
          : i === 1
            ? [
              `People tend to overlook travel time and traffic when they plan a busy Saturday.`,
              `I always remember to check opening hours ahead of time so we manage to pull off a smooth day.`
            ]
            : [
              `I once persuaded my friends to try a quieter town instead of a crowded tourist spot, and everyone loved it.`,
              `We managed to pull off a great trip by stopping to agree on our top two priorities first.`
            ]
      )),
      speaking_checklist: [
        'tend / manage / refuse + to',
        'avoid / risk / resent + -ing',
        'encourage / persuade + person + to',
        'remember / stop / try (-ing vs. to)',
        ...speakingToolkit.slice(0, 4).map(t => t.term)
      ]
    },

    optional_reading: {
      title: 'Quick Sync: Protecting Quality Before Friday',
      text_type: 'short dialogue',
      body: dialogueTurns.map(t => `${t.speaker}: ${t.text}`).join('\n'),
      questions: [
        { question: 'Why does Maya refuse to rush the extra reports?', suggested_answer: 'She does not want to risk losing credibility.' }
      ]
    },

    optional_listening: includeListening ? {
      title: 'Bonus Listening: Resetting Client Expectations',
      context: 'Two leads align before calling a stakeholder.',
      dialogue_lines: dialogueTurns.slice(0, 4).map(t => ({ speaker: t.speaker, emotion: '[focused]', text: t.text.replace(/\*\*/g, '') })),
      follow_up_questions: ['How did Sam keep the tone diplomatic?']
    } : null,

    summary: {
      grammar_rule_30s: `Let the first verb guide the pattern: tend/manage/refuse + to; avoid/risk/resent + -ing; encourage/force/persuade + person + to; stop/remember/try shift meaning between -ing and to.`,
      what_unlocks_this: {
        triggers: `Whenever two verbs meet in one clause.`,
        golden_rule: `Match the second verb to the first verb's group.`,
        watch_out: `Watch out for "remember checking" (memory) vs. "remember to check" (task).`
      },
      real_examples: [
        'We refused to rush the review because we risked losing credibility.',
        'She persuaded the client to test a smaller pilot first.'
      ],
      common_mistake_avoid: `Don't use "-ing" after "persuade/encourage/refuse", and don't use "to" after "avoid/risk/resent".`,
      vocabulary_list: speakingToolkit
    },

    vocab_rules: Array.isArray(ctx.vocabRules) ? ctx.vocabRules : [],
    homework_vocab_exercises: speakingToolkit.slice(0, is90 ? 6 : 5).map((item, idx) => ({
      id: idx + 1,
      type: 'fill_gap',
      prompt: `Complete the sentence naturally using today's toolkit: "In this situation, it helps to ___."`,
      word_bank: speakingToolkit.slice(0, 4).map(t => t.term),
      options: speakingToolkit.slice(0, 4).map(t => t.term),
      correct_answer: item.term,
      explanation: `"${item.term}" fits this communicative meaning.`
    })),
    homework_grammar_exercises: allPracticeItems.slice(0, is90 ? 6 : 5),
    homework_exercises: [
      ...speakingToolkit.slice(0, is90 ? 6 : 5).map((item, idx) => ({
        id: idx + 1,
        type: 'fill_gap',
        prompt: `Complete the sentence naturally using today's toolkit: "In this situation, it helps to ___."`,
        word_bank: speakingToolkit.slice(0, 4).map(t => t.term),
        options: speakingToolkit.slice(0, 4).map(t => t.term),
        correct_answer: item.term,
        explanation: `"${item.term}" fits this communicative meaning.`
      })),
      ...allPracticeItems.slice(0, is90 ? 6 : 5)
    ],
    homework_production_prompt: `Write 5–6 sentences about a real everyday situation using today's core grammar structure and at least 3–4 expressions from the Speaking Toolkit.`,

    oral_prompts: [
      `What small details do teams in your field tend to overlook when deadlines get tight?`,
      `Tell me about a time you managed to pull off a tricky task or persuaded someone to try a new approach.`,
      `When is it worth refusing to rush a project even if a stakeholder is pushing for speed?`
    ],

    teacher_notes: {
      wrap_up_feedback_focus: 'Teacher-only debrief: Check verb-pattern accuracy across the 4 scoped groups without expanding into perception verbs or passive infinitives.',
      express_glossary: [
        { term: 'Scoped verb patterns', definition: '4 high-frequency groups without cognitive overload.', example: 'tend to / avoid -ing / persuade obj to / remember -ing vs to' }
      ],
      answer_keys_explained: allPracticeItems.slice(0, is90 ? 10 : 6).map(i => ({
        item_id: i.id,
        answer: i.correct_answer,
        rationale: i.explanation
      })),
      rescue_questions: [
        'For fast students: Ask them to contrast "I stopped checking email" vs. "I stopped to check email" with a real work story.',
        'For hesitant students: Give two verbs ("avoid / rush") and have them build a 6-word sentence first.'
      ]
    }
  };
}

module.exports = {
  generateLessonWithAI
};
