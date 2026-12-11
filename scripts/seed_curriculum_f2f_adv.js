/**
 * Seed del Catálogo Maestro de 40 Hitos Atómicos — face2face Advanced (F2F_ADV)
 * 10 Unidades × 4 Hitos por Unidad (A, B, C Real World, D Review & Accurate Writing)
 * sequence_order: 1..40 | book_code: "F2F_ADV" | cefr_level: "C1"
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

const F2F_ADV_RAW = [
  // ============================================================
  // UNIT 1: Let's talk (pp. 6–15)
  // ============================================================
  ['F2F_ADV-U01A-1', 'C1', 'face2face Advanced • Unit 1A (pp. 6-8)',
    'Make a good impression and discuss communication habits across past and present timeframes',
    'Time expressions with Past Simple and Present Perfect (ever since, so far, the last time, this is the first time)',
    [['Past Simple for finished timeframes (in your teens, last summer, the last time)', 'review'], ['Present Perfect for unfinished timeframes (so far, in the last few weeks, ever since)', 'introduce'], ['This is the first/second time + Present Perfect vs. Past Simple contrasts', 'reinforce']],
    'Cleft sentences (1B) and past perfect continuous',
    ['make eye contact', 'come into contact with', 'gossip', 'butt in', 'overhear', 'have a row', 'witter on', 'grumble', 'chat', 'bicker', 'chat someone up']],

  ['F2F_ADV-U01B-1', 'C1', 'face2face Advanced • Unit 1B (pp. 9-11)',
    'Talk about close friendships and highlight key information or contrasts naturally',
    'Cleft sentences: what clauses (What I do is..., What happens is...) and it clauses (It\'s my friends that/who...)',
    [['What-clefts to spotlight new info or actions (What + subject + do + be + infinitive)', 'introduce'], ['It-clefts for emphasis or contrast (It\'s + focus + who/that + clause, singular be)', 'introduce'], ['Conversational alternatives (The thing I hate is..., The reason why... is...)', 'reinforce']],
    'Negative/restrictive inversion (Unit 3B) and explaining/paraphrasing (1C)',
    ['on the same wavelength', 'on purpose', 'on good terms', 'on a regular basis', 'on average', 'in phases', 'in the long run', 'in touch', 'in common', 'in contact', 'out of habit', 'out of your depth', 'out of control', 'out of fashion', 'out of necessity']],

  ['F2F_ADV-U01C-1', 'C1', 'face2face Advanced • Unit 1C Real World (pp. 12-13)',
    'Discuss favourite sayings and clarify or paraphrase ideas smoothly in conversation',
    'Real World: Explaining and paraphrasing (What I\'m trying to say is..., Which basically means..., By which I mean..., In other words...)',
    [['What/which paraphrasing frames (What I mean by that is..., Which simply means...)', 'introduce'], ['Short reformulation signposts (To put it simply, Or to put it another way, In other words)', 'introduce'], ['Explaining idioms and sayings naturally to a listener', 'reinforce']],
    'Connecting words of addition and homophone spelling rules (Accurate Writing p. 15)',
    ['Rome wasn\'t built in a day', 'don\'t make a mountain out of a molehill', 'once bitten, twice shy', 'actions speak louder than words', 'one man\'s meat is another man\'s poison', 'engage brain before mouth', 'nothing ventured, nothing gained', 'better late than never', 'which basically means', 'and what that means is', 'what I mean by that is', 'by which I mean', 'what I\'m trying to say is', 'which is to say', 'to put it simply', 'that is to say', 'or to put it another way', 'in other words']],

  ['F2F_ADV-U01D-1', 'C1', 'face2face Advanced • Unit 1 Review & Accurate Writing (pp. 14-15)',
    'Link supporting points cleanly in speaking and writing and avoid high-frequency homophone slips',
    'Connecting words of addition (also, as well, too, what\'s more, besides, not only... but) and common homophones (whose/who\'s, their/they\'re/there, you\'re/your, \'ve/of)',
    [['Clause position for also, as well, too vs. sentence-initial what\'s more / besides', 'introduce'], ['Emphasis with not only... but... and negative addition with either', 'reinforce'], ['Spotting and fixing homophone traps (who\'s/whose, they\'re/their/there, might\'ve)', 'review']],
    'Relative clauses with prepositions (Unit 2A)',
    ['as well', 'too', 'also', 'not only... but', 'what\'s more', 'besides', 'either', 'whose / who\'s', 'there / they\'re / their', 'you\'re / your', 'of / \'ve']],

  // ============================================================
  // UNIT 2: Remarkable! (pp. 16–25)
  // ============================================================
  ['F2F_ADV-U02A-1', 'C1', 'face2face Advanced • Unit 2A (pp. 16-18)',
    'Describe exceptional people and achievements with precise register and strong emphasis',
    'Relative clauses with prepositions (formal preposition + whom/which vs. spoken end-preposition) and intensifying adverbs',
    [['Formal preposition + whom/which vs. natural spoken end-preposition', 'introduce'], ['Intensifying adverbs with non-gradable adjectives (absolutely, completely, utterly, totally)', 'introduce'], ['High-frequency adverb-adjective/verb collocations (bitterly disappointed, vividly remember)', 'reinforce']],
    'Participle clauses (2B) and adjective word order',
    ['absolutely', 'completely', 'entirely', 'totally', 'utterly', 'thoroughly enjoy', 'deeply frustrated', 'highly likely', 'extremely unlikely', 'firmly believe', 'strongly believe', 'bitterly regret', 'bitterly disappointed', 'completely agree', 'entirely agree', 'vividly remember', 'distinctly remember', 'quite remarkable']],

  ['F2F_ADV-U02B-1', 'C1', 'face2face Advanced • Unit 2B (pp. 19-21)',
    'Describe memorable places vividly and concisely using layered descriptions and participle clauses',
    'Participle clauses (present -ing and past -ed participles) and adjective word order (opinion → size → age → colour → origin → material)',
    [['Present and past participle clauses to link actions/reasons concisely', 'introduce'], ['Natural adjective word order without overloading a noun phrase', 'introduce'], ['Using with/in phrases or relative clauses to keep descriptions fluent', 'reinforce']],
    'Making recommendations (2C) and introductory it (Unit 3A)',
    ['beautiful white sandy beaches', 'stark modern log cabins', 'massive 160-year-old tortoises', 'charming rustic stone cottages', 'breathtaking high snow-capped peaks', 'delicious Thai fish and coconut curries', 'extravagant white marble buildings', 'picture-book medieval Italian villages', 'original watercolour painting']],

  ['F2F_ADV-U02C-1', 'C1', 'face2face Advanced • Unit 2C Real World (pp. 22-23)',
    'Recommend places to visit and warn listeners about downsides tactfully',
    'Real World: Making recommendations (well worth visiting, don\'t miss, I\'d steer clear of, if you\'re into...)',
    [['Strong positive recommendation frames (well worth + -ing, whatever you do don\'t miss)', 'introduce'], ['Tailoring suggestions to interests and warning gently against overrated spots', 'introduce'], ['Describing places with rich C1 descriptive adjectives', 'reinforce']],
    'Connecting words of time and apostrophe punctuation (2D)',
    ['diverse', 'cosmopolitan', 'rugged', 'quaint', 'golden', 'medieval', 'unspoilt', 'meandering', 'unique', 'spoilt for choice', 'well worth visiting', 'whatever you do, don\'t miss', 'I\'d steer clear of', 'if you\'re into', 'off the beaten track', 'tourist trap']],

  ['F2F_ADV-U02D-1', 'C1', 'face2face Advanced • Unit 2 Review & Accurate Writing (pp. 24-25)',
    'Sequence biographical and travel narratives smoothly with accurate time linkers and apostrophes',
    'Connecting words: time (1) (the moment, as soon as, ever since, originally, from then on, meanwhile, afterwards) and apostrophes',
    [['Anchoring chronology with originally, from then on, ever since, the moment', 'introduce'], ['Showing simultaneous vs. subsequent events (meanwhile, while, afterwards)', 'reinforce'], ['Checking possessive vs. contraction apostrophes accurately', 'review']],
    'Introductory it and inversion (Unit 3)',
    ['the moment', 'as soon as', 'ever since', 'first', 'originally', 'from then on', 'ever since then', 'while', 'as', 'afterwards', 'then', 'meanwhile']],

  // ============================================================
  // UNIT 3: Well-being (pp. 26–35)
  // ============================================================
  ['F2F_ADV-U03A-1', 'C1', 'face2face Advanced • Unit 3A (pp. 26-28)',
    'Discuss confidence, impostor syndrome, and personality traits with nuanced positive/negative connotation',
    'Introductory it (It\'s + adj + to / that / -ing; find/consider it + adj + to; It\'s no use/worth + -ing)',
    [['Introductory it to front feelings, judgements, and general truths naturally', 'introduce'], ['Verb + it + adj + to/that (find it hard to, make it clear that)', 'introduce'], ['Choosing positive vs. negative character connotations (assertive vs. pushy, thrifty vs. stingy)', 'reinforce']],
    'Negative inversion (3B) and euphemisms (3C)',
    ['courageous', 'determined', 'meticulous', 'generous', 'trusting', 'thrifty', 'confident', 'spontaneous', 'cautious', 'reckless', 'obstinate', 'finicky', 'extravagant', 'gullible', 'tight-fisted', 'arrogant', 'impetuous', 'timid']],

  ['F2F_ADV-U03B-1', 'C1', 'face2face Advanced • Unit 3B (pp. 29-31)',
    'Discuss health, well-being habits, and research findings with selective dramatic emphasis',
    'Inversion after negative/restrictive adverbials (Rarely do..., Seldom have..., Never before..., Not only... but also..., Little did...)',
    [['Auxiliary inversion after Rarely / Seldom / Never / Hardly / Little', 'introduce'], ['Using Not only + aux + subject + verb, but also... cleanly', 'introduce'], ['Talking about health and well-being habits with phrasal verbs', 'reinforce']],
    'Euphemisms and tactful speaking (3C)',
    ['get over something', 'swell up', 'pick up', 'be blocked up', 'go down with something', 'go around', 'put someone on something', 'come out in something', 'seldom', 'very rarely', 'not only... but also', 'not until', 'only recently', 'under no circumstances', 'no way']],

  ['F2F_ADV-U03C-1', 'C1', 'face2face Advanced • Unit 3C Real World (pp. 32-33)',
    'Deliver sensitive feedback or bad news diplomatically using softeners and euphemisms',
    'Real World: Being tactful (softening direct statements, euphemisms, hedging with a bit / slightly / not quite)',
    [['Softening criticism with not exactly / a bit / to be honest / I\'m afraid', 'introduce'], ['Recognizing and using everyday euphemisms naturally without sounding evasive', 'introduce'], ['Role-playing delicate everyday situations calmly', 'reinforce']],
    'Connecting words of contrast and compound spelling (3D)',
    ['economical with the truth', 'a senior citizen', 'behind the times', 'see better days', 'get on a bit', 'hard of hearing', 'be under the weather', 'a bit of a handful', 'challenging', 'a bit on the chilly side', 'we were planning to', 'could do with being', 'it could have been a bit', 'I\'d go for... if I were you', 'sort of interesting in parts', 'on the tough side', 'quite honestly', 'I\'ve seen better']],

  ['F2F_ADV-U03D-1', 'C1', 'face2face Advanced • Unit 3 Review & Accurate Writing (pp. 34-35)',
    'Present both sides of an argument cleanly using contrast linkers and accurate compound spelling',
    'Connecting words: contrast (1) (although, even though, whereas, however, yet) and spelling (one word, two words, or hyphenated)',
    [['Contrasting clauses with although / even though / whereas vs. sentence-level however', 'introduce'], ['Balancing two sides of a well-being or lifestyle argument', 'reinforce'], ['Distinguishing everyday vs. every day and hyphenated compound modifiers', 'review']],
    'Future phrases and future in the past (Unit 4)',
    ['although', 'even though', 'whereas', 'however', 'but', 'everyday', 'every day', 'everyone', 'every one', 'anyone', 'any one', 'anyway', 'in any way', 'maybe', 'may be', 'a hundred-year-old']],

  // ============================================================
  // UNIT 4: Civilised (pp. 36–45)
  // ============================================================
  ['F2F_ADV-U04A-1', 'C1', 'face2face Advanced • Unit 4A (pp. 36-38)',
    'Discuss news stories and predict social or media trends with nuanced certainty',
    'Phrases referring to the future (be about to, be due to, be bound to, be likely/unlikely to, be on the verge/brink of)',
    [['Imminent and scheduled future (be about to, be due to, be on the verge of + -ing)', 'introduce'], ['Expressing certainty and probability (be bound to, be likely/unlikely to)', 'introduce'], ['Using natural news collocations to discuss current events', 'reinforce']],
    'Future in the past (4B) and newspaper persuasion (4C)',
    ['read the tabloids', 'glossy magazines', 'seek publicity', 'hold a press conference', 'receive a lot of coverage', 'sue for libel', 'hit the headlines', 'make the front page', 'issue a press release', 'run a story', 'be due to', 'be set to', 'be about to', 'be on the verge of', 'be on the brink of', 'be bound to', 'be likely to', 'be unlikely to']],

  ['F2F_ADV-U04B-1', 'C1', 'face2face Advanced • Unit 4B (pp. 39-41)',
    'Talk about urban life, inventions, and past expectations that changed or came true',
    'Future in the past (was/were going to, would, was/were about to, was/were supposed to, was/were due to)',
    [['Past plans and expectations (was going to, was supposed to, was due to)', 'introduce'], ['Unfulfilled imminent actions (was about to... when...) and historical foresight (would later become)', 'introduce'], ['Choosing accurately between near synonyms in city and tech contexts', 'reinforce']],
    'Newspaper language and persuading (4C)',
    ['humans', 'disease', 'pestilences', 'settlement', 'country folk', 'rural inhabitants', 'villagers', 'improvements', 'developments', 'countryside', 'was going to', 'would go on to', 'was supposed to', 'was about to', 'was to']],

  ['F2F_ADV-U04C-1', 'C1', 'face2face Advanced • Unit 4C Real World (pp. 42-43)',
    'Interpret punchy newspaper language and persuade others to back an idea or angle',
    'Real World: Persuading (surely you can see..., wouldn\'t you agree..., just think about..., you\'ve got to admit...) and newspaper language (headline register, punchy press verbs/nouns)',
    [['Persuasive openers and rhetorical nudges (Surely..., Wouldn\'t you say..., Just imagine...)', 'introduce'], ['Responding to resistance while staying friendly and convincing', 'introduce'], ['Newspaper language: decoding and using punchy headline register and press verbs/nouns', 'reinforce']],
    'Contrast linkers (2) and capital letters/full stops (4D)',
    ['make a splash', 'back', 'axe', 'bid', 'clash', 'pledge', 'probe', 'spark', 'surely you can see', 'wouldn\'t you agree', 'you\'ve got to admit', 'just think about', 'don\'t you think', 'win someone over']],

  ['F2F_ADV-U04D-1', 'C1', 'face2face Advanced • Unit 4 Review & Accurate Writing (pp. 44-45)',
    'Contrast competing viewpoints smoothly with advanced concession linkers and clean sentence boundaries',
    'Connecting words: contrast (2) (despite, in spite of, although, nonetheless, nevertheless, however) and punctuation (capital letters and full stops)',
    [['Despite / in spite of + noun/-ing/the fact that vs. although + clause', 'introduce'], ['Formal concession pivots with nonetheless and nevertheless', 'introduce'], ['Fixing run-on sentences and capitalization errors cleanly', 'review']],
    'Reflexive pronouns and verb + -ing/to patterns (Unit 5)',
    ['but', 'although', 'though', 'despite', 'despite the fact that', 'in spite of', 'in spite of the fact that', 'nevertheless', 'nonetheless', 'however']],

  // ============================================================
  // UNIT 5: It's just a job! (pp. 46–55)
  // ============================================================
  ['F2F_ADV-U05A-1', 'C1', 'face2face Advanced • Unit 5A (pp. 46-48)',
    'Talk about behind-the-scenes work realities using nuanced reflexive pronouns and prefixes',
    'Reflexive pronouns (2) (emphasis, by myself vs. myself, each other vs. themselves) and word building (1): prefixes with multiple meanings (over-, under-, out-, mis-, re-)',
    [['Emphatic reflexives (I fixed it myself) vs. alone (by myself / on my own)', 'introduce'], ['Contrasting reflexive themselves vs. reciprocal each other / one another', 'introduce'], ['Word building (1): prefixes with multiple meanings (over-, under-, out-, mis-, re-)', 'reinforce']],
    'Verb + infinitive vs. verb + -ing patterns (5B)',
    ['interaction', 'interlocked', 'counterbalance', 'counter-attack', 'superwoman', 'super-rich', 'overworked', 'overhead', 'semi-famous', 'semicircle', 'underpaid', 'underfoot', 'pseudo-friendship', 'by myself', 'each other', 'exert yourself', 'pride ourselves on', 'occupy myself']],

  ['F2F_ADV-U05B-1', 'C1', 'face2face Advanced • Unit 5B (pp. 49-51)',
    'Discuss career choices, early ambitions, and everyday responsibilities with accurate verb patterns',
    'Verb + infinitive with to or verb + -ing (2) (meaning-change verbs: remember, forget, regret, stop, try, mean, go on) and verb-noun collocations',
    [['Meaning shifts with remember / forget / regret / stop / try / mean / go on', 'introduce'], ['Verb + object + to-infinitive vs. verb + -ing accuracy', 'reinforce'], ['High-frequency verb-noun collocations in study and work contexts', 'introduce']],
    'Conversational strategies (5C)',
    ['do a degree', 'do work experience', 'do a course', 'do an exam', 'do research', 'go on a course', 'carry out research', 'sit an exam', 'enrol on a course', 'take an exam', 'gain work experience', 'get a place at university', 'obtain a degree', 'get a good education', 'be awarded a degree', 'achieve good results']],

  ['F2F_ADV-U05C-1', 'C1', 'face2face Advanced • Unit 5C Real World (pp. 52-53)',
    'Manage priorities and keep live conversations flowing naturally using turn-taking strategies',
    'Real World: Conversational strategies (holding the floor, interrupting politely, getting back to the point, checking understanding)',
    [['Polite interruption and turn-taking (Sorry to jump in, Can I just add...)', 'introduce'], ['Returning to the main topic (Anyway, as I was saying..., Getting back to...)', 'introduce'], ['Using natural work-life priority expressions in live dialogue', 'reinforce']],
    'Connecting words of time (2) and ie/ei spelling (5D)',
    ['be stuck in a rut', 'a dead-end job', 'take on too much work', 'be snowed under', 'talk shop', 'team player', 'be self-employed', 'a pittance', 'a fortune', 'high-powered', 'run-of-the-mill', 'work experience', 'shadow someone', 'a deadline', 'against the clock', 'be up to your eyes in something', 'take it easy', 'climb the career ladder', 'not to mention', 'that\'s exactly what I was trying to get at', 'you were saying?', 'all I\'m saying is', 'to get back to what I was saying', 'I\'m with you on that', 'I\'d go along with that', 'you\'ve got me there', 'I can\'t disagree with that', 'oh, I don\'t know about that']],

  ['F2F_ADV-U05D-1', 'C1', 'face2face Advanced • Unit 5 Review & Accurate Writing (pp. 54-55)',
    'Organize complex timelines cleanly in narratives and avoid common ie/ei spelling traps',
    'Connecting words: time (2) (instantly, at once, previously, straightaway, subsequent, eventually, prior to, up until) and spelling (ie or ei)',
    [['Immediate vs. delayed time linkers (instantly, straightaway vs. eventually, finally)', 'introduce'], ['Formal sequence linkers (previously, prior to, following, subsequent)', 'introduce'], ['Mastering high-frequency ie/ei spellings (receive, achieve, patience, weight)', 'review']],
    'Formal/informal comparisons and adverbial position (Unit 6)',
    ['instantly', 'straightaway', 'at once', 'previously', 'before', 'immediately', 'subsequent to', 'after', 'later', 'eventually', 'at the end', 'lately', 'finally', 'up until', 'prior to']],

  // ============================================================
  // UNIT 6: Ask the public (pp. 56–65)
  // ============================================================
  ['F2F_ADV-U06A-1', 'C1', 'face2face Advanced • Unit 6A (pp. 56-58)',
    'Discuss quirky human behaviour and make nuanced formal and informal comparisons',
    'Formal and informal ways of comparing (nowhere near as..., nothing like as..., by far the..., considerably/vastly/slightly + comparative, the more... the more...)',
    [['Strong informal modifiers (nowhere near as, nothing like as, miles better)', 'introduce'], ['Formal/precise comparison modifiers (considerably, significantly, marginally, far less)', 'introduce'], ['Distinguishing words with different but related meanings accurately', 'reinforce']],
    'Position of adverbials (6B) and storytelling (6C)',
    ['odd', 'sweet', 'top', 'branch', 'flat', 'break', 'plain', 'heavy', 'decidedly', 'a good deal', 'significantly', 'distinctly', 'somewhat', 'barely', 'marginally', 'nowhere near as', 'not half as... as', 'pretty much the same', 'more or less the same']],

  ['F2F_ADV-U06B-1', 'C1', 'face2face Advanced • Unit 6B (pp. 59-61)',
    'Evaluate advertising campaigns and ethical persuasion with natural adverbial placement',
    'Position of adverbials (front, mid, and end position for manner, frequency, comment, and focusing adverbials) and word pairs',
    [['Placing frequency, manner, and time adverbials naturally in a clause', 'introduce'], ['Fronting comment adverbials (surprisingly, frankly) vs. mid-position focusing adverbs (only, even, simply)', 'introduce'], ['Using natural fixed word pairs (sick and tired, pros and cons, trial and error)', 'reinforce']],
    'Dramatic verbs and storytelling (6C)',
    ['take it or leave it', 'on and off', 'hit and miss', 'pick and choose', 'make or break', 'each and every', 'part and parcel of', 'sick and tired of', 'over and over again', 'in leaps and bounds']],

  ['F2F_ADV-U06C-1', 'C1', 'face2face Advanced • Unit 6C Real World (pp. 62-63)',
    'Tell engaging stories with vivid dramatic verbs and natural spoken pacing',
    'Real World: Telling a story (setting the scene, building suspense, switching to historic present, wrapping up a punchline)',
    [['Opening and pacing a story (You\'ll never guess what happened..., Next thing I knew...)', 'introduce'], ['Building vivid scenes with dramatic verbs instead of basic verbs', 'introduce'], ['Reacting as an active listener during a story', 'reinforce']],
    'Connecting words of purpose and colons/semicolons (6D)',
    ['cajole someone into', 'leap up', 'grab', 'storm out', 'nudge', 'hiss', 'drag', 'you\'ll never guess what happened', 'next thing I knew', 'out of nowhere', 'to cut a long story short', 'all of a sudden']],

  ['F2F_ADV-U06D-1', 'C1', 'face2face Advanced • Unit 6 Review & Accurate Writing (pp. 64-65)',
    'Express clear purpose in speaking and writing and use colons and semicolons accurately',
    'Connecting words: purpose (so as to, in order to, so that, for fear of, in case) and punctuation (colons and semicolons)',
    [['Expressing purpose with so as (not) to / in order (not) to + infinitive vs. so that + clause', 'introduce'], ['Negative purpose and precaution (so as not to, in case)', 'reinforce'], ['Using colons to introduce lists/explanations and semicolons to link related clauses', 'review']],
    'Non-basic conditionals and impersonal reporting (Unit 7)',
    ['so as to', 'so as not to', 'in order to', 'in order not to', 'in order for', 'in order that', 'so that', 'so']],

  // ============================================================
  // UNIT 7: Laying down the law (pp. 66–75)
  // ============================================================
  ['F2F_ADV-U07A-1', 'C1', 'face2face Advanced • Unit 7A (pp. 66-68)',
    'Debate rules, justice, and hypothetical outcomes using advanced non-basic conditionals',
    'Conditionals: non-basic forms (mixed conditionals, Should you..., Were I to..., Had we..., But for..., Provided that...)',
    [['Mixed conditionals connecting past choices to present results (and vice versa)', 'introduce'], ['Inverted conditionals (Should..., Were... to..., Had...) and But for + noun', 'introduce'], ['Natural phrases with get in everyday rule and problem discussions', 'reinforce']],
    'Impersonal report structures (7B) and question intonation (7C)',
    ['get your own back on someone', 'get away with something', 'get round something', 'get round to something', 'get through to someone', 'get at someone', 'get into something', 'should you happen to', 'were they to', 'had she not']],

  ['F2F_ADV-U07B-1', 'C1', 'face2face Advanced • Unit 7B (pp. 69-71)',
    'Report news headlines and public claims objectively using impersonal report structures',
    'Impersonal report structures (It is believed/alleged/thought that...; Subject + is said/thought + to + inf / to have + pp) and phrasal nouns',
    [['It is widely believed/claimed/reported that... for objective distance', 'introduce'], ['Subject + is thought/said to be vs. to have + past participle', 'introduce'], ['Using high-frequency phrasal nouns (breakthrough, crackdown, setback, outcome)', 'reinforce']],
    'Functions and intonation of questions (7C)',
    ['break-up', 'setback', 'outcry', 'onset', 'outlook', 'downpour', 'input', 'kick-off', 'breakdown', 'get-together', 'intake', 'update', 'upshot', 'overkill', 'downtime']],

  ['F2F_ADV-U07C-1', 'C1', 'face2face Advanced • Unit 7C Real World (pp. 72-73)',
    'Use nuanced questions, echo questions, and everyday metaphors to probe or challenge ideas',
    'Real World: Functions and intonation of questions (rhetorical, checking, echo, and polite probing questions) and metaphors',
    [['Using rhetorical, echo, and tag questions to express surprise, doubt, or emphasis', 'introduce'], ['Matching rising vs. falling intonation to real communicative intent', 'introduce'], ['Understanding and using vivid everyday metaphors naturally', 'reinforce']],
    'Connecting words of condition (7D)',
    ['grill', 'warm', 'storm', 'flood', 'bright', 'dawn on', 'freeze', 'fly', 'crack under pressure', 'how come?', 'how should I know?', 'so what?', 'isn\'t that a coincidence?', 'could we just go over this one more time?']],

  ['F2F_ADV-U07D-1', 'C1', 'face2face Advanced • Unit 7 Review & Accurate Writing (pp. 74-75)',
    'State precise conditions and exceptions when debating rules or proposing solutions',
    'Connecting words: condition (unless, in case, as long as, otherwise, provided/providing that, whether, supposing)',
    [['Distinguishing unless (= if not), in case (precaution), and as long as / provided that', 'introduce'], ['Using otherwise and supposing to explore consequences smoothly', 'introduce'], ['Expressing open alternatives with whether... or not', 'reinforce']],
    'Unreal past verb forms for present/future (Unit 8A)',
    ['unless', 'in case', 'otherwise', 'provided', 'providing', 'as long as', 'assuming', 'whether... or', 'imagine', 'suppose', 'supposing']],

  // ============================================================
  // UNIT 8: What's stopping you? (pp. 76–85)
  // ============================================================
  ['F2F_ADV-U08A-1', 'C1', 'face2face Advanced • Unit 8A (pp. 76-78)',
    'Express wishes, preferences, and urgency about present or future changes using unreal past forms',
    'Past verb forms with present or future meaning (I wish / If only + past, It\'s (high) time + past, I\'d rather + subject + past, Suppose/Imagine + past)',
    [['I wish / If only + past simple / would for present wishes and desired changes', 'introduce'], ['It\'s high/about time + subject + past simple & I\'d rather + subject + past simple', 'introduce'], ['Natural phrases with time in daily planning and priorities', 'reinforce']],
    'Whoever/whatever/wherever and suffixes (8B)',
    ['have time to kill', 'in plenty of time', 'take your time', 'have time to spare', 'for the time being', 'it\'s only a matter of time', 'there\'s no time like the present', 'have no time for', 'find time', 'give someone a hard time', 'it\'s high time', 'it\'s about time', 'I\'d sooner', 'I\'d rather', 'I\'d prefer it if']],

  ['F2F_ADV-U08B-1', 'C1', 'face2face Advanced • Unit 8B (pp. 79-81)',
    'Discuss fears, resilience, and flexible generalizations using -ever words and suffixes',
    'Whenever, whoever, whatever, wherever, however, whichever and word building (2): suffixes',
    [['Using whoever, whatever, wherever, whenever, whichever cleanly in clauses', 'introduce'], ['Concessive however + adjective/adverb (However scared you feel...)', 'introduce'], ['Expanding vocabulary accurately with productive noun/adjective/verb suffixes', 'reinforce']],
    'Explaining choices and idiomatic phrases (8C)',
    ['wherever', 'whoever', 'whenever', 'whatever', 'whichever', 'however', 'disturbance', 'survival', 'recovery', 'excitement', 'failure', 'division', 'cowardly', 'sympathetic', 'remarkable', 'rationalise', 'widen', 'clarify']],

  ['F2F_ADV-U08C-1', 'C1', 'face2face Advanced • Unit 8C Real World (pp. 82-83)',
    'Weigh pros and cons and explain personal choices persuasively in conversation',
    'Real World: Explaining choices (What swung it for me was..., I opted for... because..., Looking at the pros and cons..., All things considered...)',
    [['Framing reasons for a decision (What swung it for me was..., On balance, I went for...)', 'introduce'], ['Comparing trade-offs smoothly with everyday idiomatic phrases', 'introduce'], ['Defending a personal choice calmly in discussion', 'reinforce']],
    'Comment adverbials and commonly misspelled words (8D)',
    ['all things considered', 'on balance', 'what swung it for me', 'weigh up the pros and cons', 'in two minds', 'make up your mind', 'at the end of the day', 'give or take', 'for the sake of', 'have second thoughts', 'opt for', 'come down to']],

  ['F2F_ADV-U08D-1', 'C1', 'face2face Advanced • Unit 8 Review & Accurate Writing (pp. 84-85)',
    'Signal personal attitude clearly with comment adverbials and avoid high-frequency spelling errors',
    'Connecting words: comment adverbials (obviously, personally, frankly, fortunately, undoubtedly, surely, in fact, surprisingly) and commonly misspelled words',
    [['Positioning comment adverbials cleanly to show stance and tone', 'introduce'], ['Using frankly, undoubtedly, and in fact to strengthen an opinion naturally', 'reinforce'], ['Checking commonly misspelled C1 words (necessary, definitely, accommodate, separate)', 'review']],
    'Simple vs. continuous meaning-change verbs (Unit 9A)',
    ['obviously', 'fortunately', 'unfortunately', 'quite honestly', 'to be honest', 'surely', 'in fact', 'clearly', 'amazingly', 'frankly', 'apparently', 'according to', 'necessary', 'accommodate', 'exaggerate', 'colleague']],

  // ============================================================
  // UNIT 9: Cash (pp. 86–95)
  // ============================================================
  ['F2F_ADV-U09A-1', 'C1', 'face2face Advanced • Unit 9A (pp. 86-88)',
    'Discuss spending habits, value, and experiences vs. possessions using subtle verb aspect contrasts',
    'Simple v continuous: verbs with different meanings (think, see, appear, expect, feel, have, weigh, taste, be + being)',
    [['State vs. action meaning shifts (I think vs. I\'m thinking, She appears kind vs. She\'s appearing on TV)', 'introduce'], ['Temporary behaviour with be + being (He\'s being unusually generous today)', 'introduce'], ['Natural everyday price, cost, and value vocabulary', 'reinforce']],
    'a/an vs. one and few/a few/quite a few (9B)',
    ['reasonably priced', 'half price', 'priceless', 'price tag', 'overpriced', 'cost-effective', 'cost of living', 'cost a fortune', 'cast-offs', 'have second thoughts', 'be being difficult', 'flash sports car']],

  ['F2F_ADV-U09B-1', 'C1', 'face2face Advanced • Unit 9B (pp. 89-91)',
    'Discuss cashless living and everyday quantifiers with precision in articles and quantity',
    'Articles review (a/an, the, or no article), a/an v one; few, a few, quite a few (and little, a little) & word building (3): productive suffixes (-free, -proof, -friendly, -worthy)',
    [['Articles review: a/an, the, or no article in generalisations and specific references', 'review'], ['Choosing a/an vs. one for emphasis, contrast, and exact numbers', 'introduce'], ['Positive vs. negative nuance: a few / quite a few vs. few (and a little vs. little)', 'introduce'], ['Forming natural compound adjectives with -free, -friendly, -proof, -worthy', 'reinforce']],
    'Presenting information (9C)',
    ['community-led', 'money-minded', 'stress-free', 'noteworthy', 'trustworthy', 'washable', 'unpredictable', 'waterproof', 'reddish', 'sixish', 'childish', 'health-conscious', 'self-conscious', 'stress-related', 'quite a few', 'a few', 'few', 'a little']],

  ['F2F_ADV-U09C-1', 'C1', 'face2face Advanced • Unit 9C Real World (pp. 92-93)',
    'Deliver a clear, structured 2-minute talk explaining trends or everyday economic news',
    'Real World: Presenting information (signposting structure, highlighting key points, moving on, summarizing)',
    [['Opening and signposting a short talk (I\'d like to start by..., Moving on to...)', 'introduce'], ['Highlighting takeaways and closing crisply (What this shows is..., To sum up...)', 'introduce'], ['Discussing everyday news and cost-of-living trends clearly', 'reinforce']],
    'Reason/result linkers and -ible/-able spelling (9D)',
    ['mass-produced', 'overseas aid', 'developing countries', 'renewable energy', 'housing market', 'economic superpower', 'record levels', 'economic growth', 'economic decline', 'earth\'s resources', 'nuclear power', 'gender discrimination', 'I\'m going to divide the talk into', 'first of all', 'let\'s start with', 'to return to something I mentioned earlier', 'let\'s move on to', 'leaving that aside for a moment', 'so to sum up', 'just to recap', 'in conclusion', 'last but not least']],

  ['F2F_ADV-U09D-1', 'C1', 'face2face Advanced • Unit 9 Review & Accurate Writing (pp. 94-95)',
    'Connect causes and consequences smoothly and spell high-frequency -ible/-able adjectives accurately',
    'Connecting words: reason and result (due to, owing to, because of, since, as, consequently, therefore, as a result) and spelling (-ible or -able)',
    [['Due to / owing to / because of + noun/-ing vs. because / since / as + clause', 'introduce'], ['Showing clear results with consequently, therefore, and as a result', 'introduce'], ['Mastering -able vs. -ible spellings (reliable, affordable, understandable, sensible, edible)', 'review']],
    'Subject/verb agreement and certainty modals (Unit 10)',
    ['because', 'because of', 'since', 'as', 'so', 'as a result', 'therefore', 'consequently', 'due to', 'owing to', 'edible', 'flexible', 'responsible', 'sensible', 'understandable', 'noticeable']],

  // ============================================================
  // UNIT 10: The key to success (pp. 96–105)
  // ============================================================
  ['F2F_ADV-U10A-1', 'C1', 'face2face Advanced • Unit 10A (pp. 96-98)',
    'Discuss creativity, inventions, and innovative thinking with accurate subject-verb agreement',
    'Subject/verb agreement (gerund/clause subjects, collective nouns, quantifiers, neither/either, uncountable/plural-form nouns) and noun collocations',
    [['Singular verb agreement with gerund/clause subjects (Having new ideas is...)', 'introduce'], ['Agreement with collective nouns, quantifiers (a number of vs. the number of), and plural-looking nouns (news, politics)', 'introduce'], ['Natural creativity and problem-solving noun collocations', 'reinforce']],
    'Modals of certainty (10B) and giving advice (10C)',
    ['push the envelope', 'spark an idea', 'fresh approach', 'break the mould', 'a stroke of genius', 'think outside the box', 'information superhighway', 'a thing of the past', 'financial failure', 'the number of', 'a number of']],

  ['F2F_ADV-U10B-1', 'C1', 'face2face Advanced • Unit 10B (pp. 99-101)',
    'Discuss perseverance, setbacks, and success with calibrated certainty across past, present, and future',
    'Modal verbs (1): functions review & Modal verbs (2): levels of certainty about the past, present, and future (must/can\'t/might/could + be / have + pp; should/ought to; be able to vs. manage to) and collocating antonyms',
    [['Modal verbs (1) functions review: obligation, permission, advice, and ability', 'review'], ['Expressing strong certainty vs. possibility across past, present, and future', 'introduce'], ['Single past achievement with managed to / was able to (NOT could)', 'introduce'], ['Choosing context-accurate antonyms (a rough idea vs. a clear idea, a faint possibility vs. a strong possibility)', 'reinforce']],
    'Colloquial language and giving advice (10C)',
    ['a clear idea', 'a vague idea', 'a rough idea', 'an opaque glass', 'an easy decision', 'slim-fit jeans', 'a rough surface', 'a smooth surface', 'a calm sea', 'a light meal', 'a heavy meal', 'a gentle wind', 'a strong wind', 'dry wine', 'plain food', 'rich food', 'a patterned shirt', 'a strong possibility', 'a faint possibility']],

  ['F2F_ADV-U10C-1', 'C1', 'face2face Advanced • Unit 10C Real World (pp. 102-103)',
    'Share practical language-learning tips and give supportive, natural advice using colloquial English',
    'Real World: Giving advice (If I were in your shoes..., Have you thought about..., Whatever you do..., You\'d be much better off + -ing) and colloquial language',
    [['Giving nuanced, encouraging advice (You\'d be better off..., One thing that worked for me...)', 'introduce'], ['Understanding and using natural colloquial expressions in everyday speech', 'introduce'], ['Prioritizing and defending effective learning strategies', 'reinforce']],
    'End of Course Review consolidation (10D)',
    ['go for it', 'if I were in your shoes', 'you\'d be much better off', 'have you thought about', 'whatever you do', 'one thing that worked for me', 'get the hang of', 'give it a shot', 'fast track', 'pick up a language', 'brush up on', 'keep at it']],

  ['F2F_ADV-U10D-1', 'C1', 'face2face Advanced • Unit 10 Review & End of Course Review (pp. 104-105)',
    'Synthesize C1 fluency, register shifts, and accurate grammar across personal achievements and future goals',
    'End of Course Review: integrating clefts, inversion, conditionals, aspect contrasts, and nuanced register in extended C1 speaking',
    [['Shifting smoothly between formal and informal register (relative prepositions, inversion, comparisons)', 'review'], ['Combining conditionals, aspect contrasts, and discourse markers in natural conversation', 'reinforce'], ['Reflecting on personal milestones, habits, and next-step goals fluently', 'reinforce']],
    'Unrelated academic linguistic terminology',
    ['come a long way', 'keep up the momentum', 'second nature', 'milestone', 'room to grow', 'next chapter', 'stick with it', 'pay off in the end', 'manage to pull off', 'set a goal']]
];

const F2F_ADV_VOCAB_RULES = {
  'F2F_ADV-U01A-1': [
    {
      title: 'Communicating verbs & phrases (LS 1A)',
      categories: [
        'Informal talk & socialising: chat, gossip, witter on, chat (sb) up',
        'Arguing & complaining: have a row, bicker, grumble',
        'Interrupting, overhearing & contact: butt in, overhear, make eye contact, come into contact with'
      ],
      tips: [
        'We can sometimes combine a verb and a noun to describe an action: "They had a gossip over coffee" instead of "They gossiped over coffee".',
        'Do not use "butt in" in formal contexts such as meetings.'
      ]
    }
  ],
  'F2F_ADV-U01B-1': [
    {
      title: 'Prepositions and phrases: on / in / out of (LS 1B)',
      categories: [
        'on + noun: on the same wavelength, on purpose, on good terms (opp: on bad terms), on a regular basis, on average',
        'in + noun: in phases, in the long run, in touch (opp: out of touch), in common, in contact',
        'out of + noun: out of habit, out of your depth, out of control (opp: in control), out of fashion (opp: in fashion), out of necessity'
      ],
      tips: [
        'Record nouns together with their prepositions and learn them as chunks of meaning.',
        'Note direct prepositional opposites: on good/bad terms, in/out of touch, in/out of control, in/out of fashion.'
      ]
    }
  ],
  'F2F_ADV-U01C-1': [
    {
      title: 'Explaining and paraphrasing frames (RW 1C)',
      categories: [
        'Clause-continuing frames: Which simply/just/basically means..., And what it/this/that means is..., What I mean by that is..., By which I mean..., What I\'m trying to say is..., Which is to say...',
        'Short reformulation signposts: To put it simply,..., That is to say,..., Or to put it another way,..., In other words,...'
      ],
      tips: [
        'We can also use "i.e." (= that is) or "meaning" to paraphrase: "We\'ll meet there, i.e. at the station." / "He said he was busy, meaning he wasn\'t coming."'
      ]
    }
  ],
  'F2F_ADV-U01D-1': [
    {
      title: 'Connecting words: addition & homophones (AW 1.1–1.2)',
      categories: [
        'End of clause: as well, too',
        'Beginning or mid-clause: also | Paired emphasis: not only... but | Sentence-initial: what\'s more, besides',
        'Common homophones: whose / who\'s, there / they\'re / their, of / \'ve, you\'re / your'
      ],
      tips: [
        'Do not usually use "also", "too", or "as well" in negative clauses; use "either" instead ("I haven\'t read the books or seen the films either").'
      ]
    }
  ],
  'F2F_ADV-U02A-1': [
    {
      title: 'Gradable vs. non-gradable adjectives & adverbs (LS 2A)',
      categories: [
        'Modifying gradable adjectives: more (very, extremely, rather, really) / less (a bit, a little, fairly, slightly) + interesting, scared, surprised, difficult, tired, big, busy',
        'Intensifying non-gradable adjectives: absolutely, completely, entirely, totally, utterly, really + fascinating, terrified, amazed, impossible, shattered, awful, excellent, huge, superb, terrible'
      ],
      tips: [
        '"quite" + non-gradable adjective/adverb means "truly/completely" (quite remarkable); "quite" + gradable adjective/adverb means "fairly/rather" (quite expensive), with different stress and intonation.',
        'Do not use "quite" before comparative adjectives or adverbs; use "a bit", "a little", or "slightly" instead (a bit more peaceful, not quite more peaceful).'
      ]
    },
    {
      title: 'Intensifying adverb collocations (LS 2A)',
      categories: [
        'Verb collocations: thoroughly/really enjoy, strongly/firmly believe, bitterly/deeply regret, completely/entirely agree, vividly/distinctly remember',
        'Adjective collocations: deeply/totally frustrated, highly/extremely (un)likely, bitterly/extremely disappointed'
      ],
      tips: [
        'Intensifying adverbs collocate selectively with specific verbs and adjectives rather than interchangeably.'
      ]
    }
  ],
  'F2F_ADV-U02B-1': [
    {
      title: 'Adjective word order (LS 2B)',
      categories: [
        'Canonical order: opinion -> size -> age -> colour -> origin -> material -> noun',
        'Examples: beautiful white sandy beaches, stark modern log cabins, massive 160-year-old tortoises, extravagant white marble buildings, picture-book medieval Italian villages'
      ],
      tips: [
        'Opinions come before facts, and general qualities come before specific ones.',
        'In speech, avoid overloading nouns by adding phrases with "and", "with", "in", or a relative clause ("a stunning, modern bike with an aluminium frame").',
        'Never split a compound noun with another adjective ("a leather address book", not "an address leather book").'
      ]
    }
  ],
  'F2F_ADV-U02C-1': [
    {
      title: 'Adjectives for describing places (LS 2C)',
      categories: [
        'Landscape & visual features: rugged, golden, unspoilt, meandering',
        'Culture, history & atmosphere: diverse, cosmopolitan, quaint, medieval, unique'
      ],
      tips: [
        '"unspoilt" describes a place still beautiful because it has not been damaged by tourists or development.',
        '"meandering" can describe a winding path/river or figuratively a long, unfocused speech.'
      ]
    }
  ],
  'F2F_ADV-U02D-1': [
    {
      title: 'Connecting words: time (1) & apostrophes (AW 2.1–2.2)',
      categories: [
        'Immediate & continuous time: the moment, as soon as, ever since, from then on, ever since then',
        'Origin, simultaneous & subsequent time: first, originally | while, as, meanwhile | afterwards, then',
        'Apostrophes: contractions (I\'m, I\'d, don\'t) & noun possessives (Sally\'s, the friends\', the children\'s) vs. NO apostrophe in his, hers, ours, theirs, or possessive "its"'
      ],
      tips: [
        'Use Present Simple (not "will") after "the moment" / "as soon as" for future reference ("The moment I get home, I\'m going straight to bed").',
        '"from then on" and "ever since (then)" refer back to an event in a previous sentence or clause.'
      ]
    }
  ],
  'F2F_ADV-U03A-1': [
    {
      title: 'Positive vs. negative character connotations (LS 3A)',
      categories: [
        'Positive -> Negative pairs (1): confident -> arrogant, courageous -> reckless, thrifty -> tight-fisted, meticulous -> finicky, generous -> extravagant',
        'Positive -> Negative pairs (2): trusting -> gullible, determined -> obstinate, spontaneous -> impetuous, cautious -> timid'
      ],
      tips: [
        'Connotation is the positive or negative attitude suggested by words describing similar traits.',
        'Key negative nuances: reckless (ignores risks), tight-fisted (unwilling to spend), finicky (hard to please), gullible (easily deceived), obstinate (unreasonably stubborn), impetuous (acts without thinking of results).'
      ]
    }
  ],
  'F2F_ADV-U03B-1': [
    {
      title: 'Phrasal verbs: health (LS 3B)',
      categories: [
        'Catching & spreading illness: pick up, go down with sth, go around',
        'Symptoms: swell up, be blocked up, come out in sth',
        'Treatment & recovery: put sb on sth, get over sb/sth'
      ],
      tips: [
        '"get over" applies both to recovering from an illness and to feeling better after emotional upset.',
        '"go down with sth" usually refers to a minor illness; "come out in sth" refers to spots or a rash appearing on the skin.'
      ]
    }
  ],
  'F2F_ADV-U03C-1': [
    {
      title: 'Euphemisms (LS 3C)',
      categories: [
        'Age & condition: a senior citizen, get on a bit, behind the times, see better days, hard of hearing',
        'Health, honesty & difficulty: be/feel under the weather, economical with the truth, a bit of a handful, challenging, a bit on the chilly side'
      ],
      tips: [
        'A euphemism avoids saying something blunt, unpleasant, or offensive directly.'
      ]
    },
    {
      title: 'Softening strategies for being tactful (RW 3.1)',
      categories: [
        'Past forms & modals: We were planning to..., could do with being..., It could have been a bit..., I\'d go for... if I were you',
        'Vague language, indirect negatives & attitude adverbs: some time, a bit looser, sort of interesting in parts, on the tough side, I\'ve seen better performances, Quite honestly, Unfortunately'
      ],
      tips: [
        'Combine hedging ("a bit", "sort of", "on the ... side") with modals or past forms to soften criticism naturally.'
      ]
    }
  ],
  'F2F_ADV-U03D-1': [
    {
      title: 'Contrast linkers (1) & one-word/two-word/hyphenated spelling (AW 3.1–3.2)',
      categories: [
        'Contrast linkers: same-sentence clauses (although, even though [emphatic], whereas, but) vs. sentence-initial + comma (However,)',
        'Confusable pairs: everyday (adj) vs. every day (adv); everyone vs. every one; anyone vs. any one; anyway vs. in any way; maybe (adv) vs. may be (modal + verb)',
        'Hyphenated modifiers: singular unit of measurement (a two-metre high fence); full hyphenated age (a hundred-year-old house)'
      ],
      tips: [
        'In formal written English, avoid starting a sentence with "but".'
      ]
    }
  ],
  'F2F_ADV-U04A-1': [
    {
      title: 'News collocations (LS 4A)',
      categories: [
        'Press & media actions: read the tabloids / glossy magazines, seek publicity, hold a press conference, issue a press release, run a story',
        'Coverage & legal impact: receive a lot of coverage, hit the headlines, make the front page, sue for libel'
      ],
      tips: [
        'Key terms: tabloid (popular small-page newspaper), libel (false published/spoken statements damaging a reputation), press conference (public statement + Q&A), press release (official statement sent to the press).'
      ]
    },
    {
      title: 'Phrases referring to the future (LS 4A)',
      categories: [
        'Near/scheduled future + infinitive: (be) due to, set to, about to, am/is/are to | + -ing/noun: (be) on the verge/point/brink of',
        'Degrees of certainty + infinitive: (be) likely to, unlikely to, sure to, certain to, bound to'
      ],
      tips: [
        '"due to" often takes a specific time ("due to start in March"), whereas "on the verge/brink of" cannot be used with a specific future time.',
        '"not about to" can mean "not willing to"; "on the brink of" is formal and usually refers to something bad, exciting, or very important.'
      ]
    }
  ],
  'F2F_ADV-U04B-1': [
    {
      title: 'Near synonyms & interchangeability constraints (LS 4B)',
      categories: [
        'Synonym sets: humans / man / people; disease / pestilences; a village / a settlement; country folk / rural inhabitants / villagers; improvements / developments; the land / the countryside',
        'Why near synonyms are not always interchangeable: formality (kid vs. child), collocation (a huge problem, not large problem), grammar (like to travel, not enjoy to travel), connotation (determined vs. obstinate)'
      ],
      tips: [
        'Vary nouns, adjectives, verbs, and adverbs with near synonyms to avoid repetition, while checking register, collocation, grammar, and connotation.'
      ]
    }
  ],
  'F2F_ADV-U04D-1': [
    {
      title: 'Contrast linkers (2) & capitalisation/full stops (AW 4.1–4.2)',
      categories: [
        'Conjunctions + clause: but, although, though',
        'Prepositions + noun/-ing/the fact that: despite, in spite of | Sentence/clause pivots: nevertheless, nonetheless, however (also "but nevertheless/nonetheless")',
        'Capitals & abbreviations: names, streets, cities, postcodes, countries/nationalities/languages, titles, days, months, places, "I"'
      ],
      tips: [
        'Never use "despite" or "in spite of" directly before a subject + verb; use a noun, verb+ing, or "the fact that".',
        'Full stops in abbreviations (Dr., U.S.A.) are optional style, and never place a full stop before a question mark ("to the U.S.A?", not "to the U.S.A.?").'
      ]
    }
  ],
  'F2F_ADV-U05A-1': [
    {
      title: 'Word building (1): prefixes with multiple meanings (LS 5A)',
      categories: [
        'inter- (between: interaction / joined together: interlocked) | counter- (in opposition: counterbalance / reaction: counter-attack)',
        'super- (more than usual: superwoman / extremely: super-rich) | over- (too much: overworked / from above: overhead)',
        'semi- (partly: semi-famous / half: semicircle) | under- (not enough: underpaid / below: underfoot) | pseudo- (not real: pseudo-friendship)'
      ],
      tips: [
        'Use prefixes to deduce unfamiliar words, checking which of a prefix\'s meanings fits the context.'
      ]
    },
    {
      title: 'Reflexive verb collocations & restrictions (LS 5A)',
      categories: [
        'Common reflexive verbs: exert yourself, pride ourselves on, occupy myself',
        'Not usually reflexive: concentrate, feel, meet | Reflexive only for emphasis: dress, shave, wash'
      ],
      tips: [
        'Avoid adding reflexives after "concentrate", "feel", or "meet" ("feel tired", not "feel yourself tired"), and use object pronouns after prepositions when reference is obvious ("take a laptop with me").'
      ]
    }
  ],
  'F2F_ADV-U05B-1': [
    {
      title: 'Verb-noun collocations: study & work (LS 5B)',
      categories: [
        'Broad verbs: do (a degree, English, work experience, a course, an exam, research); get (a degree, good results, a good education, work experience, a place at university); have (a degree, a good education, a place at university, an exam)',
        'Specific/formal verbs: go on / enrol on / take a course, carry out research, sit / take an exam, gain work experience, obtain a degree/good results, be awarded a degree, achieve good results'
      ],
      tips: [
        'Key nuances: "carry out" = complete a planned/assigned task; "enrol on" = officially register on a course; "obtain" = formal for "get"; "be awarded" = officially receive a qualification or prize.'
      ]
    }
  ],
  'F2F_ADV-U05C-1': [
    {
      title: 'Expressions connected to work (LS 5C)',
      categories: [
        'Workload & pressure: take on too much work, be snowed under, a deadline, against the clock, be up to your eyes in sth, take it easy',
        'Career & pay: be stuck in a rut, a dead-end job, climb the career ladder, high-powered, run-of-the-mill, a pittance, a fortune',
        'Work style & training: talk shop, team player, be self-employed, work experience, shadow sb'
      ],
      tips: [
        'Contrast idioms in pairs to remember register and meaning: "a pittance" vs. "a fortune", "high-powered" vs. "run-of-the-mill", "snowed under" vs. "take it easy".'
      ]
    },
    {
      title: 'Conversational strategies (RW 5.1)',
      categories: [
        'Involving & managing turns: You look dubious / You\'re very quiet; Carry on / You were saying?; Anyway,... / To get back to what I was saying...',
        'Adding, stressing & clarifying: Not to mention..., That\'s exactly what I was trying to get at, All I\'m saying is..., By ... you mean...?',
        'Agreeing, conceding & polite disagreement: I\'m with you on that, I\'d go along with that, You\'ve got me there!, I can\'t disagree with that, Oh, I don\'t know about that'
      ],
      tips: [
        'Use softeners like "Actually, I\'m not sure you can say that" or "Oh, I don\'t know about that" to disagree politely in group discussions.'
      ]
    }
  ],
  'F2F_ADV-U05D-1': [
    {
      title: 'Connecting words: time (2) (AW 5.1)',
      categories: [
        'Immediate: instantly, straightaway, at once, immediately',
        'Earlier vs. later: previously, before, prior to sth (formal) | subsequent to sth (formal), after, later',
        'Completion & recent time: eventually, finally, at the end, lately, up until'
      ],
      tips: [
        '"at once" can mean either "immediately" or "at the same time".',
        'Do not put a time adverbial after "previously"; use "before" instead ("Before last week...").'
      ]
    },
    {
      title: 'Spelling: ie or ei (AW 5.2)',
      categories: [
        '/i:/ sound -> ie (relieve, field, piece), except after c -> ei (conceited, receive, deceive); exceptions: neither, seize, species, weird',
        'Non-/i:/ sound -> ei (eight, their, neighbour); exceptions: friend, patience'
      ],
      tips: [
        'Check the vowel sound first: /i:/ normally takes "ie" (except after "c"), while other sounds normally take "ei".'
      ]
    }
  ],
  'F2F_ADV-U06A-1': [
    {
      title: 'Words with different but related meanings (LS 6A)',
      categories: [
        'Adjectives: odd (not matching / strange), sweet (charming / sugary), flat (level / low in energy / without fizz), plain (unpatterned / simple), heavy (great weight / deep, e.g. heavy sleeper)',
        'Nouns & verbs: top (highest part / most successful), branch (division: tree, bank, science), break (interrupt: coffee break, window, law)'
      ],
      tips: [
        'Link multiple senses of a word through its core general meaning (e.g. "branch" = a division or subdivision of something).'
      ]
    },
    {
      title: 'Formal vs. informal comparative modifiers (LS 6A)',
      categories: [
        'Formal: big difference (decidedly, a good deal, significantly, distinctly) | small difference (somewhat, barely any, marginally)',
        'Informal: big difference (way, loads, miles, not half as... as, not anywhere near as... as) | small/no difference (a tiny bit, much / pretty much / more or less the same)'
      ],
      tips: [
        'Match comparative modifiers to register: use "considerably/significantly/marginally" in formal contexts and "way/miles/loads/pretty much" in casual speech.'
      ]
    }
  ],
  'F2F_ADV-U06B-1': [
    {
      title: 'Fixed word pairs (LS 6B)',
      categories: [
        'Choice & attitude: take it or leave it, pick and choose, sick and tired of',
        'Frequency & reliability: on and off, hit and miss, over and over again',
        'Importance & progress: make or break, each and every, part and parcel of, in leaps and bounds'
      ],
      tips: [
        'Word pairs (binomials) have a fixed order and cannot normally be reversed.'
      ]
    },
    {
      title: 'Adverb pairs & position-sensitive meanings (LS 6B)',
      categories: [
        'Two-form adverbs: late (not on time) vs. lately (recently); hard (with effort) vs. hardly/barely (very little); high (far up) vs. highly (to a large degree); fine (well) vs. finely (in small pieces)',
        'Comment vs. manner adverbials: naturally, clearly, frankly, honestly, seriously'
      ],
      tips: [
        'Use adjectives, not adverbs, after sense/linking verbs like taste, smell, sound, seem, appear ("That smells good", not "well").',
        'Position changes meaning for dual adverbials: "Seriously, I don\'t believe you" (comment) vs. "I\'m seriously thinking of leaving" (manner).'
      ]
    }
  ],
  'F2F_ADV-U06C-1': [
    {
      title: 'Dramatic verbs for storytelling (LS 6C)',
      categories: [
        'Sudden or forceful movement: leap up, grab, storm out, nudge, drag',
        'Persuasion & tone of voice: cajole (sb) into, hiss'
      ],
      tips: [
        'Replace neutral verbs with dramatic verbs (stand up -> leap up, leave angrily -> storm out, say quietly and angrily -> hiss) to heighten narrative impact.',
        '"cajole sb into" is followed by verb+ing or a noun ("cajole me into going").'
      ]
    }
  ],
  'F2F_ADV-U06D-1': [
    {
      title: 'Connecting words: purpose & colons/semicolons (AW 6.1–6.2)',
      categories: [
        'Purpose + infinitive: so as (not) to, in order (not) to, in order for sth to, informal to-infinitive',
        'Purpose + clause: in order that (formal), so that / so (more common)',
        'Punctuation: colons (introduce lists or explanations) vs. semicolons (link two related main clauses)'
      ],
      tips: [
        'Match tenses in "so that / in order that" clauses: present/modal after a present main clause, past/modal ("wouldn\'t") after a past main clause.',
        'Modern written English often prefers full stops or commas over semicolons.'
      ]
    }
  ],
  'F2F_ADV-U07A-1': [
    {
      title: 'Phrases with get (LS 7A)',
      categories: [
        'Revenge & avoiding consequences: get your own back (on sb), get away with sth, get round sth',
        'Communication & criticism: get through to sb, get at sb',
        'Time & interest: get round to sth, get into sth'
      ],
      tips: [
        'Distinguish "get round sth" (avoid a problem) from "get round to sth / -ing" (find time to do something).',
        'Change the possessive determiner in "get my/your/our/their own back (on sb)".'
      ]
    }
  ],
  'F2F_ADV-U07B-1': [
    {
      title: 'Phrasal nouns: formation, hyphenation & plurals (LS 7B)',
      categories: [
        'Verb + particle (hyphen optional): break-up, setback, kick-off, breakdown, get-together',
        'Particle + verb (no hyphen): outcry, onset, outlook, downpour, input, intake, update, upshot, overkill, downtime'
      ],
      tips: [
        'Particle-first phrasal nouns have no hyphen (outlook, downpour, outcry); verb-first ones may or may not (kick-off, breakdown).',
        'Some phrasal nouns reverse a phrasal verb (set on -> onset, cry out -> outcry) or shift meaning (intake = enrolment vs. take in = understand).',
        'Form plurals by adding -s to the final element (break-ups, setbacks, outcries), and note not all phrasal nouns have matching phrasal verbs (update, upshot, overkill, downtime).'
      ]
    }
  ],
  'F2F_ADV-U07C-1': [
    {
      title: 'Everyday metaphors: literal vs. non-literal (LS 7C)',
      categories: [
        'Heat & weather: grill (question intensely), warm (friendly), storm (attack), flood (fill in large numbers), freeze (stop moving)',
        'Light, flight & pressure: bright (clever), dawn on (become understood), fly (pass quickly), crack (break down under pressure)'
      ],
      tips: [
        'Metaphors extend a concrete physical meaning (heat, weather, light, movement) to describe emotions, thinking, or behaviour.'
      ]
    },
    {
      title: 'Functions and intonation of questions (RW 7.1)',
      categories: [
        'Falling tone: new-information questions, confirming tags, and no-reply questions — instructions (Could we just go over this?), defensive replies (How should I know? / So what?), sarcasm (Isn\'t that a coincidence?), rhetorical tags',
        'Rising tone: checking information we think is right, or question tags asking for genuine new information'
      ],
      tips: [
        'A positive verb + positive question tag with falling intonation sounds rhetorical or confrontational ("So, you\'re innocent, are you?").'
      ]
    }
  ],
  'F2F_ADV-U07D-1': [
    {
      title: 'Connecting words: condition & comma rules (AW 7.1–7.2)',
      categories: [
        'Negative & precaution: unless (= if not), in case (+ present for future precaution), otherwise (undesirable consequence)',
        'Strict conditions & alternatives: provided/providing, as long as, assuming (= only if); whether... or; imagine / suppose / supposing (alternatives to "if" in questions)',
        'Commas: after introductory clauses/adverbials, around non-defining clauses, with direct speech, between same-type adjectives (a difficult, obstinate person) — NOT between different-type adjectives (an expensive black wallet)'
      ],
      tips: [
        'Also use commas in geographical names (Cambridge, England), dates, and addresses, and omit commas around essential defining relative clauses.'
      ]
    }
  ],
  'F2F_ADV-U08A-1': [
    {
      title: 'Phrases with time (LS 8A)',
      categories: [
        'Extra time & no hurry: have time to kill, have time to spare, in plenty of time, take (my/your) time',
        'Temporary, inevitable & urgent: for the time being, it\'s only a matter of time, there\'s no time like the present',
        'Managing time & attitude: find time, have (got) no time for sb/sth, give sb a hard time'
      ],
      tips: [
        '"have (got) no time for sb/sth" means "disapprove of / refuse to tolerate", not literally being too busy.'
      ]
    }
  ],
  'F2F_ADV-U08B-1': [
    {
      title: 'wherever, whoever, whatever, etc. (LS 8B)',
      categories: [
        'Core meanings: 1) it doesn\'t matter where/who/when... ("Whoever saw the photos..."); 2) an unknown place/person/time ("Whoever said that is wrong"); 3) surprise/emphasis ("Whatever\'s the matter!")'
      ],
      tips: [
        '"whenever" can also mean "every time"; "whichever" is often followed by "of" ("Whichever of you...").',
        'Answering "Whatever." in informal speech means "I don\'t mind", but can sound dismissive or rude.'
      ]
    },
    {
      title: 'Word building (2): suffixes (LS 8B)',
      categories: [
        'Nouns: verb -> noun (-ance, -y, -er, -sion, -al, -ment, -ure); adj -> noun (-ness, -ity); abstract nouns (-hood, -ship)',
        'Adjectives, verbs & adverbs: noun -> adj (-ly, -y, -ous, -al, -ic, -ed); verb -> adj (-ive, -ent/-ant, -able/-ible); adj -> verb (-ise/-ize, -en, -ify); adj -> adv (-ly)'
      ],
      tips: [
        'Root spelling often changes before a suffix (clear -> clarify, create -> creative, happy -> happiness).',
        'Some words keep the same form across classes: noun/verb (sound, change, challenge, plan, test) and verb/adj (dry, warm, calm). American English spells -ise as -ize.'
      ]
    }
  ],
  'F2F_ADV-U08D-1': [
    {
      title: 'Comment adverbials & commonly misspelled words (AW 8.1–8.2)',
      categories: [
        'Stance & evidence: obviously, clearly, apparently, according to | Honesty & reinforcement: quite honestly, to be honest, frankly, in fact | Luck & surprise: fortunately, unfortunately, surely, amazingly',
        'High-risk spellings: necessary, acquaint, receipt, government, succeed, address, business, accommodate, medicine, exaggerate, admitted, colleague'
      ],
      tips: [
        'Place comment adverbials at the front of a sentence (usually followed by a comma) to signal attitude or source.'
      ]
    }
  ],
  'F2F_ADV-U09A-1': [
    {
      title: 'Price and cost collocations (LS 9A)',
      categories: [
        'Price (selling amount; passive verb "be priced at"): reasonably priced, half price, priceless, price tag, overpriced',
        'Cost (amount needed to buy/do/make; verb "cost"): cost-effective, cost of living, cost a fortune'
      ],
      tips: [
        'Ask "How much does this cost?" or "What is the price of this?" — NOT "How much is this priced?".'
      ]
    },
    {
      title: 'Simple (state) vs. continuous (activity) verb shifts (LS 9A)',
      categories: [
        'Mental & sensory: think (opinion vs. consider), see (understand vs. meet), expect (believe vs. wait for), appear/look (seem vs. perform/examine), imagine (believe vs. hallucinate)',
        'Possession, measurement & behaviour: have (possess vs. experience), fit (right size vs. install), weigh (have weight vs. measure), come from (originate vs. travel), be (permanent trait vs. temporary behaviour)'
      ],
      tips: [
        '"feel" can use either simple or continuous for physical or emotional states ("she feels / is feeling happier").'
      ]
    }
  ],
  'F2F_ADV-U09B-1': [
    {
      title: 'Word building (3): productive suffixes (LS 9B)',
      categories: [
        'Control, attitude & absence: -led (community-led), -minded (money-minded), -free (stress-free), -conscious (health-conscious), -related (stress-related)',
        'Suitability, capability, resistance & approximation: -worthy (noteworthy, trustworthy), -able (washable, unpredictable), -proof (waterproof), -ish (reddish, sixish)'
      ],
      tips: [
        '"-ish" + noun describes typical behaviour (childish); "self-conscious" means uncomfortably aware of yourself and your actions.'
      ]
    },
    {
      title: 'Determiner & quantifier nuances: a/an vs. one; few / a few / quite a few (LS 9B)',
      categories: [
        'Use "one" (not a/an): to emphasise exact number, for an unspecified day (one day last month/next week), and in "one ... another/the next" | Use "a" in exclamations (What a lovely day!)',
        'Countable: few (not many/enough, formal), a few (some/small number), quite a few (considerable number) | Uncountable: little / a little | Comparatives: fewer (countable) vs. less (uncountable)'
      ],
      tips: [
        '"few" and "little" without "a" carry a negative nuance ("not enough"), whereas "a few" and "a little" are neutral/positive.'
      ]
    }
  ],
  'F2F_ADV-U09C-1': [
    {
      title: 'News & economics collocations (LS 9C)',
      categories: [
        'Economy & markets: mass-produced, housing market, economic superpower, economic growth, economic decline, record levels',
        'Global issues & energy: overseas aid, developing countries, renewable energy, earth\'s resources, nuclear power, gender discrimination'
      ],
      tips: [
        'Learn two-word economic compounds as fixed collocations (economic growth/decline, renewable energy, developing countries).'
      ]
    },
    {
      title: 'Presenting information: signposting stages (RW 9.1)',
      categories: [
        'Structuring & opening: I\'m going to divide the talk into..., First of all..., Let\'s start with/by...',
        'Referring back & transitioning: As I said before..., To return to something I mentioned earlier..., Let\'s move on to..., Leaving that aside for a moment...',
        'Summarising & closing: So to sum up..., Just to recap..., In conclusion..., Last but not least..., And finally...'
      ],
      tips: [
        'Outline the talk\'s sections at the start so the audience can follow each transition clearly.'
      ]
    }
  ],
  'F2F_ADV-U09D-1': [
    {
      title: 'Reason & result linkers and -ible/-able spelling (AW 9.1–9.2)',
      categories: [
        'Reason: + clause (because, since, as, informal spoken "\'cos") | + noun phrase (because of, due to, owing to)',
        'Result: mid-sentence (so) | formal sentence-initial (As a result, Therefore, Consequently)',
        'Spelling: -ible when root is not a complete word (edible, visible, destructible; exceptions: flexible, responsible, sensible, digestible, contemptible) vs. -able when root is complete (understandable, doable, believable, noticeable)'
      ],
      tips: [
        'In formal writing, avoid "owing to" after "be" ("were due to bad weather", not "were owing to"); before a verb after "due to/because of/as a result of", use subject + verb+ing.',
        'Usually drop final "-e" before "-able" (believe -> believable), with exceptions such as "loveable" and "noticeable".'
      ]
    }
  ],
  'F2F_ADV-U10A-1': [
    {
      title: 'Subject/verb agreement patterns (LS 10A)',
      categories: [
        'Singular verb: clause/gerund subjects (Having cats is...), -s singular nouns (News comes...), quantities/distances (2,000 miles is...), indefinite pronouns (everyone, anything), "the number of"',
        'Plural verb: non-s plural nouns (The police were...), both of / all of / plenty of / a number of / a couple, nouns linked by and/or',
        'Collective nouns: singular for institution/whole (The USA has..., The team was...) vs. plural for individuals (The public were...)'
      ],
      tips: [
        'Distinguish "the number of" (+ singular verb) from "a number of" (+ plural verb).',
        'In complex noun phrases, agree with the main head noun; in "what"-clauses with a plural complement noun, the verb can be plural (formal) or singular (informal).'
      ]
    }
  ],
  'F2F_ADV-U10B-1': [
    {
      title: 'Collocating antonyms (LS 10B)',
      categories: [
        'clear / sweet / easy / rough / light: clear idea ≠ vague/rough idea (clear glass ≠ opaque glass, clear sky ≠ cloudy sky); sweet guy ≠ nasty guy (sweet drink ≠ sour drink); easy decision ≠ difficult/hard decision (easy-fit ≠ slim-fit jeans); rough surface ≠ smooth surface (rough sea ≠ calm sea); light colour ≠ dark colour (light meal ≠ heavy meal)',
        'gentle / old / tall / dry / plain / strong: gentle wind ≠ strong wind (gentle person ≠ aggressive person); old person ≠ young person (old building ≠ modern building); tall building ≠ low building (tall person ≠ short person); dry wine ≠ sweet wine (dry day ≠ wet day); plain food ≠ rich food (plain shirt ≠ patterned shirt); strong coffee ≠ weak coffee (strong possibility ≠ faint possibility)'
      ],
      tips: [
        'Adjectives must collocate with the noun they describe, so the correct antonym depends on the noun.'
      ]
    },
    {
      title: 'Modal & semi-modal usage notes (LS 10B)',
      categories: [
        'Past ability & necessity: single past achievement -> was able to / managed to (NOT could); didn\'t need to (unnecessary, didn\'t do it) vs. needn\'t have + pp (unnecessary, did it anyway)',
        'Levels of certainty: definite (will, won\'t, can\'t, must, would/n\'t), probable (should, ought to [more formal]), possible (may, might, could)'
      ],
      tips: [
        'Do not use "can" or "mustn\'t" to speculate ("He could be at home", not "can be"; "He can\'t have known", not "mustn\'t have known").',
        '"couldn\'t" and "could" + sense verbs (see, hear, feel) can still be used for specific past situations.'
      ]
    }
  ]
};

function buildF2FAdvMilestones() {
  const { expandWithUnitReviews } = require('./f2f_review_helper');
  const { rows: expandedRows, vocabRules: expandedVocabRules } = expandWithUnitReviews(
    F2F_ADV_RAW,
    F2F_ADV_VOCAB_RULES,
    'F2F_ADV',
    'face2face Advanced'
  );
  return expandedRows.map((r, idx) => {
    const [milestone_id, cefr_level, source_ref, communicative_goal, core_focus, subPieces, out_of_scope, vocab] = r;
    return {
      milestone_id,
      book_code: 'F2F_ADV',
      sequence_order: idx + 1,
      cefr_level,
      source_ref,
      communicative_goal,
      core_focus,
      sub_pieces_json: makeSubPieces(subPieces),
      out_of_scope,
      vocab_set_id: `VS-${milestone_id}`,
      target_vocab_json: makeVocab(vocab),
      vocab_rules_json: JSON.stringify(expandedVocabRules[milestone_id] || [])
    };
  });
}

function seedCurriculumF2FAdv(existingDb = null) {
  const db = existingDb || initDatabase();
  const milestones = buildF2FAdvMilestones();

  const insertStmt = db.prepare(`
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

  db.exec('BEGIN TRANSACTION');
  try {
    for (const m of milestones) {
      insertStmt.run(
        m.milestone_id,
        m.book_code,
        m.sequence_order,
        m.cefr_level,
        m.source_ref,
        m.communicative_goal,
        m.core_focus,
        m.sub_pieces_json,
        m.out_of_scope,
        m.vocab_set_id,
        m.target_vocab_json,
        m.vocab_rules_json
      );
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return {
    total: milestones.length,
    F2F_ADV: milestones.length
  };
}

if (require.main === module) {
  const res = seedCurriculumF2FAdv();
  console.log(`Seed completado: ${res.total} hitos atómicos cargados (F2F_ADV: ${res.F2F_ADV}).`);
}

module.exports = {
  buildF2FAdvMilestones,
  seedCurriculumF2FAdv
};
