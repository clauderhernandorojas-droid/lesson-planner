/**
 * Seed del Catálogo Maestro de 48 Hitos Atómicos — face2face Intermediate (F2F_INT)
 * 12 Unidades × 4 Hitos por Unidad (A, B, C, D Real World; U12D = End of Course Review)
 * sequence_order: 1..48 | book_code: "F2F_INT" | cefr_level: "B1"
 * Diseñado para coexistir con F2F_UPP y F2F_ADV sin borrar ni alterar otros libros.
 */
const { initDatabase } = require('../data/db');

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

const F2F_INT_RAW = [
  // ============================================================
  // UNIT 1: How do you feel? (pp. 4–11)
  // ============================================================
  ['F2F_INT-U01A-1', 'B1', 'face2face Intermediate • Unit 1A (pp. 4-5)',
    'Talk about weekend routines and ask accurate follow-up questions across tenses',
    'Question forms (auxiliaries in Present Simple/Continuous, Past Simple, Present Perfect; subject questions; end prepositions)',
    [['Object question word order with do/does/did/are/have auxiliaries', 'review'], ['Subject questions with Who/What/Which without do/does/did', 'introduce'], ['Placing prepositions naturally at the end of questions (Who do you work for?)', 'reinforce']],
    'Positive/negative verb forms and likes/dislikes (1B)',
    ['visit relatives', 'go clubbing', 'have a lie-in', 'meet up with friends', 'do some gardening', 'have a quiet night in', 'tidy up the house/flat', 'do some exercise', 'go to exhibitions', 'chat to people online', 'have people round for dinner', 'go for a walk/run']],

  ['F2F_INT-U01B-1', 'B1', 'face2face Intermediate • Unit 1B (pp. 6-7)',
    'Express strong likes, dislikes, and pet hates using accurate negative structures',
    'Positive and negative verb forms, I don\'t think + positive clause, there is/are no..., and negative/positive word pairs',
    [['Contrasting Present Simple/Continuous, Past Simple, and Present Perfect positives and negatives', 'review'], ['Using I don\'t think... + positive clause and there\'s no / there are no', 'introduce'], ['Expressing degrees of preference (keen on, don\'t mind, can\'t stand, get on my nerves)', 'reinforce']],
    'Adjectives to describe feelings and prepositions (1C)',
    ['I really love...', 'I\'m really/very/quite interested in...', 'I enjoy...', 'I\'m really/very/quite keen on...', 'I think... is/are great/brilliant/wonderful', 'I think... is/are all right', 'I don\'t mind...', 'I really hate...', 'I don\'t like... at all', 'I can\'t stand...', '... really get(s) on my nerves', 'I can\'t bear...', 'I\'m not very keen on...', '... drive(s) me crazy', 'I think... is/are really boring/annoying', 'hardly ever', 'no one']],

  ['F2F_INT-U01C-1', 'B1', 'face2face Intermediate • Unit 1C (pp. 8-9)',
    'Describe emotional reactions, stress, and relaxation habits using adjective + preposition patterns',
    'Adjectives to describe feelings and prepositions with adjectives (pleased with, worried about, fed up with, nervous about, shocked by)',
    [['Choosing precise feelings adjectives (frustrated, embarrassed, relieved, concerned, fed up)', 'introduce'], ['Pairing feelings adjectives with the right prepositions + noun/-ing', 'introduce'], ['Discussing everyday ways to unwind and handle stress naturally', 'reinforce']],
    'Question tags for checking information and making small talk (1D)',
    ['fed up with', 'embarrassed about', 'worried about', 'nervous about', 'pleased with', 'satisfied with', 'shocked by', 'disappointed with', 'angry about', 'annoyed with', 'stressed', 'relaxed', 'concerned', 'confused', 'upset', 'depressed', 'calm', 'glad']],

  ['F2F_INT-U01D-1', 'B1', 'face2face Intermediate • Unit 1D Real World (pp. 10-11)',
    'Make friendly small talk and confirm information naturally using question tags',
    'Real World: Question tags (positive statement + negative tag, negative statement + positive tag, matching auxiliaries)',
    [['Matching auxiliaries across be, do/does/did, have, and modals in question tags', 'introduce'], ['Positive-negative and negative-positive polarity in natural conversation', 'introduce'], ['Using falling vs. rising intonation in tags to check or invite agreement', 'reinforce']],
    'Modal verbs of obligation, ability, and permission (Unit 2A)',
    ['isn\'t it?', 'aren\'t you?', 'don\'t you?', 'doesn\'t she?', 'didn\'t you?', 'haven\'t you?', 'hasn\'t he?', 'aren\'t I?', 'won\'t you?', 'can\'t you?', 'is it?', 'do you?', 'did you?', 'have you?']],

  // ============================================================
  // UNIT 2: We haven't got time (pp. 12–19)
  // ============================================================
  ['F2F_INT-U02A-1', 'B1', 'face2face Intermediate • Unit 2A (pp. 12-13)',
    'Discuss work-life balance, job rules, and expectations using modal and semi-modal verbs',
    'Modal verbs (1): be able to, be allowed to, be supposed to, have to / don\'t have to, must / mustn\'t, ought to / should',
    [['Obligation and prohibition: mustn\'t (not allowed) vs. don\'t have to (not necessary)', 'review'], ['Expectations and rules with be supposed to and be allowed to', 'introduce'], ['Using work collocations (work overtime, meet deadlines, be under pressure) naturally', 'reinforce']],
    'Present Continuous vs. Present Simple and state verbs (2B)',
    ['take work home', 'have time to relax', 'work long hours', 'work overtime', 'be a workaholic', 'meet deadlines', 'take time off work', 'be under pressure at work', 'spend a lot of time at work', 'have good working conditions', 'be able to', 'be allowed to', 'be supposed to']],

  ['F2F_INT-U02B-1', 'B1', 'face2face Intermediate • Unit 2B (pp. 14-15)',
    'Talk about cooking habits, food trends, and what is happening now vs. usually',
    'Present Continuous vs. Present Simple; activity vs. state verbs (be/have, think/know, like/hate, senses) and still',
    [['Present Simple (routines, permanent facts) vs. Present Continuous (now, temporary, changing trends)', 'review'], ['Avoiding continuous forms with state verbs and spotting dual-use verbs (have, think)', 'introduce'], ['Using cooking verbs and kitchen vocabulary to describe everyday meals', 'reinforce']],
    'Sleep vocabulary and gradable vs. strong adjectives (2C)',
    ['beef', 'lamb', 'aubergine', 'courgettes', 'broccoli', 'boil', 'roast', 'bake', 'grill', 'fry', 'heat up', 'microwave', 'steam', 'stir-fry', 'saucepan', 'frying pan', 'wok', 'ready meal']],

  ['F2F_INT-U02C-1', 'B1', 'face2face Intermediate • Unit 2C (pp. 16-17)',
    'Talk about sleep problems and intensify descriptions accurately with gradable vs. strong adjectives',
    'Gradable and strong adjectives with adverbs (very/extremely/fairly + gradable; absolutely + strong; really + both)',
    [['Pairing gradable adjectives with strong equivalents (tired → exhausted, cold → freezing, angry → furious)', 'introduce'], ['Applying adverb rules: very/fairly + gradable vs. absolutely + strong vs. really + both', 'introduce'], ['Discussing sleep routines and insomnia using natural sleep collocations', 'reinforce']],
    'Showing concern and giving/responding to advice (2D)',
    ['have a dream', 'fall asleep', 'wake up', 'get to sleep', 'have insomnia', 'not sleep a wink', 'have nightmares', 'be a light/heavy sleeper', 'take a nap', 'doze off', 'exhausted', 'shattered', 'terrified', 'freezing', 'boiling', 'furious', 'delighted', 'filthy']],

  ['F2F_INT-U02D-1', 'B1', 'face2face Intermediate • Unit 2D Real World (pp. 18-19)',
    'Show genuine concern when someone has a problem, offer practical advice, and respond politely',
    'Real World: Showing concern, giving advice, and responding to advice (Oh dear, what a shame; Have you tried...?; Why don\'t you...?; That\'s worth a try)',
    [['Showing empathy and concern with natural intonation (Oh no, I\'m sorry to hear that, What a shame)', 'introduce'], ['Giving practical suggestions (Have you tried + -ing?, Why don\'t you...?, Maybe you ought to...)', 'introduce'], ['Accepting or politely rejecting advice (That\'s a good idea, I\'ve tried that, but...)', 'reinforce']],
    'Present Perfect Simple and travel phrasal verbs (Unit 3A)',
    ['Oh dear, what a shame', 'Oh no, I\'m sorry to hear that', 'How awful', 'Have you tried + -ing?', 'Why don\'t you...?', 'Maybe you ought to...', 'It might be worth + -ing', 'Whatever you do, ...', 'That\'s a good idea', 'That\'s worth a try', 'I might try that', 'I\'ve tried that, but...', 'I\'m not sure about that', 'I don\'t think that would work']],

  // ============================================================
  // UNIT 3: The tourist trade (pp. 20–27)
  // ============================================================
  ['F2F_INT-U03A-1', 'B1', 'face2face Intermediate • Unit 3A (pp. 20-21)',
    'Share travel experiences, recent trips, and ongoing travel plans using Present Perfect Simple',
    'Present Perfect Simple (life experience, unfinished past with for/since, recent events) vs. Past Simple',
    [['Present Perfect Simple for life experiences and recent news vs. Past Simple for finished past time', 'review'], ['Unfinished past with for/since and already/yet/just/still', 'introduce'], ['Using essential travel phrasal verbs (set off, check into, put up with, see sb off)', 'reinforce']],
    'Present Perfect Continuous vs. Present Perfect Simple (3B)',
    ['set off', 'get around', 'bring sth back', 'deal with sth', 'check into', 'check out of', 'put up with sth', 'see sb off', 'pick sb up', 'get back from', 'look forward to sth']],

  ['F2F_INT-U03B-1', 'B1', 'face2face Intermediate • Unit 3B (pp. 22-23)',
    'Talk about how long you have been doing activities and how much you have achieved so far',
    'Present Perfect Continuous vs. Present Perfect Simple (how long vs. how many; ongoing activity vs. state/completed result)',
    [['Present Perfect Continuous (have/has been + -ing) for ongoing activities started in the past', 'introduce'], ['Choosing Simple for states and short actions vs. Continuous for longer activities', 'introduce'], ['Contrasting How long...? (Continuous) with How many...? (Simple) in travel contexts', 'reinforce']],
    'Word formation with suffixes (3C) and travel recommendations (3D)',
    ['travel independently', 'travel first class', 'travel economy class', 'travel light', 'travel on your own', 'get into/out of a car', 'get back from somewhere', 'get here/there by...', 'get a taxi home/to work', 'get on/off a bus/plane', 'go on a trip', 'go on a guided tour', 'go on a cruise', 'go on a package holiday']],

  ['F2F_INT-U03C-1', 'B1', 'face2face Intermediate • Unit 3C (pp. 24-25)',
    'Evaluate holidays and destinations accurately using adjective and noun suffixes',
    'Word formation (1): suffixes for nouns (-y, -ce, -ness, -ity) and adjectives (-ous, -able, -al, -y)',
    [['Forming abstract nouns from adjectives (difficulty, honesty, confidence, popularity, kindness)', 'introduce'], ['Forming descriptive adjectives from nouns (adventurous, knowledgeable, traditional, touristy)', 'introduce'], ['Writing or giving balanced reviews of travel experiences', 'reinforce']],
    'Asking for and making travel recommendations (3D)',
    ['difficulty', 'honesty', 'modesty', 'patience', 'confidence', 'importance', 'kindness', 'laziness', 'popularity', 'activity', 'dangerous', 'adventurous', 'comfortable', 'knowledgeable', 'fashionable', 'natural', 'traditional', 'touristy']],

  ['F2F_INT-U03D-1', 'B1', 'face2face Intermediate • Unit 3D Real World (pp. 26-27)',
    'Ask for local travel tips and recommend places to stay, eat, and visit clearly',
    'Real World: Asking for and making recommendations (Do you know any good places to...?, What\'s the best way to...?, It\'s well worth..., Don\'t miss...)',
    [['Asking focused travel questions (Do you know any good places to...?, Is there anything else worth visiting?)', 'introduce'], ['Making strong and gentle recommendations (It\'s probably best to..., You should definitely..., It\'s worth + -ing)', 'introduce'], ['Responding to recommendations and asking follow-up tips naturally', 'reinforce']],
    'Past Simple, Past Continuous, and used to (Unit 4A)',
    ['Do you know any good places to...?', 'What\'s the best way to...?', 'Is there anything else worth visiting?', 'Have you got any other tips?', 'It\'s probably best to...', 'You should definitely...', 'It\'s well worth + -ing', 'Don\'t miss...', 'I\'d recommend...', 'You don\'t need to...', 'That\'s really useful, thanks', 'I\'ll definitely do that']],

  // ============================================================
  // UNIT 4: Born to be wild (pp. 28–35)
  // ============================================================
  ['F2F_INT-U04A-1', 'B1', 'face2face Intermediate • Unit 4A (pp. 28-29)',
    'Talk about concerts, music memories, and past habits or stories in sequence',
    'Past Simple, Past Continuous (interrupted/background actions), and used to (past habits and states)',
    [['Contrasting completed past events (Past Simple) with background actions in progress (Past Continuous)', 'review'], ['Using used to / didn\'t use to / Did you use to...? for discontinued past habits and states', 'introduce'], ['Using music collocations (play a gig, release an album, go on tour, play live) naturally', 'reinforce']],
    'Past Perfect for earlier past events (4B)',
    ['do/play a concert', 'play a gig', 'appear on TV', 'release a new album', 'go to a gig/festival', 'have a hit single', 'be/go on tour', 'have an album in the charts', 'see someone play live', 'be/go onstage']],

  ['F2F_INT-U04B-1', 'B1', 'face2face Intermediate • Unit 4B (pp. 30-31)',
    'Tell stories about adventurers and clarify which past event happened first',
    'Past Perfect (had + past participle) contrasted with Past Simple and character adjectives',
    [['Forming positive, negative, and question Past Perfect clauses accurately', 'introduce'], ['Using Past Perfect with because, by the time, and before/after to sequence earlier past events', 'introduce'], ['Describing inspiring people with positive character adjectives (determined, ambitious, brave, generous)', 'reinforce']],
    'Guessing meaning from context (4C) and softening opinions (4D)',
    ['adventurous', 'talented', 'generous', 'brave', 'determined', 'organised', 'ambitious', 'responsible', 'independent', 'sensitive', 'stubborn', 'reliable', 'confident', 'mean']],

  ['F2F_INT-U04C-1', 'B1', 'face2face Intermediate • Unit 4C (pp. 32-33)',
    'Discuss natural remedies and infer the meaning of unfamiliar words from reading context',
    'Guessing meaning from context (identifying part of speech, surrounding clues, and word function)',
    [['Determining whether an unknown word is a verb, noun, or adjective from sentence position', 'introduce'], ['Using surrounding clues and logic to infer meaning without a dictionary', 'introduce'], ['Discussing natural remedies and health treatments clearly', 'reinforce']],
    'Softening opinions and making generalisations (4D)',
    ['cure', 'recovery', 'beat', 'effective', 'pillow', 'sap', 'mixture', 'natural remedy', 'fever', 'burns', 'cuts', 'lavender oil']],

  ['F2F_INT-U04D-1', 'B1', 'face2face Intermediate • Unit 4D Real World (pp. 34-35)',
    'Express opinions about people\'s behaviour diplomatically using hedging and generalisations',
    'Real World: Softening opinions and making generalisations (tend to, can be quite/rather/a bit, not very + positive adj, Generally speaking, On the whole)',
    [['Softening criticism with tend to, can be rather/a bit... at times, and not very + positive adjective', 'introduce'], ['Making fair generalisations with Generally speaking... and On the whole...', 'introduce'], ['Using behaviour adjectives (arrogant, considerate, loyal, spoilt, aggressive) tactfully', 'reinforce']],
    'Making comparisons and home vocabulary (Unit 5A)',
    ['violent', 'arrogant', 'rude', 'loud', 'selfish', 'aggressive', 'hard-working', 'loyal', 'enthusiastic', 'considerate', 'spoilt', 'offensive', 'tend to', 'can be quite/rather/a bit... at times', 'not very + positive adjective', 'Generally speaking', 'On the whole']],

  // ============================================================
  // UNIT 5: Home truths (pp. 36–43)
  // ============================================================
  ['F2F_INT-U05A-1', 'B1', 'face2face Intermediate • Unit 5A (pp. 36-37)',
    'Describe houses, neighbourhoods, and compare different living spaces accurately',
    'Making comparisons (comparatives, superlatives, the same as, as... as, not as... as, similar to, different from)',
    [['Comparatives and superlatives for 1-syllable, -y, and longer adjectives (more spacious, the most expensive)', 'review'], ['Comparing equality and similarity (as... as, the same size as, similar to)', 'introduce'], ['Highlighting contrast (not as... as, different from) while describing homes and suburbs', 'reinforce']],
    'Future forms: will, be going to, and Present Continuous (5B)',
    ['terraced house', 'detached house', 'semi-detached house', 'cottage', 'garage', 'basement', 'cellar', 'en suite bathroom', 'fitted kitchen', 'with a nice view', 'in the country', 'in the suburbs', 'in a rough neighbourhood', 'on the ground/top floor', 'within walking distance of the shops', 'three-storey building']],

  ['F2F_INT-U05B-1', 'B1', 'face2face Intermediate • Unit 5B (pp. 38-39)',
    'Talk about decluttering, future plans, arrangements, and spontaneous decisions',
    'The future: will (decisions/offers/predictions), be going to (plans/evidence-based predictions), and Present Continuous (arrangements)',
    [['Distinguishing spontaneous will decisions from prior be going to intentions', 'review'], ['Using Present Continuous for fixed diary arrangements with other people', 'introduce'], ['Using household phrasal verbs (clear out, sort out, give away, throw out) naturally', 'reinforce']],
    'Verb patterns (1) (5C) and explaining what you need in a shop (5D)',
    ['clear sth out', 'sort sth out', 'give sth away', 'throw sth away', 'throw sth out', 'take sth out', 'tidy sth up', 'put sth away']],

  ['F2F_INT-U05C-1', 'B1', 'face2face Intermediate • Unit 5C (pp. 40-41)',
    'Discuss shopping habits and business stories using core verb patterns accurately',
    'Verb patterns (1): verb + -ing, verb + to-infinitive, verb + infinitive, and verb + object + (to) infinitive',
    [['Verb + -ing (keep, enjoy, finish, don\'t mind) vs. verb + to-infinitive (need, seem, decide, plan)', 'introduce'], ['Verb + object + to-infinitive (allow, ask, tell, teach) vs. object + bare infinitive (make, let, help)', 'introduce'], ['Using dual-pattern verbs (start, begin, continue, prefer) fluently', 'reinforce']],
    'Materials vocabulary and explaining what you need (5D)',
    ['keep + -ing', 'don\'t mind + -ing', 'enjoy + -ing', 'finish + -ing', 'need + to-infinitive', 'seem + to-infinitive', 'decide + to-infinitive', 'plan + to-infinitive', 'would rather + infinitive', 'allow sb to do', 'ask sb to do', 'tell sb to do', 'teach sb to do', 'make sb do', 'let sb do', 'help sb (to) do']],

  ['F2F_INT-U05D-1', 'B1', 'face2face Intermediate • Unit 5D Real World (pp. 42-43)',
    'Explain what object you need in a shop when you forget or do not know its name in English',
    'Real World: Explaining what you need (I\'ve forgotten what it\'s called, It\'s a thing for + -ing, It\'s made of..., It\'s used for...) and materials',
    [['Signalling a missing word politely (I\'ve forgotten what it\'s called, I don\'t know the word for it)', 'introduce'], ['Describing function and appearance (It\'s a thing for + -ing, It\'s stuff for..., It\'s made of wood/steel/rubber)', 'introduce'], ['Checking understanding in a shop (Is this what you mean?)', 'reinforce']],
    'First conditional and make vs. do (Unit 6A)',
    ['metal', 'plastic', 'paper', 'wool', 'steel', 'cardboard', 'wood', 'tin', 'rubber', 'glass', 'cotton', 'leather', 'I\'ve forgotten what it\'s called', 'I don\'t know the word for it', 'It\'s a thing for + -ing', 'It\'s stuff for + -ing', 'It\'s made of...', 'Is this what you mean?']],

  // ============================================================
  // UNIT 6: Decisions and choices (pp. 44–51)
  // ============================================================
  ['F2F_INT-U06A-1', 'B1', 'face2face Intermediate • Unit 6A (pp. 44-45)',
    'Discuss tough life decisions and future consequences using first conditional and time clauses',
    'First conditional (if + Present Simple, will/won\'t + inf) and future time clauses (as soon as, when, until, before, after, unless)',
    [['First conditional for real future possibilities (if + Present Simple, will/might + infinitive)', 'review'], ['Future time clauses with Present Simple after when, as soon as, until, before, after', 'introduce'], ['Using high-frequency make vs. do collocations (make up your mind, make progress, do sb a favour)', 'reinforce']],
    'Zero conditional, modals/imperatives in conditionals, and in case (6B)',
    ['make a decision', 'make a mistake', 'make money', 'make an excuse', 'make up your mind', 'make progress', 'make a mess of something', 'make an appointment', 'make someone laugh/cry', 'do a course', 'do a degree', 'do an exam', 'do exercise', 'do the washing-up', 'do the shopping', 'do the cleaning', 'do the housework', 'do someone a favour']],

  ['F2F_INT-U06B-1', 'B1', 'face2face Intermediate • Unit 6B (pp. 46-47)',
    'Debate parenting and safety precautions using zero/first conditionals, in case, and reflexive pronouns',
    'Zero conditional, conditionals with imperatives/modals, in case (vs. if), and reflexive pronouns (myself, themselves)',
    [['Contrasting zero conditional (always true) with first conditional (specific future)', 'introduce'], ['Using imperatives and modals in main clauses and contrasting in case (precaution) vs. if (condition)', 'introduce'], ['Using reflexive pronouns accurately (by themselves, look after themselves)', 'reinforce']],
    'Synonyms (6C) and group discussion language (6D)',
    ['myself', 'yourself', 'himself', 'herself', 'itself', 'ourselves', 'yourselves', 'themselves', 'by themselves', 'on their own', 'look after yourself', 'in case']],

  ['F2F_INT-U06C-1', 'B1', 'face2face Intermediate • Unit 6C (pp. 48-49)',
    'Talk about luck, superstitions, and habits while avoiding repetition through accurate synonyms',
    'Synonyms (matching everyday and descriptive equivalents in reading and speaking)',
    [['Identifying and swapping near-synonyms to make explanations richer and less repetitive', 'introduce'], ['Distinguishing subtle meaning and register differences between common synonyms', 'introduce'], ['Discussing superstitions and what makes people feel lucky', 'reinforce']],
    'Discussion language for inviting opinions and interrupting (6D)',
    ['lucky / fortunate', 'worried / anxious', 'sure / certain', 'huge / enormous', 'frightened / terrified', 'choose / pick', 'concerned / worried', 'satisfied / content', 'chance / opportunity', 'behave / act']],

  ['F2F_INT-U06D-1', 'B1', 'face2face Intermediate • Unit 6D Real World (pp. 50-51)',
    'Participate actively in group discussions by inviting others to speak, interrupting politely, and agreeing/disagreeing',
    'Real World: Discussion language (What\'s your opinion?, Sorry, do you mind if I interrupt?, Can I make a point here?, That may be true, but...)',
    [['Inviting others into a discussion (What\'s your opinion?, You had something you wanted to say)', 'introduce'], ['Asking to interrupt and allowing or delaying interruptions politely (Sure, go ahead)', 'introduce'], ['Agreeing and disagreeing constructively (Yes, absolutely; I\'m not sure I agree, actually)', 'reinforce']],
    'Ability phrases and computer vocabulary (Unit 7A)',
    ['What\'s your opinion?', 'What do you think?', 'You had something you wanted to say', 'Sorry, do you mind if I interrupt?', 'Can I just say something here?', 'Can I make a point here?', 'That may be true, but what about...?', 'Yes, absolutely', 'Yes, I\'d agree with that', 'Sure, go ahead', 'Yes, of course', 'That\'s not true, actually', 'Well, I\'m not sure about that', 'I\'m not sure I agree, actually']],

  // ============================================================
  // UNIT 7: Technology (pp. 52–59)
  // ============================================================
  ['F2F_INT-U07A-1', 'B1', 'face2face Intermediate • Unit 7A (pp. 52-53)',
    'Talk about computer tasks and what you are good at, manage to do, or have no idea how to do',
    'Ability: can/could, be able to, manage to, know how to, be good/useless at + -ing, have no idea / haven\'t got a clue how to',
    [['Expressing present and past ability (can, be able to, manage to for difficult successes)', 'introduce'], ['Verb patterns after ability frames (+ inf vs. + to-inf vs. + -ing)', 'introduce'], ['Using core computer verbs and nouns (forward, back-up copy, attachment, log on, download)', 'reinforce']],
    'Second conditional and electrical equipment (7B)',
    ['printer', 'scanner', 'keyboard', 'memory stick', 'delete', 'create a folder', 'forward an email', 'back-up copy', 'log on', 'click on an icon', 'attachment', 'download', 'manage to', 'know how to', 'be good at', 'be useless at', 'haven\'t got a clue how to', 'have no idea how to']],

  ['F2F_INT-U07B-1', 'B1', 'face2face Intermediate • Unit 7B (pp. 54-55)',
    'Discuss gadgets and imagine how life would be different with or without modern technology',
    'Second conditional (if + Past Simple, would/could/might + infinitive) contrasted with first conditional',
    [['Forming second conditional statements and questions for unreal present/future scenarios', 'introduce'], ['Contrasting real future possibilities (first conditional) with imaginary ones (second conditional)', 'introduce'], ['Talking about everyday electrical equipment and devices we rely on', 'reinforce']],
    'Use of articles a/an/the/zero article (7C)',
    ['hand-held computer', 'GPS / sat nav', 'dishwasher', 'washing machine', 'hair dryer', 'hair straighteners', 'webcam', 'hands-free phone', 'MP3 player', 'air conditioning', 'central heating', 'DVD recorder']],

  ['F2F_INT-U07C-1', 'B1', 'face2face Intermediate • Unit 7C (pp. 56-57)',
    'Discuss cybersecurity and computer viruses using English articles accurately',
    'Use of articles: a/an (first mention, jobs, one of many), the (specific/unique/second mention), and no article (plural/uncountable generalisations)',
    [['Choosing a/an vs. the for new vs. already-known or unique referents', 'review'], ['Omitting articles for general plurals and uncountable nouns (viruses, software, broadband)', 'introduce'], ['Editing short tech explanations for common article errors', 'reinforce']],
    'Indirect and polite direct questions (7D)',
    ['computer virus', 'software', 'broadband', 'password', 'link', 'online', 'file', 'folder', 'reply to an email', 'download software', 'click on a link', 'screen']],

  ['F2F_INT-U07D-1', 'B1', 'face2face Intermediate • Unit 7D Real World (pp. 58-59)',
    'Ask polite indirect questions when requesting tech help or sensitive information from strangers',
    'Real World: Indirect and direct questions (Could you tell me...?, Do you know if/whether...?, Have you any idea...?) with polite intonation',
    [['Transforming wh- questions into indirect questions with statement word order (no do/does/did)', 'introduce'], ['Using if/whether for indirect yes/no questions (Do you know if the Wi-Fi is working?)', 'introduce'], ['Using polite rising intonation when asking for help or information', 'reinforce']],
    'The passive and extreme weather vocabulary (Unit 8A)',
    ['Could you tell me...?', 'Do you know if...?', 'Do you know whether...?', 'Have you any idea...?', 'Do you happen to know...?', 'Would you mind telling me...?', 'Could I ask...?', 'Can you tell me...?', 'I wonder if you could tell me...', 'Do you know what time...?']],

  // ============================================================
  // UNIT 8: One world (pp. 60–67)
  // ============================================================
  ['F2F_INT-U08A-1', 'B1', 'face2face Intermediate • Unit 8A (pp. 60-61)',
    'Report extreme weather events and climate impacts using passive structures across tenses',
    'The passive (Present Simple/Continuous, Present Perfect, Past Simple, be going to, will, can/modals + be + past participle)',
    [['Forming passive sentences across tenses and deciding when to omit by + agent', 'introduce'], ['Using modal passives (could be made homeless, can be found) for environmental impacts', 'introduce'], ['Describing severe weather accurately (hurricane, gale, flood, heat wave, humid)', 'reinforce']],
    'Quantifiers and containers vocabulary (8B)',
    ['storm', 'thunder and lightning', 'thunderstorm', 'gale', 'hurricane', 'typhoon', 'fog', 'humid', 'heat wave', 'flood', 'tornado', 'freezing', 'chilly', 'boiling']],

  ['F2F_INT-U08B-1', 'B1', 'face2face Intermediate • Unit 8B (pp. 62-63)',
    'Discuss recycling, waste, and shopping habits with accurate quantifiers and container collocations',
    'Quantifiers (a lot of, loads of, plenty of, several, a few, a little, a bit of, hardly any, too much/many, not enough)',
    [['Matching quantifiers to plural countable vs. uncountable nouns (a few/several vs. a little/a bit of)', 'review'], ['Expressing excess and insufficiency (too much/too many vs. not enough) and large quantities (plenty of, loads of)', 'introduce'], ['Using container collocations (a tin of, a jar of, a carton of, a packet of) accurately', 'reinforce']],
    'Word formation with opposite prefixes (8C) and warnings/advice (8D)',
    ['a bottle of', 'a bag of', 'a tin of', 'a box of', 'a can of', 'a carton of', 'a jar of', 'a packet of', 'a lot of / lots of', 'loads of', 'plenty of', 'several', 'a few', 'a little', 'a bit of', 'hardly any', 'too much / too many', 'not enough']],

  ['F2F_INT-U08C-1', 'B1', 'face2face Intermediate • Unit 8C (pp. 64-65)',
    'Narrate survival stories and form accurate opposites using negative prefixes',
    'Word formation (2): negative prefixes (un-, dis-, im-, in-, ir-) and common prefixes/suffixes',
    [['Choosing the right negative prefix (unreliable, dishonest, impatient, inconsiderate, irresponsible)', 'introduce'], ['Spotting spelling and stem cues (im- before p/m, ir- before r) reliably', 'introduce'], ['Using prefixed adjectives naturally to describe risks and human reactions', 'reinforce']],
    'Giving warnings and travel safety advice (8D)',
    ['unconscious', 'unusual', 'uncommon', 'unbelievable', 'unselfish', 'unreliable', 'unhelpful', 'disappear', 'dishonest', 'disorganised', 'disloyal', 'impossible', 'impatient', 'impolite', 'incorrect', 'inconsiderate', 'insensitive', 'irresponsible']],

  ['F2F_INT-U08D-1', 'B1', 'face2face Intermediate • Unit 8D Real World (pp. 66-67)',
    'Ask for safety advice and give clear warnings before outdoor trips or risky activities',
    'Real World: Warnings and advice (If I were you, I\'d..., Make sure you..., Whatever you do, don\'t..., Watch out for...)',
    [['Asking for practical safety advice (What should we do if...?, Do you think it\'s a good idea to...?)', 'introduce'], ['Giving strong advice and clear warnings (If I were you, I\'d..., Make sure you..., Whatever you do, don\'t...)', 'introduce'], ['Responding to warnings and confirming precautions clearly', 'reinforce']],
    'Relative clauses and health vocabulary (Unit 9A)',
    ['Could you give us some advice?', 'What should we do if...?', 'Do you think it\'s a good idea to...?', 'If I were you, I\'d...', 'Make sure you...', 'Whatever you do, don\'t...', 'Watch out for...', 'Be careful not to...', 'Don\'t forget to...', 'It\'s a good idea to...', 'You\'d better...', 'That\'s really useful, thanks']],

  // ============================================================
  // UNIT 9: Look after yourself (pp. 68–75)
  // ============================================================
  ['F2F_INT-U09A-1', 'B1', 'face2face Intermediate • Unit 9A (pp. 68-69)',
    'Define medical jobs, places, and health conditions clearly using defining relative clauses',
    'Relative clauses with who, that, which, whose, where, and when (and omitting object relative pronouns)',
    [['Choosing who/that, which/that, whose, where, and when accurately (and avoiding what)', 'introduce'], ['Knowing when who/that/which can be omitted (object) vs. kept (subject)', 'introduce'], ['Defining hospital roles, departments, and conditions clearly in everyday speech', 'reinforce']],
    'Present Perfect Simple active and passive for recent news (9B)',
    ['surgeon', 'operating theatre', 'asthma', 'specialist', 'A&E department', 'allergy', 'allergic to', 'migraine', 'ward', 'surgery', 'GP', 'prescription', 'infection']],

  ['F2F_INT-U09B-1', 'B1', 'face2face Intermediate • Unit 9B (pp. 70-71)',
    'Report recent news headlines and public-interest updates using active and passive Present Perfect',
    'Present Perfect Simple active and passive for recent events (has/have + pp vs. has/have been + pp) and news collocations',
    [['Using Present Perfect Simple active to announce recent news without a fixed past time', 'review'], ['Using Present Perfect Simple passive (has/have been + pp) when the focus is on the event/result', 'introduce'], ['Using natural news collocations (carry out a survey, publish a report, call off a strike, meet a target)', 'reinforce']],
    'Connecting words of contrast (9C) and visiting the doctor (9D)',
    ['accept an offer', 'reject an offer', 'discover something new', 'carry out a survey', 'suffer from an illness', 'take someone to hospital', 'take part in a demonstration', 'publish results/a report', 'protest against something', 'meet a target', 'call off a strike']],

  ['F2F_INT-U09C-1', 'B1', 'face2face Intermediate • Unit 9C (pp. 72-73)',
    'Discuss impostors and surprising life stories by linking contrasting ideas smoothly',
    'Connecting words: although, even though, despite, in spite of, and however',
    [['Clause linkers although / even though (+ subject + verb) vs. sentence-initial however', 'introduce'], ['Prepositional linkers despite / in spite of (+ noun or verb+ing)', 'introduce'], ['Combining contrasting facts smoothly without repeating but', 'reinforce']],
    'At the doctor\'s: symptoms and treatment (9D)',
    ['although', 'even though', 'despite', 'in spite of', 'however', 'despite + -ing', 'in spite of + noun', 'teaching qualifications']],

  ['F2F_INT-U09D-1', 'B1', 'face2face Intermediate • Unit 9D Real World (pp. 74-75)',
    'Describe symptoms clearly at a medical appointment and understand a doctor\'s questions and treatment advice',
    'Real World: At the doctor\'s — health problems, symptoms, and treatment (What seems to be the problem?, How long have you had...?, I\'ll give you a prescription for...)',
    [['Describing symptoms clearly (a runny nose, a sore throat, a rash, a temperature, feel wheezy)', 'introduce'], ['Answering a doctor\'s diagnostic questions about duration and allergies', 'introduce'], ['Understanding dosage and treatment instructions (antibiotics, painkillers, prescription)', 'reinforce']],
    'was/were going to and was/were supposed to (Unit 10A)',
    ['hay fever', 'flu', 'food poisoning', 'a runny nose', 'a rash', 'wheezy', 'be sick / throw up', 'diarrhoea', 'a sore throat', 'sneeze', 'a temperature', 'a stomach ache', 'a blocked-up nose', 'antibiotics', 'painkillers', 'penicillin', 'paracetamol', 'What seems to be the problem?']],

  // ============================================================
  // UNIT 10: Happy ever after? (pp. 76–83)
  // ============================================================
  ['F2F_INT-U10A-1', 'B1', 'face2face Intermediate • Unit 10A (pp. 76-77)',
    'Explain changed plans, missed obligations, and excuses politely using past future forms',
    'was/were going to (unfulfilled plans) and was/were supposed to (unfulfilled expectations/agreements) + contacting people vocabulary',
    [['Using was/were going to + infinitive for past plans that changed or did not happen', 'introduce'], ['Using was/were supposed to + infinitive for forgotten agreements or expectations', 'introduce'], ['Apologising with a reason and using contacting-people expressions (get hold of, keep/lose touch)', 'reinforce']],
    'Modal verbs of present deduction and describing people (10B)',
    ['get hold of sb', 'let sb know sth', 'be in touch with sb', 'lose touch with sb', 'keep in touch with sb', 'stay in touch with sb', 'get in touch with sb', 'get back in touch with sb']],

  ['F2F_INT-U10B-1', 'B1', 'face2face Intermediate • Unit 10B (pp. 78-79)',
    'Describe people\'s appearance and make logical guesses about who they are or what they are doing',
    'Modal verbs (2): making deductions in the present (must, might, could, may, can\'t + infinitive / be + -ing) and describing appearance',
    [['Present deductions for states (must/might/can\'t + inf) vs. actions in progress (+ be + -ing)', 'introduce'], ['Avoiding common errors (can\'t instead of mustn\'t; could/might instead of can for deduction)', 'introduce'], ['Describing hair, clothing, and approximate age (in his early thirties, shoulder-length hair)', 'reinforce']],
    'Phrasal verbs for relationships (10C) and asking for permission (10D)',
    ['dyed hair', 'shoulder-length hair', 'straight hair', 'curly hair', 'wavy hair', 'hair in a ponytail', 'going bald', 'striped tie', 'flowery dress', 'dark blue jacket', 'light blue jacket', 'jewellery', 'in his/her teens', 'in his/her early twenties', 'in his/her mid-thirties', 'in his/her late forties']],

  ['F2F_INT-U10C-1', 'B1', 'face2face Intermediate • Unit 10C (pp. 80-81)',
    'Discuss relationships, agreements, and disagreements using high-frequency multi-word phrasal verbs',
    'Phrasal verbs (3): meanings and grammar (get out of, get over, look up, point out, put off, fall out with, come up with, split up with)',
    [['Mastering key relationship and everyday phrasal verbs (fall out with, split up with, get over)', 'introduce'], ['Using separable vs. 3-part phrasal verbs accurately (put the wedding off, come up with an excuse)', 'introduce'], ['Discussing relationship dilemmas and prenuptial agreements naturally', 'reinforce']],
    'Asking for, giving, and refusing permission politely (10D)',
    ['get out of sth', 'get over sth', 'go up', 'look sth up', 'point sth out', 'put sth off', 'fall out with sb', 'come up with sth', 'split up with sb']],

  ['F2F_INT-U10D-1', 'B1', 'face2face Intermediate • Unit 10D Real World (pp. 82-83)',
    'Ask for, grant, and refuse permission tactfully using polite frames and intonation',
    'Real World: Asking for, giving, and refusing permission (May I...?, Do you mind if I...?, Is it OK if I...?, Actually, I\'d rather you didn\'t)',
    [['Choosing register-appropriate permission requests (Can/Could I...?, May I...?, Do you mind if I...?)', 'introduce'], ['Responding accurately to Do you mind if...? (No, not at all / Go ahead vs. Sorry, I\'d rather you didn\'t)', 'introduce'], ['Softening refusals with a brief, polite reason', 'reinforce']],
    'Reported speech statements and workplace tasks (Unit 11A)',
    ['Can I...?', 'Could I...?', 'May I...?', 'Is it OK if I...?', 'Do you mind if I...?', 'Would you mind if I...?', 'Yes, of course', 'Sure, go ahead', 'No, not at all', 'No, please do', 'Actually, I\'d rather you didn\'t', 'I\'m afraid not', 'Sorry, I don\'t think you can']],

  // ============================================================
  // UNIT 11: All part of the job (pp. 84–91)
  // ============================================================
  ['F2F_INT-U11A-1', 'B1', 'face2face Intermediate • Unit 11A (pp. 84-85)',
    'Pass on workplace messages and summarise what colleagues said using reported statements',
    'Reported speech (1): sentences (tense backshift across Present, Past, Perfect, going to, will, can, must; say vs. tell)',
    [['Applying tense backshift accurately in reported statements (am → was, will → would, can → could, must → had to)', 'introduce'], ['Distinguishing say (no object) from tell (+ object) and adjusting pronouns', 'introduce'], ['Describing workplace responsibilities (run a department, work shifts, be in charge of)', 'reinforce']],
    'Reported questions, requests, and imperatives (11B)',
    ['have a lot of responsibility', 'work unsocial hours', 'sort out people\'s problems', 'organise conferences', 'do overtime', 'go for an audition', 'run a department', 'be responsible for the finances', 'deal with customers/clients', 'arrange meetings', 'work shifts', 'be in charge of a company']],

  ['F2F_INT-U11B-1', 'B1', 'face2face Intermediate • Unit 11B (pp. 86-87)',
    'Report job interviews, questions, requests, and instructions clearly while describing jobs',
    'Reported speech (2): reported questions (wh- and if/whether + statement order), requests (ask sb to), and imperatives (tell sb to)',
    [['Forming reported wh- and yes/no questions (He asked where I\'d studied; He asked whether I was available)', 'introduce'], ['Reporting requests and commands with ask/tell + object + (not) to-infinitive', 'introduce'], ['Evaluating jobs with accurate B1/B2 adjectives (demanding, rewarding, repetitive, challenging)', 'reinforce']],
    'Reporting verb patterns (11C) and checking information (11D)',
    ['demanding', 'well-paid', 'badly-paid', 'temporary', 'permanent', 'full-time', 'part-time', 'stressful', 'challenging', 'rewarding', 'repetitive', 'lonely', 'glamorous', 'dull']],

  ['F2F_INT-U11C-1', 'B1', 'face2face Intermediate • Unit 11C (pp. 88-89)',
    'Summarise dramatic conversations and stories concisely using varied reporting verbs',
    'Verb patterns: reporting verbs (invite/remind/warn sb to; offer/promise/refuse/agree/threaten to; admit/suggest)',
    [['Reporting offers, promises, and refusals with verb + to-infinitive (offer/promise/refuse/agree/threaten)', 'introduce'], ['Reporting social actions with verb + object + to-infinitive (invite, remind, warn)', 'introduce'], ['Summarising dialogue cleanly using admit and suggest without repeating said', 'reinforce']],
    'Checking information and contrastive stress (11D)',
    ['invite sb to do', 'offer to do', 'admit doing / that', 'refuse to do', 'promise to do', 'remind sb to do', 'agree to do', 'warn sb (not) to do', 'threaten to do', 'suggest doing']],

  ['F2F_INT-U11D-1', 'B1', 'face2face Intermediate • Unit 11D Real World (pp. 90-91)',
    'Check details accurately on your first day at work or in a busy situation using contrastive stress',
    'Real World: Checking information (Sorry, what did you say your name was?, Did you say...?, Could you say that again?, Is that spelt...?)',
    [['Asking for clarification and repetition politely without losing fluency', 'introduce'], ['Confirming names, numbers, and schedules (Sorry, did you say Tuesday or Thursday?)', 'introduce'], ['Using contrastive stress to highlight and verify the exact detail in question', 'reinforce']],
    'Wishes in the present and informal spoken phrases (Unit 12A)',
    ['Sorry, what did you say your name was?', 'Sorry, did you say...?', 'Could you say that again?', 'Sorry, I didn\'t catch that', 'Is that spelt...?', 'Do you mean...?', 'Just to check...', 'Can I just check...?']],

  // ============================================================
  // UNIT 12: Real or imaginary (pp. 92–99)
  // ============================================================
  ['F2F_INT-U12A-1', 'B1', 'face2face Intermediate • Unit 12A (pp. 92-93)',
    'Talk casually about everyday frustrations and express wishes about the present',
    'Wishes in the present (I wish + Past Simple / Past Continuous / could / didn\'t have to; I wish vs. I hope) and informal spoken phrases',
    [['Using I wish + Past Simple/Continuous/could/didn\'t have to for imaginary present wishes', 'introduce'], ['Contrasting I wish (imaginary) with I hope (real possibility) and linking with second conditional', 'introduce'], ['Using natural informal English (fancy -ing, can\'t be bothered, be broke, could do with, reckon)', 'reinforce']],
    'Third conditional and phrases with get (12B)',
    ['fancy doing sth', 'can\'t be bothered to do sth', 'be completely broke', 'not feel up to doing sth', 'hang around', 'have a go at doing sth', 'be really into sth', 'not be up to sb', 'could do with', 'be sick of doing sth', 'reckon', 'be off']],

  ['F2F_INT-U12B-1', 'B1', 'face2face Intermediate • Unit 12B (pp. 94-95)',
    'Reflect on turning points in life and imagine how past events could have turned out differently',
    'Third conditional (if + Past Perfect, would/wouldn\'t have + past participle) and high-frequency phrases with get',
    [['Building third conditional clauses for unreal past situations and reversed outcomes', 'introduce'], ['Using contracted spoken forms (If I\'d stayed..., I wouldn\'t have met...) naturally', 'introduce'], ['Using versatile get phrases (get fed up with, get on well with, get rid of, get into trouble)', 'reinforce']],
    'Word families (12C) and End of Course Review (12D)',
    ['get something to eat/drink', 'get a job', 'get a message', 'get lost', 'get depressed/angry', 'get fed up with something', 'get better/worse at something', 'get older', 'get home', 'get here/there', 'get around', 'get back from somewhere', 'get on well with someone', 'get to know someone', 'get in touch with someone', 'get rid of something', 'get into trouble', 'get excited']],

  ['F2F_INT-U12C-1', 'B1', 'face2face Intermediate • Unit 12C (pp. 96-97)',
    'Discuss inspiring real-life heroes and expand vocabulary fluently across verb-noun-adjective word families',
    'Word formation (3): word families (verb → noun → -ed/-ing/other adjectives: disappoint, enjoy, create, protect, attract, care)',
    [['Transforming base verbs into accurate nouns and paired -ed/-ing adjectives', 'introduce'], ['Choosing the right word-family member to paraphrase biographical stories fluently', 'introduce'], ['Reviewing sentence stress and weak forms in connected speech', 'reinforce']],
    'End of Course Review consolidation (12D)',
    ['disappoint', 'disappointment', 'disappointed', 'disappointing', 'enjoy', 'enjoyment', 'enjoyable', 'create', 'creation', 'creative', 'protect', 'protection', 'protective', 'attract', 'attraction', 'attractive', 'careful', 'careless']],

  ['F2F_INT-U12D-1', 'B1', 'face2face Intermediate • Unit 12 Review & End of Course Review (pp. 98-99)',
    'Consolidate core B1 accuracy and fluency across tenses, conditionals, passives, modals, and collocations',
    'End of Course Review: integrated B1 grammar & collocation check (Present Perfect Simple vs. Continuous, passive, mustn\'t vs. don\'t have to, wishes, conditionals, make/do, travel/get/go on)',
    [['Self-correcting high-frequency B1 traps (Present Perfect for/since, mustn\'t vs. don\'t have to, passive)', 'review'], ['Consolidating core collocation sets (make/do, travel/get/go on, opposite prefixes)', 'review'], ['Sustaining fluent B1 speaking turns about past experiences, wishes, and hypothetical choices', 'reinforce']],
    'Upper Intermediate B2 structures (face2face Upper Intermediate)',
    ['mustn\'t vs. don\'t have to', 'for vs. since', 'I wish + Past Simple', 'make vs. do', 'travel / get / go on', 'opposite prefixes', 'things in the kitchen', 'character adjectives', 'computer verbs', 'health problems']]
];

