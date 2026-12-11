/**
 * Seed del Catálogo Maestro de 48 Hitos Atómicos — face2face Upper Intermediate (F2F_UPP)
 * 12 Unidades × 4 Hitos por Unidad (A, B, C, D Real World; U12D = End of Course Review)
 * sequence_order: 1..48 | book_code: "F2F_UPP" | cefr_level: "B2"
 * Diseñado para coexistir con F2F_ADV sin borrar ni alterar otros libros.
 */
const { initDatabase, getDatabase } = require('../data/db');

function makeSubPieces(items) {
  return JSON.stringify(
    items.map((entry, idx) => {
      if (typeof entry === 'string') {
        return { id: `sp_${idx + 1}`, label: entry, stage_role: idx === 0 ? 'introduce' : 'reinforce' };
      }
      return { id: `sp_${idx + 1}`, label: entry[0], stage_role: entry[1] || 'introduce' };
    })
  );
}

function makeVocab(words) {
  return JSON.stringify(words);
}

const F2F_UPP_RAW = [
  // ============================================================
  // UNIT 1: A life of learning (pp. 6–13)
  // ============================================================
  ['F2F_UPP-U01A-1', 'B2', 'face2face Upper Intermediate • Unit 1A (pp. 6-7)',
    'Describe language ability and discuss how English is learned and used globally',
    'The English verb system (contrasting simple, continuous, perfect, and passive verb forms)',
    [['Simple vs. continuous verb forms for habits, states, and trends', 'review'], ['Perfect verb forms linking past timeframes to the present or earlier past', 'introduce'], ['Passive verb forms to focus on global trends and processes', 'reinforce']],
    'Auxiliaries for emphasis, echo questions, and question tags (1B)',
    ['my first language is...', 'be bilingual in', 'be fluent in', 'be reasonably good at', 'can get by in', 'know a few words of', 'can\'t speak a word of', 'can have a conversation in', 'speak some..., but it\'s a bit rusty', 'pick up a bit of... on holiday']],

  ['F2F_UPP-U01B-1', 'B2', 'face2face Upper Intermediate • Unit 1B (pp. 8-9)',
    'Talk about university life and react naturally in conversation using auxiliaries',
    'Uses of auxiliaries (be, have, do, modals; question tags, echo questions, so/neither, avoiding repetition, emphatic do/does/did)',
    [['Auxiliaries in continuous, perfect, passive, and modal verb forms', 'review'], ['Conversational auxiliaries: question tags, echo questions, and so/neither agreement', 'introduce'], ['Avoiding repetition and stressing do/does/did for emphasis', 'reinforce']],
    'Verb patterns with gerunds and infinitives (1C)',
    ['college', 'campus', 'undergraduate', 'graduate', 'postgraduate', 'Master\'s degree', 'PhD', 'tutor', 'lecturer', 'professor', 'tutorial', 'seminar', 'lecture', 'fees', 'student loan', 'scholarship', 'career', 'state school', 'private school']],

  ['F2F_UPP-U01C-1', 'B2', 'face2face Upper Intermediate • Unit 1C (pp. 10-11)',
    'Discuss exams, study pressures, and academic choices using accurate verb patterns',
    'Verb patterns (1): verb + -ing, verb + to-infinitive, verb + object + infinitive (with/without to)',
    [['Verb + -ing (avoid, end up, regret, keep) vs. verb + to-infinitive (manage, refuse, pretend)', 'introduce'], ['Verb + object + bare infinitive (make, let, help) vs. object + to-infinitive (allow, force, encourage, persuade)', 'introduce'], ['Dual-pattern verbs (begin, start, continue, prefer) and continuous + to-infinitive rule', 'reinforce']],
    'Real World follow-up questions to keep a conversation going (1D)',
    ['would rather', 'had better', 'avoid + -ing', 'end up + -ing', 'regret + -ing', 'keep + -ing', 'don\'t mind + -ing', 'refuse to', 'pretend to', 'manage to', 'make sb do', 'let sb do', 'allow sb to', 'force sb to', 'encourage sb to', 'expect sb to', 'persuade sb to', 'convince sb to']],

  ['F2F_UPP-U01D-1', 'B2', 'face2face Upper Intermediate • Unit 1D Real World (pp. 12-13)',
    'Keep everyday conversations flowing naturally by showing interest and asking concise follow-up questions',
    'Real World: Keeping a conversation going (short follow-up questions, question word + preposition, echo questions)',
    [['Short clarifying and probing frames (Why\'s that?, How come?, In what way?, Like what, exactly?)', 'introduce'], ['Short questions with prepositions (Who with?, How long for?, Where to?, What about?, What for?)', 'introduce'], ['Combining follow-ups with echo questions and tags to sustain dialogue', 'reinforce']],
    'Frequency adverbs and present/past habits (Unit 2A)',
    ['How\'s it going?', 'Why\'s that?', 'Like what, exactly?', 'How do you mean?', 'What\'s ... like?', 'What else are you doing?', 'Such as?', 'How come?', 'In what way?', 'What sort of...?', 'Who with?', 'How long for?', 'Where to?', 'What about?', 'What for?']],

  // ============================================================
  // UNIT 2: Time for a change (pp. 14–21)
  // ============================================================
  ['F2F_UPP-U02A-1', 'B2', 'face2face Upper Intermediate • Unit 2A (pp. 14-15)',
    'Discuss health routines, annoying habits, and how lifestyle habits change over time',
    'Present and past habits, repeated actions and states (Present Continuous + always, will, used to, would)',
    [['Present habits with Present Simple, will + infinitive, and Present Continuous + always for irritation', 'introduce'], ['Past habits and states with used to vs. would + infinitive (action verbs only)', 'introduce'], ['Word order of frequency expressions (seldom, every so often, more often than not)', 'reinforce']],
    'be used to / get used to for adapting to new routines (2B)',
    ['rarely', 'occasionally', 'seldom', 'every so often', 'once in a while', 'every now and again', 'frequently', 'more often than not', 'most weeks', 'most of the time', 'most mornings']],

  ['F2F_UPP-U02B-1', 'B2', 'face2face Upper Intermediate • Unit 2B (pp. 16-17)',
    'Describe adapting to life abroad and express strong feelings and reactions accurately',
    'be used to / get used to + noun / pronoun / -ing (across tenses) and adjective + preposition collocations',
    [['be used to (familiar state) vs. get used to (gradual adaptation process)', 'introduce'], ['Using be/get used to + -ing or noun across Present, Past, Present Perfect, and will', 'introduce'], ['Contrasting used to + infinitive (past habit) with be/get used to + -ing', 'reinforce']],
    'Word building with suffixes (2C) and polite disagreement (2D)',
    ['terrified of', 'fascinated by', 'excited about', 'satisfied with', 'shocked by', 'disappointed in', 'impressed by', 'aware of', 'famous for', 'fond of', 'sure about', 'sick of']],

  ['F2F_UPP-U02C-1', 'B2', 'face2face Upper Intermediate • Unit 2C (pp. 18-19)',
    'Talk about time management, punctuality, and white lies using accurate word families',
    'Word building (1): verb, noun, adjective, and adverb suffixes (-ate, -ise, -ence, -ity, -able, -ive, -ly/-ally)',
    [['Forming nouns and verbs with suffixes (-ence, -ion, -ity, -ment, -ness, -en, -ise)', 'introduce'], ['Forming adjectives and adverbs accurately (decisive, realistic → realistically, convincing → convincingly)', 'introduce'], ['Switching word classes flexibly to paraphrase ideas about time and habits', 'reinforce']],
    'Polite agreeing and disagreeing in discussions (2D)',
    ['prefer / preference / preferable', 'decide / decision / decisive', 'originate / originality / original', 'realism / reality / realistic', 'realistically', 'convince / conviction / convincing', 'convincingly', 'responsibility / responsible / responsibly', 'weaken / weakness / weak', 'improve / improvement / improved', 'criticise / criticism / critical', 'recognise / recognition / recognisable']],

  ['F2F_UPP-U02D-1', 'B2', 'face2face Upper Intermediate • Unit 2D Real World (pp. 20-21)',
    'Agree and disagree politely during everyday debates without sounding blunt',
    'Real World: Discussion language (1) — agreeing and disagreeing politely (I see your point, You might be right there, I don\'t know about that)',
    [['Soft agreement and partial concession frames (I see what you mean, I suppose that\'s true, Well, I can\'t argue with that)', 'introduce'], ['Polite disagreement and hedging (I don\'t know about that, Oh, I wouldn\'t say that, I can\'t really see the point of...)', 'introduce'], ['Sustaining a balanced two-sided discussion on everyday dilemmas', 'reinforce']],
    'Second conditional and alternatives for if (Unit 3A)',
    ['I see what you mean.', 'I see your point.', 'I suppose that\'s true, actually.', 'You might be right there.', 'That\'s a good point.', 'Well, I can\'t argue with that.', 'I suppose you\'ve got a point there.', 'I don\'t know about that.', 'I can\'t really see the point of...', 'Oh, do you think so?', 'Oh, I wouldn\'t say that.', 'Well, I\'m still not convinced.']],

  // ============================================================
  // UNIT 3: It's against the law (pp. 22–29)
  // ============================================================
  ['F2F_UPP-U03A-1', 'B2', 'face2face Upper Intermediate • Unit 3A (pp. 22-23)',
    'Debate ethical dilemmas and hypothetical situations involving dishonesty and crime',
    'Second conditional and alternatives for if (provided, as long as, assuming, imagine, suppose, even if, unless)',
    [['Second conditional with would/could/might for imaginary present or future situations', 'review'], ['Conditional alternatives: provided / as long as (only if) and assuming', 'introduce'], ['Hypothetical questions with Imagine/Suppose... and contrast with even if / unless', 'reinforce']],
    'Third conditional for past hypotheticals (3B)',
    ['commit a crime', 'robbery / robber / rob', 'theft / thief / steal', 'burglary / burglar / burgle', 'mugging / mugger / mug', 'shoplifting / shoplifter / shoplift', 'smuggling / smuggler / smuggle', 'kidnapping / kidnapper / kidnap', 'fraud / fraudster', 'bribery / bribe', 'murder / murderer', 'arson / arsonist', 'vandalism / vandal / vandalise', 'looting / looter / loot', 'terrorism / terrorist']],

  ['F2F_UPP-U03B-1', 'B2', 'face2face Upper Intermediate • Unit 3B (pp. 24-25)',
    'Discuss real crimes, court outcomes, and how past events could have turned out differently',
    'Third conditional (if + Past Perfect, would/could/might have + past participle) and crime & punishment vocabulary',
    [['Third conditional form for unreal past situations and reversed outcomes', 'introduce'], ['Using could have / might have in the main clause for past possibility', 'introduce'], ['Asking and answering hypothetical past questions about legal cases', 'reinforce']],
    'Verbs and prepositions (3C) and making/refusing offers (3D)',
    ['arrest sb', 'charge sb with a crime', 'take sb to court', 'appear in court', 'give evidence', 'find sb (not) guilty', 'innocent', 'acquit sb of a crime', 'convict sb of a crime', 'send sb to prison', 'sentence sb to ... in prison', 'fine sb']],

  ['F2F_UPP-U03C-1', 'B2', 'face2face Upper Intermediate • Unit 3C (pp. 26-27)',
    'Explain how identity theft happens and give practical advice on protecting personal data',
    'Verbs and prepositions (insist on, cope with, provide sb with, apply to sb for, complain to sb about, depend on sb for)',
    [['Single-preposition verb patterns (insist on, cope with, worry about, spend on)', 'introduce'], ['Two-object verb + preposition patterns (provide sb with sth, explain sth to sb, apologise to sb for sth)', 'introduce'], ['Applying verb-preposition accuracy to discuss fraud prevention and personal security', 'reinforce']],
    'Making, refusing, and accepting offers (3D)',
    ['spend sth on sb/sth', 'insist on sth', 'explain sth to sb', 'worry about sb/sth', 'cope with sb/sth', 'provide sb with sth', 'apply to sb/sth for sth', 'complain to sb about sb/sth', 'talk to sb about sb/sth', 'shout at sb for sth', 'apologise to sb for sth', 'depend on sb/sth for sth', 'rely on sb/sth for sth']],

  ['F2F_UPP-U03D-1', 'B2', 'face2face Upper Intermediate • Unit 3D Real World (pp. 28-29)',
    'Make, accept, and refuse practical offers of help politely in stressful situations',
    'Real World: Making, refusing, and accepting offers (Would you like me to...?, Would it help if I...?, What if I...?, No, thanks, I\'d better...)',
    [['Varied offer structures (Would you like me to..., Let me..., Why don\'t I..., Would it help if I..., What if I...)', 'introduce'], ['Polite refusal frames (No, it\'s OK, thanks for offering; No, thanks, I\'d better...)', 'introduce'], ['Gracious acceptance and natural follow-up in everyday problem-solving', 'reinforce']],
    'Narrative verb forms and Past Perfect Continuous (Unit 4A)',
    ['Would you like me to...?', 'Let me...', 'Would it help if I...?', 'Why don\'t I...?', 'I\'ll ..., if you like.', 'What if I...?', 'No, it\'s OK, but thanks for offering.', 'No, thanks. I\'d better...', 'No, don\'t worry. It\'d be easier if...', 'No, that\'s OK. I can manage.', 'Are you sure you wouldn\'t mind?', 'Thanks. That\'d be a great help.', 'Well, it\'d be wonderful if you could.', 'As long as you don\'t mind.']],

  // ============================================================
  // UNIT 4: Telling stories (pp. 30–37)
  // ============================================================
  ['F2F_UPP-U04A-1', 'B2', 'face2face Upper Intermediate • Unit 4A (pp. 30-31)',
    'Narrate urban legends and surprising true stories with clear chronology and background detail',
    'Narrative verb forms: Past Simple, Past Continuous, Past Perfect Simple, and Past Perfect Continuous',
    [['Main sequence (Past Simple) vs. background / interrupted actions (Past Continuous)', 'review'], ['Past Perfect Simple (completed earlier action) vs. Past Perfect Continuous (ongoing earlier action)', 'introduce'], ['Using separable and inseparable phrasal verbs naturally in storytelling', 'reinforce']],
    'Defining, non-defining, and reduced relative clauses (4B)',
    ['pass sth on (to sb)', 'make sth up', 'turn out', 'run sb/sth over', 'go off', 'run away', 'work sth out', 'take off', 'knock sb out', 'come round']],

  ['F2F_UPP-U04B-1', 'B2', 'face2face Upper Intermediate • Unit 4B (pp. 32-33)',
    'Review books and describe plots and characters concisely using layered relative clauses',
    'Defining, non-defining, and reduced relative clauses (omitting object pronouns and auxiliary + participle reductions)',
    [['Defining vs. non-defining relative clauses (commas, no that in non-defining, clause-referring which)', 'introduce'], ['Omitting object relative pronouns and moving prepositions to the end in spoken English', 'introduce'], ['Reduced relative clauses with -ing and past participles for concise book descriptions', 'reinforce']],
    'Connecting words of reason and contrast (4C)',
    ['fiction', 'non-fiction', 'copy', 'character', 'plot', 'novelist', 'biography', 'autobiography', 'literary genre', 'browse', 'paperback', 'hardback', 'flick through']],

  ['F2F_UPP-U04C-1', 'B2', 'face2face Upper Intermediate • Unit 4C (pp. 34-35)',
    'Explain surprising hoaxes and stories by linking causes and contrasts smoothly',
    'Connecting words: reason and contrast (because/as/since, due to/because of, even though/whereas, despite/instead of/apart from, however/nevertheless)',
    [['Clause linkers (because, as, since, whereas, even though) vs. sentence-initial contrast (however, nevertheless)', 'introduce'], ['Noun/-ing linkers (due to, because of, despite, in spite of, instead of, apart from)', 'introduce'], ['Avoiding common grammar traps (despite + -ing/noun vs. even though + clause)', 'reinforce']],
    'Ways of exaggerating and expressing surprise (4D)',
    ['because', 'due to', 'as', 'because of', 'since', 'however', 'apart from', 'except for', 'instead of', 'despite', 'in spite of', 'whereas', 'even though', 'although', 'nevertheless']],

  ['F2F_UPP-U04D-1', 'B2', 'face2face Upper Intermediate • Unit 4D Real World (pp. 36-37)',
    'React to dramatic anecdotes by expressing surprise or lack of surprise and using playful exaggeration',
    'Real World: Saying you are surprised or not surprised and ways of exaggerating in storytelling',
    [['Expressing strong surprise and disbelief naturally in response to stories', 'introduce'], ['Expressing lack of surprise (I\'m not surprised, No wonder..., I bet...)', 'introduce'], ['Adding colour to everyday anecdotes with common exaggerations', 'reinforce']],
    'Comparative modifiers and animal vocabulary (Unit 5A)',
    ['I\'m speechless.', 'I\'m dying for a drink.', 'I\'m over the moon.', 'I\'m scared stiff.', 'I\'m starving.', 'I\'m going out of my mind.', 'It costs a fortune.', 'It\'s a nightmare.', 'It\'s killing me.', 'It drives me crazy.', 'It takes forever.', 'It weighs a ton.', 'I don\'t believe it!', 'You must be joking!', 'You\'re kidding!', 'Why on earth...?', 'Wow, that\'s fantastic news!', 'I\'m not surprised, to be honest.', 'I bet you were.', 'Well, no wonder...', 'Well, he would say that, wouldn\'t he?', 'Yes, I can imagine.']],

  // ============================================================
  // UNIT 5: Nature's best (pp. 38–45)
  // ============================================================
  ['F2F_UPP-U05A-1', 'B2', 'face2face Upper Intermediate • Unit 5A (pp. 38-39)',
    'Compare animals, hobbies, and natural phenomena with precise degrees of difference',
    'Ways of comparing: big difference (far, considerably, a great deal, nowhere near as), small difference (slightly, not quite as), and no difference',
    [['Big-difference modifiers (far more... than, considerably less... than, nowhere near as... as)', 'introduce'], ['Small-difference modifiers (slightly bigger than, almost/nearly as... as, not quite as... as)', 'introduce'], ['No-difference structures (as... as, not any nicer than, no harder than)', 'reinforce']],
    'Future verb forms and Future Continuous (5B)',
    ['tiger', 'eagle', 'crocodile', 'leopard', 'bee', 'rabbit', 'snake', 'butterfly', 'spider', 'parrot', 'goldfish', 'mosquito', 'shark', 'bear', 'whale', 'bite', 'mammal', 'insect', 'reptile', 'poison', 'lay eggs', 'sting', 'hunt', 'silk', 'pet']],

  ['F2F_UPP-U05B-1', 'B2', 'face2face Upper Intermediate • Unit 5B (pp. 40-41)',
    'Discuss travel plans, nature visits, and what will be happening at specific future moments',
    'Future verb forms (be going to, Present Continuous, will, Present Simple) and Future Continuous (will be + -ing)',
    [['Distinguishing plans (going to), arrangements (Present Continuous), spontaneous decisions (will), and timetables (Present Simple)', 'review'], ['Future Continuous for actions in progress at a specific future time (This time next week I\'ll be...)', 'introduce'], ['Future Continuous for events happening in the normal course of events', 'reinforce']],
    'Back referencing in texts (5C) and giving opinions (5D)',
    ['herb', 'seeds', 'bulb', 'petals', 'pollen', 'pot', 'vine', 'bush', 'hedge', 'lawn', 'greenhouse', 'orchard', 'flower bed', 'tree trunk', 'roots', 'branch', 'leaves', 'twig']],

  ['F2F_UPP-U05C-1', 'B2', 'face2face Upper Intermediate • Unit 5C (pp. 42-43)',
    'Track and produce cohesive explanations without awkward repetition using back referencing',
    'Back referencing (it/them, one/ones, this/these/those, there/where, at that time, did so)',
    [['Distinguishing specific it/them from generic one/ones in spoken and written cohesion', 'introduce'], ['Referring back to places (there, where), periods (at that time, that period), and actions (did so)', 'introduce'], ['Editing short explanations to eliminate repetitive nouns smoothly', 'reinforce']],
    'Adjectives for opinions and discussion language (5D)',
    ['which', 'who', 'where', 'there', 'it', 'them', 'they', 'this / these', 'that / those', 'one / ones', 'at that time', 'that period', 'did so']],

  ['F2F_UPP-U05D-1', 'B2', 'face2face Upper Intermediate • Unit 5D Real World (pp. 44-45)',
    'Debate environmental and ethical issues by presenting opinions and countering opposing views constructively',
    'Real World: Discussion language (2) — giving opinions and counter-opinions (It\'d be much better if..., One argument in favour of..., Fair enough, but...)',
    [['Framing strong opinions (It\'d be much better if..., I just don\'t think it\'s right that..., One argument in favour of...)', 'introduce'], ['Introducing counter-arguments diplomatically (Fair enough, but..., Yes, but then again..., Some people would argue that...)', 'introduce'], ['Using evaluative B2 adjectives (inevitable, sustainable, ethical, justifiable) accurately', 'reinforce']],
    'Uses of verb+ing and phrases with take (Unit 6A)',
    ['inevitable', 'damaging', 'disturbing', 'wasteful', 'moral / immoral', 'ethical / unethical', 'legal / illegal', 'sustainable / unsustainable', 'justifiable / unjustifiable', 'It\'d be much better if...', 'I just don\'t think it\'s right that...', 'One argument in favour of... is that...', 'I think people should...', 'Maybe, but I don\'t see how...', 'Fair enough, but I still think that...', 'Yes, but then again...', 'Well, some people would argue that...', 'No, that\'s not what I\'m trying to say.', 'What I meant was...', 'All I\'m saying is that...', 'That\'s an interesting point.', 'I\'ve never really thought about that.', 'It\'s hard to say.']],

  // ============================================================
  // UNIT 6: Breaking codes (pp. 46–53)
  // ============================================================
  ['F2F_UPP-U06A-1', 'B2', 'face2face Upper Intermediate • Unit 6A (pp. 46-47)',
    'Discuss unwritten social rules and cultural etiquette using versatile -ing structures and take collocations',
    'Uses of verb+ing (continuous, after prepositions, after verbs, as subject/noun, as adjective, in reduced relative clauses)',
    [['Using verb+ing as sentence subject/noun and after prepositions (Apart from asking..., Working at home...)', 'introduce'], ['Distinguishing -ing as adjective, continuous verb, and reduced relative clause', 'introduce'], ['Integrating high-frequency collocations with take naturally in conversation', 'reinforce']],
    'Levels of certainty about the future and compound character adjectives (6B)',
    ['take a risk', 'take sb/sth for granted', 'take responsibility for sth', 'take advantage of sb', 'take notice of sb/sth', 'take your time', 'take sides', 'there\'s no point in', 'it\'s a waste of time', 'it\'s (not) worth', 'it\'s no use']],

  ['F2F_UPP-U06B-1', 'B2', 'face2face Upper Intermediate • Unit 6B (pp. 48-49)',
    'Describe people\'s character nuances and predict how future situations are likely to unfold',
    'Modal verbs (1) and levels of certainty about the future (be bound/sure/likely/unlikely to, may well, I dare say, I doubt if, I can\'t imagine)',
    [['High-certainty predictions (be bound to, be sure to) vs. probability (be likely to, may well, I dare say)', 'introduce'], ['Low probability and disbelief frames (be unlikely to, I don\'t suppose, I doubt if, I can\'t imagine)', 'introduce'], ['Describing personality accurately with compound adjectives and second-element stress', 'reinforce']],
    'Guessing meaning from context (6C) and polite interruptions (6D)',
    ['strong-willed', 'weak-willed', 'self-conscious', 'laid-back', 'open-minded', 'broad-minded', 'self-centred', 'narrow-minded', 'easy-going', 'big-headed', 'bad-tempered', 'good-tempered', 'absent-minded', 'level-headed', 'self-assured']],

  ['F2F_UPP-U06C-1', 'B2', 'face2face Upper Intermediate • Unit 6C (pp. 50-51)',
    'Decode unfamiliar vocabulary in complex texts using context clues and morphological cues',
    'Guessing meaning from context (part of speech, cognates, surrounding clause logic, and word-building clues)',
    [['Identifying part of speech and grammatical role of unknown words in context', 'introduce'], ['Using contrast, examples, and surrounding sentence logic to infer meaning', 'introduce'], ['Verifying inferred meanings while discussing historical codes and communication', 'reinforce']],
    'Polite interruptions in meetings and conversations (6D)',
    ['decipher', 'wind (wound, wound)', 'make sth out', 'reveal', 'strip', 'stick', 'straightforward', 'countless', 'scalp', 'scrunch sth up', 'swallow', 'courier', 'conceal', 'shell']],

  ['F2F_UPP-U06D-1', 'B2', 'face2face Upper Intermediate • Unit 6D Real World (pp. 52-53)',
    'Interrupt someone politely at work or socially, refuse an interruption tactfully, and return to a topic',
    'Real World: Polite interruptions (Sorry to bother you, but have you got a minute?, Is this a good time?, Could I just...?)',
    [['Asking permission to interrupt politely without sounding intrusive', 'introduce'], ['Accepting or delaying an interruption diplomatically when busy', 'introduce'], ['Bringing the conversation back on track smoothly after an interruption', 'reinforce']],
    'Simple vs. continuous aspects and state verbs (Unit 7A)',
    ['Sorry to bother you, but have you got a minute?', 'Is this a good time?', 'Sorry to disturb you.', 'I was wondering if I could see you for a moment.', 'Are you busy?', 'Can I have a word?', 'Sorry, this isn\'t a good time.', 'I\'m really up against it at the moment.', 'I\'m afraid I\'m a bit tied up just now.', 'I\'m rather pushed for time at the moment.', 'I\'m really rather busy right now.', 'Don\'t worry, it can wait.', 'I\'ll catch you later.', 'When would be a good time?']],

  // ============================================================
  // UNIT 7: Small world (pp. 54–61)
  // ============================================================
  ['F2F_UPP-U07A-1', 'B2', 'face2face Upper Intermediate • Unit 7A (pp. 54-55)',
    'Describe travel routines, experiences in progress, and personal attitudes using state vs. activity verbs',
    'Simple and continuous aspects; activity and state verbs (respect, deserve, involve, trust, suspect, realise, envy, adore)',
    [['Contrasting simple (completed, permanent, repeated) vs. continuous (in progress, temporary) aspects', 'review'], ['Using state verbs accurately in simple forms and spotting meaning shifts in continuous use', 'introduce'], ['Combining state verbs with -ing or to-infinitive (deserve to, involve -ing, adore -ing)', 'reinforce']],
    'Present Perfect Simple vs. Present Perfect Continuous (7B)',
    ['respect', 'deserve', 'involve', 'trust', 'suspect', 'realise', 'envy', 'recognise', 'adore', 'detest', 'possess', 'consist of', 'contain', 'doubt', 'suppose']],

  ['F2F_UPP-U07B-1', 'B2', 'face2face Upper Intermediate • Unit 7B (pp. 56-57)',
    'Discuss economic growth, global trade, and ongoing social change across time',
    'Present Perfect Simple vs. Present Perfect Continuous (completed results vs. ongoing or repeated duration)',
    [['Present Perfect Simple for completed results, experiences, superlatives, and short actions', 'review'], ['Present Perfect Continuous for ongoing duration, repeated recent actions, and visible present results', 'introduce'], ['Choosing accurately between economic vs. economical and business/trade word families', 'reinforce']],
    'Internet vocabulary and prefixes (7C)',
    ['politician / politics', 'capitalism / capital', 'the economy / economise', 'economic', 'economical', 'developer / development', 'developed / developing', 'investment / invest', 'industry / industrial / industrialised', 'producer / product / production / productive', 'manufacturer / manufacture', 'the environment', 'polluter / pollution / polluted']],

  ['F2F_UPP-U07C-1', 'B2', 'face2face Upper Intermediate • Unit 7C (pp. 58-59)',
    'Evaluate digital life and online communities using precise prefix-based vocabulary',
    'The Internet and Word building (2): prefixes (pro-, anti-, pre-, post-, under-, over-, multi-, re-, mis-, ex-, self-, non-)',
    [['Applying prefixes to shift meaning accurately (overrated/underrated, miscalculate, self-reliant, multinational)', 'introduce'], ['Using hyphenation rules with pro-, anti-, ex-, self-, and non-', 'introduce'], ['Discussing benefits and drawbacks of digital platforms and online information', 'reinforce']],
    'Handling phone problems (7D)',
    ['search engine', 'chat room', 'forum', 'online encyclopaedia', 'online dating agency', 'blog / blogger', 'online RPG', 'webcam', 'MP3 file', 'podcast', 'anti-virus software', 'wireless / Wi-Fi', 'pro-government', 'anti-nuclear', 'preview', 'postgraduate', 'underrated', 'overestimate', 'multinational', 'recalculate', 'miscalculate', 'ex-colleague', 'self-reliant', 'non-scientific']],

  ['F2F_UPP-U07D-1', 'B2', 'face2face Upper Intermediate • Unit 7D Real World (pp. 60-61)',
    'Manage poor connections, dropped calls, and misunderstandings clearly on the phone',
    'Real World: Problems on the phone (Sorry, you\'re breaking up, There\'s a bit of a delay, We got cut off, Could you speak up?)',
    [['Reporting line and signal issues clearly (breaking up, bad line, delay, battery/credit running out)', 'introduce'], ['Asking the caller to repeat, slow down, or call back cleanly', 'introduce'], ['Using mobile and landline terminology accurately in real calls', 'reinforce']],
    'Wishes, I hope, and It\'s time... (Unit 8A)',
    ['pay-as-you-go', 'mobile phone contract', 'mobile phone network', 'reception / signal', 'get cut off', 'run out of credit', 'top up your phone', 'ring tone', 'voicemail', 'answerphone', 'payphone', 'landline', 'hang up (on sb)', 'There\'s a bit of a delay on the line.', 'Sorry, you\'re breaking up a bit.', 'I didn\'t catch all of that.', 'Sorry, it\'s a bad line.', 'You\'ll have to speak up a bit.', 'I keep losing you.', 'My battery\'s about to run out.', 'Shall I call you back on your landline?', 'Would you like me to phone you back?']],

  // ============================================================
  // UNIT 8: Making ends meet (pp. 62–69)
  // ============================================================
  ['F2F_UPP-U08A-1', 'B2', 'face2face Upper Intermediate • Unit 8A (pp. 62-63)',
    'Talk about personal finances, unmet wishes, and overdue changes in your life',
    'Wishes (1): I wish / If only + Past Simple / Past Continuous / could / would; I hope...; It\'s (about/high) time + Past Simple',
    [['Present wishes with wish + Past Simple/Continuous/could vs. wish + would for annoyance at others', 'introduce'], ['Contrasting real future hopes (I hope + Present/will) with imaginary wishes (I wish)', 'introduce'], ['Expressing urgency or frustration with It\'s (about/high) time + subject + Past Simple', 'reinforce']],
    'Past regrets with wish + Past Perfect and should have (8B)',
    ['invest money in sth', 'spend money on sth', 'be in credit', 'be overdrawn', 'get into debt', 'get out of debt', 'buy sth on credit', 'pay cash for sth', 'get a loan', 'repay a loan', 'have a good/bad credit rating', 'get a high/low interest rate', 'current account', 'savings account', 'be well off', 'be short of money', 'take money out of an account', 'put money into an account', 'withdraw money', 'deposit money']],

  ['F2F_UPP-U08B-1', 'B2', 'face2face Upper Intermediate • Unit 8B (pp. 64-65)',
    'Discuss money mistakes, borrowing, and past regrets with accuracy and nuance',
    'Wishes (2): wish / If only + Past Perfect Simple and should/shouldn\'t have + past participle; money phrasal verbs',
    [['Expressing past regrets with I wish / If only + Past Perfect Simple', 'introduce'], ['Using should have / shouldn\'t have + past participle to evaluate past decisions', 'introduce'], ['Using money phrasal verbs (pay back, pay off, take out a loan, come to) accurately', 'reinforce']],
    'Using synonyms to avoid repetition (8C) and apologising (8D)',
    ['pay sb/sth back', 'pay sth off', 'mortgage', 'take sth out (a loan/mortgage)', 'go down', 'come to sth', 'put sth down (on sth)', 'deposit', 'property', 'come into sth', 'take sth off', 'save up (for sth)', 'rip sb off', 'a rip-off']],

  ['F2F_UPP-U08C-1', 'B2', 'face2face Upper Intermediate • Unit 8C (pp. 66-67)',
    'Discuss cultural tipping etiquette and vary vocabulary naturally using register-appropriate synonyms',
    'Synonyms and register variation (neutral/informal vs. formal financial and everyday equivalents)',
    [['Replacing repetitive everyday words with precise synonyms in speaking and writing', 'introduce'], ['Distinguishing formal vs. everyday financial pairs (withdraw/take out, deposit/put in)', 'introduce'], ['Explaining tipping customs and service expectations clearly across cultures', 'reinforce']],
    'Apologising and responding to apologies (8D)',
    ['work out / figure out', 'exact / precise', 'follow / pursue', 'discover / find out', 'only / just', 'simple / straightforward', 'particularly / especially', 'withdraw / take out', 'deposit / put in']],

  ['F2F_UPP-U08D-1', 'B2', 'face2face Upper Intermediate • Unit 8D Real World (pp. 68-69)',
    'Apologise sincerely, take responsibility for a slip, and respond graciously to an apology',
    'Real World: Apologising (I\'m sorry that/about/-ing, I didn\'t realise..., I shouldn\'t have..., I didn\'t mean to..., No need to apologise)',
    [['Structuring apologies accurately (I\'m sorry + clause vs. sorry about + noun vs. sorry for + -ing)', 'introduce'], ['Giving honest reasons or self-criticism (I didn\'t realise..., I didn\'t mean to..., I shouldn\'t have...)', 'introduce'], ['Accepting apologies warmly (Don\'t worry about it, Never mind, No need to apologise)', 'reinforce']],
    'Passive verb forms and cinema vocabulary (Unit 9A)',
    ['I\'m sorry that...', 'I\'m really sorry. I\'m afraid...', 'I\'m sorry about...', 'I\'m sorry for...', 'I didn\'t realise...', 'I shouldn\'t have...', 'I can\'t believe I said that.', 'I didn\'t mean to...', 'I thought... for some reason.', 'I had no idea...', 'Don\'t worry about it.', 'Never mind.', 'It doesn\'t matter.', 'Forget about it.', 'Oh, that\'s alright.', 'No need to apologise.']],

  // ============================================================
  // UNIT 9: Out and about (pp. 70–77)
  // ============================================================
  ['F2F_UPP-U09A-1', 'B2', 'face2face Upper Intermediate • Unit 9A (pp. 70-71)',
    'Discuss films, awards ceremonies, and behind-the-scenes production using varied passive structures',
    'The passive across tenses plus gerund/infinitive passives (being + pp, to be + pp, modal/have to/used to + be + pp)',
    [['Passive forms across Present, Past, Perfect, and going to tenses (omitting unnecessary by-agents)', 'review'], ['Gerund and infinitive passives after verbs/prepositions (enjoy being told, want to be rewarded, dream of being nominated)', 'introduce'], ['Passive with the first/last to be..., have to be..., used to be..., and modals', 'reinforce']],
    'as, like, such as, so, and such (9B)',
    ['review', 'critic', 'subtitled / subtitles', 'dubbed', 'remake', 'sequel', 'be set in', 'special effects', 'be based on sth', 'cast', 'performance', 'role', 'soundtrack', 'scene']],

  ['F2F_UPP-U09B-1', 'B2', 'face2face Upper Intermediate • Unit 9B (pp. 72-73)',
    'Critique films, shows, and art vividly using precise entertainment adjectives and comparison/emphasis linkers',
    'as, like, such as, so, and such (as + role/function, like + similarity, such as + examples, so + adj vs. such + noun)',
    [['Distinguishing as (job/function) from like (similarity) and such as / like (examples)', 'introduce'], ['Using so + adjective/much/many vs. such (+ adjective) + noun for strong emphasis', 'introduce'], ['Applying nuanced entertainment adjectives (gripping, far-fetched, predictable, overrated) in reviews', 'reinforce']],
    'Homonyms (9C) and making suggestions (9D)',
    ['far-fetched', 'predictable', 'moving', 'fast-moving', 'slow-moving', 'sentimental', 'gripping', 'memorable', 'overrated', 'underrated', 'scary', 'weird', 'hilarious']],

  ['F2F_UPP-U09C-1', 'B2', 'face2face Upper Intermediate • Unit 9C (pp. 74-75)',
    'Recognise and use high-frequency English homonyms accurately by reading grammatical and contextual cues',
    'Homonyms (words with identical spelling/pronunciation and distinct meanings: state, handle, fine, light, last, match)',
    [['Disambiguating noun vs. verb and multi-meaning homonyms from sentence structure', 'introduce'], ['Using common homonym collocations accurately (in no state to, handle a problem, light meal)', 'introduce'], ['Discussing modern art and unconventional creative projects using precise lexical choices', 'reinforce']],
    'Making and responding to suggestions for going out (9D)',
    ['state', 'handle', 'case', 'point', 'round', 'examination', 'mind', 'sense', 'sack', 'change', 'light', 'last']],

  ['F2F_UPP-U09D-1', 'B2', 'face2face Upper Intermediate • Unit 9D Real World (pp. 76-77)',
    'Check availability, make casual plans for going out, and express preferences or flexibility naturally',
    'Real World: Making and responding to suggestions (Have you got anything on...?, What are you up to...?, I thought we could give... a try, I\'m easy)',
    [['Checking if someone is free naturally (Are you doing anything...?, Have you got anything on...?, What are you up to...?)', 'introduce'], ['Making relaxed suggestions (I thought we could give... a try, How about...?)', 'introduce'], ['Showing flexibility or declining gently (I\'m easy, Whatever you like, It\'s up to you)', 'reinforce']],
    'Causative have/get something done (Unit 10A)',
    ['Are you doing anything...?', 'Have you got anything on...?', 'What are you up to...?', 'I thought we could give... a try.', 'I wouldn\'t mind...', 'Do you feel like...?', 'Do you fancy...?', 'I\'m easy.', 'Whatever you like.', 'I really don\'t mind.', 'It\'s up to you.', 'I\'m not bothered either way.', 'It\'s all the same to me.', 'I\'m sorry, but I don\'t feel up to...', 'Some other time, perhaps.', 'I\'d rather give that a miss, if you don\'t mind.']],

  // ============================================================
  // UNIT 10: The great divide (pp. 78–85)
  // ============================================================
  ['F2F_UPP-U10A-1', 'B2', 'face2face Upper Intermediate • Unit 10A (pp. 78-79)',
    'Talk about home repairs, DIY, and delegating practical services to professionals or family',
    'have/get something done, get somebody to do something, and do something yourself (reflexive pronouns)',
    [['Causative have/get + object + past participle for paid or arranged services (across tenses, questions, negatives)', 'introduce'], ['get + somebody + to-infinitive when persuading or asking someone you know', 'introduce'], ['do something myself/yourself for DIY tasks done without help', 'reinforce']],
    'Quantifiers and gender-neutral vocabulary (10B)',
    ['put sth up (shelves / a fence)', 'put sth in (new lighting)', 'fix the roof', 'repair / mend', 'leak', 'decorate', 'replace the boiler', 'dry-clean', 'dry cleaner\'s', 'service (a car / boiler)', 'DIY']],

  ['F2F_UPP-U10B-1', 'B2', 'face2face Upper Intermediate • Unit 10B (pp. 80-81)',
    'Discuss changing gender roles and social trends with accurate quantifiers and inclusive nouns',
    'Quantifiers (both/either/neither of, all/any/none of, every/each, no/no one; singular vs. plural verb agreement)',
    [['Two-item quantifiers (both of, either of, neither of) vs. 3+ quantifiers (all of, any of, none of)', 'introduce'], ['every (group) vs. each (individual) and when of is required before pronouns vs. optional before nouns', 'introduce'], ['Using modern gender-neutral job titles (chairperson, spokesperson, flight attendant, firefighter)', 'reinforce']],
    'Compound nouns/adjectives (10C) and adding emphasis (10D)',
    ['landlord / landlady', 'chairwoman / chairperson', 'soldier', 'widower / widow', 'headmistress / head teacher', 'stewardess / flight attendant', 'groom / bride', 'firefighter', 'actor / actress', 'spokesman / spokeswoman / spokesperson', 'nephew / niece', 'cousin', 'hero / heroine', 'manager / manageress', 'saleswoman / salesperson']],

  ['F2F_UPP-U10C-1', 'B2', 'face2face Upper Intermediate • Unit 10C (pp. 82-83)',
    'Discuss work-life balance and modern lifestyles using compound nouns and adjectives with accurate stress',
    'Compound nouns and adjectives (noun+noun, verb+preposition, hyphenated adjectives, and primary stress placement)',
    [['Building compound nouns (income tax, cutback, drawback, breakdown, workplace) with first-part stress', 'introduce'], ['Using hyphenated compound adjectives (high-powered, hard-earned, time-consuming, homemade) accurately', 'introduce'], ['Linking compound nouns to their base phrasal verbs (cut back → cutback, break down → breakdown)', 'reinforce']],
    'Adding emphasis with introductory clauses (10D)',
    ['high-powered', 'hard-earned', 'income tax', 'cutback', 'drawback', 'time-consuming', 'breakdown', 'housewife', 'workplace', 'food poisoning', 'babysitter', 'washing machine', 'human being', 'homemade', 'full-time / part-time', 'freshly-prepared', 'badly-cooked']],

  ['F2F_UPP-U10D-1', 'B2', 'face2face Upper Intermediate • Unit 10D Real World (pp. 84-85)',
    'Highlight what you love, dislike, or find frustrating about everyday situations with emphatic openers',
    'Real World: Adding emphasis (The thing / One thing / What I like/hate about... is..., The thing that amazes/annoys me about... is...)',
    [['Fronting feelings with The thing / One thing / What I (don\'t) like/love/admire about... is...', 'introduce'], ['Highlighting reactions with The thing that / What amazes/annoys/worries me about... is...', 'introduce'], ['Combining emphatic clauses with stressed auxiliaries (I did tell you!) in natural dialogue', 'reinforce']],
    'Future Perfect and work collocations (Unit 11A)',
    ['The thing I (don\'t) like about... is...', 'One thing I love about... is...', 'What I like about... is...', 'What I hate about... is...', 'What I admire about... is...', 'The thing that amazes me about... is...', 'One thing that annoys me about... is...', 'What worries me about... is...', 'What upsets me about... is...', 'What irritates me about... is...', 'What bothers me about... is...', 'I did tell you!']],

  // ============================================================
  // UNIT 11: Making a living (pp. 86–93)
  // ============================================================
  ['F2F_UPP-U11A-1', 'B2', 'face2face Upper Intermediate • Unit 11A (pp. 86-87)',
    'Coordinate busy work schedules and discuss deadlines that will be finished before a future point',
    'Describing future events (Present Continuous, Future Continuous, be in the middle of, be on my way to) and Future Perfect (will have + pp)',
    [['Future Continuous + be in the middle of / be on my way to for busy future moments', 'introduce'], ['Future Perfect (will have + past participle) with by + time / by the time for completed deadlines', 'introduce'], ['Using natural work collocations (make a living, be on the go, get down to work) in context', 'reinforce']],
    'Reported speech and business collocations (11B)',
    ['make a living', 'earn a living', 'do sth for a living', 'work freelance', 'be made redundant', 'be out of work', 'have a lot of work on', 'be on the go', 'get down to work', 'work on an interesting project', 'give a talk', 'give a presentation']],

  ['F2F_UPP-U11B-1', 'B2', 'face2face Upper Intermediate • Unit 11B (pp. 88-89)',
    'Report business conversations, meetings, and questions accurately using backshifting rules',
    'Reported speech (tense backshift, say vs. tell, time expression shifts, and reported questions)',
    [['Backshifting statements accurately and knowing when tense stays unchanged for general/future truths', 'introduce'], ['Distinguishing say (no object) vs. tell (+ object) and adjusting time references', 'introduce'], ['Forming reported wh- and yes/no questions (if/whether) with statement word order', 'reinforce']],
    'Reporting verb patterns (11C) and brainstorming discussion language (11D)',
    ['close a branch', 'take over a company', 'go out of business', 'make a profit', 'make a loss', 'expand the business', 'go into business with sb', 'do business with sb', 'set up a new company', 'go bankrupt', 'import products', 'export products', 'run a chain of restaurants']],

  ['F2F_UPP-U11C-1', 'B2', 'face2face Upper Intermediate • Unit 11C (pp. 90-91)',
    'Summarise workplace disagreements, advice, and promises precisely using reporting verb patterns',
    'Verb patterns (2): reporting verbs (+ that clause, + to-infinitive, + object + to-infinitive, + -ing, + prep + -ing)',
    [['Clause and infinitive reporting verbs (point out/claim that; offer/threaten/refuse to; advise/warn/remind sb to)', 'introduce'], ['Gerund and preposition patterns (deny/admit/suggest -ing; apologise for, insist on, blame sb for, accuse sb of -ing)', 'introduce'], ['Transforming direct workplace quotes into concise B2 reported summaries', 'reinforce']],
    'Brainstorming and reacting to ideas in meetings (11D)',
    ['mention', 'explain', 'point out', 'admit', 'claim', 'agree', 'promise', 'recommend', 'insist (on)', 'suggest', 'offer', 'threaten', 'refuse', 'remind sb to', 'advise sb to', 'persuade sb to', 'warn sb (not) to', 'invite sb to', 'deny', 'apologise for', 'blame sb for', 'accuse sb of']],

  ['F2F_UPP-U11D-1', 'B2', 'face2face Upper Intermediate • Unit 11D Real World (pp. 92-93)',
    'Brainstorm marketing or project ideas in a meeting and react constructively to colleagues\' proposals',
    'Real World: Discussion language (3) — putting forward ideas and reacting positively or negatively (One thing we could do is..., I wonder if it\'d be a good idea to..., It\'s worth a try, Personally, I\'d rather...)',
    [['Pitching proposals smoothly (One thing we could do is..., I wonder if it\'d be a good idea to..., How about...?)', 'introduce'], ['Supporting promising ideas (That makes sense, It\'s worth a try, Yes, that could work)', 'introduce'], ['Pushing back tactfully and using core marketing/advertising vocabulary', 'reinforce']],
    'Modal verbs of deduction and colloquial English (Unit 12A)',
    ['advertising', 'publicity', 'slogan', 'logo', 'advertising campaign', 'advertising budget', 'the press', 'the media', 'leaflet', 'free sample', 'design', 'launch a product', 'One thing we could do is...', 'I wonder if it\'d be a good idea to...', 'Why don\'t we...?', 'How about...?', 'That sounds like a good idea.', 'Well, it\'s worth a try.', 'Yes, that makes sense.', 'Yes, that could work.', 'Personally, I\'d rather we didn\'t...', 'Maybe we should avoid...', 'The main problem with... is that...', 'I\'m not sure that\'s such a good idea.', 'So what you\'re saying is that...', 'Am I right in thinking that...?', 'Can we just go over this again?']],

  // ============================================================
  // UNIT 12: That's weird! (pp. 94–101)
  // ============================================================
  ['F2F_UPP-U12A-1', 'B2', 'face2face Upper Intermediate • Unit 12A (pp. 94-95)',
    'Speculate about mysteries and everyday puzzles in the present and past using informal spoken vocabulary',
    'Modal verbs (2): deduction in the present (must/might/could/may/can\'t + inf / be + -ing) and past (+ have + pp / have been + -ing)',
    [['Present deductions for states (must/might/can\'t + inf) and actions in progress (+ be + -ing)', 'introduce'], ['Past deductions for completed events (+ have + pp) and ongoing actions (+ have been + -ing)', 'introduce'], ['Avoiding common errors (can\'t vs. mustn\'t; must vs. can) while using natural colloquialisms', 'reinforce']],
    'Past modals of criticism, regret, and lack of necessity (12B)',
    ['What\'s up?', 'stressed out', 'bug sb', 'crazy', 'chuck sth out', 'hang on a sec', 'pop into somewhere', 'pop out / pop over', 'mess sth up', 'chill out', 'telly', 'a quid', 'the loo', 'trendy', 'a mate', 'pretty', 'fancy sb', 'a guy', 'a hassle']],

  ['F2F_UPP-U12B-1', 'B2', 'face2face Upper Intermediate • Unit 12B (pp. 96-97)',
    'Evaluate historic news events, media panics, and past decisions using nuanced past modal forms',
    'Past forms of modal and related verbs (would have, could have, should have, needn\'t have + pp vs. didn\'t need to + inf)',
    [['Evaluating past actions with would have (imagined), could have (unfulfilled possibility), and should have (criticism)', 'introduce'], ['Distinguishing needn\'t have + pp (done unnecessarily) from didn\'t need to + inf (not done because unnecessary)', 'introduce'], ['Using accurate news collocations (flee, spread, public outcry, sue for damages) to recount events', 'reinforce']],
    'High-frequency English idioms (12C)',
    ['send in troops', 'spread', 'flee', 'sue sb for damages', 'damages', 'cause a political crisis', 'cause a public outcry', 'attack', 'release', 'take sb hostage', 'release a hostage', 'invade / invasion']],

  ['F2F_UPP-U12C-1', 'B2', 'face2face Upper Intermediate • Unit 12C (pp. 98-99)',
    'Understand and weave natural English idioms into stories and everyday conversations accurately',
    'Idioms (fixed wording, figurative meaning, and natural conversational register)',
    [['Decoding and using fixed idioms without altering key nouns or prepositions', 'introduce'], ['Integrating idioms into reactions and anecdotes (out of the blue, pull sb\'s leg, pinch of salt)', 'introduce'], ['Balancing idiomatic expressions with clear B2 explanation when speaking with international listeners', 'reinforce']],
    'End of Course Review consolidation (12D)',
    ['be a far cry from sth', 'keep an eye out for sb/sth', 'take sth with a pinch of salt', 'pull sb\'s leg', 'be a piece of cake', 'recharge your batteries', 'in the middle of nowhere', 'out of the blue', 'give sb food for thought', 'break the ice', 'make sb\'s day', 'sleep like a log']],

  ['F2F_UPP-U12D-1', 'B2', 'face2face Upper Intermediate • Unit 12 Review & End of Course Review (pp. 100-101)',
    'Consolidate B2 speaking fluency across tenses, conditionals, reported speech, passives, and modals in spontaneous tasks',
    'End of Course Review: integrated B2 grammar check (conditionals, verb patterns, preposition collocations, reported questions, Present Perfect Simple vs. Continuous, past modals)',
    [['Diagnosing and self-correcting recurring B2 grammar slips (conditionals, used to/would, Perfect aspects)', 'review'], ['Consolidating high-frequency verb/adjective + preposition collocations and reported questions', 'review'], ['Sustaining extended B2 speaking turns comparing experiences, habits, and hypothetical scenarios', 'reinforce']],
    'C1-level cleft sentences, inversion, and nuance (face2face Advanced)',
    ['used to / would', 'apply to / depend on', 'complain about / shout at / apologise for', 'shocked by / sick of / sure about / excited about', 'fascinated by / famous for / fond of / disappointed in', 'have sth done', 'could have / should have', 'needn\'t have / didn\'t need to', 'might have been', 'deposit / mortgage / property / rip sb off', 'hassle / mess sth up / chill out / chuck sth out', 'warn sb not to / accuse sb of']]
];

