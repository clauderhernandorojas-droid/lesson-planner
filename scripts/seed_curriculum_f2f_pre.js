/**
 * Seed del Catálogo Maestro de 48 Hitos Atómicos — face2face Pre-intermediate (F2F_PRE)
 * 12 Unidades × 4 Hitos por Unidad (A, B, C, D Real World; U12D = End of Course Review)
 * sequence_order: 1..48 | book_code: "F2F_PRE" | cefr_level: "A2"
 * Diseñado para coexistir con F2F_INT, F2F_UPP y F2F_ADV sin borrar ni alterar otros libros.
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

const F2F_PRE_RAW = [
  // ============================================================
  // UNIT 1: Work, rest and play (pp. 4–11)
  // ============================================================
  ['F2F_PRE-U01A-1', 'A2', 'face2face Pre-intermediate • Unit 1A (pp. 4-5)',
    'Ask and answer everyday life-story questions accurately across core present, past, and future verb forms',
    'Review of verb forms and questions (Present Simple, Past Simple, Present Continuous, be going to, can, have got, be)',
    [['Question word + auxiliary + subject + verb order for Present/Past Simple and Present Continuous', 'review'], ['Choosing accurate question words (How often, How long, How far, What kind of, Whose)', 'introduce'], ['Forming questions with be, have got, and be going to without do/does/did', 'reinforce']],
    'Subject questions without auxiliaries (1B)',
    ['Who...?', 'When...?', 'Where...?', 'Why...?', 'Which...?', 'What...?', 'How...?', 'How many...?', 'How much...?', 'How long...?', 'How old...?', 'How often...?', 'Whose...?', 'What kind of...?', 'How far...?', 'get married']],

  ['F2F_PRE-U01B-1', 'A2', 'face2face Pre-intermediate • Unit 1B (pp. 6-7)',
    'Talk about jobs, commuting routines, and ask subject vs. object questions naturally',
    'Subject questions (Who/What/Which + verb without do/does/did) vs. non-subject questions and work prepositions',
    [['Subject questions using positive word order (Who lives in Paris?, Who made the programme?)', 'introduce'], ['Contrasting subject questions with object questions (Where does she live?, What did he make?)', 'introduce'], ['Using work prepositions accurately (work for a company, as a journalist, in an office, with people)', 'reinforce']],
    'Free time collocations and frequency adverbs (1C)',
    ['work for a newspaper', 'work for a multinational company', 'work for a charity', 'work for yourself', 'work as a journalist', 'work as a receptionist', 'work as an accountant', 'work as an editor', 'work in a restaurant', 'work in a department store', 'work in an office', 'work at home', 'work with children', 'work with old people', 'work with teenagers', 'work with unemployed people', 'commute', 'traffic jam']],

  ['F2F_PRE-U01C-1', 'A2', 'face2face Pre-intermediate • Unit 1C (pp. 8-9)',
    'Describe free-time habits and how often you do leisure activities using natural verb collocations',
    'Free time activities (do, play, go, go to) and frequency adverbs/expressions (normally, twice a week, once every two months)',
    [['Choosing do, play, go, and go to accurately with leisure activities', 'review'], ['Placing frequency adverbs before main verbs / after be and frequency expressions at sentence end', 'introduce'], ['Asking and answering How often...? with once/twice/a couple of times', 'reinforce']],
    'Finding things in common with So do I / Neither do I (1D)',
    ['do yoga', 'do sport', 'do some gardening', 'do exercise', 'play tennis', 'play computer games', 'go clubbing', 'go running', 'go cycling', 'go to concerts', 'go to the gym', 'normally', 'once a year', 'twice a week', 'three times a month', 'once every two months', 'every weekend', 'a couple of weeks']],

  ['F2F_PRE-U01D-1', 'A2', 'face2face Pre-intermediate • Unit 1D Real World (pp. 10-11)',
    'Find things in common when meeting new people using natural positive and negative agreement frames',
    'Real World: Finding things in common (So do/am/did I, Neither do/am/did I, Oh, I do/don\'t, Me too, Me neither)',
    [['Agreeing with positive statements (So do I, So am I, So did I, Me too)', 'introduce'], ['Agreeing with negative statements (Neither do I, Neither am I, Neither did I, Me neither)', 'introduce'], ['Showing friendly contrast when you differ (Oh, I don\'t; Really? I do)', 'reinforce']],
    'Past Simple irregular verbs and past time phrases (Unit 2A)',
    ['So do I', 'So am I', 'So did I', 'So have I', 'Neither do I', 'Neither am I', 'Neither did I', 'Neither have I', 'Me too', 'Me neither', 'Oh, I don\'t', 'Oh, I do', 'Oh, I\'m not', 'Really? I did']],

  // ============================================================
  // UNIT 2: Beginnings (pp. 12–19)
  // ============================================================
  ['F2F_PRE-U02A-1', 'A2', 'face2face Pre-intermediate • Unit 2A (pp. 12-13)',
    'Tell the story of how a business or personal journey began using Past Simple and past time phrases',
    'Past Simple (regular/irregular positive, negative, questions, and was/were) + ago, last, in, on, yesterday',
    [['Past Simple positive, negative (didn\'t + inf), and question forms across regular/irregular verbs and be', 'review'], ['Using ago, last (no preposition), in (years/months/decades), and on (days) accurately', 'introduce'], ['Sequencing key milestones in a short biography or startup story', 'reinforce']],
    'Past Continuous for background actions in stories (2B)',
    ['six months ago', 'last night', 'last Friday', 'last weekend', 'last week', 'last month', 'last summer', 'last year', 'last century', 'yesterday morning', 'yesterday afternoon', 'yesterday evening', 'in 1955', 'in July', 'in the sixties', 'in the nineteenth century', 'start a business', 'open a restaurant']],

  ['F2F_PRE-U02B-1', 'A2', 'face2face Pre-intermediate • Unit 2B (pp. 14-15)',
    'Describe how people first met and what was happening in the background of past events',
    'Past Continuous (was/were + -ing: positive, negative, questions) contrasted with Past Simple + relationships vocabulary',
    [['Past Continuous for actions in progress at a specific past time or interrupted by Past Simple', 'introduce'], ['Forming Past Continuous questions and weak pronunciation of was /wəz/ and were /wə/', 'introduce'], ['Using relationship milestones (ask sb out, go on a date, fall in love, get engaged, break up)', 'reinforce']],
    'Connecting words in stories (2C) and small talk (2D)',
    ['meet someone for the first time', 'ask someone out', 'go on a date', 'go out with someone', 'fall in love with someone', 'get engaged to someone', 'get married to someone', 'break up with someone', 'ask someone to marry you', 'get divorced']],

  ['F2F_PRE-U02C-1', 'A2', 'face2face Pre-intermediate • Unit 2C (pp. 16-17)',
    'Retell a short story smoothly by connecting reasons, consequences, and simultaneous actions',
    'Connecting words (1): because (reason), so (consequence), until (time limit), when and while (simultaneous/interrupted actions)',
    [['Contrasting because (cause) with so (result) clearly in narrative sentences', 'introduce'], ['Using until to mark when an action stops and while/when for overlapping past actions', 'introduce'], ['Retelling a classic or personal anecdote with clear cause-and-time links', 'reinforce']],
    'Starting and ending everyday conversations (2D)',
    ['because', 'so', 'until', 'while', 'when', 'at the same time', 'the next evening', 'get ready for bed']],

  ['F2F_PRE-U02D-1', 'A2', 'face2face Pre-intermediate • Unit 2D Real World (pp. 18-19)',
    'Start small talk with people you do not know well and end conversations politely',
    'Real World: Starting and ending conversations (Excuse me, is anyone sitting here?, Nice meeting you, I\'d better be going, See you around)',
    [['Opening natural small talk at parties, events, or while waiting', 'introduce'], ['Keeping brief polite exchanges flowing with simple follow-up questions', 'introduce'], ['Signalling the end of a conversation politely and saying goodbye warmly', 'reinforce']],
    'have to / had to and employment vocabulary (Unit 3A)',
    ['Excuse me, is anyone sitting here?', 'How do you know...?', 'Nice to meet you', 'Nice meeting you', 'Great talking to you', 'It was really nice to meet you', 'I\'d better be going', 'I must be going', 'See you around', 'See you later', 'Keep in touch', 'Have a safe journey home']],

  // ============================================================
  // UNIT 3: The world of work (pp. 20–27)
  // ============================================================
  ['F2F_PRE-U03A-1', 'A2', 'face2face Pre-intermediate • Unit 3A (pp. 20-21)',
    'Describe ideal job benefits and explain what qualifications or duties are necessary at work',
    'have to / don\'t have to (present) and had to / didn\'t have to (past), including Do/Does/Did... have to...? questions',
    [['Using have to / has to for present necessity and don\'t/doesn\'t have to for no obligation', 'review'], ['Talking about past requirements with had to / didn\'t have to and Did you have to...?', 'introduce'], ['Discussing job priorities (good salary, job security, flexible hours, on-the-job training)', 'reinforce']],
    'Present Continuous vs. Present Simple and activity/state verbs (3B)',
    ['a good salary', 'friendly colleagues', 'my own office', 'long holidays', 'a good boss', 'job security', 'flexible working hours', 'opportunities for travel', 'opportunities for promotion', 'holiday pay', 'on-the-job training', 'sick pay']],

  ['F2F_PRE-U03B-1', 'A2', 'face2face Pre-intermediate • Unit 3B (pp. 22-23)',
    'Talk about job-hunting activities happening now vs. regular work routines',
    'Present Continuous vs. Present Simple; activity vs. state verbs and job-hunting vocabulary (CV, apply for, earn)',
    [['Contrasting temporary actions now/around now (Present Continuous) with habits/facts (Present Simple)', 'review'], ['Keeping state verbs (know, want, need, understand, believe) in Present Simple', 'introduce'], ['Distinguishing job (countable) vs. work (uncountable/verb) when discussing job applications', 'reinforce']],
    'Word building with noun endings (3C) and apologies (3D)',
    ['a CV', 'a résumé', 'apply for a job', 'fill in a form', 'an application form', 'unemployment benefit', 'earn', 'look for work', 'have a job as', 'qualifications', 'unemployed']],

  ['F2F_PRE-U03C-1', 'A2', 'face2face Pre-intermediate • Unit 3C (pp. 24-25)',
    'Talk about unusual careers and form accurate nouns from common verbs using noun suffixes',
    'Word building: noun endings (-er, -or, -ist, -ion, -ment, -ing) from base verbs and consonant-vowel linking',
    [['Forming job/person nouns (-er, -or, -ist) and abstract nouns (-ion, -ment) from verbs', 'introduce'], ['Using verb-noun pairs accurately in context to describe unusual jobs', 'introduce'], ['Noticing consonant-vowel linking in connected spoken English', 'reinforce']],
    'Making apologies, giving reasons, and making promises (3D)',
    ['application', 'decision', 'collection', 'discussion', 'employment', 'advertisement', 'argument', 'interviewer', 'cleaner', 'actor', 'director', 'artist', 'scientist', 'training', 'building']],

  ['F2F_PRE-U03D-1', 'A2', 'face2face Pre-intermediate • Unit 3D Real World (pp. 26-27)',
    'Apologise for being late or missing a commitment, explain what happened, and promise to fix it',
    'Real World: Apologies, reasons, and promises (I\'m really sorry I\'m late, I had to..., I\'ll... right away, Don\'t worry about it)',
    [['Making sincere apologies (I\'m really sorry, I\'m afraid I couldn\'t...)', 'introduce'], ['Giving clear reasons (I had to..., The traffic was terrible) and making promises with I\'ll...', 'introduce'], ['Responding politely to an apology (Don\'t worry about it, That\'s OK)', 'reinforce']],
    'Present Perfect for life experiences (Unit 4A)',
    ['I\'m really sorry', 'I\'m sorry I\'m late', 'I\'m afraid I couldn\'t...', 'I\'m afraid I...', 'I had to...', 'I couldn\'t come because...', 'I\'ll do it right away', 'I\'ll phone you later', 'I promise I\'ll...', 'Don\'t worry about it', 'It doesn\'t matter', 'That\'s OK', 'Never mind']],

  // ============================================================
  // UNIT 4: That's entertainment! (pp. 28–35)
  // ============================================================
  ['F2F_PRE-U04A-1', 'A2', 'face2face Pre-intermediate • Unit 4A (pp. 28-29)',
    'Talk about films you have seen and share general life experiences without specifying when',
    'Present Perfect for life experiences (1): positive and negative (\'ve/\'s + past participle, haven\'t/hasn\'t) vs. Past Simple',
    [['Forming Present Perfect positive and negative with regular and irregular past participles', 'introduce'], ['Contrasting unspecified life experiences (Present Perfect) with specific past times (Past Simple)', 'introduce'], ['Discussing favourite film genres (thriller, sci-fi, romantic comedy, action film)', 'reinforce']],
    'Present Perfect questions with ever and music vocabulary (4B)',
    ['a love story', 'a comedy', 'a cartoon', 'a war film', 'a thriller', 'an action film', 'a sci-fi film', 'a romantic comedy', 'a horror film', 'a musical', 'a historical drama', 'the director', 'actor']],

  ['F2F_PRE-U04B-1', 'A2', 'face2face Pre-intermediate • Unit 4B (pp. 30-31)',
    'Ask about musical tastes and life experiences using Have you ever...? and follow up in Past Simple',
    'Present Perfect for life experiences (2): questions with ever (Have you ever...?) + Past Simple follow-up questions',
    [['Forming Have you ever...? / Has he ever...? questions and short answers accurately', 'introduce'], ['Switching naturally from Present Perfect (general experience) to Past Simple (when/where/who details)', 'introduce'], ['Discussing music genres and live concerts (jazz, rock, classical, blues, rap, opera)', 'reinforce']],
    'TV vocabulary and -ed vs. -ing adjectives (4C)',
    ['classical music', 'jazz', 'blues', 'rock music', 'rap', 'country music', 'pop music', 'opera', 'dance music', 'rock\'n\'roll', 'a rock festival', 'in concert', 'hear of', 'Have you ever been to...?']],

  ['F2F_PRE-U04C-1', 'A2', 'face2face Pre-intermediate • Unit 4C (pp. 32-33)',
    'Talk about TV viewing habits and distinguish feelings (-ed) from things that cause feelings (-ing)',
    'TV nouns and verbs (turn on/off/over, record, chat show, drama) and -ed vs. -ing adjectives',
    [['Using -ed adjectives for how people feel (bored, worried, excited, frightened) vs. -ing for the cause (boring, exciting)', 'introduce'], ['Using TV verbs and programme types accurately (turn over, record, chat show, the news)', 'introduce'], ['Discussing screen-time habits and favourite programmes clearly', 'reinforce']],
    'Agreeing, disagreeing, and asking for opinions (4D)',
    ['cable TV', 'satellite TV', 'a satellite dish', 'a remote control', 'the news', 'chat show', 'drama', 'sports programme', 'turn on the TV', 'turn off the TV', 'turn over', 'record a programme', 'bored / boring', 'interested / interesting', 'excited / exciting', 'worried / worrying', 'surprised / surprising', 'frightened / frightening', 'tired / tiring']],

  ['F2F_PRE-U04D-1', 'A2', 'face2face Pre-intermediate • Unit 4D Real World (pp. 34-35)',
    'Ask for opinions about films or TV and agree or disagree politely in everyday conversation',
    'Real World: Agreeing, disagreeing, and asking for opinions (What do you think of...?, I agree, Definitely, I\'m not sure about that)',
    [['Asking for someone\'s view naturally (What do you think of...?, Do you think...?)', 'introduce'], ['Agreeing strongly or moderately (I agree with you, Definitely, You\'re right)', 'introduce'], ['Disagreeing politely without sounding harsh (I\'m not sure about that, I don\'t agree)', 'reinforce']],
    'will for predictions, might, and will be able to (Unit 5A)',
    ['What do you think of...?', 'Do you think...?', 'I agree with you', 'Definitely', 'You\'re right', 'Maybe you\'re right', 'I think so too', 'I\'m not sure about that', 'I don\'t really agree', 'I don\'t think so', 'No, definitely not', 'I see what you mean, but...']],

  // ============================================================
  // UNIT 5: Into the future (pp. 36–43)
  // ============================================================
  ['F2F_PRE-U05A-1', 'A2', 'face2face Pre-intermediate • Unit 5A (pp. 36-37)',
    'Make predictions about future technology, robots, and what machines will be able to do',
    'will / won\'t for prediction, might (future possibility), and will / won\'t be able to (future ability)',
    [['Using will / won\'t + infinitive and Do you think... will...? for future predictions', 'introduce'], ['Expressing uncertain predictions with might and future ability with will/won\'t be able to', 'introduce'], ['Using verb-noun collocations (look after, recognise, take over, look like) in context', 'reinforce']],
    'Future plans and ambitions with be going to / planning to / hoping to (5B)',
    ['look after old people', 'build cars', 'recognise someone\'s face', 'take over the world', 'look like someone', 'move around easily', 'do the housework', 'feed the cat', 'clean the carpets', 'domestic robots']],

  ['F2F_PRE-U05B-1', 'A2', 'face2face Pre-intermediate • Unit 5B (pp. 38-39)',
    'Share personal future plans, ambitions, and dreams with clear degrees of certainty',
    'Future plans and ambitions: be going to, be planning to, be hoping to, would like to, be thinking of + -ing, be looking forward to + -ing',
    [['Using be going to + infinitive for definite future plans and intentions', 'review'], ['Matching verb patterns: planning/hoping/would like + to-inf vs. thinking of / looking forward to + -ing', 'introduce'], ['Talking about life goals (live abroad, do a degree, learn how to, spend time doing)', 'reinforce']],
    'Verbs and prepositions (5C) and offers/suggestions/requests (5D)',
    ['have a great time', 'spend time doing something', 'do a degree', 'spend time with someone', 'live abroad', 'take photos', 'learn how to do something', 'get a suntan', 'be going to', 'be planning to', 'be hoping to', 'would like to', 'be thinking of + -ing', 'be looking forward to + -ing']],

  ['F2F_PRE-U05C-1', 'A2', 'face2face Pre-intermediate • Unit 5C (pp. 40-41)',
    'Talk about space travel and big adventures using accurate verb + preposition combinations',
    'Verbs and prepositions (travel to... by..., go on a trip, return to, pay... for, look for, sell... to... for, spend... on, talk about)',
    [['Pairing everyday verbs with accurate prepositions (pay for, spend money on, look for, look out of)', 'introduce'], ['Using travel prepositions naturally (travel to... by..., fly to, return to, go on a trip to)', 'introduce'], ['Discussing futuristic travel ideas clearly with accurate prepositional phrases', 'reinforce']],
    'Making offers, suggestions, and requests (5D)',
    ['travel to a place by train', 'go on a trip', 'return to', 'pay for something', 'look for something', 'sell something to people for', 'look out of a window', 'spend money on something', 'fly to a place', 'talk about a topic']],

  ['F2F_PRE-U05D-1', 'A2', 'face2face Pre-intermediate • Unit 5D Real World (pp. 42-43)',
    'Organise a group event or charity activity by making offers, suggestions, and polite requests',
    'Real World: Offers (I\'ll..., Shall I...?), suggestions (Shall we...?, Let\'s..., Why don\'t we...?), and requests (Could you...?, Can you...?)',
    [['Making offers to help (I\'ll bring..., Shall I call...?) cleanly', 'introduce'], ['Making group suggestions (Shall we...?, Why don\'t we...?, Let\'s...) and responding', 'introduce'], ['Making polite requests (Could you...?, Can you...?) when coordinating tasks', 'reinforce']],
    'Comparatives and character adjectives (Unit 6A)',
    ['I\'ll do that', 'I\'ll bring...', 'Shall I...?', 'Would you like me to...?', 'Shall we...?', 'Let\'s...', 'Why don\'t we...?', 'What about + -ing?', 'Could you...?', 'Can you...?', 'Will you...?', 'That\'s a great idea', 'Yes, that\'d be great']],

  // ============================================================
  // UNIT 6: Family and friends (pp. 44–51)
  // ============================================================
  ['F2F_PRE-U06A-1', 'A2', 'face2face Pre-intermediate • Unit 6A (pp. 44-45)',
    'Describe family members\' personalities and compare people with clear degrees of difference',
    'Making comparisons: comparatives (-er / more + adj), modifiers (a lot, much, a bit), and (not) as... as',
    [['Forming regular and irregular comparatives accurately (brighter, noisier, more patient, better/worse)', 'review'], ['Adding precision with a lot / much / a bit + comparative and (not) as + adjective + as', 'introduce'], ['Describing character traits (stubborn, moody, easy-going, considerate, mature, bright)', 'reinforce']],
    'Superlatives and family/relationship vocabulary (6B)',
    ['shy', 'bright', 'noisy', 'stubborn', 'helpful', 'moody', 'patient', 'lazy', 'honest', 'selfish', 'mature', 'polite', 'aggressive', 'ambitious', 'organised', 'considerate', 'easy-going']],

  ['F2F_PRE-U06B-1', 'A2', 'face2face Pre-intermediate • Unit 6B (pp. 46-47)',
    'Talk about family and work relationships using superlatives to highlight extremes',
    'Superlatives (the -est, the most/least + adjective, irregular best/worst/furthest) + Present Perfect (the most... I\'ve ever met)',
    [['Forming superlatives accurately with the + -est / most / least and irregular forms', 'introduce'], ['Combining superlatives with Present Perfect (the most boring man I\'ve ever met)', 'introduce'], ['Naming extended family and social relationships (niece, nephew, flatmate, close friend, employer/employee)', 'reinforce']],
    'Negative adjective prefixes (6C) and phone messages (6D)',
    ['niece', 'nephew', 'boss', 'flatmate', 'close friend', 'ex-girlfriend', 'employer', 'employee', 'stepsister', 'stepfather', 'granddaughter', 'mother-in-law', 'relative', 'my least favourite']],

  ['F2F_PRE-U06C-1', 'A2', 'face2face Pre-intermediate • Unit 6C (pp. 48-49)',
    'Describe family conflicts and character flaws accurately using negative adjective prefixes',
    'Prefixes and opposites of adjectives: un-, in-, im-, and dis- (unhelpful, unreliable, inconsiderate, impatient, dishonest)',
    [['Building opposites with un- (unfriendly, unreliable, unselfish, unambitious) and in- (inconsiderate, incorrect)', 'introduce'], ['Building opposites with im- (impatient, impolite, immature) and dis- (dishonest, disorganised)', 'introduce'], ['Describing contrasting personalities in family or drama storylines', 'reinforce']],
    'Taking and leaving phone messages (6D)',
    ['unemployed', 'unhelpful', 'unreliable', 'unselfish', 'unhappy', 'unintelligent', 'unambitious', 'unfriendly', 'unattractive', 'unsure', 'unhealthy', 'inconsiderate', 'incorrect', 'impatient', 'impolite', 'immature', 'dishonest', 'disorganised']],

  ['F2F_PRE-U06D-1', 'A2', 'face2face Pre-intermediate • Unit 6D Real World (pp. 50-51)',
    'Take and leave clear phone messages and ask someone to call back politely',
    'Real World: Leaving phone messages and on-the-phone phrases (Could I speak to...?, I\'m afraid he\'s not in, Can I take a message?, Could you ask him to call me back?)',
    [['Opening a phone call politely and asking for someone (Hello, speaking; Could I speak to...?)', 'introduce'], ['Offering to take a message or leaving your name, number, and message clearly', 'introduce'], ['Confirming callback details (Can I take your number?, I\'ll tell him you called)', 'reinforce']],
    'Present Continuous for future arrangements and travel nouns (Unit 7A)',
    ['Hello, speaking', 'Could I speak to...?', 'Is ... there, please?', 'I\'m afraid he\'s not in at the moment', 'Can I take a message?', 'Would you like to leave a message?', 'Could I leave a message?', 'Could you ask him to call me back?', 'Can I take your number?', 'Hold on a moment', 'I\'ll tell him you called', 'I\'ll give him the message']],

  // ============================================================
  // UNIT 7: You need a holiday! (pp. 52–59)
  // ============================================================
  ['F2F_PRE-U07A-1', 'A2', 'face2face Pre-intermediate • Unit 7A (pp. 52-53)',
    'Discuss confirmed holiday arrangements and distinguish travel, journey, trip, and tour accurately',
    'Present Continuous for definite future arrangements (with future time phrases) and travel vocabulary',
    [['Using Present Continuous for fixed diary arrangements (We\'re leaving on Saturday; What are you doing this weekend?)', 'introduce'], ['Distinguishing travel (verb) vs. journey, trip, and tour (nouns) + go on a tour/trip', 'introduce'], ['Asking and answering questions about upcoming holiday bookings', 'reinforce']],
    'Quantifiers, quantity phrases, and possessive pronouns (7B)',
    ['travel', 'a journey', 'a trip', 'a tour', 'a package tour', 'go on a journey', 'go on a trip', 'go on a tour', 'Have a good journey', 'Have a good trip', 'go on holiday']],

  ['F2F_PRE-U07B-1', 'A2', 'face2face Pre-intermediate • Unit 7B (pp. 54-55)',
    'Pack for a holiday, talk about quantities of items, and clarify whose belongings are whose',
    'Quantifiers (some/any/no, a few/not many, a bit of/a little/not much, a lot of/lots of), quantity phrases, and possessive pronouns (mine, yours, hers)',
    [['Choosing some/any/no and countable (a few/not many) vs. uncountable (a little/a bit of/not much) quantifiers', 'review'], ['Using quantity phrases (a bar of soap, a tube of toothpaste, a pair of shorts, a packet of tea)', 'introduce'], ['Replacing possessive adjective + noun with possessive pronouns (That\'s mine / hers / theirs)', 'reinforce']],
    'Expressions with go (7C) and hotel complaints/requests (7D)',
    ['a piece of chewing gum', 'a bar of soap', 'a bottle of perfume', 'a pair of shorts', 'a packet of tea', 'a tube of toothpaste', 'a roll of film', 'shaving foam', 'swimming costume', 'sun cream', 'towel', 'shampoo', 'razor', 'suitcase', 'make-up', 'a few / not many', 'a bit of / a little', 'mine / yours / hers / theirs']],

  ['F2F_PRE-U07C-1', 'A2', 'face2face Pre-intermediate • Unit 7C (pp. 56-57)',
    'Describe holiday activities and excursions fluently using accurate expressions with go',
    'Expressions with go: go to + place, go with + person, go + -ing activity, go for a + noun, go on + travel noun',
    [['Distinguishing go + -ing (go diving/snorkelling) from go for a + noun (go for a walk/swim)', 'introduce'], ['Using go on + travel words (go on a tour, go on holiday, go on a business trip) vs. go to + place', 'introduce'], ['Talking about memorable excursions and outdoor holiday activities', 'reinforce']],
    'Making hotel complaints and polite requests (7D)',
    ['go to local villages', 'go with a guide', 'go diving', 'go snorkelling', 'go swimming', 'go running', 'go walking', 'go for a walk', 'go for a swim', 'go for a run', 'go on a tour', 'go on holiday', 'go on a business trip']],

  ['F2F_PRE-U07D-1', 'A2', 'face2face Pre-intermediate • Unit 7D Real World (pp. 58-59)',
    'Report hotel room problems politely at reception and request practical solutions',
    'Real World: Complaints and requests (I\'m sorry, but I\'ve got a problem with..., Could you send someone to...?, Would you mind + -ing?)',
    [['Stating a hotel problem clearly and politely without losing composure', 'introduce'], ['Making polite requests for action (Could you...?, Would you mind + -ing?) with polite intonation', 'introduce'], ['Responding as reception staff (I\'m very sorry about that, I\'ll send someone right away)', 'reinforce']],
    'Present Perfect with for/since and How long...? (Unit 8A)',
    ['I\'m sorry, but I\'ve got a problem with...', 'There\'s something wrong with...', 'doesn\'t work', 'I\'m afraid I have a complaint', 'Could you send someone to look at it?', 'Could I have another room?', 'Would you mind + -ing?', 'I wonder if you could...', 'I\'m very sorry about that', 'I\'ll send someone straight away', 'air conditioning', 'room service']],

  // ============================================================
  // UNIT 8: Different cultures (pp. 60–67)
  // ============================================================
  ['F2F_PRE-U08A-1', 'A2', 'face2face Pre-intermediate • Unit 8A (pp. 60-61)',
    'Describe where you live and talk about how long you have lived there vs. past homes',
    'Present Perfect for unfinished past with for, since, and How long...? contrasted with Past Simple',
    [['Using for (period of time) vs. since (starting point) with Present Perfect for ongoing states', 'introduce'], ['Asking How long have you...? (still true) vs. How long did you...? (finished past)', 'introduce'], ['Describing homes and neighbourhoods (spacious, unusual, close to, fashionable, ground/top floor)', 'reinforce']],
    'should/shouldn\'t/must for advice and infinitive of purpose (8B)',
    ['unusual', 'spacious', 'air conditioning', 'central heating', 'close to the shops', 'fashionable', 'ground floor', 'first floor', 'second floor', 'top floor', 'underground house', 'for / since', 'How long...?']],

  ['F2F_PRE-U08B-1', 'A2', 'face2face Pre-intermediate • Unit 8B (pp. 62-63)',
    'Give cultural etiquette advice for going to dinner and explain reasons using the infinitive of purpose',
    'should, shouldn\'t, must for advice, Do you think I should...?, and infinitive of purpose (to + verb)',
    [['Giving advice with should/shouldn\'t and strong advice with must + infinitive', 'introduce'], ['Explaining why we do things using the infinitive of purpose (take flowers to say thank you)', 'introduce'], ['Using dinner-party vocabulary (host/hostess, guest, arrive on time, shake hands, starter, main course)', 'reinforce']],
    'Travellers\' tips and verb patterns (8C)',
    ['the host', 'the hostess', 'a guest', 'invite someone', 'arrive on time', 'shake hands', 'kiss', 'a starter', 'a main course', 'a dessert', 'Do you think I should...?']],

  ['F2F_PRE-U08C-1', 'A2', 'face2face Pre-intermediate • Unit 8C (pp. 64-65)',
    'Share cross-cultural travel tips using accurate core verb patterns (infinitive, to-infinitive, -ing)',
    'Verb patterns (modal + inf; plan/would like/need/try + to-inf; enjoy/like/start/finish + -ing) and travellers\' tips',
    [['Grouping everyday verbs by pattern: bare infinitive vs. to-infinitive vs. verb+ing', 'introduce'], ['Using cultural etiquette verbs (take off shoes, point at, blow your nose, admire)', 'introduce'], ['Giving clear dos and don\'ts for visitors to your country', 'reinforce']],
    'Asking about places with What... like? (8D)',
    ['point at someone', 'a doorway', 'blow your nose', 'a plate', 'admire', 'take off your shoes', 'plan to', 'would like to', 'need to', 'try to', 'enjoy + -ing', 'like + -ing', 'start + -ing', 'finish + -ing']],

  ['F2F_PRE-U08D-1', 'A2', 'face2face Pre-intermediate • Unit 8D Real World (pp. 66-67)',
    'Ask about a city\'s atmosphere, people, weather, and food and describe places vividly',
    'Real World: Asking about places (What\'s ... like?, What are the people / is the weather like?) and place adjectives',
    [['Asking What\'s [place] like? vs. What do you like about [place]? accurately', 'introduce'], ['Describing cities and people (cosmopolitan, crowded, polluted, welcoming, reserved)', 'introduce'], ['Describing weather and food (changeable, freezing, spicy, delicious, bland)', 'reinforce']],
    'First conditional and future time clauses (Unit 9A)',
    ['What\'s ... like?', 'industrial', 'polluted', 'crowded', 'touristy', 'cosmopolitan', 'dangerous', 'welcoming', 'helpful', 'relaxed', 'reserved', 'wet', 'freezing', 'changeable', 'windy', 'delicious', 'spicy', 'bland', 'healthy']],

  // ============================================================
  // UNIT 9: Life isn't perfect (pp. 68–75)
  // ============================================================
  ['F2F_PRE-U09A-1', 'A2', 'face2face Pre-intermediate • Unit 9A (pp. 68-69)',
    'Discuss everyday mishaps and talk about likely future consequences and timelines',
    'First conditional (if + Present Simple, will/won\'t + inf) and future time clauses (when, as soon as, before, after, until + Present Simple)',
    [['Forming first conditional sentences for real future possibilities (If I\'m late again, I\'ll lose my job)', 'introduce'], ['Using Present Simple (never will) after when, as soon as, before, after, and until', 'introduce'], ['Talking about everyday problems (oversleep, get stuck in traffic, run out of, miss a train)', 'reinforce']],
    'too, too much, too many, (not) enough and feelings adjectives (9B)',
    ['oversleep', 'get lost', 'run out of money', 'run out of time', 'forget someone\'s birthday', 'leave your wallet at home', 'have an accident', 'miss a plane', 'miss a train', 'get stuck in traffic', 'lose your keys', 'as soon as']],

  ['F2F_PRE-U09B-1', 'A2', 'face2face Pre-intermediate • Unit 9B (pp. 70-71)',
    'Talk about stress, sleep, and daily pressures using too, too much/many, and (not) enough',
    'too + adjective, too much + uncountable, too many + countable, (not) enough + noun, (not) adjective + enough + feelings adjectives',
    [['Choosing too, too much, and too many accurately (and not using too to mean very)', 'introduce'], ['Placing enough before nouns (enough energy) and after adjectives (old enough / big enough)', 'introduce'], ['Describing emotional states accurately (stressed, guilty, upset, depressed, lonely, satisfied)', 'reinforce']],
    'Literal vs. non-literal phrasal verbs (9C) and invitations (9D)',
    ['stressed', 'depressed', 'angry', 'pleased', 'embarrassed', 'satisfied', 'guilty', 'upset', 'lonely', 'too + adjective', 'too much', 'too many', 'not ... enough', 'enough + noun']],

  ['F2F_PRE-U09C-1', 'A2', 'face2face Pre-intermediate • Unit 9C (pp. 72-73)',
    'Discuss neighbourhood issues using common literal and non-literal phrasal verbs naturally',
    'Phrasal verbs: literal (move in, sit down, go away, take off, go back) vs. non-literal (get on with, put up with, give up, go on, turn up)',
    [['Distinguishing literal phrasal verbs from non-literal idiomatic phrasal verbs', 'introduce'], ['Using key neighbourhood phrasal verbs (move in, get on with, put up with, turn up, give up)', 'introduce'], ['Noticing conversational fillers while discussing local community problems', 'reinforce']],
    'Making invitations and arrangements (9D)',
    ['move in', 'sit down', 'go away', 'take off', 'go back', 'get on with', 'put up with', 'give up', 'go on', 'turn up']],

  ['F2F_PRE-U09D-1', 'A2', 'face2face Pre-intermediate • Unit 9D Real World (pp. 74-75)',
    'Invite friends to social events, accept or decline politely, and confirm time and place',
    'Real World: Invitations and making arrangements (Are you doing anything...?, Would you like to...?, I\'d love to, I\'m sorry, I can\'t)',
    [['Checking availability and making natural invitations (Are you doing anything...?, Would you like to...?)', 'introduce'], ['Accepting enthusiastically or declining politely with a reason', 'introduce'], ['Fixing a time and place cleanly with friendly intonation', 'reinforce']],
    'Present Simple and Past Simple passive (Unit 10A)',
    ['Are you doing anything next Friday?', 'Are you free on Saturday?', 'Would you like to come...?', 'Why don\'t we...?', 'Yes, I\'d love to', 'That\'d be great', 'I\'m sorry, I can\'t', 'I\'m afraid I\'m busy', 'Maybe another time', 'What time shall we meet?', 'Where shall we meet?', 'See you then']],

  // ============================================================
  // UNIT 10: Shop till you drop (pp. 76–83)
  // ============================================================
  ['F2F_PRE-U10A-1', 'A2', 'face2face Pre-intermediate • Unit 10A (pp. 76-77)',
    'Talk about famous auctions, products, and inventions using Present and Past Simple passive',
    'Present Simple passive (am/is/are + pp) and Past Simple passive (was/were + pp) + passive verbs (manufacture, publish, invent, grow, direct)',
    [['Choosing active vs. passive to spotlight the object/product and adding by + agent only when needed', 'introduce'], ['Forming Present and Past Simple passive statements and questions (Where is rice grown?, How much was it sold for?)', 'introduce'], ['Pairing passive verbs with natural nouns (manufacture cars, publish books, grow crops, direct films)', 'reinforce']],
    'used to and indefinite pronouns (10B)',
    ['manufacture cars', 'publish newspapers', 'invent machines', 'paint pictures', 'write books', 'grow crops', 'direct films', 'build houses', 'make products', 'auction house', 'memorabilia', 'was sold for']],

  ['F2F_PRE-U10B-1', 'A2', 'face2face Pre-intermediate • Unit 10B (pp. 78-79)',
    'Compare past and present shopping trends using used to and indefinite pronouns accurately',
    'used to (positive, didn\'t use to, Did you use to...?) and indefinite pronouns (someone/anyone/no one/everyone, something, somewhere, everywhere)',
    [['Using used to for past habits and states vs. Past Simple for single completed past events', 'introduce'], ['Choosing some-/any-/no-/every- compounds across positive, negative, and question forms', 'introduce'], ['Using singular verbs with everyone/no one and positive verbs with no one/nothing/nowhere', 'reinforce']],
    'Use of articles a/an/the/no article (10C) and shopping dialogue (10D)',
    ['someone', 'anyone', 'no one', 'everyone', 'somewhere', 'anywhere', 'nowhere', 'everywhere', 'something', 'anything', 'nothing', 'everything', 'used to', 'didn\'t use to', 'not ... anymore']],

  ['F2F_PRE-U10C-1', 'A2', 'face2face Pre-intermediate • Unit 10C (pp. 80-81)',
    'Talk about fashion brands and style using a, an, the, and zero article accurately',
    'Use of articles: a/an (jobs, first mention), the (second mention, unique, superlatives, fixed phrases), and no article (general plurals/uncountables, countries)',
    [['Using a/an for jobs and first mention vs. the for second mention, unique items, and superlatives', 'review'], ['Omitting articles for general statements (people love buying clothes) and most countries/cities', 'introduce'], ['Using fixed expressions with the (go to the shops/cinema, at the weekend, in the morning)', 'reinforce']],
    'Shopping dialogues in clothes shops (10D)',
    ['a designer', 'a small shop', 'family business', 'fashion house', 'in the world', 'the most famous', 'go to the shops', 'go to the cinema', 'in the morning', 'in the afternoon', 'at the weekend', 'the news']],

  ['F2F_PRE-U10D-1', 'A2', 'face2face Pre-intermediate • Unit 10D Real World (pp. 82-83)',
    'Handle clothes shopping smoothly: ask for sizes, try items on, pay, and ask about refunds',
    'Real World: In a shop — what customers and shop assistants say (Can I help you?, I\'m just looking, Can I try this on?, Have you got this in a medium?)',
    [['Responding to shop assistants (I\'m just looking, thanks; I\'m looking for...)', 'introduce'], ['Asking about sizes, colours, and fitting rooms (Can I try this on?, Does it fit?)', 'introduce'], ['Paying and asking about exchanges or receipts naturally', 'reinforce']],
    'Present Perfect with just, yet, and already (Unit 11A)',
    ['Can I help you?', 'I\'m just looking, thanks', 'I\'m looking for...', 'Can I try this on?', 'Where are the fitting rooms?', 'Have you got this in a medium?', 'Does it fit?', 'It doesn\'t fit', 'It\'s too tight / loose', 'I\'ll take it', 'How would you like to pay?', 'Here\'s your receipt', 'Can I get a refund?', 'exchange']],

  // ============================================================
  // UNIT 11: Gossip and news (pp. 84–91)
  // ============================================================
  ['F2F_PRE-U11A-1', 'A2', 'face2face Pre-intermediate • Unit 11A (pp. 84-85)',
    'Share recent personal news and gossip clearly using Present Perfect with just, yet, and already',
    'Present Perfect for giving news with just, yet, and already (word order, been vs. gone) + verb-noun collocations',
    [['Placing just and already between have/has and past participle in positive news statements', 'introduce'], ['Placing yet at the end of negatives and questions (Have you heard yet?, I haven\'t done it yet)', 'introduce'], ['Distinguishing been (went and returned) vs. gone (still there) and sharing life updates', 'reinforce']],
    'Relative clauses and crime vocabulary (11B)',
    ['get sacked', 'get promoted', 'have an operation', 'pass a driving test', 'get a driving licence', 'lose your job', 'have a car accident', 'be in hospital', 'send a cheque', 'just', 'already', 'yet', 'been / gone']],

  ['F2F_PRE-U11B-1', 'A2', 'face2face Pre-intermediate • Unit 11B (pp. 86-87)',
    'Discuss crime mysteries and identify people, objects, and places clearly with relative clauses',
    'Relative clauses with who, which, that, and where + crime vocabulary (rob, steal, burgle, break into, suspect, victim, arrest)',
    [['Joining sentences cleanly with who/that (people), which/that (things), and where (places)', 'introduce'], ['Avoiding what in relative clauses and distinguishing rob (person/bank), steal (money/item), burgle (house)', 'introduce'], ['Using verb/criminal/crime word families (rob/robber/robbery, steal/thief/theft, burgle/burglar/burglary)', 'reinforce']],
    'Guessing meaning from news context (11C) and echo questions (11D)',
    ['rob', 'robber / robbery', 'steal', 'thief / theft', 'burgle', 'burglar / burglary', 'murder', 'murderer', 'break into', 'shoot', 'bullets', 'arrest', 'a victim', 'a suspect', 'commit a crime']],

  ['F2F_PRE-U11C-1', 'A2', 'face2face Pre-intermediate • Unit 11C (pp. 88-89)',
    'Understand unfamiliar words in short news reports using grammatical and context clues',
    'Guessing meaning from context (identifying part of speech and reading surrounding news sentences) and sentence stress',
    [['Identifying whether an unfamiliar news word is a noun, verb, or adjective', 'introduce'], ['Using headline and sentence clues to deduce meaning accurately (e.g. severe storm)', 'introduce'], ['Retelling a brief news item with clear sentence stress on key information', 'reinforce']],
    'Echo questions for showing interest and surprise (11D)',
    ['severe', 'storm', 'headline', 'news report', 'eyewitness', 'newspaper article', 'part of speech', 'guess meaning from context']],

  ['F2F_PRE-U11D-1', 'A2', 'face2face Pre-intermediate • Unit 11D Real World (pp. 90-91)',
    'React with interest and surprise to friends\' news using accurate echo questions and intonation',
    'Real World: Echo questions (Did you?, Didn\'t you?, Are you?, Have you?, Was it?) with rising intonation',
    [['Matching the auxiliary and polarity of the speaker\'s statement (She\'s left → Has she?; He didn\'t go → Didn\'t he?)', 'introduce'], ['Using rising intonation on echo questions to sound genuinely engaged', 'introduce'], ['Sustaining a lively gossip/news exchange with echo questions and brief follow-ups', 'reinforce']],
    'Reported speech and money verbs (Unit 12A)',
    ['Did you?', 'Didn\'t you?', 'Do you?', 'Don\'t you?', 'Are you?', 'Aren\'t you?', 'Have you?', 'Haven\'t you?', 'Has she?', 'Was it?', 'Wasn\'t it?', 'Were they?']],

  // ============================================================
  // UNIT 12: Achieving your goals (pp. 92–99)
  // ============================================================
  ['F2F_PRE-U12A-1', 'A2', 'face2face Pre-intermediate • Unit 12A (pp. 92-93)',
    'Report what people said about their plans and finances using reported speech and money verbs',
    'Reported speech (Present Simple → Past Simple, Present Continuous → Past Continuous, will → would, can → could, be going to → was/were going to; say vs. tell)',
    [['Backshifting core tenses accurately in reported statements and distinguishing say vs. tell (+ object)', 'introduce'], ['Using money verbs accurately (lend vs. borrow, owe, pay back, save, earn, waste, get money out)', 'introduce'], ['Reporting a friend\'s gap-year or savings plans accurately', 'reinforce']],
    'Second conditional for imaginary situations (12B)',
    ['lend money to someone', 'borrow money from someone', 'owe money to someone', 'pay money back', 'spend money on something', 'save money', 'earn money', 'win money', 'lose money', 'waste money on something', 'a waste of money', 'cost a lot of money', 'get money out of the bank', 'say / tell']],

  ['F2F_PRE-U12B-1', 'A2', 'face2face Pre-intermediate • Unit 12B (pp. 94-95)',
    'Discuss daring activities and ask or answer hypothetical What would you do if...? questions',
    'Second conditional (if + Past Simple, would/wouldn\'t + infinitive) contrasted with first conditional',
    [['Forming second conditional statements and What would you do if...? questions accurately', 'introduce'], ['Answering concisely with (I think) I\'d... / I wouldn\'t... without repeating the if-clause', 'introduce'], ['Contrasting real future possibilities (first conditional) with imaginary situations (second conditional)', 'reinforce']],
    'Connecting words for sequencing stories (12C) and End of Course Review (12D)',
    ['hypnotise', 'a karaoke machine', 'dye your hair', 'do a parachute jump', 'hold a tarantula', 'take a chance', 'What would you do if...?', 'I think I\'d...', 'I wouldn\'t...', 'imaginary situation']],

  ['F2F_PRE-U12C-1', 'A2', 'face2face Pre-intermediate • Unit 12C (pp. 96-97)',
    'Narrate dramatic achievements and biographies cleanly using time-sequencing connectors',
    'Connecting words (2): first, next, then, after, after that, while, finally (and after + noun/clause vs. after that + clause)',
    [['Sequencing events clearly with first, next, then, after that, and finally', 'introduce'], ['Distinguishing after (+ noun or subject + verb) from after that (+ subject + verb) and while (+ continuous)', 'introduce'], ['Retelling an inspiring real-life achievement smoothly with connected speech', 'reinforce']],
    'End of Course Review consolidation (12D)',
    ['first', 'next', 'then', 'after', 'after that', 'while', 'finally', 'do magic tricks']],

  ['F2F_PRE-U12D-1', 'A2', 'face2face Pre-intermediate • Unit 12 Review & End of Course Review (pp. 98-99)',
    'Consolidate core A2+ speaking accuracy across tenses, modals, passives, conditionals, and everyday functions',
    'End of Course Review: integrated A2/A2+ grammar check (subject questions, Past Simple/Continuous, Present Perfect, future forms, comparatives/superlatives, passives, conditionals, reported speech)',
    [['Reviewing and self-correcting core A2+ tense contrasts (Present/Past, Present Perfect, future arrangements)', 'review'], ['Consolidating everyday functional structures (advice, requests, invitations, echo questions)', 'review'], ['Speaking confidently about personal goals, experiences, and hypothetical choices', 'reinforce']],
    'Intermediate B1 structures (face2face Intermediate)',
    ['subject questions', 'Past Simple vs. Past Continuous', 'have to / had to', 'for / since', 'just / yet / already', 'be going to / will / might', 'comparatives and superlatives', 'too / too much / too many / enough', 'used to', 'Present and Past Simple passive', 'relative clauses', 'first vs. second conditional', 'reported speech', 'say vs. tell']]
];

const F2F_PRE_VOCAB_RULES = {
  // Unit 1
  'F2F_PRE-U01A-1': [
    {
      title: 'Question words',
      categories: [
        'Who (person) | When (time) | Where (place) | Why (reason: because ...)',
        'Which (thing: small number of choices) | What (thing: many possible answers)',
        'How (way of doing something) | How old (age) | How long (period of time)',
        'How many (number) | How much (amount of money) | How often (frequency)'
      ],
      tips: [
        'Which and What often have no difference in meaning: Which/What newspaper do you read?',
        "Use Whose ... ? for possessions: Whose coat is this? It's Tony's.",
        'Use What kind/type/sort of ... ? to ask about a category: What kind of food do you like?',
        'Use How far ... ? to ask about distance: How far is it to your house?'
      ]
    }
  ],
  'F2F_PRE-U01B-1': [
    {
      title: 'Work prepositions (work for / as / in / with)',
      categories: [
        'work for (+ companies): a newspaper, a multinational company, a charity, yourself',
        'work as (+ jobs): a journalist, a receptionist, an accountant, an editor',
        'work in (+ places): a restaurant, a department store, an office, London',
        'work with (+ people): children, old people, teenagers, unemployed people'
      ],
      tips: [
        'Always use a or an with jobs: I work as an editor (not I work as editor).',
        'We can also say: I work at home.',
        'Key definitions: multinational company (large company selling in many countries), charity (organisation giving money/food/help), journalist (writes articles/reports), editor (prepares written text for publication).'
      ]
    }
  ],
  'F2F_PRE-U01C-1': [
    {
      title: 'Free time activities (do / play / go / go to)',
      categories: [
        'do (activities in a gym or health club): judo, exercise, yoga, aerobics, sport',
        'play (sports with a ball & other games): volleyball, cards, basketball, chess, table tennis',
        'go (words ending in -ing): cycling, running, skateboarding, jogging, mountain biking',
        'go to (places & events): concerts, the theatre, art galleries, the gym, museums'
      ],
      tips: [
        "We don't usually use practise with sports: I play tennis (not I practise tennis)."
      ]
    },
    {
      title: 'Frequency adverbs and expressions',
      categories: [
        'Frequency adverbs (100% -> 0%): always, usually / normally / generally, often, sometimes, occasionally, not (very) often, hardly ever, never',
        "Adverb position: after be (She's usually tired) | before other verbs (She always goes home at 6 p.m.)",
        'Frequency expressions (end of sentence/clause): every weekend, once a year, twice a week, three times a month, once every two months'
      ],
      tips: [
        'Usually, normally and generally have the same meaning.',
        "In negatives, very often can go at the end: I don't play tennis very often.",
        'We also use a lot and all the time to mean often: He watches TV a lot/all the time.',
        'Ask with How often ... ?; use once/twice + every for plural periods (once every two months); a couple of weeks = two weeks.'
      ]
    }
  ],
  'F2F_PRE-U01D-1': [
    {
      title: 'Finding things in common (agreeing & disagreeing)',
      categories: [
        'Agree with positive: So + auxiliary + I (So am I, So have I, So do I, So did I) | Me, too.',
        'Agree with negative: Neither + auxiliary + I (Neither can I, Neither do I) | Me, neither.',
        "Disagree: Oh, + opposite auxiliary (Oh, I'm not; Oh, I haven't; Oh, I do; Oh, I didn't)"
      ],
      tips: [
        'Use do, does, or did to agree with positive Present Simple and Past Simple sentences: I went to Turkey last year. So did I.'
      ]
    }
  ],

  // Unit 2
  'F2F_PRE-U02A-1': [
    {
      title: 'Past time phrases (ago / last / in / on)',
      categories: [
        'ago (time before now, with Past Simple): six months ago, two days ago',
        'last (nearest past period, no preposition): last night, last Friday, last week/weekend/month/year/century, last May, last summer',
        'in (years, months) & in the (decades, centuries): in 1955, in July, in the sixties, in the nineteenth century'
      ],
      tips: [
        'Say last night, but yesterday morning/afternoon/evening (not last morning).',
        'Never use a preposition before last or yesterday: last weekend (not in last weekend), yesterday evening (not at yesterday evening).',
        'the day before yesterday = two days ago; on + day can mean last (I bought it on Friday = last Friday).'
      ]
    }
  ],
  'F2F_PRE-U02B-1': [
    {
      title: 'Relationships (1) — verb & preposition collocations',
      categories: [
        'meet (someone) for the first time | ask (someone) out | go on a date',
        'go out with (someone) | fall in love with (someone)',
        'get engaged to (someone) | get married to (someone) | break up with (someone)'
      ],
      tips: [
        'Notice the fixed prepositions: go out with, fall in love with, break up with, get engaged to, get married to, go on a date.'
      ]
    }
  ],
  'F2F_PRE-U02C-1': [
    {
      title: 'Connecting words (1) — because, so, until, while, when',
      categories: [
        'because (gives a reason) vs. so (gives a consequence/result)',
        'until (something stops happening at this time)',
        'while / when (things happening at the same time)'
      ],
      tips: [
        "We don't usually use while with the Past Simple (use while with Past Continuous and when with the shorter Past Simple action)."
      ]
    }
  ],
  'F2F_PRE-U02D-1': [
    {
      title: 'Starting and ending conversations',
      categories: [
        "People you know: How do you know ... ? | Do you know ... ? | Are you a friend of ...'s?",
        "Past meeting / home / work: Didn't we meet in ... ? | Where did you meet ... ? | Do you live near here? | What do you do?",
        "Ending conversations: It was nice to see you again | It was nice meeting you | I hope we meet again soon | Let's keep in touch | See you later, maybe"
      ],
      tips: [
        "When we expect the answer yes, we often use negative questions (Didn't we meet in Milan last year?) or question tags (You're a student here, aren't you?)."
      ]
    }
  ],

  // Unit 3
  'F2F_PRE-U03A-1': [
    {
      title: 'Employment — job benefits & conditions',
      categories: [
        "I'd like ... : a good salary, friendly colleagues, my own office, long holidays, a good boss, job security",
        "I'd like a job with ... : flexible working hours, opportunities for travel, opportunities for promotion, holiday pay, on-the-job training, sick pay"
      ],
      tips: [
        'job security = knowing you will keep the job for a long time; on-the-job training = the company teaches you how to do the job.'
      ]
    }
  ],
  'F2F_PRE-U03B-1': [
    {
      title: 'Looking for a job & job vs. work',
      categories: [
        'Job-hunting vocabulary: a CV (US: a résumé), apply for a job, an application form, unemployment benefit, earn (get money for doing work)',
        "job (countable noun — a particular work activity): What's his job? He's got a job as a cleaner.",
        "work (uncountable noun OR verb): I've got a lot of work to do; He's looking for work; I work in London."
      ],
      tips: [
        "Never use a with work (He's looking for work, not a work) and never use work for a specific role (a job as a cleaner, not a work as a cleaner).",
        'Never use job as a verb (I work in London, not I job in London).'
      ]
    }
  ],
  'F2F_PRE-U03C-1': [
    {
      title: 'Word building: verb-to-noun endings',
      categories: [
        '-ion: collect -> collection',
        '-or / -er / -ant: act -> actor | clean -> cleaner | assist -> assistant',
        '-ment: advertise -> advertisement | no change: paint -> paint'
      ],
      tips: [
        "We use the endings -or, -ant, -er, -ist, and -ian for people's jobs: doctor, shop assistant, waiter, dentist, politician."
      ]
    }
  ],
  'F2F_PRE-U03D-1': [
    {
      title: 'Apologies, reasons and promises',
      categories: [
        "Apologies: I'm (really) sorry, (but) I can't / couldn't + infinitive",
        'Reasons: I have to / had to + infinitive',
        "Promises: I'll + infinitive (I'll do it now; I'll see you on Friday, I promise)",
        "Responses: Oh, don't worry. Another time, maybe. | Oh, dear. What happened? | Oh, right. Why not?"
      ],
      tips: [
        'Typical conversation pattern: apologise -> give a reason -> make a promise.'
      ]
    }
  ],

  // Unit 4
  'F2F_PRE-U04A-1': [
    {
      title: 'Types of film',
      categories: [
        'Genres: a love story, a comedy, a cartoon, a war film, a thriller, an action film, a horror film, a western, a historical drama, a musical, a science-fiction (sci-fi) film, a romantic comedy'
      ],
      tips: [
        'The American English word for film is movie: a horror movie, a war movie.'
      ]
    }
  ],
  'F2F_PRE-U04B-1': [
    {
      title: 'Types of music & ever / been vs. gone',
      categories: [
        'Music genres: classical music, jazz, blues, rock music, rap, country music, pop music, opera'
      ],
      tips: [
        'ever + Present Perfect = any time in your life until now.',
        "go has two past participles (been and gone); for life experiences we usually use been: I've been to the USA (I'm back home now)."
      ]
    }
  ],
  'F2F_PRE-U04C-1': [
    {
      title: 'TV equipment, programmes and verbs',
      categories: [
        'Equipment: cable/satellite TV, a satellite dish, a DVD player, the remote control, a video recorder (US: VCR)',
        'Programmes: the news, chat shows, soap operas, documentaries, reality TV programmes, game shows, dramas, current affairs programmes, sports programmes',
        'TV verbs: turn on the TV, turn off the TV, turn over (change channel), record a programme'
      ],
      tips: [
        'The news takes a singular verb: The news is on at six o\'clock (not the news are).',
        'We often use on to mean on TV: What time is the football on?'
      ]
    },
    {
      title: '-ed vs. -ing adjectives',
      categories: [
        '-ed adjectives (how people feel): bored, interested, excited, worried, surprised, frightened, tired',
        '-ing adjectives (thing, situation, place, or person causing the feeling): boring, interesting, exciting, worrying, surprising, frightening, tiring'
      ],
      tips: [
        'People can be both -ed and -ing with different meanings: A is bored (feels bored) vs. B is boring (makes others feel bored); C is interested vs. D is interesting.'
      ]
    }
  ],
  'F2F_PRE-U04D-1': [
    {
      title: 'Agreeing, disagreeing and asking for opinions',
      categories: [
        "Agreeing: Yes, maybe you're right | Yes, definitely | I agree (with ...) | Yes, I think so",
        "Disagreeing: I'm sorry, I don't agree | I'm not sure about that | No, definitely not | No, I don't think so",
        'Asking for opinions: What do you think? | What about you, ... ? | Do you think ... ? | Do you agree (with that)?'
      ],
      tips: [
        "I'm not sure about that is a polite way of disagreeing.",
        "We can answer Do you think ... ? questions with Yes, I do and No, I don't."
      ]
    }
  ],

  // Unit 5
  'F2F_PRE-U05A-1': [
    {
      title: 'Verb-noun collocations (1) & key definitions',
      categories: [
        "Actions & collocations: look after old people, build cars, recognise (someone's) face, take over the world, look like (someone), move around easily, do the housework, feed the cat, clean the carpets"
      ],
      tips: [
        'look after = take care of (people, pets, plants); recognise = know someone/something because you have seen/heard them before.',
        "take over = get control of something you didn't control before; look like = have a similar face/appearance to; feed = give food to a baby or animal."
      ]
    }
  ],
  'F2F_PRE-U05B-1': [
    {
      title: 'Verb-noun collocations (2) & future plan patterns',
      categories: [
        'Collocations: have a great time, spend time doing (something), spend time with (someone), do a degree (in ...), live abroad, take photos, learn how to do (something), get a suntan',
        'Plans + to-infinitive: be going to, be planning to, be hoping to, would like to',
        'Plans + verb+ing: be looking forward to + -ing, be thinking of + -ing'
      ],
      tips: [
        'abroad = in or to a foreign country (live abroad, go abroad — no preposition to); a suntan = brown skin after being in the sun.',
        "Certainty: I'm planning to is more certain than I'm thinking of; I'm hoping to is less certain than I'm going to.",
        "After I'm looking forward to, we can also use a noun or pronoun: I'm looking forward to it / my holiday."
      ]
    }
  ],
  'F2F_PRE-U05C-1': [
    {
      title: 'Verbs and prepositions',
      categories: [
        'Movement & travel: travel to (a place) by (transport) | go on a trip (to) | return to (a place) | fly to (a place)',
        'Money & buying: pay (money) for (something) | sell (something) to (people) for (money) | spend (money) on (something)',
        'Looking & speaking: look for (something you want to find) | look out of (a window) | talk about (a topic)'
      ],
      tips: [
        'Examples: He travels to London by train; He paid £8,000 for his car; She sold her car to Max for £500; They spend £100 on food every week.'
      ]
    }
  ],
  'F2F_PRE-U05D-1': [
    {
      title: 'Offers, suggestions and requests',
      categories: [
        "Offers: Shall I ... ? | Can I give you a hand? | I'll help you, if you like",
        "Responding to offers: Yes, that'd be great | Great, thanks a lot | Yes, why not? | No, don't worry. Thanks anyway.",
        "Requests & suggestions: Will you ... ? | Could you ... ? | Can you ... ? | Shall we ... ? | Let's ... | Why don't we ... ?"
      ],
      tips: [
        'Use the bare infinitive after all of these phrases (Shall I make ... ?, Why don\'t we ask ... ?).',
        'Could you ... ? is more polite than Can you ... ?'
      ]
    }
  ],

  // Unit 6
  'F2F_PRE-U06A-1': [
    {
      title: 'Character adjectives',
      categories: [
        'Positive traits: bright (intelligent), helpful, patient, honest, mature, polite, ambitious, organised, considerate, easy-going',
        "Negative / challenging traits: shy, noisy, stubborn (won't change ideas/plans), moody, lazy, selfish, aggressive"
      ],
      tips: [
        "With (not) as ... as, use the base adjective (not the comparative) and never use than: He's as old as me (not as older as); She isn't as shy as her sister (not as shy than)."
      ]
    }
  ],
  'F2F_PRE-U06B-1': [
    {
      title: 'Family & other relationships',
      categories: [
        'Family: niece, nephew, cousin, stepfather, stepsister, granddaughter, mother-in-law, relative (any family member) vs. parents (mother and father only)',
        'Other relationships: boss, flatmate, close friend, ex-girlfriend, neighbour, colleague, employer (person/company you work for) vs. employee (person who works for a company)'
      ],
      tips: [
        'Use cousin for both girls/women and boys/men.',
        'Always use hyphens (-) with ex- and -in-law (ex-wife, mother-in-law); do not usually use hyphens with step- or grand- (stepsister, granddaughter).'
      ]
    }
  ],
  'F2F_PRE-U06C-1': [
    {
      title: 'Negative adjective prefixes (un- / in- / im- / dis-)',
      categories: [
        'un-: unemployed, unhelpful, unreliable, unselfish, unhappy, unintelligent, unambitious, unfriendly, unattractive, unsure, unhealthy',
        'in-: inconsiderate, incorrect',
        'im-: impatient, immature, impolite, impossible',
        'dis-: dishonest, disorganised'
      ],
      tips: [
        'Adjectives beginning with c usually take in- (correct -> incorrect); adjectives beginning with p usually take im- (patient -> impatient).',
        "We can't use prefixes with all adjectives (not unmoody, not unshy).",
        'We can use un- to make opposites of some verbs: pack -> unpack, do -> undo, dress -> undress, lock -> unlock.'
      ]
    }
  ],
  'F2F_PRE-U06D-1': [
    {
      title: 'Leaving phone messages',
      categories: [
        'Asking for someone: Can/Could I speak to ... , please? | Is ... there, please?',
        'Leaving a message: Could you ask him/her to phone me tomorrow / phone me back? | Just tell him ... called.',
        'Contact details: He/She can ring me at the office | get me on my mobile | call me at home this evening.'
      ],
      tips: [
        "To say who you are on the phone, say This is Jim (more formal) or It's Jim — not I'm Jim."
      ]
    }
  ],

  // Unit 7
  'F2F_PRE-U07A-1': [
    {
      title: 'Travel vs. journey, trip and tour',
      categories: [
        'travel (verb): go from one place to another (He travelled over 100 miles)',
        'a journey (noun): travelling from one place to another (Did you have a good journey?)',
        'a trip (noun): going to a place for a short time and coming back (a trip to Paris)',
        'a tour (noun): visiting lots of places in the same city/country (a tour of Europe; a package tour)'
      ],
      tips: [
        'Travel is usually a verb; for a noun, use journey or trip: How was your journey/trip? (not How was your travel?).',
        'Use go on with journey, trip, and tour: I went on a tour of London (not I made a tour).',
        'When saying goodbye, say Have a good journey/trip (not Have a good travel/tour).'
      ]
    }
  ],
  'F2F_PRE-U07B-1': [
    {
      title: 'Quantity phrases & holiday items',
      categories: [
        'Quantity phrases: a piece of chewing gum | a bar of soap | a bottle of perfume | a pair of shorts | a packet of tea | a tube of toothpaste | a roll of film',
        'Holiday items: shorts, shaving foam, a razor, sunglasses, shampoo, swimming trunks, swimming costume, tea, walking boots, a camera'
      ],
      tips: [
        'Piece, bottle, packet, pair, etc. are countable nouns and can be plural: three bottles of perfume, two pairs of shorts.',
        'Use swimming costume for swimming clothes in general; film can be countable or uncountable (How much film / How many films).'
      ]
    }
  ],
  'F2F_PRE-U07C-1': [
    {
      title: 'Expressions with go (to / with / -ing / for / on)',
      categories: [
        'go to + place: go to local villages',
        'go with + person: go with an excellent guide',
        'go + verb+ing (activity): go diving, go snorkelling, go swimming, go running, go walking',
        'go for a + noun (activity): go for a walk, go for a swim, go for a run',
        'go on + travel words: go on a tour, go on holiday, go on a business trip, go on a journey'
      ],
      tips: [
        'go for a + noun and go + verb+ing often mean the same thing: go for a swim/run/walk = go swimming/running/walking.'
      ]
    }
  ],
  'F2F_PRE-U07D-1': [
    {
      title: 'Hotel complaints and polite requests',
      categories: [
        "Complaints: I'm sorry, but I've got a bit of a problem | I'm afraid I've got a complaint | I'm sorry, but I think there's something wrong with ...",
        'Requests + infinitive: I wonder if I/you could ... ? | Could I/you ... ?',
        'Requests + verb+ing: Would you mind + verb+ing? (Would you mind sending someone to look at it?)'
      ],
      tips: [
        'I wonder if I/you could ... ? and Would you mind + -ing? are more polite than Can/Could I ... ?'
      ]
    }
  ],

  // Unit 8
  'F2F_PRE-U08A-1': [
    {
      title: 'Describing your home & UK vs. US floors',
      categories: [
        'Home adjectives & features: unusual, typical, spacious (lots of space), air conditioning, central heating, busy, close to (near), fashionable',
        'Floors (UK vs. US): ground floor (US: first floor) | first floor (US: second floor) | second floor (US: third floor) | top floor'
      ],
      tips: [
        'Notice the UK/US difference: British ground floor = American first floor.'
      ]
    },
    {
      title: 'for vs. since (Present Perfect & Past Simple)',
      categories: [
        'for + period of time (how long): for six years, for five years',
        'since + starting point in time: since 1995, since 2001'
      ],
      tips: [
        'We can use for with the Past Simple (I lived in Germany for two years), but we cannot answer Past Simple How long ... ? questions with since.',
        "Never use ago with Present Perfect: I've been married for two years (not since two years ago)."
      ]
    }
  ],
  'F2F_PRE-U08B-1': [
    {
      title: 'Going to dinner & giving advice',
      categories: [
        'People & manners: the host, the hostess, a guest, invite (someone), arrive on time, shake hands, kiss',
        'Courses of a meal: a starter, a main course, a dessert'
      ],
      tips: [
        'advice is uncountable: Could you give me some advice? or a piece of advice (not an advice).',
        'For purpose, use to + infinitive (to study English) or for + noun (for some coffee) — never for study or for to study.'
      ]
    }
  ],
  'F2F_PRE-U08C-1': [
    {
      title: 'Verb patterns (+ infinitive / to-infinitive / verb+ing)',
      categories: [
        '+ bare infinitive (do): should, can, must, might, will',
        '+ infinitive with to (to do): plan, would like, need, try, forget, decide',
        '+ verb+ing (doing): enjoy, like, start, finish, prefer',
        "Traveller's tips vocab: point at someone, a doorway, blow your nose, a plate, admire, take off (shoes)"
      ],
      tips: [
        'start, like, and prefer can take either verb+ing or to-infinitive with the same meaning (I started writing / to write a book).',
        'In British English, like/love + verb+ing is more common; in American English, like/love + to-infinitive is more common.'
      ]
    }
  ],
  'F2F_PRE-U08D-1': [
    {
      title: 'Adjectives to describe places (cities, people, weather, food)',
      categories: [
        'Towns/cities: industrial, polluted, crowded, touristy (usually negative), cosmopolitan, dangerous, welcoming',
        "People: welcoming, helpful, relaxed, reserved (don't show feelings), dangerous",
        'Weather: wet, freezing (extremely cold), changeable, windy',
        'Food: delicious, spicy, bland (very little flavour, usually negative), healthy'
      ],
      tips: [
        'We can also use hot to mean spicy: That chilli sauce is really hot!',
        "Never use like in the answer to What's/What are ... like? questions: They're very friendly (not They're like very friendly)."
      ]
    }
  ],

  // Unit 9
  'F2F_PRE-U09A-1': [
    {
      title: 'Everyday problems — collocations & meanings',
      categories: [
        'Travel & time: oversleep (on Monday mornings), get lost, miss a plane/train, get stuck in traffic, have an accident',
        "Forgetting & losing: run out of money/time, forget (someone's) birthday, leave your wallet at home, lose your keys"
      ],
      tips: [
        'In British English, use leave + place (leave your wallet at home); in American English, you can also say I forgot my wallet at home.',
        'run out of = use all of something so there is none left; miss = arrive too late to catch/do something.'
      ]
    }
  ],
  'F2F_PRE-U09B-1': [
    {
      title: 'Adjectives to describe feelings (-ed vs. -ing)',
      categories: [
        'Negative feelings: stressed (about), depressed, angry (with), embarrassed, guilty (about), upset, lonely, nervous, fed up (with), sad, annoyed',
        'Positive / calm feelings: pleased, satisfied (with), confident, calm'
      ],
      tips: [
        'Many feelings have -ing pairs for causes: depressing, pleasing, embarrassing, satisfying, annoying, boring, worrying, exciting, tiring.',
        'Say a situation is stressful (not stressing).',
        'Never use too to mean very: It was really beautiful (not It was too beautiful).'
      ]
    }
  ],
  'F2F_PRE-U09C-1': [
    {
      title: 'Literal vs. non-literal phrasal verbs',
      categories: [
        'Literal (meaning clear from verb + particle): move in, sit down, go away, take off, go back',
        'Non-literal (idiomatic meaning): get on with, put up with, give up, go on, turn up'
      ],
      tips: [
        'Phrasal verbs have two or three parts (verb + one or two particles) and are very common in spoken English.',
        'We often use well with get on with: I get on well with all my other neighbours.'
      ]
    }
  ],
  'F2F_PRE-U09D-1': [
    {
      title: 'Invitations and making arrangements',
      categories: [
        'Checking availability: Are you doing anything next Friday? | Are you free on Wednesday? | What are you doing on Tuesday?',
        "Inviting: Would you like to + infinitive? | Why don't we + infinitive?",
        "Responding & arranging: Yes, I'd love to | I'd love to, but I can't | Yes, that'd be great | Where/What time shall we meet? | How about six thirty?"
      ],
      tips: [
        "Use bare infinitive after Why don't we ... ? and to-infinitive after Would you like ... ?",
        "Say Yes, I'd love to or Yes, I'd love to come — never Yes, I'd love."
      ]
    }
  ],

  // Unit 10
  'F2F_PRE-U10A-1': [
    {
      title: 'Verbs often used in the passive (verb + noun pairs)',
      categories: [
        'Manufacturing & building: manufacture cars | make products (phones, shoes) | invent machines | build houses',
        'Media, arts & agriculture: publish newspapers/magazines/books | write books/plays | paint pictures | direct films | grow crops (rice, cotton)'
      ],
      tips: [
        'Use by + agent in passive sentences only when we want to say who or what did the action.'
      ]
    }
  ],
  'F2F_PRE-U10B-1': [
    {
      title: 'Indefinite pronouns (some- / any- / no- / every-)',
      categories: [
        'People: someone (positive), anyone (negative/question), no one (negative meaning), everyone (all)',
        'Places: somewhere, anywhere, nowhere, everywhere',
        'Things: something, anything, nothing, everything'
      ],
      tips: [
        '-body and -one mean the same for people (somebody = someone, anybody = anyone, nobody = no one, everybody = everyone).',
        "Use a positive verb with no one, nowhere, and nothing: No one likes it (not No one doesn't like it).",
        'Everyone, everywhere, and everything take a singular verb: Everyone is watching TV (not Everyone are).'
      ]
    }
  ],
  'F2F_PRE-U10C-1': [
    {
      title: 'Use of articles (a/an, the, no article)',
      categories: [
        'a / an: with jobs (He was a designer) | first mention (He had a small shop)',
        'the: second+ mention (The shop ...) | unique things (in the world) | superlatives (the most famous)',
        'no article: people/things in general (people love buying clothes) | most cities and countries (in Italy)'
      ],
      tips: [
        'Use the with some country names: the UK, the USA, the Czech Republic.',
        'Use the in fixed phrases: go to the cinema/shops, in the morning/afternoon, at the weekend, the news.'
      ]
    }
  ],
  'F2F_PRE-U10D-1': [
    {
      title: 'Shopping vocabulary & shop phrases',
      categories: [
        "Sizes & trying on: size (small, medium, large, extra large), a fitting room, try on, it doesn't fit",
        "Paying: sign here, a receipt, cash, here's your change",
        "Shop assistant vs. customer: Can I help you? / Does it fit? / How would you like to pay? vs. I'm just looking, thanks / Can I try this on? / I'll take it"
      ],
      tips: [
        'Say pay cash or pay by cash (or credit card) — not pay with cash.'
      ]
    }
  ],

  // Unit 11
  'F2F_PRE-U11A-1': [
    {
      title: 'News collocations & been vs. gone',
      categories: [
        'Collocations: get sacked (lose job for doing something wrong), get promoted (get a better job in same company), have an operation (on your knee), pass a driving test / get a driving licence',
        'Adverbs for news: just / already (between have/has and past participle in positives) | yet (end of negatives and questions)'
      ],
      tips: [
        "been = went and came back (He's just been to the shops — he's back now) vs. gone = went and hasn't come back yet (He's just gone to the shops — he's there now).",
        'In American English, Past Simple is often used with just, yet, and already (Did you do it yet?).'
      ]
    }
  ],
  'F2F_PRE-U11B-1': [
    {
      title: 'Crime verbs — rob vs. steal vs. burgle',
      categories: [
        'steal + money/things (not people or banks): steal money, My car was stolen',
        'rob + people/banks (not money or things): rob a bank, I was robbed',
        'burgle + houses/flats (not banks or cars): burgle houses, My flat was burgled (or I was burgled)',
        'Other crime words: murder (kill deliberately), break into (enter by breaking a window/lock), shoot / bullets, arrest, a victim, a suspect'
      ],
      tips: [
        'Steal, break, and shoot are irregular verbs; crime verbs are often used in the passive (My car was stolen; A man was arrested).',
        'Use the verb commit with crime: Have you ever committed a crime?'
      ]
    },
    {
      title: 'Crime word families (verb / criminal / crime)',
      categories: [
        'rob (verb) -> robber (criminal) -> robbery (crime)',
        'steal (verb) -> thief (criminal) -> theft (crime)',
        'burgle (verb) -> burglar (criminal) -> burglary (crime)',
        'murder (verb) -> murderer (criminal) -> murder (crime)'
      ],
      tips: [
        'The plural of thief is thieves.'
      ]
    }
  ],
  'F2F_PRE-U11C-1': [
    {
      title: 'Guessing meaning from context',
      categories: [
        'Step 1 — Part of speech: identify whether the word is a noun (damage, branch), verb (barked -> bark), or adjective (severe, weird, blind)',
        'Step 2 — Sentence clues: use surrounding words to infer meaning (e.g. severe storm = very bad; weird noise = unusual)'
      ],
      tips: [
        "You don't have to know the exact meaning of every word to understand a complete article or story."
      ]
    }
  ],
  'F2F_PRE-U11D-1': [
    {
      title: 'Echo questions (auxiliary & polarity matching)',
      categories: [
        "Positive statement -> positive echo (I'm going to Rome -> Are you? | I work for a TV company -> Do you?)",
        "Negative statement -> negative echo (I didn't go to work -> Didn't you? | Max doesn't want to sell it -> Doesn't he?)",
        'Matching auxiliaries: Present/Past Simple -> do/does/did | have got -> have/has | be -> am/is/are'
      ],
      tips: [
        "Use only the auxiliary + subject pronoun (Has she? not Has she had?; Doesn't he? not Doesn't Max?).",
        "Say Aren't I? (not Amn't I?) after You aren't ..."
      ]
    }
  ],

  // Unit 12
  'F2F_PRE-U12A-1': [
    {
      title: 'Money verbs (lend vs. borrow) & say vs. tell',
      categories: [
        'Lending & borrowing: lend money (to someone) = give for a period | borrow money (from someone) = take for a period | owe money (to someone) | pay money back',
        'Spending & earning: spend money (on), save money, earn money, win money, lose money, waste money (on), cost a lot of money, get money out (of the bank)',
        'Reporting verbs: say (never takes an object: He said that ...) vs. tell (always takes an object: He told me that ...)'
      ],
      tips: [
        'To ask for money, say Can I borrow £20? or Can you lend me £20?',
        "Use It's a waste of money when something is not very good or is too expensive.",
        'lend, spend, win, lose, cost, and get are irregular verbs.'
      ]
    }
  ],
  'F2F_PRE-U12B-1': [
    {
      title: 'Unusual activities',
      categories: [
        'Key terms: hypnotise (put someone into a nearly-asleep state where they hear and respond), a karaoke machine, dye your hair (change hair colour)'
      ],
      tips: [
        "In second conditional questions (What would you do if ... ?), answer concisely with (I think) I'd ... or I wouldn't ... without repeating the if-clause."
      ]
    }
  ],
  'F2F_PRE-U12C-1': [
    {
      title: 'Connecting words (2) — after, after that, while',
      categories: [
        'after + noun OR subject + verb: They left after breakfast | He became famous after he made a TV show',
        'after that + subject + verb (always a clause): After that he lived without food for 44 days',
        'while + continuous verb forms: While he was studying to be an actor, he used to do magic tricks'
      ],
      tips: [
        'Never put just a noun after after that — always follow after that with subject + verb.'
      ]
    }
  ]
};

function seedCurriculumF2FPre(dbArg) {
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

  let seq = 1;
  db.exec('BEGIN');
  try {
    for (const row of F2F_PRE_RAW) {
      const [id, cefr, sourceRef, goal, coreFocus, subPieces, outOfScope, vocab] = row;
      const vocabSetId = `VOC_${id.replace(/-/g, '_')}`;
      upsertStmt.run(
        id,
        'F2F_PRE',
        seq,
        cefr,
        sourceRef,
        goal,
        coreFocus,
        makeSubPieces(subPieces),
        outOfScope,
        vocabSetId,
        makeVocab(vocab),
        JSON.stringify(F2F_PRE_VOCAB_RULES[id] || [])
      );
      seq++;
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return {
    total: F2F_PRE_RAW.length,
    F2F_PRE: F2F_PRE_RAW.length
  };
}

if (require.main === module) {
  const result = seedCurriculumF2FPre(initDatabase());
  console.log(`Seed completado: ${result.total} hitos atómicos cargados/actualizados (F2F_PRE: ${result.F2F_PRE}).`);
}

module.exports = { seedCurriculumF2FPre, F2F_PRE_RAW, F2F_PRE_VOCAB_RULES };