const F2F_INT_VOCAB_RULES = {
  'F2F_INT-U01A-1': [
    {
      title: 'Weekend activities (V1.1)',
      categories: [
        'Social & going out: visit relatives, go clubbing, meet up with friends, go to exhibitions, have people round for dinner',
        'At home & personal time: have a lie-in, do some gardening, have a quiet night in, tidy up the house/flat, do some exercise, chat to people online, go for a walk/run'
      ],
      tips: [
        'have a lie-in = stay in bed longer than usual in the morning; go clubbing = go to clubs for music and dancing',
        'tidy up = put things back in their usual places; chat to someone online = message on the Internet',
        'chat / have a chat also means talk to someone in a friendly, informal way'
      ]
    }
  ],
  'F2F_INT-U01B-1': [
    {
      title: 'Likes and dislikes (V1.2)',
      categories: [
        'Like: I really love..., I\'m really/very/quite interested in..., I enjoy..., I\'m really/very/quite keen on..., I think... is/are great/brilliant/wonderful',
        'OK / neutral: I think... is/are all right, I don\'t mind...',
        'Dislike: I really hate..., I don\'t like... at all, I can\'t stand..., I can\'t bear..., I\'m not very keen on..., ... really get(s) on my nerves, ... drive(s) me crazy, ... is/are really boring/annoying'
      ],
      tips: [
        'I can\'t stand and I can\'t bear both mean I hate; great, brilliant and wonderful all mean very good',
        'Follow likes/dislikes phrases with a pronoun, noun or verb+ing (e.g. Waiting in queues drives me crazy)'
      ]
    },
    {
      title: 'Positive and negative word pairs (G1.2)',
      categories: [
        'Opposites: love/hate, always/never, usually/hardly ever, everyone/no one, all/none, both/neither'
      ],
      tips: [
        'Use plural verbs with both (Both of my brothers have...) and singular verbs with neither (Neither of them switches...)',
        'Avoid double negatives (I didn\'t talk to anyone, not no one); do not say don\'t sometimes, don\'t hardly ever or don\'t never'
      ]
    }
  ],
  'F2F_INT-U01C-1': [
    {
      title: 'Adjectives to describe feelings: -ed vs -ing (V1.3)',
      categories: [
        'Positive feelings: relaxed, pleased, calm, satisfied, glad',
        'Negative / worried feelings: nervous, embarrassed, annoyed, fed up, disappointed, stressed, upset, scared, confused, shocked, frustrated, concerned'
      ],
      tips: [
        'Use -ed adjectives to describe how people feel (I was very disappointed)',
        'Use -ing adjectives to describe the thing, situation, place or person causing the feeling (My exam results were disappointing)'
      ]
    },
    {
      title: 'Prepositions with adjectives (V1.4)',
      categories: [
        '+ at: good at, bad at, annoyed at (with, by)',
        '+ with: happy with (about), fed up with, pleased with (by), bored with (by), satisfied with (by), angry with (at) someone',
        '+ about: nervous about, worried about, upset about (by), concerned about (by), angry about (at) something',
        '+ by / of / in / on: surprised by (at), embarrassed by (about), scared/frightened of (by), interested in, keen on'
      ],
      tips: [
        'After prepositions, always use a noun, a pronoun or verb+ing (e.g. fed up with working so hard)',
        'Distinguish angry about (at) something vs angry with (at) someone'
      ]
    }
  ],
  'F2F_INT-U01D-1': [
    {
      title: 'Question tags and polite corrections (RW1.1)',
      categories: [
        'Positive statement + negative tag: Jack\'s vegetarian, isn\'t he?',
        'Negative statement + positive tag: You haven\'t been to China, have you?',
        'Polite correction: No, he isn\'t, actually. (+ extra information)'
      ],
      tips: [
        'Use pronouns only in tags, matching the auxiliary (use don\'t/doesn\'t/didn\'t for Present/Past Simple positives)',
        'Say aren\'t I? (not amn\'t I?) and always put a comma before a question tag'
      ]
    }
  ],
  'F2F_INT-U02A-1': [
    {
      title: 'Work collocations (V2.1)',
      categories: [
        'Heavy workload: take work home, work long hours, work overtime, be a workaholic, meet deadlines, be under pressure at work, spend a lot of time at work',
        'Balance & conditions: have time to relax, take time off work, have good working conditions'
      ],
      tips: [
        'overtime = extra time after usual working hours; a deadline = the time when work must be finished',
        'You can also say hit deadlines instead of meet deadlines (She always hits her deadlines)',
        'working conditions = factors affecting job quality (hours, workplace, holidays, sick pay)'
      ]
    }
  ],
  'F2F_INT-U02B-1': [
    {
      title: 'Food, kitchen items and ways of cooking (V2.2)',
      categories: [
        'Food: carrots, beef, lamb, an aubergine [US: eggplant], beans, courgettes [US: zucchinis], broccoli',
        'Dry/oven heat: roast (meat/potatoes in oven), bake (bread/cakes in oven), grill (under a grill), fry (in a frying pan)',
        'Water/quick heat: boil (in boiling water), steam (with steam), heat up (reheat cooked food), microwave (in a microwave oven)'
      ],
      tips: [
        'broccoli, beef (cow meat) and lamb (young sheep meat) are uncountable nouns (some broccoli, not a broccoli)',
        'roast is also an adjective (roast chicken, roast potatoes); you can also stir-fry food in a wok'
      ]
    },
    {
      title: 'Common state verbs (G2.2)',
      categories: [
        'be/have: be, have (got), own, belong',
        'think/know: think, know, believe, understand, remember, forget, mean',
        'like/hate: like, love, hate, prefer, want',
        'senses & other: see, hear, taste, smell, touch; hope, seem, need, cost, agree, weigh, contain'
      ],
      tips: [
        'State verbs are not normally used in continuous forms; use can with sense verbs for now (I can hear a noise)',
        'Some verbs can be both activity and state (I\'m having dinner vs They have two dogs; thinking about vs think that)'
      ]
    }
  ],
  'F2F_INT-U02C-1': [
    {
      title: 'Sleep collocations (V2.3)',
      categories: [
        'Falling/being asleep: fall asleep (be asleep), get to sleep, get back to sleep, be fast asleep, take/have a nap, doze off',
        'Sleep problems & states: wake up, be wide awake, snore, have insomnia, not sleep a wink, have a dream, have nightmares, be a light/heavy sleeper'
      ],
      tips: [
        'get to sleep implies starting to sleep with some difficulty; doze off = fall asleep slowly or unintentionally',
        'not sleep a wink (informal) = not sleep at all; both take a nap and have a nap are used'
      ]
    },
    {
      title: 'Gradable vs strong adjectives and adverbs (V2.4)',
      categories: [
        'Gradable -> strong pairs: tired -> exhausted/shattered, bad -> terrible/awful, good -> fantastic, big -> huge/enormous, small -> tiny, difficult -> impossible, frightened -> terrified, surprised -> amazed',
        'More pairs: tasty -> delicious, cold -> freezing, hot -> boiling, beautiful -> gorgeous, interested -> fascinated, angry -> furious, happy -> delighted, dirty -> filthy',
        'Adverbs: very/incredibly/extremely/fairly + gradable only; absolutely + strong only; really + both'
      ],
      tips: [
        'Strong adjectives already include the meaning of very (exhausted = very tired), so never say very exhausted or absolutely frightened',
        'Strong adjectives meaning very good: amazing, brilliant, excellent, fabulous, fantastic, incredible, marvellous, superb, terrific, wonderful'
      ]
    }
  ],
  'F2F_INT-U02D-1': [
    {
      title: 'Showing concern, giving and responding to advice (RW2.1)',
      categories: [
        'Showing concern: Oh dear, what\'s the matter?, Oh, I\'m sorry to hear that, I can see why you\'re upset, Yes, I see what you mean, Oh, how awful!, Oh dear, what a shame',
        'Giving advice: Have you tried + -ing?, Well, maybe you should..., Why don\'t you...?, I\'d..., Maybe you ought to...',
        'Responding: Well, it\'s worth a try I guess, I might try that, I\'ve tried that, but..., Yes, you could be right, Yes, that\'s a good idea'
      ],
      tips: [
        'Use verb+ing after Have you tried... (Have you tried talking to him?)',
        'Use the bare infinitive after you should, Why don\'t you, I\'d (= I would) and you ought to; ask with What (do you think I) should do?'
      ]
    }
  ],
  'F2F_INT-U03A-1': [
    {
      title: 'Travel phrasal verbs (V3.1)',
      categories: [
        'Departing & arriving: set off, see sb off, pick sb up, get around, get back (to/from), check into / check out of',
        'Experiences & problems: bring sth back (from), deal with sth, put up with sth, look forward to sth'
      ],
      tips: [
        'You can shorten check into/out of a hotel to check in / check out',
        'Use verb+ing after look forward to (I\'m looking forward to seeing you)',
        'Say get (back) home (not get back to/from home)'
      ]
    }
  ],
  'F2F_INT-U03B-1': [
    {
      title: 'Phrases with travel, get and go on (V3.2)',
      categories: [
        'travel: travel independently, travel first/economy class, travel light, travel on your own',
        'get: get into/out of a car, get on/off a bus/plane/train/bike/motorbike, get back from somewhere, get here/there by (10.30), get a taxi home/to work',
        'go on: go on a trip, go on a guided tour, go on a journey, go on a cruise, go on a package holiday'
      ],
      tips: [
        'travel is usually a verb; for a noun, use journey or trip (How was your trip?, not How was your travel?)',
        'travel light = travel with very little luggage; by + time means at or before that time (by 2.30 = at 2.30 or earlier)',
        'get has many meanings (get back = arrive back; get a taxi = take a taxi); use into/out of for cars, on/off for buses/planes/trains/bikes'
      ]
    }
  ],
  'F2F_INT-U03C-1': [
    {
      title: 'Suffixes for nouns and adjectives (V3.3)',
      categories: [
        'Adjective -> Noun: -y (difficulty, honesty, modesty), -ce (patience, confidence, importance), -ness (kindness, sadness, laziness), -ity (popularity, activity, possibility)',
        'Noun -> Adjective: -ous (dangerous, adventurous, famous), -able (comfortable, knowledgeable, fashionable), -al (natural, traditional, musical), -y (touristy, healthy, noisy)'
      ],
      tips: [
        'Watch spelling changes when stems end in -t, -y or -e: patient -> patience, lazy -> laziness, nature -> natural, possible -> possibility'
      ]
    }
  ],
  'F2F_INT-U03D-1': [
    {
      title: 'Asking for and making recommendations (RW3.1)',
      categories: [
        'Asking: Do you know any good places to...?, What\'s the best way to...?, Is there anything else worth visiting?, What about...?, Have you got any other tips?',
        'Recommending: It\'s probably best to..., I\'d recommend..., You should definitely see..., That\'s well worth seeing, You really must go to...',
        'Not recommending: Don\'t bother going to..., It isn\'t really worth visiting, Don\'t..., I wouldn\'t...',
        'Responding: That\'s good to know, That sounds good, Thanks, that\'s really useful, Yes, I\'ve heard that before'
      ],
      tips: [
        'Use verb+ing after It\'s (well/not) worth... and Don\'t bother... (Don\'t bother going to the museums)',
        'Use the bare infinitive after I\'d / I wouldn\'t (I\'d recommend..., I wouldn\'t eat...)'
      ]
    }
  ],
  'F2F_INT-U04A-1': [
    {
      title: 'Music collocations (V4.1)',
      categories: [
        'Live performance: do/play a concert/gig, go to a concert/gig/festival, be/go on tour, see someone play live, be/go onstage',
        'Recordings & media: appear on TV, release a new album/CD, have a hit single, have an album/CD in the charts'
      ],
      tips: [
        'a gig (informal) = a rock/pop/jazz concert; a venue = a place where bands or singers play concerts',
        'tour can also be used as a verb (My favourite band are touring at the moment)',
        'live (/laɪv/) also describes TV programmes or sports events shown as they happen'
      ]
    }
  ],
  'F2F_INT-U04B-1': [
    {
      title: 'Character adjectives (V4.2)',
      categories: [
        'Strengths & drive: adventurous, talented, brave, determined, ambitious, confident, independent, organised, practical, reliable, responsible',
        'Interpersonal traits: sensible (good judgement), sensitive (understands feelings), generous (gives freely) vs mean (dislikes spending/giving), stubborn (won\'t change mind)'
      ],
      tips: [
        'Distinguish sensible (makes good decisions based on reason) from sensitive (understands and cares about others\' feelings)',
        'mean is the opposite of generous when talking about money and giving'
      ]
    }
  ],
  'F2F_INT-U04C-1': [
    {
      title: 'Guessing meaning from context (V4.3)',
      categories: [
        '3-step strategy: (a) identify part of speech (noun/verb/adjective), (b) use the rest of the sentence and story, (c) spot cognates in other languages',
        'Health & nature words: nouns (remedy, battle, leaf/leaves, scar, recovery, pillow, sap, mixture), verbs (treat, heal, cure, beat), adjectives (remarkable, effective)'
      ],
      tips: [
        'Watch out for false friends between languages (e.g. Spanish sensible = English sensitive, not sensible)',
        'Note irregular plural leaf -> leaves and uncountable noun sap (liquid inside plants/trees)'
      ]
    }
  ],
  'F2F_INT-U04D-1': [
    {
      title: 'Adjectives to describe behaviour (V4.4)',
      categories: [
        'Positive: hard-working, loyal, enthusiastic, considerate, helpful, well-behaved',
        'Negative: violent, arrogant, rude, loud, selfish, aggressive, stupid, spoilt, offensive, moody, bad-tempered'
      ],
      tips: [
        'Word family: well-behaved (adjective), behave (verb), behaviour (uncountable noun)',
        'spoilt is often used for children who behave badly because they always get what they want'
      ]
    },
    {
      title: 'Softening opinions and making generalisations (RW4.1)',
      categories: [
        'Softeners: tend to + inf, can be/get quite/rather/a bit + adj (at times), not very + positive adjective',
        'Generalisations: Generally speaking,..., On the whole,..., You get a few who...'
      ],
      tips: [
        'Use not very + positive adjective to criticise politely (not very polite = rude; not very intelligent = stupid)',
        'Put Generally speaking and On the whole at the beginning of a sentence'
      ]
    }
  ],
  'F2F_INT-U05A-1': [
    {
      title: 'Homes: types, features and location (V5.1)',
      categories: [
        'Types & features: terraced/detached/semi-detached house, cottage, garage, basement (for living/working), cellar (for storage), en suite bathroom, fitted kitchen',
        'Location: with a nice view, in the country, in the suburbs, in a good/bad/rough neighbourhood, on the ground/first/top floor, within walking distance of the shops'
      ],
      tips: [
        'Say a three-storey building, but live on the first floor (not the first storey)',
        'UK ground floor = US first floor; UK first floor = US second floor',
        'A rough neighbourhood has a lot of crime/violence; suburbs are residential areas outside the city centre'
      ]
    }
  ],
  'F2F_INT-U05B-1': [
    {
      title: 'Household phrasal verbs (V5.2)',
      categories: [
        'Organising & tidying: clear sth out, sort sth out, tidy (sth) up, put sth away, go through sth',
        'Removing & disposing: give sth away, throw sth away / throw sth out, take sth out'
      ],
      tips: [
        'throw sth away and throw sth out mean the same thing (put unwanted items in the rubbish bin)',
        'put sth away = return to its usual storage place; clear sth out = empty and get rid of unwanted things',
        'go through sth = examine things carefully to find something or decide what to keep'
      ]
    }
  ],
  'F2F_INT-U05C-1': [
    {
      title: 'Verb patterns (1) (V5.3)',
      categories: [
        '+ verb+ing: keep, don\'t mind, enjoy, finish (+ dual: begin, start, continue, like, love, hate, prefer)',
        '+ to-infinitive: need, seem, try, want, decide, would like, plan, forget, learn (+ dual verbs above)',
        '+ bare infinitive: would, can, could, will, must, should, would rather',
        '+ object + to-infinitive: pay, ask, tell, help, want, would like, allow, teach',
        '+ object + bare infinitive: make, let, help'
      ],
      tips: [
        'let sb do sth = allow sb to do sth; help works with or without to (help sb (to) do)',
        'begin, start, continue, like, love, hate and prefer take either -ing or to-infinitive with the same meaning',
        'In UK English like/love/hate + -ing is more common; in US English to-infinitive is more common'
      ]
    }
  ],
  'F2F_INT-U05D-1': [
    {
      title: 'Materials and explaining what you need (V5.4, RW5.1)',
      categories: [
        'Materials: metal, plastic, paper, wool, steel, cardboard, wood, tin, rubber, glass, cotton, leather',
        'Signalling & function: I\'ve forgotten what it\'s called, I don\'t know the word for it, It\'s a thing/stuff for + -ing, You use it/them to + inf',
        'Appearance & checking: It\'s a type of..., They\'re made of..., They\'ve got..., It looks like..., Do you mean one of these?, Is this what you\'re looking for?'
      ],
      tips: [
        'Use stuff for uncountable substances when you do not know the name (It\'s stuff for getting marks off clothes)',
        'Use verb+ing after It\'s a thing for / It\'s stuff for, and to-infinitive after You use it/them'
      ]
    }
  ],
  'F2F_INT-U06A-1': [
    {
      title: 'make vs do collocations (V6.1)',
      categories: [
        'make: a decision, a mistake, money, friends, a noise, dinner, a cake, an excuse, sb laugh/cry, up your mind, progress, a mess of sth, an appointment',
        'do: the cleaning, a course, homework, nothing, exercise, the washing-up, the shopping, some work, the washing, a degree, an exam, the housework, sb a favour'
      ],
      tips: [
        'Use make for food (make breakfast/dinner/a cake) and decisions/results (make up your mind = decide; make a mess of sth = do badly)',
        'Use do for study words (do homework/a degree/an exam) and household chores (do the cleaning/washing-up/housework)',
        'UK do the washing-up = US do the dishes'
      ]
    }
  ],
  'F2F_INT-U06B-1': [
    {
      title: 'Reflexive pronouns (V6.2)',
      categories: [
        'Singular: I -> myself, you -> yourself, he -> himself, she -> herself, it -> itself',
        'Plural: we -> ourselves, you -> yourselves, they -> themselves',
        'Uses: same subject & object (look after themselves), alone (by myself / on my own), emphasis (make decisions themselves)'
      ],
      tips: [
        'Some verbs reflexive in other languages are NOT reflexive in English: meet, relax, feel',
        'by myself/yourself = on my/your own (alone)',
        'Distinguish themselves (each looks at own reflection) from each other (A looks at B and B looks at A)'
      ]
    }
  ],
  'F2F_INT-U06C-1': [
    {
      title: 'Synonyms and register nuances (V6.3)',
      categories: [
        'Adjectives: satisfied/content, lucky/fortunate, sure/certain, concerned/worried, frightened/scared, nice/pleasant, enormous/huge, pleased/glad, wonderful/brilliant, terrible/awful',
        'Verbs & phrases: choose/pick, behave/act, notice/spot, deal with/cope with, show/reveal, make a decision/make up your mind, try to do/have a go at doing, talk to/chat to, by chance/accidentally, attitude/approach'
      ],
      tips: [
        'Use synonyms to avoid repeating words in speaking and writing',
        'Watch small differences in register or nuance (e.g. chat to someone is more informal than talk to someone)'
      ]
    }
  ],
  'F2F_INT-U06D-1': [
    {
      title: 'Discussion language (RW6.1)',
      categories: [
        'Inviting & asking to speak: What\'s your opinion?, What do you think?, You had something you wanted to say; Sorry, do you mind if I interrupt?, Can I just say something / make a point here?',
        'Agreeing & disagreeing: Yes, absolutely, Yes, I\'d agree with that, That may be true, but what about...?; That\'s not true, actually, Well, I\'m not sure about that / I\'m not sure I agree, actually',
        'Managing interruptions: Sure, go ahead, Yes, of course vs Can I just finish what I was saying?, If I could just finish making this point'
      ],
      tips: [
        'Use actually or Well, I\'m not sure... to soften disagreement politely in group discussions'
      ]
    }
  ],
  'F2F_INT-U07A-1': [
    {
      title: 'Computer vocabulary (V7.1, V7.2)',
      categories: [
        'Hardware: printer, mouse, monitor, scanner, keyboard, screen, speakers, memory stick',
        'Actions & files: delete, create a folder, forward/reply to an email, make a back-up copy, log on/off, click on an icon/link, download software, attachment, password, broadband'
      ],
      tips: [
        'The opposite of log on is log off; broadband is called ADSL in US English',
        'You can say the Net or the Web instead of the Internet'
      ]
    },
    {
      title: 'Ability phrases and verb patterns (G7.1)',
      categories: [
        '+ bare infinitive: can, could, be able to',
        '+ to-infinitive: manage, know how, have no idea how, haven\'t got a clue how, find sth easy/difficult',
        '+ verb+ing (or noun/pronoun): be quite/very/really good at, be useless/no good at'
      ],
      tips: [
        'Use manage to for something you succeed in doing even though it is difficult',
        'Expand with be brilliant/great/excellent/not bad at vs hopeless/bad/terrible/awful/rubbish at (+ -ing, noun or pronoun)'
      ]
    }
  ],
  'F2F_INT-U07B-1': [
    {
      title: 'Electrical equipment (V7.3)',
      categories: [
        'Home appliances & systems: a dishwasher, a washing machine, air conditioning, central heating',
        'Personal & tech devices: a hand-held computer, a GPS/sat nav, a hair dryer, hair straighteners, a webcam, a hands-free phone, an MP3 player, a DVD recorder'
      ],
      tips: [
        'air conditioning and central heating are uncountable (no a/an); hair straighteners is plural'
      ]
    }
  ],
  'F2F_INT-U07C-1': [
    {
      title: 'Use of articles: a/an, the, no article (V7.4)',
      categories: [
        'a / an: non-specific singular noun, jobs (a dancer), first mention (infected a computer)',
        'the: second/later mention, unique things (the Melissa virus), plural/state countries (the USA), superlatives (the worst)',
        'No article: most towns/cities/countries/continents, general plurals/uncountables (email systems), public places for their general purpose (sent to prison)'
      ],
      tips: [
        'Use the with public places (school, hospital, university, prison) when referring to the specific building, not its general purpose (He\'s gone to the hospital to visit his mother)'
      ]
    }
  ],
  'F2F_INT-U07D-1': [
    {
      title: 'Indirect question frames (RW7.1)',
      categories: [
        'Polite openers: Could you tell me...?, Do you know...?, Have you any idea...?, Can you tell me...?, Do you think...?',
        'Linkers: question word (where/what/who) OR if/whether for yes/no questions'
      ],
      tips: [
        'Use positive statement word order in the main clause (Do you know if we asked..., not if did we ask...)',
        'if and whether are interchangeable, except after Do you think...? where you use neither (Do you think he\'s changed it?)'
      ]
    }
  ],
  'F2F_INT-U08A-1': [
    {
      title: 'Weather and temperature scale (V8.1)',
      categories: [
        'Temperature scale: freezing < cold/chilly < cool < warm < hot < boiling',
        'Severe weather & rain/wind: storm, thunder and lightning (thunderstorm), gale, shower, hurricane/typhoon, tornado [US: twister], fog, humid, heat wave, flood'
      ],
      tips: [
        'Word families: storm -> stormy, fog -> foggy, humid -> humidity; flood is both a noun and a verb',
        'Fixed word order: always say thunder and lightning (not lightning and thunder)'
      ]
    }
  ],
  'F2F_INT-U08B-1': [
    {
      title: 'Containers and collocations (V8.2)',
      categories: [
        'Liquids: a bottle of (milk/beer/ketchup/oil/juice), a can of (beer/lemonade), a carton of (milk/juice/soup)',
        'Food & household: a tin of (tuna/soup/beans/biscuits/cat food), a jar of (honey/jam/marmalade), a packet of (biscuits/sweets/soup/tissues/crisps/butter), a bag of (sweets/potatoes/crisps), a box of (chocolates/tissues)'
      ],
      tips: [
        'Use a tin for food (a tin of tomatoes) and a can for drinks (a can of cola)',
        'marmalade is made from citrus fruit (oranges); jam is made from soft fruit (strawberries); UK crisps = US chips'
      ]
    },
    {
      title: 'Quantifiers: countable vs uncountable (G8.2)',
      categories: [
        'Plural countable only: not many, several, a few, too many',
        'Uncountable only: not much, a bit of, a little, too much',
        'Both: no / not any, hardly any, a lot of / lots of, loads of, plenty of, (not) enough, some/any'
      ],
      tips: [
        'not many, hardly any and not much have a negative meaning; several, a few, a bit of and a little have a positive meaning (several > a few)',
        'Avoid much/many in positive statements (use a lot of / lots of); use some in polite offers (Would you like some coffee?)'
      ]
    }
  ],
  'F2F_INT-U08C-1': [
    {
      title: 'Opposite prefixes: un-, dis-, im-, in-, ir- (V8.3)',
      categories: [
        'un-: unconscious, unusual, uncommon, unbelievable, unselfish, unreliable, unambitious, unhelpful',
        'dis-: disappear, dishonest, disorganised, disloyal, dissimilar',
        'im- / in- / ir-: impossible, impatient, impolite, immature; incorrect, inconsiderate, informal, insensitive; irresponsible, irregular'
      ],
      tips: [
        'These prefixes form opposites of both adjectives (dishonest) and verbs (undo, disappear)',
        'Spelling cues: adjectives starting with p usually take im- (impatient); adjectives starting with r usually take ir- (irresponsible)'
      ]
    },
    {
      title: 'Other prefixes and suffixes (V8.4)',
      categories: [
        'under- (not enough): underestimate, underpaid, undercharge, underuse',
        'over- (too much): over-optimistic, overpaid, oversleep, overcharge, overuse',
        're- (again): reattach, repaid, rewrite, recharge, remarry, replay, reuse',
        '-ful (with) vs -less (without): hopeful, painful, careful, successful, useful vs harmless, painless, sleepless, careless, useless'
      ],
      tips: [
        'The opposite of successful is unsuccessful (not successless)'
      ]
    }
  ],
  'F2F_INT-U08D-1': [
    {
      title: 'Warnings and advice (RW8.1)',
      categories: [
        'Asking: Could you give us some advice?, What should we do if...?, What do you think we should...?, Do you think it\'s a good idea to...?',
        'Advice: If I were you, I\'d..., It\'s a good idea to..., Don\'t forget to..., Make sure you..., You\'d better...',
        'Warnings: Watch out for..., Be careful when... / Be careful of..., Whatever you do, don\'t..., Don\'t..., or else...',
        'Responding: Yes, we will, That\'s a good idea, I hadn\'t thought of that, That\'s really useful/helpful, thanks'
      ],
      tips: [
        'Use bare infinitive after If I were you, I\'d and You\'d better (= You had better); use to-infinitive after It\'s a good idea and Don\'t forget',
        'Follow Whatever you do with an imperative (usually negative); Be careful also takes of + noun (Be careful of pickpockets)'
      ]
    }
  ],
  'F2F_INT-U09A-1': [
    {
      title: 'Health: people, places and conditions (V9.1)',
      categories: [
        'People: surgeon, specialist, GP (general practitioner)',
        'Places: operating theatre, A&E department, ward, surgery',
        'Conditions & items: asthma, allergy, migraine, infection, prescription'
      ],
      tips: [
        'Use the adjective allergic + to (My sister is allergic to eggs)',
        'In UK English, a surgery is a doctor\'s/dentist\'s office, and A&E = Accident & Emergency'
      ]
    }
  ],
  'F2F_INT-U09B-1': [
    {
      title: 'News collocations (V9.2)',
      categories: [
        'Work & protests: accept/reject an offer, take part in a demonstration, protest against sth, meet a target, call off a strike',
        'Research & health: discover sth new, carry out a survey, publish results/a report, suffer from an illness, take someone to hospital'
      ],
      tips: [
        'reject = not accept; call sth off = cancel something planned; carry out = do/conduct (a survey)',
        'Note fixed prepositions: suffer from an illness, take part in a demonstration, protest against sth'
      ]
    }
  ],
  'F2F_INT-U09C-1': [
    {
      title: 'Connecting words of contrast (V9.3)',
      categories: [
        '+ clause (same sentence): although, even though',
        '+ noun or verb+ing (same sentence): despite, in spite of',
        'Contrasting two sentences: However, ...'
      ],
      tips: [
        'even though is usually stronger than although; although, even though, despite and in spite of can go at the start or middle of a sentence',
        'Never use of after despite (despite having no qualifications, not despite of)',
        'Put However at the beginning of the second sentence, followed by a comma'
      ]
    }
  ],
  'F2F_INT-U09D-1': [
    {
      title: 'Health problems, symptoms and treatment (V9.4, RW9.1)',
      categories: [
        'Health problems: asthma, an allergy, hay fever, flu, a migraine, a virus, food poisoning, an infection',
        'Symptoms: a runny/blocked-up nose, a rash, wheezy, be sick / throw up, diarrhoea, a sore throat, sneeze, a temperature, a stomach ache',
        'Treatment: antibiotics (e.g. penicillin), painkillers (e.g. paracetamol), pills'
      ],
      tips: [
        'throw up is an informal synonym for be sick / vomit',
        'Use I keep + verb+ing and I can\'t stop + verb+ing for repeated unwanted symptoms (I keep waking up; I can\'t stop coughing)'
      ]
    }
  ],
  'F2F_INT-U10A-1': [
    {
      title: 'Contacting people (V10.1)',
      categories: [
        'Maintaining/losing contact: be in touch with sb, keep/stay in touch with sb, lose touch with sb',
        'Making contact: get in touch with sb, get back in touch with sb, get hold of sb (often with difficulty), let sb know sth'
      ],
      tips: [
        'You can replace touch with contact in be/keep/lose/get in touch with sb (still in contact with)',
        'get back in touch with sb = communicate again after a long time'
      ]
    }
  ],
  'F2F_INT-U10B-1': [
    {
      title: 'Describing people: appearance and age (V10.2)',
      categories: [
        'Hair & features: dyed/shoulder-length/straight/curly/wavy hair, hair in a ponytail, going bald, jewellery',
        'Clothes & patterns: striped tie, flowery dress, dark/light blue jacket',
        'Approximate age: in his/her teens, early twenties, mid-thirties, late forties'
      ],
      tips: [
        'Use with for physical features and accessories (the woman with long wavy hair and glasses), but in for clothes (the one in a blue suit)'
      ]
    }
  ],
  'F2F_INT-U10C-1': [
    {
      title: 'Phrasal verbs: 4 grammatical types (V10.3, V10.4)',
      categories: [
        'Type 1 (no object): fall out, split up, go up',
        'Type 2 (inseparable, object after): get over sth, come across sth',
        'Type 3 (separable, pronoun MUST go in middle): look sth up, put sth off, point sth out',
        'Type 4 (3-word, object always after): get out of sth, come up with sth, fall out with sb, split up with sb'
      ],
      tips: [
        'With Type 3 separable verbs, a noun can go in the middle or after (look up figures / look figures up), but a pronoun MUST go in the middle (look them up)',
        'Adding a preposition to some Type 1 verbs makes them Type 4 (fall out -> fall out with sb; split up -> split up with sb)'
      ]
    }
  ],
  'F2F_INT-U10D-1': [
    {
      title: 'Asking for, giving and refusing permission (RW10.1)',
      categories: [
        'Asking (+ inf): Can/Could/May I...?, Do you think I could...?',
        'Asking (+ Present/Past Simple): Is it OK / all right if I...?, Do you mind if I...? (+ Present Simple); Would you mind if I...? (+ Past Simple, very polite)',
        'Giving vs refusing: Yes, of course, Sure, go ahead, Help yourself, No, not at all (for Do/Would you mind?) vs Sorry/Actually, ... (+ reason)'
      ],
      tips: [
        'Reply No, not at all (meaning "no problem") to give permission for Do/Would you mind if I...?',
        'Avoid saying bare "No" to refuse; start with Sorry,... or Actually,... and give a reason'
      ]
    }
  ],
  'F2F_INT-U11A-1': [
    {
      title: 'Workplace tasks and roles (V11.1)',
      categories: [
        'Management & organisation: have a lot of responsibility, run a department, be responsible for the finances, be in charge of a company/team, organise conferences, arrange meetings',
        'Hours & daily work: work unsocial hours, do/work overtime, work shifts (morning/night shift), sort out people\'s problems, deal with customers/clients, go for an audition'
      ],
      tips: [
        'Both do overtime and work overtime are correct',
        'run a department = organise/control it; be in charge of sth = be responsible for a group or activity',
        'an audition = a short performance to try to get an acting/singing job'
      ]
    }
  ],
  'F2F_INT-U11B-1': [
    {
      title: 'Adjectives to describe jobs (V11.2)',
      categories: [
        'Positive / engaging: rewarding, challenging, glamorous, well-paid',
        'Negative / tough: demanding, stressful, repetitive, dull, lonely, badly-paid',
        'Contract & hours: full-time, part-time, permanent, temporary'
      ],
      tips: [
        'full-time and part-time also work as adverbs after work (I work full-time / I work part-time)',
        'challenging = difficult in an enjoyable way; demanding = needs a lot of time and energy'
      ]
    }
  ],
  'F2F_INT-U11C-1': [
    {
      title: 'Reporting verbs and verb patterns (V11.3, V11.4)',
      categories: [
        '+ object + (not) to-infinitive: invite, remind, warn',
        '+ (not) to-infinitive: offer, refuse, promise, agree, threaten',
        '+ verb+ing: admit, suggest'
      ],
      tips: [
        'promise, agree, admit and suggest can also take a that-clause (Dom admitted that he was in love)',
        'warn is frequently used in the negative (warn sb not to do sth); report the core idea rather than every exact word'
      ]
    }
  ],
  'F2F_INT-U11D-1': [
    {
      title: 'Checking information (RW11.1)',
      categories: [
        'Asking to repeat: Sorry, what did you say... was again?, Sorry, I didn\'t get all of that, Could you say it again, please?, Sorry, I didn\'t quite catch that, Can you give it to me again, please?',
        'Confirming details: Is that (Kramer) with a (K)?, Do you mean...?, Is that spelt...?, Are you talking about...?'
      ],
      tips: [
        'You can say either I didn\'t quite catch that or I didn\'t quite get that'
      ]
    }
  ],
  'F2F_INT-U12A-1': [
    {
      title: 'Informal words and phrases (V12.1)',
      categories: [
        '+ verb+ing: fancy (doing sth), (not) feel up to (doing sth), have a go at (doing sth), be sick of (doing sth)',
        'Other patterns: can\'t be bothered (to do sth), be (really) into sth, could do with (sth), (not) be up to sb',
        'Standalone / opinion: be (completely) broke, hang around, reckon (= think), be off (= leave)'
      ],
      tips: [
        'be off to + place means be going to a place (I\'m off to Brazil next month)',
        'be sick of = be fed up with; have a go at = try something new; be completely broke = have no money'
      ]
    }
  ],
  'F2F_INT-U12B-1': [
    {
      title: 'Phrases with get (V12.2)',
      categories: [
        'get = receive/obtain: get sth to eat/drink, get a job, get a message, get a present, get a phone call',
        'get = become: get lost, get depressed/angry, get fed up with sth, get better/worse at sth, get older',
        'get = travel/arrive: get home, get here/there, get around, get back from somewhere, get to work',
        'Other phrases: get on well with sb, get to know sb, get in touch with sb, get rid of sth, get into trouble'
      ],
      tips: [
        'get + adjective works with many feelings/states (get upset, get tired, get annoyed, get excited)',
        'get can also mean buy (Could you get me some bread from the shops?)'
      ]
    }
  ],
  'F2F_INT-U12C-1': [
    {
      title: 'Word families: verb -> noun -> adjective (V12.3, V12.4)',
      categories: [
        'Noun suffixes (-ment, -ion, -ence, -ation): disappointment, enjoyment, entertainment, employment, embarrassment; protection, attraction, creation, pollution, prediction, confusion; preference, dependence; relaxation, reservation',
        'Adjective suffixes (-ed/-ing, -able, -ive, -ful/-less): disappointed/disappointing, relaxed/relaxing, embarrassed/embarrassing, confused/confusing; enjoyable, preferable, employable, dependable, predictable; protective, attractive, creative; careful/careless, harmful/harmless'
      ],
      tips: [
        'Sometimes the verb and noun are identical (care -> care, harm -> harm)',
        '-able often means "can be" (enjoyable = can be enjoyed; dependable = you can depend on them)',
        '-ful means "with" and -less means "without" (careful vs careless, harmful vs harmless)'
      ]
    }
  ]
};

function seedCurriculumF2FInt(dbArg) {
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
    F2F_INT_RAW,
    F2F_INT_VOCAB_RULES,
    'F2F_INT',
    'face2face Intermediate'
  );

  let seq = 1;
  db.exec('BEGIN');
  try {
    for (const row of expandedRows) {
      const [id, cefr, sourceRef, goal, coreFocus, subPieces, outOfScope, vocab] = row;
      const vocabSetId = `VOC_${id.replace(/-/g, '_')}`;
      upsertStmt.run(
        id,
        'F2F_INT',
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
    F2F_INT: expandedRows.length
  };
}

if (require.main === module) {
  const result = seedCurriculumF2FInt(initDatabase());
  console.log(`Seed completado: ${result.total} hitos atómicos cargados/actualizados (F2F_INT: ${result.F2F_INT}).`);
}

module.exports = { seedCurriculumF2FInt, F2F_INT_RAW, F2F_INT_VOCAB_RULES };