const F2F_UPP_VOCAB_RULES = {
  // UNIT 1
  'F2F_UPP-U01A-1': [
    {
      title: 'Language ability collocations & prepositions',
      categories: [
        '+ in: be bilingual in, be fluent in, can get by in, can have a conversation in',
        '+ at / of: be reasonably good at, know a few words of, can\'t speak a word of, pick up a bit of ... on holiday'
      ],
      tips: [
        'bilingual = able to speak two languages, usually learned as a child; get by = know just enough for simple communication.',
        'rusty = not as good at a language as you used to be because you haven\'t used it for a long time; pick up = learn by practising rather than in class.'
      ]
    }
  ],
  'F2F_UPP-U01B-1': [
    {
      title: 'University & education terminology',
      categories: [
        'Degrees & students: undergraduate (studying for first degree) -> graduate (has first degree) -> postgraduate (studying for higher degree); Master\'s (degree), PhD',
        'Staff & classes: tutor / tutorial (1-to-1 or small group), seminar (small discussion class), lecturer / lecture (talk), professor (highest university rank)',
        'Funding: fees, student loan, scholarship'
      ],
      tips: [
        'UK vs. US: a state school (UK) = a public school (US); in UK English a public school is an expensive private school; university (UK) = college (US).',
        'Degree abbreviations are common: BSc (Bachelor of Science), MA (Master of Arts).',
        'graduate changes pronunciation by word class: noun /ˈɡrædʒuət/ vs. verb /ˈɡrædʒueɪt/.'
      ]
    }
  ],
  'F2F_UPP-U01C-1': [
    {
      title: 'Verb patterns (1)',
      categories: [
        '+ bare infinitive (do): might, can, will, could, would rather, should, had better',
        '+ verb+ing (doing): avoid, end up, regret, keep, don\'t mind, finish, miss, enjoy (+ dual: begin, start, continue, prefer, love, like, hate)',
        '+ to-infinitive (to do): refuse, need, hope, pretend, manage, seem, forget, plan, decide (+ dual: begin, start, continue, prefer, love, like, hate)',
        '+ object + bare infinitive (sb/sth do): make, let, help',
        '+ object + to-infinitive (sb/sth to do): allow, force, encourage, expect, persuade, ask, teach, help, pay, convince'
      ],
      tips: [
        'Dual-pattern verbs (begin, start, continue, prefer, love, like, hate; help sb (to) do) keep the same meaning in both patterns.',
        'Continuous forms of begin, start, and continue are always followed by to-infinitive: I\'m starting to worry (not starting worrying).',
        'We can also say teach somebody how to do sth; note force (make sb do sth unwillingly) vs. encourage / persuade / convince.'
      ]
    }
  ],
  'F2F_UPP-U01D-1': [
    {
      title: 'Keeping a conversation going',
      categories: [
        'Clarifying & probing: Why\'s that? / How come? (reason); Like what, exactly? / Such as? (examples); How do you mean? / In what way? (explain clearly); What sort/kind/type of...?; What\'s ... like?; What else...?',
        'Short questions (question word + preposition): Who with?, How long for?, Where to?, What about?, What for? (= Why?)'
      ],
      tips: [
        'How\'s it going? is also used as an informal greeting (= How are you?); we also say Who else...? and Where else...?.',
        'In question word + preposition questions, both words are stressed; combine them with echo questions and question tags.'
      ]
    }
  ],

  // UNIT 2
  'F2F_UPP-U02A-1': [
    {
      title: 'Expressing frequency & word order',
      categories: [
        'Lower frequency: rarely, occasionally, seldom, every so often, once in a while, every now and again',
        'Higher frequency: frequently, more often than not, most weeks, most of the time'
      ],
      tips: [
        'rarely, seldom, and frequently usually go before the main verb; all frequency adverbs go after the verb be (He\'s rarely home).',
        'occasionally can go at the beginning, before the main verb, or at the end of a sentence.',
        'Multi-word phrases (every so often, once in a while, every now and again, more often than not, most weeks/mornings/days/weekends, most of the time) go at the beginning or end of the sentence.'
      ]
    }
  ],
  'F2F_UPP-U02B-1': [
    {
      title: 'Adjective + preposition (feelings & opinions)',
      categories: [
        '+ of: terrified of (by), aware of, fond of, sick of',
        '+ by: fascinated by (with), shocked by (at), impressed by (with, at)',
        '+ about / with / in / for: excited about (by, at), sure about (of), satisfied with (by), disappointed in (by, with), famous for'
      ],
      tips: [
        'fond of (= like very much) and sick of (= fed up with) must take of for these meanings; the other adjectives can stand alone (I was absolutely terrified).',
        'After prepositions, use a noun, a pronoun, or verb+ing.'
      ]
    }
  ],
  'F2F_UPP-U02C-1': [
    {
      title: 'Word building (1): suffixes',
      categories: [
        'Verb suffixes: -ate, -en, -ise (originate, weaken, criticise, recognise)',
        'Noun suffixes: -ence, -ion, -ity, -ism, -ility, -ness, -ment (preference, decision, originality, realism, responsibility, weakness, improvement)',
        'Adjective suffixes: -able, -ive, -al, -ic, -ed, -ing, -ible (preferable, decisive, original, realistic, convinced/convincing, responsible)',
        'Adverb suffixes: -ly, -ally (preferably, responsibly, realistically, convincingly, critically, recognisably)'
      ],
      tips: [
        'Some verbs and nouns have the same form (plan, test, need, run).',
        'For adjectives ending in -e, usually replace -e with -ly (responsible -> responsibly); for adjectives ending in -ic, add -ally (realistic -> realistically).'
      ]
    }
  ],
  'F2F_UPP-U02D-1': [
    {
      title: 'Agreeing & disagreeing politely',
      categories: [
        'Agreeing: I see what you mean., I see your point., I suppose that\'s true, actually., You might be right there., That\'s a good point., Well, I can\'t argue with that., I suppose you\'ve got a point there.',
        'Disagreeing politely: I don\'t know about that., I can\'t really see the point of (+ verb+ing)., Oh, do you think so?, Oh, I wouldn\'t say that., Well, I\'m still not convinced.'
      ],
      tips: [
        'We often follow an agreement phrase with but to challenge the other person\'s view politely: I see what you mean, but...'
      ]
    }
  ],

  // UNIT 3
  'F2F_UPP-U03A-1': [
    {
      title: 'Crimes, criminals & crime verbs',
      categories: [
        'Full families (crime / criminal / verb): robbery / robber / rob; theft / thief / steal; burglary / burglar / burgle; mugging / mugger / mug; shoplifting / shoplifter / shoplift; smuggling / smuggler / smuggle; kidnapping / kidnapper / kidnap; murder / murderer / murder; vandalism / vandal / vandalise; looting / looter / loot',
        'Partial families: fraud / fraudster (—); bribery / — / bribe; arson / arsonist (—); terrorism / terrorist (—)'
      ],
      tips: [
        'The plural of thief is thieves; rob a person/bank vs. steal money/things vs. burgle a house.',
        'Use commit fraud, commit arson, and commit an act of terrorism; shoplift is usually used as verb+ing (caught shoplifting).'
      ]
    }
  ],
  'F2F_UPP-U03B-1': [
    {
      title: 'Crime and punishment collocations',
      categories: [
        'Police & court: arrest sb, charge sb with a crime, take sb to court, appear in court, give evidence',
        'Verdict & sentencing: find sb (not) guilty / innocent, acquit sb of a crime != convict sb of a crime, send sb to prison (for ...), sentence sb to (... in prison), fine sb (£...)'
      ],
      tips: [
        'arrest, charge, sentence, and fine are also nouns.',
        'Use appear in court and give evidence in court.'
      ]
    }
  ],
  'F2F_UPP-U03C-1': [
    {
      title: 'Verbs and prepositions',
      categories: [
        'Single preposition: spend sth on sb/sth, insist on sth, explain sth to sb, worry about sb/sth, cope with sb/sth, provide sb with sth',
        'Two prepositions: apply to sb/sth for sth, complain to sb about sb/sth, talk to sb about sb/sth, shout at sb for sth, apologise to sb for sth, depend/rely on sb/sth for sth'
      ],
      tips: [
        'We can use either depend on sb/sth for sth or rely on sb/sth for sth with the same meaning.',
        'Note meanings: insist on = say strongly/forcefully; cope with = deal with a difficult problem/person; provide sb with sth = give sb what they want or need.'
      ]
    }
  ],
  'F2F_UPP-U03D-1': [
    {
      title: 'Making, refusing & accepting offers',
      categories: [
        'Making offers: Would you like me to + inf?, Let me / Why don\'t I + inf, I\'ll + inf, if you like., Would it help if I / What if I + Past Simple?',
        'Refusing politely: No, it\'s OK, but thanks for offering., No, thanks. I\'d better + inf., No, don\'t worry. It\'d be easier if + Past Simple., No, that\'s OK. I can manage.',
        'Accepting: Are you sure you wouldn\'t mind?, Thanks. That\'d be a great help., Well, it\'d be wonderful if you could., As long as you don\'t mind.'
      ],
      tips: [
        'Let me, Why don\'t I, and I\'d better take the bare infinitive; Would it help if I, What if I, and It\'d be easier if I take the Past Simple; Thanks for takes verb+ing.',
        'You can also vary acceptance with It\'d be great/nice/helpful/fantastic if you could.'
      ]
    }
  ],

  // UNIT 4
  'F2F_UPP-U04A-1': [
    {
      title: 'Phrasal verbs (1): storytelling',
      categories: [
        'Separable (verb + obj + particle / verb + particle + obj): pass sth on (to sb), make sth up, run sb/sth over, work sth out, knock sb out',
        'Inseparable / no object: turn out, go off (explode), run away, take off (plane), come round (regain consciousness)'
      ],
      tips: [
        'turn out is often followed by to-infinitive or (that) + clause (turned out to be exciting; turns out that we went to the same school).',
        'work out is often followed by a question word (couldn\'t work out what was happening).'
      ]
    }
  ],
  'F2F_UPP-U04B-1': [
    {
      title: 'Books and reading',
      categories: [
        'Opposites & genres: fiction != non-fiction; paperback != hardback; biography (written by sb else) != autobiography (written by oneself); literary genre',
        'People, parts & actions: novelist, character, plot, copy; browse (look around a shop casually) vs. flick through (look quickly at pages)'
      ],
      tips: [
        'Use a copy for a single book, newspaper, or CD.'
      ]
    }
  ],
  'F2F_UPP-U04C-1': [
    {
      title: 'Connecting words: reason and contrast',
      categories: [
        'Giving reasons: + clause -> because, as, since; + noun/verb+ing -> due to, because of',
        'Expressing contrast (same sentence): + clause -> whereas, even though, although; + noun/verb+ing -> apart from, except for, instead of, despite, in spite of',
        'Expressing contrast (new sentence): + clause -> however, nevertheless'
      ],
      tips: [
        'After due to and because of, a noun is more common than verb+ing.',
        'Equivalents: except for = apart from; in spite of = despite; although = even though.',
        'however and nevertheless usually start a second sentence; other contrast linkers connect two clauses in the same sentence (beginning or middle).'
      ]
    }
  ],
  'F2F_UPP-U04D-1': [
    {
      title: 'Ways of exaggerating',
      categories: [
        'Personal states (I\'m...): speechless (shocked/surprised), dying for a drink (very thirsty), over the moon (very happy), scared stiff (very frightened), starving (very hungry), going out of my mind (very worried)',
        'Situations/things (It...): costs a fortune (very expensive), is a nightmare (very difficult), is killing me (very painful), drives me crazy (makes me angry), takes forever (very long time), weighs a ton (very heavy)'
      ],
      tips: [
        'Use these idioms in informal storytelling to add dramatic emphasis.'
      ]
    },
    {
      title: 'Expressing surprise & lack of surprise',
      categories: [
        'Surprised: I don\'t believe it!, You must be joking/kidding!, You\'re kidding/joking!, Why/What/Who/Where/How on earth...?, Wow, that\'s fantastic news!',
        'Not surprised: I\'m not surprised, to be honest., I bet you were., Well, no wonder..., Well, he would say that, wouldn\'t he?, Yes, I can imagine.'
      ],
      tips: [
        'Negative-auxiliary questions (Hadn\'t they promised...?, Didn\'t you install...?) are used when you think you already know whether the answer is yes or no.'
      ]
    }
  ],

  // UNIT 5
  'F2F_UPP-U05A-1': [
    {
      title: 'Animals: categories, irregular verbs & word classes',
      categories: [
        'Groups: mammal (has babies), insect (6 legs, sometimes wings), reptile (lays eggs, cold-blooded)',
        'Irregular verbs: bite (bit, bitten), lay (laid, laid), sting (stung, stung)'
      ],
      tips: [
        'skin, fur, and silk are uncountable nouns.',
        'bite, poison, sting, and hunt can be used as both verbs and nouns; an insect (UK) = a bug (US).'
      ]
    }
  ],
  'F2F_UPP-U05B-1': [
    {
      title: 'Plants and gardens',
      categories: [
        'Plant & tree parts: herb, seeds, bulb, petals, pollen, vine, tree trunk, roots, branch, leaves, twig',
        'Garden features: pot, bush, hedge, lawn, greenhouse, orchard, flower bed'
      ],
      tips: [
        'The singular of leaves is a leaf.'
      ]
    }
  ],
  'F2F_UPP-U05C-1': [
    {
      title: 'Back referencing',
      categories: [
        'Specific vs. generic nouns: it / them / they (specific things) vs. one / ones (one of many)',
        'Places, times, clauses & actions: where / there (places), at that time / that period (time periods), who / which (people/things), this / these / that / those, did so (replaces a repeated action)'
      ],
      tips: [
        'Use it for a specific item (Where\'s my phone? I haven\'t seen it) vs. one for one of many (Can I borrow a phone? I haven\'t got one).',
        'Use at that time to refer back to a previously mentioned period of time.'
      ]
    }
  ],
  'F2F_UPP-U05D-1': [
    {
      title: 'Opinion adjectives & negative prefixes',
      categories: [
        'Prefix opposites: moral / immoral, ethical / unethical, legal / illegal, sustainable / unsustainable, justifiable / unjustifiable',
        'Evaluative adjectives: inevitable, damaging, disturbing, wasteful'
      ],
      tips: [
        'damage and waste are both verbs and uncountable nouns.'
      ]
    },
    {
      title: 'Discussion language (2): opinions',
      categories: [
        'Giving & countering opinions: It\'d be much better if..., One argument in favour of ... is that...; Fair enough, but..., Yes, but then again..., Well, some people would argue that...',
        'Clarifying & buying time: No, that\'s not what I\'m trying to say., What I meant was..., All I\'m saying is that...; That\'s an interesting point., It\'s hard to say.'
      ],
      tips: [
        'Use buying-time phrases to sound natural while organizing a counter-argument.'
      ]
    }
  ],

  // UNIT 6
  'F2F_UPP-U06A-1': [
    {
      title: 'Phrases with take & fixed -ing expressions',
      categories: [
        'take collocations: take a risk, take sb/sth for granted, take responsibility (for sth), take advantage of sb, take notice (of sb/sth), take (your) time, take sides',
        'Fixed + verb+ing expressions: There\'s no point (in)..., It\'s a waste of time..., It\'s (not) worth..., It\'s no use...'
      ],
      tips: [
        'You can take something for granted as well as somebody (take clean water for granted).',
        'take notice (of) is usually used in the negative with any or no (He didn\'t take any notice).'
      ]
    }
  ],
  'F2F_UPP-U06B-1': [
    {
      title: 'Compound adjectives describing character',
      categories: [
        'Positive: strong-willed, laid-back, open-minded, broad-minded, easy-going, level-headed, self-assured',
        'Negative: weak-willed, self-conscious, self-centred, narrow-minded, big-headed, bad-tempered, absent-minded',
        'Opposites: strong-willed != weak-willed; narrow-minded != open-minded / broad-minded; bad-tempered != good-tempered / even-tempered'
      ],
      tips: [
        'On most compound adjectives, the main stress falls on the second part (strong-\'willed, self-\'conscious, open-\'minded, big-\'headed).'
      ]
    }
  ],
  'F2F_UPP-U06C-1': [
    {
      title: 'Guessing meaning from context',
      categories: [
        'Three-step strategy: (1) identify part of speech, (2) check cognates in languages you know, (3) infer from surrounding sentence and text logic',
        'Key verb & phrasal forms: wind (wound, wound), make sth out (separable), scrunch sth up (separable)'
      ],
      tips: [
        'make sth out (= see/understand with difficulty) is usually used with can\'t, couldn\'t, hard, difficult, or impossible (I can\'t make it out).',
        'We can also say make out what/who + clause (impossible to make out what the message said).'
      ]
    }
  ],
  'F2F_UPP-U06D-1': [
    {
      title: 'Polite interruptions',
      categories: [
        'Asking permission: Sorry to bother you, but have you got a minute?, Is this a good time?, Sorry to disturb you., I was wondering if I could see you for a moment., Are you busy?, Can I have a word?',
        'Refusing politely: Sorry, this isn\'t a good time., I\'m really up against it at the moment., I\'m afraid I\'m a bit tied up just now., I\'m rather pushed for time., I\'m really rather busy right now.'
      ],
      tips: [
        'When refused, respond with Don\'t worry, it can wait / it\'s not urgent / I\'ll catch you later or When would be a good/better time?.',
        'To give permission, say Yes, of course. How can I help? / What can I do for you? / What\'s up? (informal).'
      ]
    }
  ],

  // UNIT 7
  'F2F_UPP-U07A-1': [
    {
      title: 'State verbs & dual-meaning shifts',
      categories: [
        'State verb groups: be/have (own, belong, possess, exist); think/know (realise, suspect, recognise, doubt, suppose); like/hate (adore, detest, prefer, wish); other (respect, deserve, involve, trust, envy, consist of, contain)',
        'Two-meaning verbs (state vs. activity): see (eyes vs. meet), have (possess vs. experience), think (opinion vs. consider), be (permanent trait vs. temporary behaviour)'
      ],
      tips: [
        'respect, trust, and envy are also uncountable nouns; adore != detest.',
        'deserve is often followed by to-infinitive; involve, adore, and detest are often followed by verb+ing.',
        'State verbs are not normally used in continuous verb forms.'
      ]
    }
  ],
  'F2F_UPP-U07B-1': [
    {
      title: 'Business and trade word families',
      categories: [
        'Person / thing / adjective: politician / politics; capitalism / capital; the economy / economic, economical; developer / development / developed, developing; investment / invested; industry / industrial, industrialised; producer / product, production / productive; manufacturer / manufactured; polluter / pollution / polluted'
      ],
      tips: [
        'economise, develop, invest, produce, manufacture, and pollute are all regular verbs.',
        'economic = relating to a country\'s economy (economic policy); economical = saves you money (an economical car).'
      ]
    }
  ],
  'F2F_UPP-U07C-1': [
    {
      title: 'Word building (2): prefixes & hyphenation',
      categories: [
        'Always hyphenated: pro- (for: pro-government), anti- (against: anti-nuclear), ex- (used to be: ex-colleague), self- (of/by yourself: self-reliant), non- (not: non-scientific)',
        'Hyphen depends on word: pre- (before: preview), post- (after: postgraduate, post-war), under- (not enough: underrated), over- (too much: overestimate), multi- (many: multinational), re- (again: recalculate), mis- (incorrectly: miscalculate)'
      ],
      tips: [
        'Always use hyphens with pro-, anti-, ex-, self-, and non-.',
        'Internet notes: forums = discussion groups / message boards; a blog writer = a blogger; Wi-Fi can also be spelt wi-fi or wifi.'
      ]
    }
  ],
  'F2F_UPP-U07D-1': [
    {
      title: 'Phone vocabulary & call problems',
      categories: [
        'Reporting problems: There\'s a bit of a delay on the line., Sorry, you\'re breaking up a bit., I didn\'t catch/get any of that., Sorry, it\'s a bad line., You\'ll have to speak up a bit., I keep losing you., Sorry, we got cut off., My battery/credit is about to run out.',
        'Offering to call back: Shall I call you back on your landline?, Would you like me to phone you back?, Do you want me to give you a ring later?'
      ],
      tips: [
        'reception and signal are interchangeable (I can\'t get any reception/signal).',
        'break up = lose part of the signal; speak up = speak louder; hang up on sb = end a call abruptly on someone.'
      ]
    }
  ],

  // UNIT 8
  'F2F_UPP-U08A-1': [
    {
      title: 'Dealing with money: opposites & prepositions',
      categories: [
        'Opposites: be in credit != be overdrawn; get into debt != get out of debt; buy/get sth on credit != pay cash for sth; get a loan != repay a loan; good != bad credit rating; high != low interest rate; current account != savings account; be well off != be short (of money); take/get money out of != put money into an account',
        'Prepositions: invest money in sth vs. spend money on sth'
      ],
      tips: [
        'We can also say be in debt.',
        'In more formal situations, use withdraw money (= take money out) and deposit money (= put money into an account).'
      ]
    }
  ],
  'F2F_UPP-U08B-1': [
    {
      title: 'Phrasal verbs (2): money',
      categories: [
        'Separable: pay sb/sth back (return owed money), pay sth off (finish paying a loan/mortgage), take sth out (arrange a loan/mortgage), put sth down (on sth) (pay a deposit), take sth off (reduce price), rip sb off (overcharge)',
        'Inseparable / no object: go down (drop in price), come to sth (total amount), come into sth (inherit), save up (for sth)'
      ],
      tips: [
        'rip somebody off is informal; the noun form is a rip-off.',
        'Distinguish pay sb back (repay a person) from pay sth off (clear a loan or mortgage completely).'
      ]
    }
  ],
  'F2F_UPP-U08C-1': [
    {
      title: 'Synonyms & register pairs',
      categories: [
        'Everyday / precise pairs: work out = figure out; exact = precise; follow = pursue; discover = find out; only = just; simple = straightforward; particularly = especially',
        'Everyday / formal financial pairs: take out = withdraw; put in = deposit'
      ],
      tips: [
        'Use synonyms in speaking and writing to avoid repeating words and to match formal vs. informal register.'
      ]
    }
  ],
  'F2F_UPP-U08D-1': [
    {
      title: 'Apologising & responding',
      categories: [
        'Apology structures: I\'m sorry (that) + clause; I\'m sorry about + noun; I\'m sorry for + verb+ing; I\'m really sorry. I\'m afraid + clause',
        'Reasons & self-criticism: I didn\'t realise..., I shouldn\'t have + pp, I can\'t believe..., I didn\'t mean to + inf, I thought ... for some reason, I had no idea...',
        'Responding: Don\'t worry about it., Never mind., It doesn\'t matter., Forget about it., Oh, that\'s alright., No need to apologise.'
      ],
      tips: [
        'Distinguish I didn\'t mean it. (= didn\'t mean something you said) from I didn\'t mean to. (= didn\'t mean to do something you did).'
      ]
    }
  ],

  // UNIT 9
  'F2F_UPP-U09A-1': [
    {
      title: 'The cinema: collocations & usage',
      categories: [
        'Production & story: be set in (place/period), be based on sth (novel/true story), remake, sequel, special effects, soundtrack, scene',
        'People & reception: review, critic, cast, give a performance, play the role of'
      ],
      tips: [
        'The noun for subtitled is subtitles (Does this DVD have subtitles?).',
        'Use dubbed into + language (The film was dubbed into Chinese).'
      ]
    }
  ],
  'F2F_UPP-U09B-1': [
    {
      title: 'Entertainment adjectives',
      categories: [
        'Positive / engaging: gripping, moving, memorable, hilarious, fast-moving',
        'Critical / negative: far-fetched, predictable, sentimental, overrated, slow-moving',
        'Opposites & other: fast-moving != slow-moving; overrated != underrated; scary, weird'
      ],
      tips: [
        'Use so + adjective (so far-fetched) vs. such (+ adjective) + noun (such a good cast) for emphasis in reviews.'
      ]
    }
  ],
  'F2F_UPP-U09C-1': [
    {
      title: 'Homonyms',
      categories: [
        'Noun / noun pairs: state (condition vs. US state), case (situation vs. container), point (idea vs. time), examination (careful look vs. medical tests), sense (feeling vs. clear meaning), change (countable: difference vs. uncountable: coins)',
        'Cross-class pairs: handle (v: deal with vs. n: part to hold), round (prep: around vs. adj: circular), mind (n: thinking vs. v: be upset/annoyed), sack (n: large bag vs. v: fire from a job)'
      ],
      tips: [
        'Homonyms share the same spelling and pronunciation; rely on part of speech and collocations (in no state to, at that point, camera case) to identify meaning.'
      ]
    }
  ],
  'F2F_UPP-U09D-1': [
    {
      title: 'Making & responding to suggestions',
      categories: [
        'Checking availability: Are you doing anything...?, Have you got anything on...?, What are you up to...?',
        'Suggesting & refusing: I thought we could give ... a try; I wouldn\'t mind / Do you feel like / Do you fancy / I don\'t feel up to + verb+ing/noun/pronoun; I\'d rather + bare infinitive (give that a miss)',
        'Showing no preference: I\'m easy., Whatever you like., I really don\'t mind., It\'s up to you., I\'m not bothered either way., It\'s all the same to me.'
      ],
      tips: [
        'wouldn\'t mind, feel like, fancy, and feel up to take verb+ing, a noun, or a pronoun; I\'d rather takes the bare infinitive.'
      ]
    }
  ],

  // UNIT 10
  'F2F_UPP-U10A-1': [
    {
      title: 'Household jobs & services',
      categories: [
        'Separable phrasal verbs: put sth up (build or mount on a wall: shelves, fence), put sth in (install equipment: new lighting)',
        'Repairs & maintenance: fix / repair / mend (synonyms), decorate, replace, dry-clean, service (car/boiler)'
      ],
      tips: [
        'The singular of shelves is a shelf; leak is also a verb (The roof is leaking).',
        'DIY = do it yourself; the shop is a dry cleaner\'s; service is also a noun (have a service).'
      ]
    }
  ],
  'F2F_UPP-U10B-1': [
    {
      title: 'Male, female and neutral words',
      categories: [
        'Modern neutral terms: chairperson (chairwoman), head teacher (headmistress), flight attendant (stewardess), spokesperson (spokesman/woman), salesperson (saleswoman), firefighter, soldier, cousin, actor, hero, manager',
        'Gendered pairs: landlord / landlady, widower / widow, groom (bridegroom) / bride, nephew / niece, actor / actress, hero / heroine, manager / manageress'
      ],
      tips: [
        'In modern English, neutral words that can refer to both men and women are preferred.'
      ]
    }
  ],
  'F2F_UPP-U10C-1': [
    {
      title: 'Compound nouns and adjectives: formation & stress',
      categories: [
        'Compound nouns: noun + noun (housewife, workplace, income tax, babysitter, washing machine, food poisoning) and verb + preposition (cutback, drawback, breakdown); written as one or two words',
        'Compound adjectives: usually hyphenated (high-powered, hard-earned, time-consuming, homemade, full-time, part-time, freshly-prepared, badly-cooked)'
      ],
      tips: [
        'Related phrasal verbs: a cutback <- cut back (on sth); a breakdown <- break down.',
        'Compound noun stress is fixed on the first part (\'housewife, \'income tax, \'cutback; exceptions: human \'being, school \'lunch).',
        'Compound adjective stress can shift before a noun vs. after a verb (\'homemade bread vs. bread is home\'made; \'full-time job vs. works full-\'time), though time-con\'suming stays fixed.'
      ]
    }
  ],
  'F2F_UPP-U10D-1': [
    {
      title: 'Adding emphasis with introductory clauses',
      categories: [
        'Personal feeling: The thing / One thing / What + I (don\'t) like / love / hate / admire + about ... is ...',
        'Emotional reaction: The thing that / One thing that / What + amazes / annoys / worries / upsets + me about ... is ...'
      ],
      tips: [
        'We can also use What irritates / bothers me about ... is ...',
        'Include that after The thing / One thing when the verb immediately follows (The thing that amazes me...), but never after What.'
      ]
    }
  ],

  // UNIT 11
  'F2F_UPP-U11A-1': [
    {
      title: 'Work collocations',
      categories: [
        'Employment: make/earn a living, do sth for a living, work freelance, be made redundant, be out of work (= unemployed)',
        'Busy schedules & tasks: have a lot of work on, be on the go (= very busy/active), get down to work, work on an interesting project, give a talk / lecture / presentation'
      ],
      tips: [
        'We can say make a living or earn a living; do sth for a living is usually used in questions (What does your brother do for a living?).',
        'Use give with a talk, a lecture, or a presentation.'
      ]
    }
  ],
  'F2F_UPP-U11B-1': [
    {
      title: 'Business collocations',
      categories: [
        'Starting & expanding: set sth up (separable), go into business with sb, do business with sb, expand the business, take sth over (separable), run a chain of restaurants',
        'Trade, profit & closure: make a profit != make a loss, import products from != export products to, close a branch, go out of business, go bankrupt'
      ],
      tips: [
        'take sth over and set sth up are separable phrasal verbs (take over a company / take it over).'
      ]
    }
  ],
  'F2F_UPP-U11C-1': [
    {
      title: 'Verb patterns (2): reporting verbs',
      categories: [
        '+ that + clause: mention, explain, point out, admit, claim, agree, promise, recommend, insist, suggest',
        '+ (not) + to-infinitive: agree, offer, promise, threaten, refuse, claim',
        '+ object + (not) + to-infinitive: remind, advise, persuade, warn, invite',
        '+ verb+ing: deny, recommend, suggest, admit',
        '+ preposition + (not) + verb+ing: apologise for, insist on',
        '+ object + preposition + (not) + verb+ing: blame sb for, accuse sb of'
      ],
      tips: [
        'Several verbs take more than one pattern (agree, promise, claim, admit, recommend, suggest, insist).',
        'deny already has a negative meaning: He denied stealing the money (not denied not stealing).',
        'Distinguish blame sb for (say sb is responsible for sth bad) vs. accuse sb of (say sb did sth wrong).'
      ]
    }
  ],
  'F2F_UPP-U11D-1': [
    {
      title: 'Advertising & brainstorming language',
      categories: [
        'Advertising collocations: advertising campaign/budget, hand out leaflets, give away free samples, launch a product, slogan, logo, publicity, design',
        'Meeting frames: proposing (One thing we could do is..., I wonder if it\'d be a good idea to..., How about + -ing?); supporting (That makes sense, It\'s worth a try); pushing back (Personally, I\'d rather we didn\'t..., Maybe we should avoid + -ing); recapping (So what you\'re saying is..., Am I right in thinking that...?)'
      ],
      tips: [
        'We can say an advertisement, an advert, or an ad.',
        'Always use the with the press and the media (not a press/media); launch is also a noun (the product launch).'
      ]
    }
  ],

  // UNIT 12
  'F2F_UPP-U12A-1': [
    {
      title: 'Colloquial words and phrases',
      categories: [
        'Informal phrasal verbs: chuck sth out (separable: throw away), mess sth up (separable: do badly), chill out (relax), pop into somewhere / pop out / pop over/round',
        'Colloquial nouns, verbs & modifiers: telly (TV), a quid (£1), the loo (toilet), a mate (friend), a guy (man), a hassle (annoying problem), trendy, pretty (= quite), bug sb (annoy), fancy sb (find attractive), stressed out, What\'s up?, hang on a sec'
      ],
      tips: [
        'The plural of quid is unchanged (twenty quid).',
        'pop out = go out briefly; pop over / pop round = go and visit somebody briefly.'
      ]
    }
  ],
  'F2F_UPP-U12B-1': [
    {
      title: 'News collocations & irregular forms',
      categories: [
        'Irregular verbs: spread (spread, spread), flee (fled, fled)',
        'Plural/irregular nouns: troops (plural), damages (plural = compensation money), a crisis (plural: crises /ˈkraɪsiːz/)',
        'Fixed collocations: send in troops, sue sb for damages, cause a political crisis / a public outcry, take sb hostage, release a hostage'
      ],
      tips: [
        'Use take somebody hostage (no article before hostage).',
        'The noun for invade is an invasion.'
      ]
    }
  ],
  'F2F_UPP-U12C-1': [
    {
      title: 'High-frequency English idioms',
      categories: [
        'Reactions & judgment: be a far cry from sth, take sth with a pinch of salt, pull sb\'s leg, give sb food for thought, make sb\'s day',
        'Situations & habits: be a piece of cake, keep an eye out for sb/sth, recharge sb\'s batteries, in the middle of nowhere, out of the blue, break the ice, sleep like a log'
      ],
      tips: [
        'Idioms are usually informal and keep a fixed word order; only verb tense and possessives (sb\'s) change.'
      ]
    }
  ],
  'F2F_UPP-U12D-1': [
    {
      title: 'End-of-course collocation & pattern recap',
      categories: [
        'Adjective + preposition: shocked by, sick of, sure about, excited about, fascinated by, famous for, fond of, disappointed in',
        'Verb + preposition & reporting: apply to sb for sth, depend on sb for sth, complain about, shout at, apologise for, warn sb (not) to, accuse sb of'
      ],
      tips: [
        'Keep prepositions fixed in collocations and follow prepositions with a noun, pronoun, or verb+ing.',
        'Distinguish needn\'t have + pp (done unnecessarily) from didn\'t need to + inf (not done because unnecessary).'
      ]
    }
  ]
};

function seedCurriculumF2FUpp(dbArg) {
  const db = dbArg || initDatabase();

  const upsertStmt = db.prepare(`
    INSERT INTO curriculum_milestones (
      milestone_id, book_code, sequence_order, cefr_level, source_ref,
      communicative_goal, core_focus, sub_pieces_json, out_of_scope,
      vocab_set_id, target_vocab_json, vocab_rules_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(milestone_id) DO UPDATE SET
      book_code = excluded.book_code,
      sequence_order = excluded.sequence_order,
      cefr_level = excluded.cefr_level,
      source_ref = excluded.source_ref,
      communicative_goal = excluded.communicative_goal,
      core_focus = excluded.core_focus,
      sub_pieces_json = excluded.sub_pieces_json,
      out_of_scope = excluded.out_of_scope,
      vocab_set_id = excluded.vocab_set_id,
      target_vocab_json = excluded.target_vocab_json,
      vocab_rules_json = excluded.vocab_rules_json
  `);

  const { expandWithUnitReviews } = require('./f2f_review_helper');
  const { rows: expandedRows, vocabRules: expandedVocabRules } = expandWithUnitReviews(
    F2F_UPP_RAW,
    F2F_UPP_VOCAB_RULES,
    'F2F_UPP',
    'face2face Upper Intermediate'
  );

  let seq = 1;
  db.exec('BEGIN');
  try {
    for (const row of expandedRows) {
      const [id, cefr, sourceRef, goal, coreFocus, subPieces, outOfScope, vocab] = row;
      const vocabSetId = `VOC_${id.replace(/-/g, '_')}`;
      upsertStmt.run(
        id,
        'F2F_UPP',
        seq,
        cefr,
        sourceRef,
        goal,
        coreFocus,
        makeSubPieces(subPieces),
        outOfScope,
        vocabSetId,
        makeVocab(vocab),
        JSON.stringify(expandedVocabRules[id] || [])
      );
      seq++;
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return {
    total: expandedRows.length,
    F2F_UPP: expandedRows.length
  };
}

if (require.main === module) {
  const result = seedCurriculumF2FUpp(initDatabase());
  console.log(`Seed completado: ${result.total} hitos atómicos cargados/actualizados (F2F_UPP: ${result.F2F_UPP}).`);
}

module.exports = { seedCurriculumF2FUpp, F2F_UPP_RAW, F2F_UPP_VOCAB_RULES };
