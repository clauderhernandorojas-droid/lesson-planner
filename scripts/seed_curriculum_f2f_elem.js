/**
 * Seed del Catálogo Maestro de 48 Hitos Atómicos — face2face Elementary (F2F_ELEM)
 * 12 Unidades × 4 Hitos por Unidad (A, B, C Real World, D Vocab/Grammar; U12D = End of Course Review)
 * sequence_order: 1..48 | book_code: "F2F_ELEM" | cefr_level: "A1"
 * Diseñado para coexistir con F2F_PRE, F2F_INT, F2F_UPP y F2F_ADV sin borrar ni alterar otros libros.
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

const F2F_ELEM_RAW = [
  // ============================================================
  // UNIT 1: Meeting people (pp. 6–13)
  // ============================================================
  ['F2F_ELEM-U01A-1', 'A1', 'face2face Elementary • Unit 1A (pp. 6-7)',
    'Introduce yourself and others, say where people are from, and ask basic Wh- questions',
    'be (1): positive and Wh- questions (Where are you from?, What\'s your name?); subject pronouns and possessive adjectives (my, your, his, her)',
    [['Positive contractions of be (I\'m, you\'re, he\'s, she\'s, we\'re, they\'re)', 'introduce'], ['Wh- questions with be (Where are you from?, What\'s your name?) and possessive adjectives', 'introduce'], ['Countries, nationalities, and polite introductions (Nice to meet you)', 'reinforce']],
    'Negative be, yes/no questions, and jobs with a/an (1B)',
    ['Where are you from?', 'What\'s your name?', 'Nice to meet you', 'Brazil / Brazilian', 'Australia / Australian', 'Argentina / Argentinian', 'the USA / American', 'Germany / German', 'Italy / Italian', 'Mexico / Mexican', 'Russia / Russian', 'the UK / British', 'Spain / Spanish', 'Poland / Polish', 'Turkey / Turkish', 'China / Chinese', 'Japan / Japanese', 'France / French']],

  ['F2F_ELEM-U01B-1', 'A1', 'face2face Elementary • Unit 1B (pp. 8-9)',
    'Talk about jobs, share phone numbers, and ask/answer yes/no questions with be',
    'be (2): negative (I\'m not, isn\'t, aren\'t), yes/no questions, short answers, and a vs. an with jobs',
    [['Negative sentences with be (I\'m not, he/she/it isn\'t, you/we/they aren\'t)', 'introduce'], ['Yes/no questions and short answers (Are you...?, Is she...? → Yes, I am / No, she isn\'t)', 'introduce'], ['Using a vs. an before jobs (a student, an actor) and numbers 0–20 / phone numbers', 'reinforce']],
    'Numbers 20–100 and personal details forms (1C)',
    ['a student', 'an actor', 'a musician', 'a teacher', 'a doctor', 'a waiter', 'a shop assistant', 'a manager', 'a lawyer', 'a police officer', 'an accountant', 'phone number', 'numbers 0–20', 'Are you from...?']],

  ['F2F_ELEM-U01C-1', 'A1', 'face2face Elementary • Unit 1C Real World (pp. 10-11)',
    'Ask for and give personal details (name, age, address, postcode) and ask people to repeat politely',
    'Real World: Asking for and giving personal details (What\'s your surname/address/postcode?) and asking people to repeat (I\'m sorry?, Could you say that again?)',
    [['Asking for personal information clearly (first name, surname, nationality, address, postcode)', 'introduce'], ['Saying ages and distinguishing -teen vs. -ty numbers (13–19 vs. 30–90)', 'introduce'], ['Asking someone to repeat or spell something politely (I\'m sorry?, Can you spell that?)', 'reinforce']],
    'Personal possessions, plurals, and this/that/these/those (1D)',
    ['first name', 'surname', 'nationality', 'address', 'postcode', 'What\'s your surname?', 'What\'s your address?', 'What\'s your postcode?', 'How old are you?', 'I\'m sorry?', 'Can you spell that?', 'twenty / thirty / forty', 'fifty / sixty / seventy', 'eighty / ninety / a hundred']],

  ['F2F_ELEM-U01D-1', 'A1', 'face2face Elementary • Unit 1D (pp. 12-13)',
    'Identify everyday personal possessions and point to near or distant singular and plural objects',
    'Personal possessions (1), regular/irregular plurals, and demonstratives (this, that, these, those)',
    [['Forming singular and plural nouns for everyday items accurately', 'introduce'], ['Choosing this/these (near) vs. that/those (far) in lost-property dialogues', 'introduce'], ['Asking What\'s this/that? and What are these/those? naturally', 'reinforce']],
    'have got and descriptive adjectives (Unit 2A)',
    ['a bag', 'a wallet', 'a purse', 'keys', 'an umbrella', 'a watch', 'a diary', 'a camera', 'a passport', 'a credit card', 'glasses', 'a mobile phone', 'lost property', 'this / that', 'these / those']],

  // ============================================================
  // UNIT 2: People and possessions (pp. 14–21)
  // ============================================================
  ['F2F_ELEM-U02A-1', 'A1', 'face2face Elementary • Unit 2A (pp. 14-15)',
    'Talk about important possessions and describe everyday objects using adjectives and have got',
    'have got (positive, negative, questions, short answers; any in plural questions/negatives) and adjectives with very',
    [['Using \'ve got / \'s got / haven\'t got / hasn\'t got and Have you got...? accurately', 'introduce'], ['Placing adjectives after be (She\'s old) or before nouns (a small bag) and adding very', 'introduce'], ['Naming personal tech possessions (laptop, mobile phone, digital camera, DVD player)', 'reinforce']],
    'Family vocabulary and possessive \'s (2B)',
    ['new / old', 'good / bad', 'cheap / expensive', 'beautiful / ugly', 'easy / difficult', 'big / small', 'long / short', 'fast / slow', 'right / wrong', 'important', 'favourite', 'very', 'a computer', 'a laptop', 'a mobile phone', 'a digital camera', 'a DVD player', 'a radio']],

  ['F2F_ELEM-U02B-1', 'A1', 'face2face Elementary • Unit 2B (pp. 16-17)',
    'Introduce family members, explain family relationships with possessive \'s, and ask How many...?',
    'Possessive \'s (Lisa\'s sister, Chris and Emma\'s grandmother), family vocabulary, and How many...?',
    [['Using name + \'s for family relationships (avoiding "the sister of...")', 'introduce'], ['Naming immediate and extended family (parents, children, son, daughter, grandmother)', 'introduce'], ['Asking and answering How many brothers/sisters/children have you got?', 'reinforce']],
    'Telling the time, prices, and buying tickets (2C)',
    ['father (dad)', 'mother (mum)', 'parents', 'son', 'daughter', 'children (kids)', 'brother', 'sister', 'husband', 'wife', 'grandfather', 'grandmother', 'grandparents', 'uncle / aunt', 'How many...?', 'Lisa\'s sister']],

  ['F2F_ELEM-U02C-1', 'A1', 'face2face Elementary • Unit 2C Real World (pp. 18-19)',
    'Tell the time, ask about prices with How much...?, and buy tickets politely',
    'Real World: Talking about times and prices; buying tickets (What time is it?, at ten, from seven to nine thirty, How much is...?)',
    [['Asking and telling the time (o\'clock, half past, quarter past/to, six fifteen, six oh five)', 'introduce'], ['Using at for clock times and from... to for duration, plus a.m./p.m./midday/midnight', 'introduce'], ['Asking How much is a ticket? and buying tickets clearly at a counter', 'reinforce']],
    'Household furniture, prepositions of place, and Whose...? (2D)',
    ['second', 'minute', 'hour', 'day / week', 'month / year', 'What time is it?', 'What\'s the time, please?', 'Have you got the time, please?', 'five o\'clock', 'half past two', 'quarter past / quarter to', 'from ... to', 'midday / noon', 'midnight', 'a.m. / p.m.', 'How much is a ticket?']],

  ['F2F_ELEM-U02D-1', 'A1', 'face2face Elementary • Unit 2D (pp. 20-21)',
    'Describe where things are in a room and ask who objects belong to using Whose...?',
    'Things in a house, prepositions of place (in, on, under, next to, behind, in front of), and Whose...?',
    [['Naming basic furniture and room items (sofa, desk, carpet, coffee table, plant, floor)', 'introduce'], ['Locating objects accurately with prepositions of place', 'introduce'], ['Asking Whose [object] is this? and answering with possessive \'s', 'reinforce']],
    'Present Simple I/you/we/they and daily routines (Unit 3A)',
    ['a table', 'a chair', 'a desk', 'a sofa', 'a carpet', 'a door', 'a window', 'the floor', 'a plant', 'a coffee table', 'in / on / under', 'next to', 'behind', 'in front of', 'Whose...?']],

  // ============================================================
  // UNIT 3: Daily life (pp. 22–29)
  // ============================================================
  ['F2F_ELEM-U03A-1', 'A1', 'face2face Elementary • Unit 3A (pp. 22-23)',
    'Describe daily routines and ask Wh- questions about schedules using Present Simple (I/you/we/they)',
    'Present Simple (1): positive and Wh- questions with do (I/you/we/they) and daily routine verbs',
    [['Forming Present Simple positive sentences about daily habits (get up, have breakfast, start/finish work)', 'introduce'], ['Asking Wh- questions with question word + do + subject + infinitive (What time do you...?)', 'introduce'], ['Comparing weekday schedules with a partner naturally', 'reinforce']],
    'Present Simple negative and yes/no questions (3B)',
    ['get up', 'go to bed', 'have breakfast', 'have lunch', 'have dinner', 'start work', 'start classes', 'finish work', 'finish classes', 'leave home', 'get home', 'work', 'study', 'sleep', 'live', 'What time do you...?']],

  ['F2F_ELEM-U03B-1', 'A1', 'face2face Elementary • Unit 3B (pp. 24-25)',
    'Talk about evening and weekend free-time habits using Present Simple negatives, yes/no questions, and time phrases',
    'Present Simple (2): negative (don\'t) and yes/no questions (Do you...?) + time phrases with on, in, at, every',
    [['Forming Present Simple negatives (don\'t) and yes/no questions + short answers (Do you...? Yes, I do)', 'introduce'], ['Using on (+ day), in (+ part of day), at (+ time / night / the weekend), and every (+ singular noun)', 'introduce'], ['Talking about free-time activities (go out, stay in, eat out, go for a drink, do sport)', 'reinforce']],
    'Months, ordinal dates, and suggestions for special days (3C)',
    ['go out', 'stay in', 'eat out', 'go for a drink', 'go to the cinema', 'go to concerts', 'go shopping', 'phone friends', 'visit my family', 'have coffee with friends', 'do sport', 'watch TV', 'in the morning / afternoon / evening', 'at night', 'at the weekend', 'on Mondays', 'every day / week / month']],

  ['F2F_ELEM-U03C-1', 'A1', 'face2face Elementary • Unit 3C Real World (pp. 26-27)',
    'Say dates and months accurately, greet people on special days, and make simple gift suggestions',
    'Real World: Phrases for special days, months and ordinal dates (1st–31st), and suggestions (What shall we get him?, Let\'s...)',
    [['Pronouncing months and ordinal dates clearly (1st, 2nd, 3rd, 12th, 20th, 31st)', 'introduce'], ['Asking for and making gift/plan suggestions (What shall we...?, Let\'s buy/get...)', 'introduce'], ['Responding to suggestions and using common celebration greetings', 'reinforce']],
    'Frequency adverbs and subject vs. object pronouns (3D)',
    ['January / February / March', 'April / May / June', 'July / August / September', 'October / November / December', 'first / second / third', 'fourth / fifth / twelfth', 'twentieth / twenty-first / thirtieth', 'Happy Birthday!', 'Happy New Year!', 'Congratulations!', 'What shall we get him?', 'What shall we buy her?', 'Let\'s get him a book', 'Let\'s buy her a DVD', 'Good idea']],

  ['F2F_ELEM-U03D-1', 'A1', 'face2face Elementary • Unit 3D (pp. 28-29)',
    'Say how often you do routines with frequency adverbs and use subject vs. object pronouns accurately',
    'Frequency adverbs (always, usually, often, sometimes, hardly ever, never) and subject/object pronouns (I/me, he/him, she/her, we/us, they/them)',
    [['Placing frequency adverbs before main verbs and after be accurately', 'introduce'], ['Using subject pronouns before verbs and object pronouns after verbs/prepositions', 'introduce'], ['Discussing whether you are an early bird or a night owl', 'reinforce']],
    'Present Simple he/she/it positive and negative (Unit 4A)',
    ['always', 'usually', 'often', 'sometimes', 'hardly ever', 'never', 'I / me', 'you / you', 'he / him', 'she / her', 'it / it', 'we / us', 'they / them']],

  // ============================================================
  // UNIT 4: Time off (pp. 30–37)
  // ============================================================
  ['F2F_ELEM-U04A-1', 'A1', 'face2face Elementary • Unit 4A (pp. 30-31)',
    'Describe another person\'s free-time habits and routines using Present Simple (he/she/it)',
    'Present Simple (3): positive (-s/-es/-ies, goes, does, has) and negative (doesn\'t + infinitive) for he/she/it',
    [['Applying third-person singular spelling and pronunciation rules (-s, -es, -ies, has)', 'introduce'], ['Forming he/she/it negatives with doesn\'t + base infinitive (no -s on main verb)', 'introduce'], ['Talking about hobbies (read magazines, take photos, go swimming/running/skiing, listen to the radio)', 'reinforce']],
    'Present Simple he/she/it questions and likes/dislikes + -ing (4B)',
    ['read books / magazines', 'watch DVDs / videos', 'play tennis', 'take photos', 'go skiing', 'go swimming', 'go running', 'go dancing', 'listen to music', 'listen to the radio', 'watch sport on TV']],

  ['F2F_ELEM-U04B-1', 'A1', 'face2face Elementary • Unit 4B (pp. 32-33)',
    'Ask about someone\'s interests using Does he/she...? and talk about likes/dislikes with verb+ing',
    'Present Simple (4): questions and short answers (he/she/it) + love/like/hate + noun or verb+ing',
    [['Forming Does he/she...? and Wh- + does questions + short answers (Yes, she does / No, she doesn\'t)', 'introduce'], ['Using love, really like, quite like, don\'t like, hate + verb+ing or noun', 'introduce'], ['Comparing have vs. have got for possessions in everyday speech', 'reinforce']],
    'Ordering food and drink in a cafe/restaurant (4C)',
    ['I love...', 'I really like...', 'I quite like...', 'I don\'t like...', 'I hate...', 'reading', 'travelling', 'shopping for clothes', 'computer games', 'cooking', 'dancing', 'football', 'animals', 'dance music / rock music', 'jazz', 'Italian / Chinese food', 'fast food']],

  ['F2F_ELEM-U04C-1', 'A1', 'face2face Elementary • Unit 4C Real World (pp. 34-35)',
    'Order food and drinks politely in a cafe or restaurant and respond to a waiter\'s offers',
    'Real World: Requests and offers (Can I/we have...?, I\'d/We\'d like..., Would you like...?) + cafe food and drink',
    [['Ordering politely with Can I/we have...? and I\'d/We\'d like... + please', 'introduce'], ['Understanding and answering polite offers (Would you like...?, Anything else?)', 'introduce'], ['Naming common cafe items (cheese and tomato sandwich, mixed salad, sparkling/still mineral water)', 'reinforce']],
    'Breakfast food and countable vs. uncountable nouns (4D)',
    ['Can I have...?', 'Can we have...?', 'I\'d like...', 'We\'d like...', 'Would you like...?', 'Anything else?', 'a cheese and tomato sandwich', 'a mixed salad', 'a tuna salad', 'a chicken salad', 'a pizza', 'a bottle of sparkling mineral water', 'a bottle of still mineral water', 'a cup of coffee']],

  ['F2F_ELEM-U04D-1', 'A1', 'face2face Elementary • Unit 4D (pp. 36-37)',
    'Talk about breakfast habits and distinguish countable from uncountable food nouns accurately',
    'Food and drink (2) and countable vs. uncountable nouns (a/an with singular countable; no a/an or plural -s with uncountable)',
    [['Sorting common breakfast foods into countable (apples, eggs, sausages, biscuits) vs. uncountable (milk, rice, bread, toast, cereal)', 'introduce'], ['Avoiding common article/plural errors (milk not a milk / milks; a coffee = a cup of coffee)', 'introduce'], ['Comparing typical breakfasts from different countries', 'reinforce']],
    'there is / there are and places in a town (Unit 5A)',
    ['biscuits', 'milk', 'an apple', 'a banana', 'rice', 'toast', 'bread', 'sausages', 'fish', 'eggs', 'coffee / tea', 'soup', 'cheese', 'vegetables', 'orange juice', 'jam', 'meat', 'fruit / cereal']],

  // ============================================================
  // UNIT 5: Homes and shops (pp. 38–45)
  // ============================================================
  ['F2F_ELEM-U05A-1', 'A1', 'face2face Elementary • Unit 5A (pp. 38-39)',
    'Describe places in a town or the countryside using there is / there are',
    'there is / there are (positive, negative, questions, short answers) + places in a town/the country',
    [['Using There\'s a... (singular) vs. There are lots of/some... (plural) accurately', 'introduce'], ['Asking Is there a...? and Are there any...? about local facilities', 'introduce'], ['Naming town and nature features (square, market, museum, station, lake, beach, mountains)', 'reinforce']],
    'How much/How many and some/any/a for renting a flat (5B)',
    ['a square', 'a park', 'a market', 'a bus station', 'a station', 'a lake', 'a beach', 'the sea', 'a river', 'a museum', 'an airport', 'mountains', 'a road', 'a cafe / a bar', 'a shop', 'a flat (apartment)', 'a house / a hotel', 'a bed and breakfast']],

  ['F2F_ELEM-U05B-1', 'A1', 'face2face Elementary • Unit 5B (pp. 40-41)',
    'Ask about rooms, rent, and furniture when renting a flat using How much/How many and some/any/a',
    'How much...? / How many...?, some, any, a + rooms and furniture vocabulary',
    [['Using How many...? with plural countable nouns (bedrooms) and How much...? with uncountable nouns (rent)', 'introduce'], ['Choosing a/an (singular), some (positive plural/uncountable), and any (questions/negatives)', 'introduce'], ['Naming rooms and home furnishings (cooker, fridge, washing machine, armchair, washbasin, balcony)', 'reinforce']],
    'Shop language, one/ones, and everyday items to buy (5C)',
    ['kitchen', 'living room', 'bathroom', 'bedroom', 'balcony', 'a cooker', 'a sink', 'a fridge', 'a washing machine', 'an armchair', 'a bath', 'a shower', 'a toilet', 'a washbasin', 'a double bed', 'a single bed', 'How many...?', 'How much...?']],

  ['F2F_ELEM-U05C-1', 'A1', 'face2face Elementary • Unit 5C Real World (pp. 42-43)',
    'Buy everyday items in local shops, ask about prices, and avoid repeating nouns using one and ones',
    'Real World: Shop language (Have you got any...?, Can I have...?, I\'ll have these ones, How much is that?), shop types, and one/ones',
    [['Asking for items and prices politely in a shop or kiosk (Have you got any...?, Can I have...?)', 'introduce'], ['Using one (singular) and ones (plural) to refer back to items without repetition', 'introduce'], ['Matching everyday items to shops (stamps, postcards, batteries, tissues, chemist\'s, newsagent\'s)', 'reinforce']],
    'Clothes vocabulary and plural nouns (5D)',
    ['Have you got any...?', 'Can I have...?', 'I\'ll have these ones, please', 'How much is that?', 'a supermarket', 'a chemist\'s', 'a post office', 'a kiosk', 'stamps', 'a map', 'phone cards', 'batteries', 'envelopes', 'postcards', 'tissues', 'a magazine', 'a newspaper', 'a bottle of water']],

  ['F2F_ELEM-U05D-1', 'A1', 'face2face Elementary • Unit 5D (pp. 44-45)',
    'Describe what people wear and use singular vs. always-plural clothes nouns accurately',
    'Clothes vocabulary and plural nouns (trousers, jeans, shorts, shoes, trainers, boots, socks)',
    [['Naming everyday clothes (jumper, skirt, suit, jacket, tie, shirt, trainers, boots)', 'introduce'], ['Using plural verbs and demonstratives with always-plural items (these jeans are...)', 'introduce'], ['Describing outfits and shopping preferences clearly', 'reinforce']],
    'Past Simple of be (was/were) and years (Unit 6A)',
    ['trousers', 'shorts', 'jeans', 'a dress', 'shoes', 'a suit', 'a skirt', 'a jumper', 'trainers', 'a jacket', 'a hat', 'a tie', 'boots', 'a shirt', 'socks']],

  // ============================================================
  // UNIT 6: Good times, bad times (pp. 46–53)
  // ============================================================
  ['F2F_ELEM-U06A-1', 'A1', 'face2face Elementary • Unit 6A (pp. 46-47)',
    'Talk about past places, events, and years using Past Simple of be (was/were)',
    'Past Simple (1): be (was/were, wasn\'t/weren\'t, questions, short answers, there was/were) + years and opposite adjectives',
    [['Using was/wasn\'t (I/he/she/it) and were/weren\'t (you/we/they) + there was/were', 'introduce'], ['Forming Past Simple questions with was/were (When was...?, Where were you...?)', 'introduce'], ['Saying years clearly (1953, 1900, 2005) and describing past scenes with opposite adjectives', 'reinforce']],
    'Past Simple regular and irregular verbs positive and Wh- questions (6B)',
    ['happy / unhappy', 'poor / rich', 'hot / cold', 'friendly / unfriendly', 'noisy / quiet', 'short / tall', 'boring / interesting', 'well / ill', 'clean / dirty', 'intelligent / stupid', 'crowded / empty', 'nineteen fifty-three', 'nineteen hundred', 'two thousand', 'two thousand and five']],

  ['F2F_ELEM-U06B-1', 'A1', 'face2face Elementary • Unit 6B (pp. 48-49)',
    'Talk about life events and famous people\'s biographies using Past Simple regular and irregular verbs',
    'Past Simple (2): regular (-ed/-d/-ied) and irregular verbs (positive and Wh- questions with did) + life events',
    [['Applying Past Simple regular spelling rules (started, lived, studied, stopped) and key irregulars', 'introduce'], ['Asking Past Simple Wh- questions with question word + did + subject + infinitive', 'introduce'], ['Talking about life milestones (leave school, go to university, get your first job, get married)', 'reinforce']],
    'Showing interest and continuing a conversation about the weekend (6C)',
    ['be born', 'go to school', 'leave school', 'go to university', 'study languages', 'study law', 'get my first job', 'meet my husband / wife', 'get married', 'have children', 'started / finished', 'lived / studied', 'When did...?']],

  ['F2F_ELEM-U06C-1', 'A1', 'face2face Elementary • Unit 6C Real World (pp. 50-51)',
    'Talk about your weekend, react with genuine interest, and keep a short conversation going',
    'Real World: Showing interest and continuing a conversation (Oh, great!, Really?, Oh dear, What about you?, How was your weekend?)',
    [['Reacting appropriately to good news (Oh, nice! / Great!) and bad news (Oh no! / What a shame!)', 'introduce'], ['Continuing a conversation with natural follow-up questions (Where did you go?, What about you?)', 'introduce'], ['Describing weekend activities (go away for the weekend, have a wonderful time, have a bad cold)', 'reinforce']],
    'Adjectives with very, really, quite, and too (6D)',
    ['work every evening / all day', 'clean the car / the house', 'write a report / an email', 'do the washing / the shopping', 'go away for the weekend', 'sleep for eight hours', 'be ill / tired', 'have a wonderful time', 'have a bad cold', 'How was your weekend?', 'Oh, great!', 'Oh, nice!', 'Really?', 'Oh dear', 'What a shame!', 'What about you?']],

  ['F2F_ELEM-U06D-1', 'A1', 'face2face Elementary • Unit 6D (pp. 52-53)',
    'Grade descriptions accurately using quite, very, really, and too (negative excess)',
    'Adjectives with very, really, quite, and too (meaning "more than you want")',
    [['Scaling intensity from quite → very/really → too accurately', 'introduce'], ['Using too strictly for negative excess (It\'s too big/expensive — not "too happy")', 'introduce'], ['Evaluating places, clothes, and weekend experiences with clear modifiers', 'reinforce']],
    'Past Simple negative and yes/no questions (Unit 7A)',
    ['quite', 'very', 'really', 'too', 'quite big', 'very big', 'really big', 'too big', 'too expensive', 'too crowded']],

  // ============================================================
  // UNIT 7: Films, music, news (pp. 54–61)
  // ============================================================
  ['F2F_ELEM-U07A-1', 'A1', 'face2face Elementary • Unit 7A (pp. 54-55)',
    'Talk about films and past experiences using Past Simple negatives and yes/no questions',
    'Past Simple (3): negative (didn\'t + infinitive), yes/no questions (Did...?), and short answers + types of film',
    [['Forming Past Simple negatives with didn\'t + base verb (never didn\'t + past form)', 'introduce'], ['Asking Past Simple yes/no questions (Did you see...?) and answering Yes, I did / No, I didn\'t', 'introduce'], ['Talking about film genres (comedies, love stories, historical dramas, sci-fi films, action movies)', 'reinforce']],
    'Question forms review and past time phrases (7B)',
    ['a love story', 'a comedy', 'a historical drama', 'a sci-fi film', 'an action movie', 'a thriller', 'a horror film', 'a cartoon', 'didn\'t study', 'Did you see...?', 'Yes, I did', 'No, I didn\'t']],

  ['F2F_ELEM-U07B-1', 'A1', 'face2face Elementary • Unit 7B (pp. 56-57)',
    'Ask and answer questions about music and past events using accurate question words and past time phrases',
    'Question forms (Present Simple vs. Past Simple with do/does/did), question words (Who, Whose, Which, How long), and ago/last/in',
    [['Contrasting Present Simple (do/does) and Past Simple (did) question structures clearly', 'review'], ['Using ago (two years ago), last (no preposition: last Saturday), and in (in 2005, in the nineties)', 'introduce'], ['Talking about music genres (reggae, rock\'n\'roll, pop, opera, classical, dance music)', 'reinforce']],
    'Talking about news stories and irregular Past Simple verbs (7C)',
    ['rap', 'opera', 'jazz', 'reggae', 'rock\'n\'roll', 'rock music', 'pop music', 'classical music', 'dance music', 'two years ago', 'last night / last Saturday', 'last week / last weekend', 'in 2005', 'in the nineties', 'Whose...?', 'Which...?', 'How long...?', 'How old...?']],

  ['F2F_ELEM-U07C-1', 'A1', 'face2face Elementary • Unit 7C Real World (pp. 58-59)',
    'Share and react to short news stories using high-frequency irregular Past Simple verbs',
    'Real World: Talking about the news (Did you hear about...?, Really? What happened?) + irregular Past Simple forms (lost, found, took, fell, broke, won, chose, told)',
    [['Opening and reacting to a news item naturally (Did you hear about...?, Oh no, what happened?)', 'introduce'], ['Using core irregular Past Simple forms accurately in short news summaries', 'introduce'], ['Stressing key information words when recounting a headline or story', 'reinforce']],
    'Articles a, an, and the in short stories/jokes (7D)',
    ['lose / lost', 'find / found', 'take / took', 'say / said', 'fall / fell', 'break / broke', 'choose / chose', 'win / won', 'put / put', 'tell / told', 'Did you hear about...?', 'Really? What happened?', 'Oh no, that\'s terrible!', 'Oh, how funny!']],

  ['F2F_ELEM-U07D-1', 'A1', 'face2face Elementary • Unit 7D (pp. 60-61)',
    'Tell a simple joke or short story using a, an, and the accurately for first vs. second mention',
    'Articles: a/an (first mention, singular countable) vs. the (second mention, specific/unique item)',
    [['Introducing a new person or object with a/an and referring back to it with the', 'introduce'], ['Using the for unique or context-specific nouns in short narratives', 'introduce'], ['Retelling a short joke or anecdote with clean article switches', 'reinforce']],
    'can/can\'t for possibility and holiday activities (Unit 8A)',
    ['a / an (first mention)', 'the (second mention)', 'a man / the man', 'a dog / the dog', 'the sun / the moon', 'tell a joke', 'laugh', 'funny', 'at the end']],

  // ============================================================
  // UNIT 8: Let's go away (pp. 62–69)
  // ============================================================
  ['F2F_ELEM-U08A-1', 'A1', 'face2face Elementary • Unit 8A (pp. 62-63)',
    'Talk about what you can and can\'t do on holiday using can/can\'t for possibility',
    'can / can\'t for possibility (positive, negative, Wh- and yes/no questions, short answers) + holiday activities',
    [['Using can / can\'t + infinitive (same form for all subjects) to describe holiday options', 'introduce'], ['Asking What can you do there? and Can we stay...? with natural weak/strong can pronunciation', 'introduce'], ['Talking about holiday activities (go sightseeing, go on boat trips, sunbathe, rent a bike, camp)', 'reinforce']],
    'Comparatives and adjectives to describe places (8B)',
    ['go for walks', 'go fishing', 'go sightseeing', 'go shopping', 'go to the beach', 'go skiing', 'go swimming', 'go cycling', 'go on boat trips', 'sunbathe', 'have picnics', 'stay in a hotel', 'stay with friends / family', 'camp', 'rent a car', 'rent a bike', 'travel by public transport', 'go on holiday (vacation)']],

  ['F2F_ELEM-U08B-1', 'A1', 'face2face Elementary • Unit 8B (pp. 64-65)',
    'Compare holiday destinations, hotels, and cities using comparative adjectives',
    'Comparatives (-er, -r, double consonant + -er, -ier, more + adj, irregular better/worse/further + than) + place adjectives',
    [['Forming regular comparatives across 1-syllable, -y, and longer adjectives (smaller, hotter, drier, more crowded)', 'introduce'], ['Using comparative + than accurately to compare two destinations or hotels', 'introduce'], ['Describing places with clear opposites (old/modern, safe/dangerous, quiet/crowded, cheap/expensive)', 'reinforce']],
    'Planning a day out with I\'d rather / I\'d like / I want (8C)',
    ['old / modern', 'dangerous / safe', 'quiet / crowded', 'clean / dirty', 'cheap / expensive', 'smaller / older', 'drier', 'safer / nicer', 'hotter / bigger', 'more crowded', 'more expensive', 'better than', 'worse than', 'further than', 'newer']],

  ['F2F_ELEM-U08C-1', 'A1', 'face2face Elementary • Unit 8C Real World (pp. 66-67)',
    'Plan a day out together by expressing preferences with I\'d rather, I\'d like, and I want',
    'Real World: Planning a day out (Where shall we go?, I\'d rather + inf, I\'d like to + inf, I want to + inf)',
    [['Distinguishing I\'d rather + bare infinitive from I\'d like to / I want to + infinitive', 'introduce'], ['Negotiating a day-trip plan politely and responding to someone\'s preference', 'introduce'], ['Pronouncing contractions (I\'d) and weak schwa smoothly in suggestions', 'reinforce']],
    'Travel verb collocations (book, rent, get, stay) (8D)',
    ['Where shall we go?', 'What would you like to do?', 'I\'d rather + infinitive', 'I\'d like to + infinitive', 'I want to + infinitive', 'Would you like to...?', 'Let\'s go to...', 'Why don\'t we...?', 'Yes, that\'s a good idea', 'Sounds good', 'I\'m not sure', 'I\'d rather not']],

  ['F2F_ELEM-U08D-1', 'A1', 'face2face Elementary • Unit 8D (pp. 68-69)',
    'Organise trip logistics cleanly using high-frequency travel verb collocations',
    'Verb collocations for travel and events: book (a flight/hotel room/table), rent (a car/apartment), get (to your place), stay (in a hotel/with friends)',
    [['Pairing book, rent, get, and stay with the right travel nouns accurately', 'introduce'], ['Planning logistics for visiting a friend or attending a wedding away from home', 'introduce'], ['Combining travel collocations with can and comparatives in practical planning', 'reinforce']],
    'Present Continuous for actions happening now (Unit 9A)',
    ['book a flight', 'book a hotel room', 'book a table (at a restaurant)', 'rent a motorbike', 'rent a car', 'rent an apartment', 'get to your / our place', 'stay in a hotel', 'stay with friends', 'fly by plane']],

  // ============================================================
  // UNIT 9: All in a day's work (pp. 70–77)
  // ============================================================
  ['F2F_ELEM-U09A-1', 'A1', 'face2face Elementary • Unit 9A (pp. 70-71)',
    'Describe what people are doing at work right now using Present Continuous',
    'Present Continuous for "now" (positive, negative, questions, short answers, -ing spelling rules) + office/work vocabulary',
    [['Forming Present Continuous positive and negative (be + verb+ing) with accurate spelling (writing, sitting, running)', 'introduce'], ['Asking Present Continuous questions (Where is he calling from?, What are they doing?)', 'introduce'], ['Using core office nouns (customer, report, notes, message, contract, meeting, conference)', 'reinforce']],
    'Present Simple vs. Present Continuous and transport vocabulary (9B)',
    ['a customer', 'a report', 'notes', 'a letter', 'a message', 'a contract', 'a company', 'a meeting', 'a conference', 'write a report', 'take notes', 'wait for a taxi', 'have a meeting']],

  ['F2F_ELEM-U09B-1', 'A1', 'face2face Elementary • Unit 9B (pp. 72-73)',
    'Contrast usual commuting routines with what is happening today using Present Simple vs. Present Continuous',
    'Present Simple (routines: usually, every day) vs. Present Continuous (now, today, at the moment) + transport verbs/phrases',
    [['Choosing Present Simple for habits/schedules vs. Present Continuous for today/right now', 'introduce'], ['Matching do/does (Simple) vs. am/is/are (Continuous) accurately in questions', 'introduce'], ['Using transport verbs and phrases (go by bike/cycle, go on foot/walk, take the tube/train/bus)', 'reinforce']],
    'Talking on the phone and leaving messages (9C)',
    ['go by bike / cycle', 'go on foot / walk', 'go by plane / fly', 'go by car / drive', 'go by boat / sail', 'take the train', 'take the tube (underground / subway)', 'take the bus', 'a taxi', 'a motorbike', 'normally', 'usually', 'every day', 'now / today', 'at the moment']],

  ['F2F_ELEM-U09C-1', 'A1', 'face2face Elementary • Unit 9C Real World (pp. 74-75)',
    'Make basic work or personal phone calls and leave or take a simple phone message',
    'Real World: Talking on the phone and phone messages (Can I speak to...?, Hold on a moment, He\'s in a meeting, Can I take a message?)',
    [['Opening a phone call politely and asking to speak to someone', 'introduce'], ['Explaining why someone is unavailable using Present Continuous (She\'s having lunch / He\'s in a meeting)', 'introduce'], ['Taking and confirming a brief callback message clearly', 'reinforce']],
    'Indoor/outdoor activities and adverbs vs. adjectives (9D)',
    ['Hello, [name] speaking', 'Can I speak to..., please?', 'Hold on a moment', 'I\'m sorry, he\'s in a meeting', 'She isn\'t here at the moment', 'Can I take a message?', 'Can you ask him to call me?', 'Can I leave a message?', 'Has he got your number?', 'I\'ll tell him you called', 'Thank you, goodbye', 'call back']],

  ['F2F_ELEM-U09D-1', 'A1', 'face2face Elementary • Unit 9D (pp. 76-77)',
    'Talk about abilities and how well you do indoor and outdoor activities using adjectives vs. adverbs',
    'Indoor/outdoor activities, can/can\'t for ability, and adverbs vs. adjectives (quick/quickly, good/well, fast/fast)',
    [['Using can/can\'t for personal abilities (type, ride a horse/motorbike, play chess, windsurf)', 'introduce'], ['Distinguishing adjectives (describe nouns) from adverbs (-ly, well, fast, hard) describing verbs', 'introduce'], ['Describing how well you and others do practical skills and sports', 'reinforce']],
    'Health advice with imperatives and should/shouldn\'t (Unit 10A)',
    ['windsurf', 'type', 'speak another language', 'use a computer', 'ride a horse', 'ride a motorbike', 'play tennis', 'play chess', 'play a musical instrument', 'quick / quickly', 'slow / slowly', 'careful / carefully', 'good / well', 'fast / fast', 'hard / hard']],

  // ============================================================
  // UNIT 10: Mind and body (pp. 78–85)
  // ============================================================
  ['F2F_ELEM-U10A-1', 'A1', 'face2face Elementary • Unit 10A (pp. 78-79)',
    'Discuss healthy lifestyles, ask How often...?, and give simple health advice with imperatives and should',
    'Imperatives (Do/Don\'t...), should / shouldn\'t for advice, How often...? + frequency expressions, and health collocations',
    [['Using imperatives (Eat more fruit, Don\'t smoke) for direct health tips', 'introduce'], ['Giving polite lifestyle advice with should / shouldn\'t + infinitive', 'introduce'], ['Using health collocations (do exercise, lose weight, stop smoking, get fit, get stressed, low in fat)', 'reinforce']],
    'Describing appearance/character and questions with like (10B)',
    ['do exercise', 'lose weight', 'stop smoking', 'get stressed', 'get fit', 'go to the gym', 'have a heart attack', 'eat fried food', 'drink alcohol', 'high / low in fat', 'How often...?', 'once / twice a week', 'should', 'shouldn\'t']],

  ['F2F_ELEM-U10B-1', 'A1', 'face2face Elementary • Unit 10B (pp. 80-81)',
    'Describe people\'s physical appearance and personality and ask accurate questions with like',
    'Questions with like (What does he look like? vs. What\'s he like? vs. What does he like?) + appearance and character vocabulary',
    [['Distinguishing What does he look like? (appearance), What\'s he like? (character), and What does he like? (interests)', 'introduce'], ['Using be (tall, slim, bald, middle-aged, attractive) vs. have got (blue eyes, blonde hair, a beard)', 'introduce'], ['Combining physical description and personality adjectives naturally', 'reinforce']],
    'Health problems, treatment, and sympathy with Why don\'t you...? (10C)',
    ['young / middle-aged / old', 'tall / short', 'fat / overweight', 'thin / slim', 'beautiful / good-looking / attractive', 'blue / brown / green eyes', 'long / short hair', 'dark / fair hair', 'blonde / grey hair', 'a beard', 'a moustache', 'bald', 'friendly / shy', 'funny / serious', 'generous / kind', 'What does he look like?', 'What\'s he like?', 'What does he like?']],

  ['F2F_ELEM-U10C-1', 'A1', 'face2face Elementary • Unit 10C Real World (pp. 82-83)',
    'Say how you feel when ill, express sympathy, and suggest simple remedies using Why don\'t you...?',
    'Real World: Talking about health and giving advice (I feel terrible, I\'ve got a headache/cold, Oh dear, Why don\'t you...?) + treatment vocabulary',
    [['Describing common illnesses and symptoms clearly (I\'ve got a cold/flu/sore throat/temperature)', 'introduce'], ['Showing sympathy with warm intonation (Oh dear, I\'m sorry to hear that, Get well soon)', 'introduce'], ['Recommending remedies with Why don\'t you...? (stay in bed, take the day off, take painkillers/cough medicine)', 'reinforce']],
    'Seasons, weather, and basic word building (10D)',
    ['I feel terrible', 'a headache', 'a cold / flu', 'a sore throat', 'a temperature', 'a cough', 'toothache / stomach ache', 'go to bed', 'go to the doctor / dentist', 'stay at home', 'stay in bed', 'take the day off', 'take some painkillers', 'take some cough medicine', 'take some antibiotics', 'Oh dear, I\'m sorry to hear that', 'Why don\'t you...?', 'Get well soon']],

  ['F2F_ELEM-U10D-1', 'A1', 'face2face Elementary • Unit 10D (pp. 84-85)',
    'Talk about seasons, weather, and how weather affects your mood using noun-adjective-verb word families',
    'Seasons, weather vocabulary (raining, snowing, windy, cloudy, sunny, warm, dry, wet), and word building (rain/rainy/rain, sun/sunny)',
    [['Describing today\'s and seasonal weather accurately (It\'s raining/snowing vs. It\'s sunny/windy/cloudy)', 'introduce'], ['Switching between weather nouns, adjectives, and verbs (wind → windy, cloud → cloudy, rain → rainy)', 'introduce'], ['Talking about favourite seasons and seasonal habits', 'reinforce']],
    'be going to for future plans and resolutions (Unit 11A)',
    ['spring', 'summer', 'autumn (fall)', 'winter', 'hot', 'warm', 'cold', 'wet', 'dry', 'rain / raining / rainy', 'snow / snowing / snowy', 'wind / windy', 'cloud / cloudy', 'sun / sunny', 'degrees', 'It\'s very hot and sunny', 'What\'s the weather like?']],

  // ============================================================
  // UNIT 11: Future plans (pp. 86–93)
  // ============================================================
  ['F2F_ELEM-U11A-1', 'A1', 'face2face Elementary • Unit 11A (pp. 86-87)',
    'Talk about New Year\'s resolutions and personal future plans using be going to',
    'be going to (1): positive, negative, and Wh- questions (What are you going to do?) + future verb collocations',
    [['Forming be going to + infinitive for decided future plans (I\'m going to..., I\'m not going to...)', 'introduce'], ['Asking Wh- questions with question word + am/is/are + subject + going to + infinitive', 'introduce'], ['Talking about life resolutions (do a computer course, move house, move to another country, have a holiday)', 'reinforce']],
    'might vs. be going to and yes/no questions (11B)',
    ['have a holiday', 'have fun', 'move house', 'move to another country', 'do a computer course', 'work harder', 'lose ten kilos', 'get fit', 'stop smoking', 'do more exercise', 'not ... anymore', 'What are you going to do?', 'Where are you going to live?']],

  ['F2F_ELEM-U11B-1', 'A1', 'face2face Elementary • Unit 11B (pp. 88-89)',
    'Distinguish definite future plans from uncertain possibilities using be going to vs. might',
    'be going to (2): yes/no questions and short answers + might (possible future) + studying vocabulary',
    [['Asking Are you going to...? and giving accurate short answers (Yes, I am / No, I\'m not / Yes, I might)', 'introduce'], ['Using might + infinitive for uncertain plans vs. be going to for decided plans', 'introduce'], ['Talking about exams, qualifications, degrees, and post-exam plans', 'reinforce']],
    'Asking for and giving street directions (11C)',
    ['a qualification', 'a degree', 'get a job', 'pass an exam', 'fail an exam', 'take an exam', 'a training course', 'sell my car', 'study in the UK', 'I might', 'Are you going to...?', 'Do you think he might...?', 'Yes, I am / No, I\'m not']],

  ['F2F_ELEM-U11C-1', 'A1', 'face2face Elementary • Unit 11C Real World (pp. 90-91)',
    'Ask for and give clear walking directions in a town using prepositions of place and movement',
    'Real World: Asking for and giving directions (Excuse me, is there a... near here?, Go straight on, Turn left/right, It\'s opposite/next to...)',
    [['Asking politely for directions to local landmarks and shops', 'introduce'], ['Giving step-by-step movement instructions (turn left/right, go straight on, go past, cross the road)', 'introduce'], ['Pinpointing the destination with prepositions of place (on the left, opposite, next to, between)', 'reinforce']],
    'Basic verb patterns: want/need/would like to vs. love/hate/enjoy -ing (11D)',
    ['Excuse me, is there a... near here?', 'How do I get to...?', 'turn right', 'turn left', 'go straight on', 'go past', 'cross the road', 'go along this road', 'take the first left / right', 'on the left', 'on the right', 'opposite', 'next to', 'between', 'on the corner']],

  ['F2F_ELEM-U11D-1', 'A1', 'face2face Elementary • Unit 11D (pp. 92-93)',
    'Compare city vs. country lifestyles using core verb patterns accurately',
    'Verb patterns: want / need / would like / would love + to-infinitive vs. love / hate / enjoy / like + verb+ing',
    [['Pairing want, need, would like, and would love with to-infinitive accurately', 'introduce'], ['Pairing love, hate, enjoy, and like with verb+ing (or noun/pronoun)', 'introduce'], ['Discussing lifestyle changes and dreams clearly without mixing patterns', 'reinforce']],
    'Superlatives and big/small numbers (Unit 12A)',
    ['want to + infinitive', 'need to + infinitive', 'would like to + infinitive', 'would love to + infinitive', 'love + verb+ing', 'hate + verb+ing', 'enjoy + verb+ing', 'like + verb+ing', 'spend more time with my family']],

  // ============================================================
  // UNIT 12: Life experiences (pp. 94–101)
  // ============================================================
  ['F2F_ELEM-U12A-1', 'A1', 'face2face Elementary • Unit 12A (pp. 94-95)',
    'Talk about world records, big/small numbers, and extreme places using superlative adjectives',
    'Superlatives (the -est, the most + adj, irregular best/worst) and saying big/small numbers and decimals',
    [['Forming superlatives accurately to compare three or more things (the longest, the fastest, the most expensive)', 'introduce'], ['Saying decimals (point), hundreds, thousands, and millions accurately without plural -s', 'introduce'], ['Sharing surprising world facts and comparing extreme records', 'reinforce']],
    'Present Perfect for life experiences and Have you ever...? (12B)',
    ['nought point six (zero point six)', 'three point two five', 'a hundred (one hundred)', 'a hundred and fifty-six', 'a thousand (one thousand)', 'a million (one million)', 'hundreds of', 'a decimal point', 'the longest', 'the fastest', 'the driest', 'the biggest', 'the most expensive', 'the best', 'the worst']],

  ['F2F_ELEM-U12B-1', 'A1', 'face2face Elementary • Unit 12B (pp. 96-97)',
    'Share life experiences and ask Have you ever...? questions using Present Perfect',
    'Present Perfect for life experiences (positive, negative with never, Have you ever...? questions and short answers; been vs. gone)',
    [['Forming Present Perfect positive (\'ve/\'s + pp), negative (haven\'t/hasn\'t, never), and Have you ever...? questions', 'introduce'], ['Contrasting Present Perfect (any time in life) with Past Simple (specific past year/time)', 'introduce'], ['Distinguishing been (went and returned) from gone (still away) with common past participles', 'reinforce']],
    'Airport check-in dialogues and saying goodbye (12C)',
    ['Have you ever...?', 'I\'ve been to...', 'I\'ve never been to...', 'I\'ve stayed in...', 'Yes, I have', 'No, I haven\'t', 'been vs. gone', 'be / been', 'go / gone', 'have / had', 'see / seen', 'do / done', 'eat / eaten', 'meet / met']],

  ['F2F_ELEM-U12C-1', 'A1', 'face2face Elementary • Unit 12C Real World (pp. 98-99)',
    'Check in smoothly at an airport desk and say warm goodbyes before a trip or end of course',
    'Real World: At the airport (Can I have your ticket and passport?, window/aisle seat, Which gate is it?, Is the flight on time?) and saying goodbye',
    [['Understanding and answering airport check-in questions (bags, sharp items, seat preference)', 'introduce'], ['Asking key travel questions (Which gate is it?, Is the flight on time?) and naming airport items', 'introduce'], ['Saying warm goodbyes (Have a good trip!, You too, See you next year, Send me an email)', 'reinforce']],
    'End of Course Review consolidation (12D)',
    ['a passport', 'a boarding card', 'hand luggage', 'a ticket', 'sharp items', 'pack your bags', 'passengers', 'a flight number', 'a gate', 'a check-in desk', 'a window / middle / aisle seat', 'Can I have your ticket and passport, please?', 'Did you pack your bags yourself?', 'Which gate is it?', 'Is the flight on time?', 'Enjoy your flight', 'Have a good trip!', 'See you next year / Send me an email']],

  ['F2F_ELEM-U12D-1', 'A1', 'face2face Elementary • Unit 12 Review & End of Course Review (pp. 100-101)',
    'Consolidate essential A1/A2 foundation accuracy across core tenses, articles, questions, and everyday situations',
    'End of Course Review: integrated Elementary grammar & vocab check (a/an/some, Present Simple vs. Continuous, Past Simple irregulars, be going to, comparatives/superlatives, Present Perfect)',
    [['Reviewing Present Simple vs. Present Continuous time signals (usually/never vs. now/today/at the moment)', 'review'], ['Consolidating Past Simple irregulars, be going to questions, and countable/uncountable a/an/some', 'review'], ['Speaking confidently about daily life, past weekends, family, holidays, and future plans', 'reinforce']],
    'Pre-intermediate A2+ structures (face2face Pre-intermediate)',
    ['a / an vs. some', 'Present Simple vs. Present Continuous', 'at the moment / usually / never', 'Past Simple irregulars (become, find, choose, meet)', 'Past Simple irregulars (leave, take, write, put)', 'two years ago / last weekend', 'How much / How many', 'be going to', 'comparatives / superlatives', 'Have you ever...?', 'prices and big numbers', 'illnesses and weather']]
];

const F2F_ELEM_VOCAB_RULES = {
  // UNIT 1
  'F2F_ELEM-U01A-1': [
    {
      title: 'Countries, nationalities & languages (V1.1)',
      categories: [
        'I\'m from... (country): Brazil, Australia, Argentina, the USA, Germany, Italy, Mexico, Russia, the UK, Spain, Poland, Turkey, China, Japan, France',
        'I\'m... (nationality): Brazilian, Australian, Argentinian, American, German, Italian, Mexican, Russian, British, Spanish, Polish, Turkish, Chinese, Japanese, French',
        'I speak... (language): Portuguese, English, Spanish, German, Italian, Russian, Polish, Turkish, Chinese, Japanese, French'
      ],
      tips: [
        'Use "the" with the USA and the UK.',
        'you and your are both singular and plural in English.'
      ]
    },
    {
      title: 'Subject pronouns vs. possessive adjectives (G1.2)',
      categories: [
        'Subject pronouns (+ verb): I, you, he, she, it, we, they',
        'Possessive adjectives (+ noun): my, your, his, her, its, our, their'
      ],
      tips: [
        'Use subject pronouns with verbs (I\'m a teacher; They live in Rome).',
        'Use possessive adjectives before nouns (My name\'s Rupert; It\'s her book).'
      ]
    }
  ],
  'F2F_ELEM-U01B-1': [
    {
      title: 'a vs. an with jobs & nouns (V1.3–V1.4)',
      categories: [
        'a + consonant sound: a student, a doctor, a teacher, a lawyer, a musician, a waiter, a university (/j/ sound)',
        'an + vowel sound: an actor, an actress, an engineer, an accountant',
        'Adjectives (no a/an): unemployed, retired'
      ],
      tips: [
        'Always use a or an with singular jobs: I\'m a lawyer (not I\'m lawyer).',
        'Use a before nouns starting with a /j/ sound: a university.',
        'unemployed and retired are adjectives: I\'m unemployed (not I\'m an unemployed).',
        'What do you do? = What\'s your job?'
      ]
    },
    {
      title: 'Alternative negative contractions of be (G1.3)',
      categories: [
        'Standard negatives: isn\'t, aren\'t',
        'Alternative negatives (\'s / \'re + not): You\'re not from Australia; He\'s not famous; No, she\'s not'
      ],
      tips: [
        'Both forms (aren\'t / \'re not and isn\'t / \'s not) are natural in spoken English.'
      ]
    }
  ],
  'F2F_ELEM-U01C-1': [
    {
      title: 'Personal details: phone, email & age (RW1.3)',
      categories: [
        'Phone numbers: 0 = oh; 44 = double four',
        'Email addresses: . = dot; @ = at; M = capital M',
        'Age & marital status: I\'m thirty-two (years old); No, I\'m single'
      ],
      tips: [
        'Use be (not have) for age: I\'m thirty-two (years old), not I have thirty-two or I\'m thirty-two years.',
        'UK postcode = US zip code.'
      ]
    }
  ],
  'F2F_ELEM-U01D-1': [
    {
      title: 'Regular & irregular plurals (V1.7)',
      categories: [
        'Most nouns (+ -s): bags, shoes, suitcases',
        'Ending in -ch, -sh, -s, -ss, -x, -z (+ -es): watches, dresses',
        'Consonant + -y (-y -> -ies): a diary -> diaries',
        'Irregular plurals: man -> men, woman -> women, child -> children, person -> people, tooth -> teeth'
      ],
      tips: [
        'Nouns ending in -ch, -sh, -s, -ss, -x, -z and words like suitcases add an extra /ɪz/ syllable in the plural.'
      ]
    },
    {
      title: 'Demonstratives: this, that, these, those (V1.8)',
      categories: [
        'Near (here): this (singular), these (plural)',
        'Far (there): that (singular), those (plural)'
      ],
      tips: [
        'Match singular/plural with the noun: this umbrella / these watches, that CD player / those false teeth.'
      ]
    }
  ],

  // UNIT 2
  'F2F_ELEM-U02A-1': [
    {
      title: 'Adjective word order & very (V2.2–V2.3)',
      categories: [
        'After be: She\'s old.',
        'Before a noun: It\'s a small bag.',
        'very + adjective: He\'s a very happy child.'
      ],
      tips: [
        'Adjectives never take plural -s with plural nouns: Those are my new shoes.',
        'UK a mobile (phone) = US a cell phone.'
      ]
    },
    {
      title: 'have got: short answers & any (G2.2)',
      categories: [
        'Short answers (no got): Yes, I have / No, I haven\'t; Yes, he has / No, he hasn\'t',
        'Plural negatives & questions (+ any): We haven\'t got any CDs; Have I got any letters?'
      ],
      tips: [
        'Never use got in short answers (Yes, I have, not Yes, I have got).'
      ]
    }
  ],
  'F2F_ELEM-U02B-1': [
    {
      title: 'Family terms: male, female & plural (V2.4)',
      categories: [
        'Male: father (dad), son, brother, husband, grandfather, grandson, uncle',
        'Female: mother (mum), daughter, sister, wife (plural: wives), grandmother, granddaughter, aunt',
        'Both / plural: parents, children (kids), grandparents, grandchildren, cousin(s)'
      ],
      tips: [
        'parents = mother and father only; relatives = all the people in your family.',
        'brothers = men/boys only; ask "How many brothers and sisters have you got?".',
        'boyfriend/girlfriend refers to a romantic relationship.',
        'Use How many...? to ask about a number.'
      ]
    },
    {
      title: 'Possessive \'s & Whose...? (G2.3)',
      categories: [
        'Singular name + \'s: Lisa\'s sister; Chris and Emma\'s grandmother',
        'Plural noun + \': My parents\' names',
        'Three meanings of \'s: possessive (Lisa\'s father), is (Kate\'s her sister), has (She\'s got a brother)'
      ],
      tips: [
        'Use name + \'s, not "the sister of Lisa".',
        'Use Whose...? to ask who something belongs to: Whose mobile phone is that? It\'s Tom\'s.'
      ]
    }
  ],
  'F2F_ELEM-U02C-1': [
    {
      title: 'Telling the time & prepositions of time (V2.5, RW2.2)',
      categories: [
        'Analogue style: five o\'clock, half past two, (a) quarter past/to six, nineteen minutes past six',
        'Digital style: six fifteen, two thirty, ten forty, six oh five (6.05)',
        'Prepositions: at + clock time (at ten); from ... to + duration (from seven to nine thirty)'
      ],
      tips: [
        'Say "two and a half hours" (not "two hours and a half").',
        'Do not say "fifteen past six" or "nineteen past six"; for 6.05 say "six oh five" (not "six five").',
        'a.m. = 0.00–12.00, p.m. = 12.00–24.00, midday/noon = 12.00, midnight = 24.00.',
        'In American English, 10.05 = five after ten.'
      ]
    },
    {
      title: 'Asking & saying prices (RW2.3)',
      categories: [
        'Questions: How much is (that / the concert)?; How much are (the tickets / these books)?',
        'Currencies: £7.50 (seven pounds fifty), 40p (forty p), €6.50 (six euros fifty), $35 (thirty-five dollars), 50c (fifty cents)'
      ],
      tips: [
        'Prices like £29.99 are commonly said as "twenty-nine ninety-nine".'
      ]
    }
  ],

  // UNIT 3
  'F2F_ELEM-U03B-1': [
    {
      title: 'Time phrases with on, in, at, every (V3.3)',
      categories: [
        'on + day: Saturday, Thursday, Mondays, Monday mornings, Sunday afternoon',
        'in + part of the day / week: the morning, the afternoon, the evening, the week',
        'at + time / fixed phrases: nine o\'clock, half past three, night, the weekend',
        'every + singular time noun: every week, Thursday, day, month, night, morning'
      ],
      tips: [
        'For routines, you can use singular or plural days/parts of the day/weekends: on Monday(s), in the evening(s), at the weekend(s).',
        'Never use a plural noun after every: every week (not every weeks).',
        'Say in the morning/afternoon/evening, but at night.'
      ]
    },
    {
      title: 'Free-time phrasing tip (V3.2)',
      categories: [
        'go + phrase: go out, go for a drink, go to the cinema, go to concerts, go shopping',
        'other collocations: stay in, eat out, have coffee with friends, do sport, watch TV'
      ],
      tips: [
        'Say "Do you want to go for a drink?" (not "Do you want to drink something?").'
      ]
    }
  ],
  'F2F_ELEM-U03C-1': [
    {
      title: 'Saying & writing dates (V3.5)',
      categories: [
        'Spoken: the fifth of May / May the fifth',
        'Written: 5th May / May 5th',
        'Numeric format: UK day/month/year (1.9.07 = 1st September) vs. US month/day/year (1.9.07 = 9th January)'
      ],
      tips: [
        'Watch irregular ordinal spellings: first, second, third, fifth, eighth, ninth, twelfth, twentieth, thirtieth.'
      ]
    },
    {
      title: 'Making & responding to suggestions (RW3.2)',
      categories: [
        'Asking: What shall we get/buy/give him/her?',
        'Making: Let\'s get/buy/give...; What about a DVD?',
        'Responding: That\'s a good idea (yes); I\'m not sure (maybe); No, I don\'t think so (no)'
      ],
      tips: [
        'Use the bare infinitive after What shall we...? and Let\'s: What shall we do tonight? Let\'s go to the cinema.'
      ]
    }
  ],
  'F2F_ELEM-U03D-1': [
    {
      title: 'Frequency adverbs & word order (V3.6–V3.7)',
      categories: [
        'Scale (100% -> 0%): always, usually, often, sometimes, hardly ever, never',
        'After be: I\'m always happy when I get up.',
        'Before other verbs: I sometimes get up before 9.'
      ],
      tips: [
        'Only always, usually and often are used in negative sentences (I don\'t often go out on Sunday evenings).'
      ]
    },
    {
      title: 'Subject vs. object pronouns (G3.5)',
      categories: [
        'Subject pronouns (before verb): I, you, he, she, it, we, they',
        'Object pronouns (after verb): me, you, him, her, it, us, them'
      ],
      tips: [
        'In positive and negative sentences, subject pronouns come before the verb and object pronouns come after: I often phone her; We don\'t usually see him.'
      ]
    }
  ],

  // UNIT 4
  'F2F_ELEM-U04A-1': [
    {
      title: 'Free-time verb collocations (V4.1)',
      categories: [
        'go + -ing: go skiing, go swimming, go running, go dancing',
        'play / take / read: play tennis, take photos, read books/magazines',
        'watch / listen to: watch DVDs/videos/sport on TV, listen to music/the radio'
      ],
      tips: [
        'Always include "to" after listen when there is an object: listen to music, listen to the radio.'
      ]
    },
    {
      title: 'Present Simple 3rd-person spelling rules (G4.2)',
      categories: [
        'Most verbs (+ -s): plays, likes, reads, listens',
        'Ending in -ch, -sh, -s, -ss, -x, -z (+ -es): watches, finishes',
        'Consonant + -y (-y -> -ies): studies',
        'Irregular: go -> goes, do -> does, have -> has'
      ],
      tips: [
        'In negatives with he/she/it, use doesn\'t + base infinitive (no -s on the main verb).'
      ]
    }
  ],
  'F2F_ELEM-U04B-1': [
    {
      title: 'like / love / hate + verb+ing or noun (V4.3–V4.4)',
      categories: [
        'verb + verb+ing: I love reading; I really like travelling; I don\'t like dancing; I hate cooking',
        'verb + noun: I love rock music; I quite like Italian food; I don\'t like computer games; I hate football'
      ],
      tips: [
        'Do not use "the" for things you like/dislike in general: I love books (not the books); He doesn\'t like cats.',
        'Put "very much" after the noun or verb+ing: I like reading very much (not I like very much reading).'
      ]
    },
    {
      title: 'have vs. have got (G4.3–G4.4)',
      categories: [
        'Possessions & family (both OK): She\'s got two dogs = She has two dogs; Have you got a car? = Do you have a car?',
        'Meals & activities (ONLY have): have breakfast, have coffee with friends, have a game of tennis'
      ],
      tips: [
        'Never use have got for meals or activities: I don\'t have breakfast (not I haven\'t got breakfast).',
        'Do not repeat the main verb in short answers: Yes, she does (not Yes, she likes).'
      ]
    }
  ],
  'F2F_ELEM-U04C-1': [
    {
      title: 'Requests vs. offers in a cafe (RW4.1)',
      categories: [
        'Requests (wanting something): Can I/we have...?; I\'d/We\'d like...',
        'Offers (giving/helping): Would you like...?'
      ],
      tips: [
        'Use a noun after Can I/we have...?: Can we have a bottle of wine?',
        'Use a noun OR to + infinitive after Would you like...? and I\'d/We\'d like: Would you like a drink? / I\'d like to order, please.',
        'I\'d like = I would like; We\'d like = We would like.'
      ]
    }
  ],
  'F2F_ELEM-U04D-1': [
    {
      title: 'Countable vs. uncountable food nouns (V4.6–V4.7)',
      categories: [
        'Countable (can be plural; use a/an in singular): a biscuit/biscuits, an apple/apples, a banana/bananas, sausages, eggs, vegetables',
        'Uncountable (no plural -s; no a/an): milk, rice, toast, bread, fish, coffee, tea, soup, cheese, orange juice, jam, meat, fruit, cereal'
      ],
      tips: [
        'Never use a/an with plural countable nouns (apples, not an apples) or uncountable nouns (milk, not a milk / milks).',
        'Some nouns can be both: I like coffee (uncountable, in general) vs. Can I have a coffee? (countable = a cup of coffee).'
      ]
    }
  ],

  // UNIT 5
  'F2F_ELEM-U05A-1': [
    {
      title: 'there is / there are & places (V5.1, G5.1)',
      categories: [
        'Singular: There\'s a... / There isn\'t a... / Is there a...?',
        'Plural: There are lots of... / There aren\'t any... / Are there any...?'
      ],
      tips: [
        'Use any in plural negatives and questions with there are.',
        'You can also make negatives with no: There are no shops = There aren\'t any shops.',
        'a station = a train station; UK a flat = US an apartment.'
      ]
    }
  ],
  'F2F_ELEM-U05B-1': [
    {
      title: 'Rooms & home furniture groupings (V5.2)',
      categories: [
        'in the kitchen: a cooker, a sink, a fridge, a table, chairs, a washing machine',
        'in the living room: a coffee table, plants, a sofa, armchairs',
        'in the bathroom: a bath, a shower, a toilet, a washbasin',
        'in the bedrooms / on the balcony: a double/single bed, a desk, a table, chairs, plants'
      ],
      tips: [
        'Use "in" with rooms (in the kitchen/bathroom) and "on" with the balcony (on the balcony).'
      ]
    },
    {
      title: 'How much / How many & some / any / a (G5.2–G5.3)',
      categories: [
        'How many...? + plural countable (bedrooms, chairs, people) vs. How much...? + uncountable (furniture, money, space, time)',
        'a/an: singular countable (+ / - / ?)',
        'some: positive plural countable & uncountable vs. any: negative & question plural countable & uncountable'
      ],
      tips: [
        'Use How much...? to ask about prices: How much is that? It\'s £10.'
      ]
    }
  ],
  'F2F_ELEM-U05C-1': [
    {
      title: 'Shop prepositions & one / ones (V5.3–V5.4)',
      categories: [
        'Shops (in / at): a supermarket, a bookshop, a bank, a dry cleaner\'s, a chemist\'s [US: pharmacy], a newsagent\'s, a butcher\'s, a baker\'s, a department store, a greengrocer\'s, a post office',
        'kiosk (at only): at a kiosk',
        'Pronoun substitution: one (singular noun: This one?) vs. ones (plural noun: The green ones?)'
      ],
      tips: [
        'Use in or at with most shops (in/at a butcher\'s), but say "at a kiosk" (not "in a kiosk").'
      ]
    }
  ],
  'F2F_ELEM-U05D-1': [
    {
      title: 'Plural clothes nouns (V5.6–V5.7)',
      categories: [
        'Always plural (look plural, can mean one item): jeans, shorts, trousers',
        'Singular or plural: a shoe/shoes, a sock/socks, a boot/boots, a trainer/trainers'
      ],
      tips: [
        'Use "a pair of..." with both types: a new pair of shoes / a new pair of jeans.',
        'The word clothes is always plural; for singular, say "an item of clothing".'
      ]
    }
  ],

  // UNIT 6
  'F2F_ELEM-U06A-1': [
    {
      title: 'Saying years & past of be (V6.2, G6.1)',
      categories: [
        'Split in pairs: 1953 (nineteen fifty-three), 1970 (nineteen seventy), 1895 (eighteen ninety-five)',
        'Century / 2000s: 1900 (nineteen hundred), 2000 (two thousand), 2005 (two thousand and five)'
      ],
      tips: [
        'Say "When/Where were you born? I was born in 1987 / Paris."',
        'The past of there is / there are is there was / there were.'
      ]
    }
  ],
  'F2F_ELEM-U06B-1': [
    {
      title: 'Past Simple regular spelling rules (G6.3–G6.4)',
      categories: [
        'Most regular verbs (+ -ed): started, finished, worked, wanted, stayed',
        'Ending in -e (+ -d): lived, hated',
        'Consonant + -y (-y -> -ied): studied, married',
        'Consonant + vowel + consonant (double consonant + -ed): stopped'
      ],
      tips: [
        'The Past Simple form is the same for all subjects (I/you/he/she/it/we/they).',
        'Compare Present Simple questions (Where do you live?) with Past Simple questions (Where did you live?).'
      ]
    }
  ],
  'F2F_ELEM-U06C-1': [
    {
      title: 'Weekend verb collocations (V6.4)',
      categories: [
        'Work & chores: work every evening/all day, clean the car/the house, write a report/an email, do the washing/the shopping',
        'Rest & travel: go away for the weekend / a couple of days, sleep for eight hours / until 11 a.m.',
        'States & experiences: be ill/tired, have a wonderful time / a bad cold'
      ],
      tips: [
        'Use do (not make) with household tasks like the washing and the shopping.'
      ]
    },
    {
      title: 'Showing interest & follow-up questions (RW6.1–RW6.2)',
      categories: [
        'Happy for you: Oh, great! / Oh, nice.',
        'Sorry for you: Oh, dear. / What a shame.',
        'Surprised: Wow! / You\'re joking! / Really?',
        'Not surprised: Oh, right.'
      ],
      tips: [
        'Keep conversations going with situation-matched follow-ups: What did you see? / What was it like? / Who did you go with? / What was wrong? Are you OK now?'
      ]
    }
  ],
  'F2F_ELEM-U06D-1': [
    {
      title: 'Modifiers: quite, very, really, too (V6.5)',
      categories: [
        'Intensity scale: quite big -> very/really big -> too big',
        'Position: after be and before adjectives (It\'s quite big; It\'s too expensive)'
      ],
      tips: [
        'too has a negative meaning ("more than you want").',
        'Never use too to mean "very very": She\'s really happy (not She\'s too happy).'
      ]
    }
  ],

  // UNIT 7
  'F2F_ELEM-U07A-1': [
    {
      title: 'Past Simple negatives & film terms (V7.1, G7.1)',
      categories: [
        'be negative: wasn\'t / weren\'t',
        'All other verbs: didn\'t + infinitive (same for all subjects)'
      ],
      tips: [
        'Use didn\'t for all subjects (I/you/he/she/it/we/they didn\'t study).',
        'The American English word for film is movie (action movies, etc.).'
      ]
    }
  ],
  'F2F_ELEM-U07B-1': [
    {
      title: 'Question words & expected answers (V7.3, G7.4)',
      categories: [
        'People, places, times, reasons: Who (person), Where (place), When (time), Why (reason -> Because...)',
        'Choice & possession: Whose (possessive), Which (small number of choices) vs. What (many choices)',
        'Quantity, duration & age: How many (number), How long (period -> For...), How old (age)'
      ],
      tips: [
        'Use What time...? for clock times and How much...? for prices.',
        'In the Past Simple, use Did you have a car? (not Did you have got a car?).'
      ]
    },
    {
      title: 'Past time phrases: ago, last, in (G7.3)',
      categories: [
        'ago (+ Past Simple): two years ago (= two years before now)',
        'last (no preposition): last Tuesday, last March, last night, last week, last weekend, last month, last year, last century',
        'in / in the: in 2005, in May, in the nineties, in the twenty-first century'
      ],
      tips: [
        'Say "last night", but "yesterday morning/afternoon/evening" (not "last morning").',
        'Never use a preposition before last: last weekend (not in last weekend), last month (not at last month).',
        'on + day can mean last: I met him on Monday = I met him last Monday; use at with times (at ten o\'clock).'
      ]
    }
  ],
  'F2F_ELEM-U07C-1': [
    {
      title: 'Responding to the news (RW7.1)',
      categories: [
        'Good news: Oh, that\'s good.',
        'Bad news: Yes, isn\'t it awful? / Oh, dear. Are they OK? / Oh no, that\'s terrible.',
        'Surprising news: Really? / You\'re joking!'
      ],
      tips: [
        'news is a singular uncountable noun: The news is terrible (not The news are terrible).'
      ]
    }
  ],
  'F2F_ELEM-U07D-1': [
    {
      title: 'Articles: a / an vs. the (V7.5)',
      categories: [
        'a / an (first mention): An old man in a long coat sat near him.',
        'the (second mention / known): The old man had a big black dog.',
        'the (unique in a place): He sat in the front row.'
      ],
      tips: [
        'Also use "the" in fixed phrases: go to the cinema/theatre, in the morning/afternoon/evening, at the weekend, the news.'
      ]
    }
  ],

  // UNIT 8
  'F2F_ELEM-U08A-1': [
    {
      title: 'Holiday activity collocations (V8.1)',
      categories: [
        'go + -ing: go fishing, go sightseeing, go shopping, go skiing, go swimming, go cycling',
        'go + preposition: go for walks, go to the beach, go on boat trips, go on holiday [US: go on vacation]',
        'stay / rent / other: stay in a hotel, stay with friends/family, rent a car/bike, sunbathe, have picnics, camp, travel by public transport'
      ],
      tips: [
        'UK go on holiday = US go on vacation.'
      ]
    },
    {
      title: 'Uses of can / can\'t (G8.1)',
      categories: [
        'Possibility: We can go for long walks; We can\'t stay there',
        'Ability: She can speak French; I can\'t decide',
        'Requests & offers: Can you help me? / Can I borrow it? / Can I help you?'
      ],
      tips: [
        'can and can\'t are the same for all subjects and are always followed by the bare infinitive.'
      ]
    }
  ],
  'F2F_ELEM-U08B-1': [
    {
      title: 'Comparative adjectives: spelling & irregulars (V8.2, G8.2)',
      categories: [
        '1-syllable: + -er (smaller, older; dry -> drier); ending in -e + -r (safer, nicer); CVC double + -er (hotter, bigger; new -> newer)',
        '2-syllable -y (-y -> -ier): noisier, happier',
        'Other 2+ syllables (more + adj): more crowded, more common, more expensive, more interesting',
        'Irregular: good -> better, bad -> worse, far -> further/farther'
      ],
      tips: [
        'Use than when comparing two things in the same sentence.',
        'The opposite of more is less (less expensive); more can also be used before nouns (more rooms).'
      ]
    }
  ],
  'F2F_ELEM-U08C-1': [
    {
      title: 'Preferences: would rather vs. would like / want (RW8.1)',
      categories: [
        'would rather + bare infinitive: I\'d rather stay at home; I\'d rather rent a bike',
        'would like / want + to-infinitive: I\'d like to go swimming; I want to rent a car'
      ],
      tips: [
        'Use I\'d rather to say you want to do one thing more than another.',
        'would like is more polite than want. I\'d = I would.'
      ]
    }
  ],
  'F2F_ELEM-U08D-1': [
    {
      title: 'Travel verb collocations: book, rent, get, stay (V8.3)',
      categories: [
        'book: a flight, a hotel room, a table (at a restaurant)',
        'rent: a motorbike, a car, an apartment',
        'get: to your/our place, a taxi, a bus',
        'stay: in (Canada), with you/us, in a hotel'
      ],
      tips: [
        'a flight is a journey by plane (Have a good flight!).'
      ]
    }
  ],

  // UNIT 9
  'F2F_ELEM-U09A-1': [
    {
      title: 'Present Continuous: verb+ing spelling rules (G9.1–G9.2)',
      categories: [
        'Most verbs (+ -ing): playing, looking, studying, going',
        'Ending in -e (drop -e + -ing): smoking, living, writing',
        'Consonant + vowel + consonant (double last consonant + -ing): sitting, stopping, running'
      ],
      tips: [
        'Negatives and negative short answers can also use \'re/\'s + not: Danny\'s not doing anything; No, she\'s not.'
      ]
    }
  ],
  'F2F_ELEM-U09B-1': [
    {
      title: 'Transport verbs & prepositions (V9.2–V9.3)',
      categories: [
        'go by + vehicle = verb: go by bike (cycle), go by plane (fly), go by car (drive), go by boat (sail)',
        'Public transport: go by train/tube/bus = take the train/tube/bus',
        'Walking (exception): go on foot = walk'
      ],
      tips: [
        'Say "go on foot" (not "go by foot").',
        'UK the tube / the underground = US subway; UK a taxi = US a cab.'
      ]
    },
    {
      title: 'Present Simple vs. Present Continuous time signals (G9.3)',
      categories: [
        'Present Simple (habits): usually, sometimes, always, often, normally, hardly ever, never, every day/week/month',
        'Present Continuous (now): now, today, at the moment'
      ],
      tips: [
        'Use do/does in Present Simple questions and am/is/are in Present Continuous questions.'
      ]
    }
  ],
  'F2F_ELEM-U09C-1': [
    {
      title: 'Phone language groupings (RW9.1)',
      categories: [
        'Asking to speak: Can I speak to..., please?; Is that...?',
        'Identifying yourself: This is... (from...); It\'s...; Speaking.',
        'Calling back & holding: Can I call you back?; I\'ll call you later; Hold on a moment, I\'ll get him/her.'
      ],
      tips: [
        'On the phone, say "It\'s (Katrina)" (not "I\'m Katrina").',
        'I\'ll = I will.'
      ]
    }
  ],
  'F2F_ELEM-U09D-1': [
    {
      title: 'Adjectives vs. adverbs of manner (V9.4–V9.5)',
      categories: [
        'Function & position: adjectives describe nouns (before noun: an excellent driver); adverbs describe verbs (after verb: speaks French fluently)',
        'Regular (+ -ly): beautiful -> beautifully, fluent -> fluently, bad -> badly',
        'Ending in -y (-y -> -ily): easy -> easily, happy -> happily',
        'Irregular adverbs: good -> well, fast -> fast, hard -> hard'
      ],
      tips: [
        'Use can/can\'t to talk about ability: I can type; I can\'t ride a horse.'
      ]
    }
  ],

  // UNIT 10
  'F2F_ELEM-U10A-1': [
    {
      title: 'Frequency expressions with How often...? (V10.2)',
      categories: [
        'Number + a/an + period: once/twice/three times/four times + a day / a week / a month / a year / an hour',
        'every + singular period: every day / week / month / year / weekend'
      ],
      tips: [
        'Use once (not one time) and twice (not two times).'
      ]
    },
    {
      title: 'Giving advice: imperatives vs. should / shouldn\'t (G10.1–G10.2)',
      categories: [
        'Imperatives (strong advice, orders, instructions): Stop smoking; Don\'t eat a lot of salt',
        'should / shouldn\'t + bare infinitive: You should do more exercise; You shouldn\'t eat so much red meat'
      ],
      tips: [
        'Never use "to" after should/shouldn\'t: He should stop smoking (not should to stop).',
        'Ask for advice with "What should I do?". In spoken English, should/shouldn\'t is more common than imperatives for advice.'
      ]
    }
  ],
  'F2F_ELEM-U10B-1': [
    {
      title: 'Describing appearance: be vs. have got (V10.3)',
      categories: [
        'He\'s/She\'s... (be): young, middle-aged, old; tall, short; fat, overweight, thin, slim; beautiful, good-looking, attractive; white, black, Asian; bald',
        'He\'s/She\'s got... (have got): blue/brown/green eyes; long/short/dark/fair/blonde/grey hair; a beard, a moustache'
      ],
      tips: [
        'overweight is more polite than fat; slim is more attractive than thin.',
        'beautiful is usually for women, good-looking for men, attractive for both.',
        'Say "long hair" (not "long hairs") and "long dark hair" (length before colour, not "dark long hair").'
      ]
    },
    {
      title: 'Three questions with like (G10.3)',
      categories: [
        'What\'s he/she like? -> general description (character + appearance)',
        'What does he/she look like? -> physical appearance only',
        'What does he/she like doing? -> hobbies & free-time interests'
      ],
      tips: [
        'How is he/she? asks about health, not personality (She\'s fine, thanks).',
        'Never use "like" in answers to What\'s he like? or What does she look like? (He\'s kind, not He\'s like kind).'
      ]
    }
  ],
  'F2F_ELEM-U10C-1': [
    {
      title: 'Health problems: I\'ve got / I feel / My ... hurts (V10.5)',
      categories: [
        'I\'ve got...: a headache, a stomach ache, a toothache, a sore throat, a temperature, a cold, a cough',
        'I feel...: ill, terrible, sick, better',
        'My ... hurts: back, arm, foot, leg'
      ],
      tips: [
        'You can say "I\'m ill/sick/better", but NOT "I\'m terrible".',
        'In British English, "I\'m sick" = ill, while "I feel sick" = want to be sick (nauseous).',
        'You can omit "a" with stomach ache / toothache, but ALWAYS say "a headache" (not "I\'ve got headache").'
      ]
    },
    {
      title: 'Treatment collocations & health advice (V10.6, RW10.1)',
      categories: [
        'go: go to bed, go home, go to the doctor, go to the dentist',
        'stay: stay at home, stay in bed',
        'take: take the day off, take some painkillers / cough medicine / antibiotics'
      ],
      tips: [
        'Use the bare infinitive after Why don\'t you...?: Why don\'t you see a doctor?',
        'Only use imperatives for advice with people you know well (Go home and go to bed!).'
      ]
    }
  ],
  'F2F_ELEM-U10D-1': [
    {
      title: 'Seasons & weather word building (V10.7–V10.9)',
      categories: [
        'Noun / Adjective / Verb: rain / rainy / rain; snow / snowy / snow',
        'Noun / Adjective (no verb): wind / windy; cloud / cloudy; sun / sunny',
        'Seasons: spring, summer, autumn [US: fall], winter'
      ],
      tips: [
        'Use "in" with seasons: in (the) winter.'
      ]
    }
  ],

  // UNIT 11
  'F2F_ELEM-U11A-1': [
    {
      title: 'Resolution verb collocations & going to go (V11.1, G11.1)',
      categories: [
        'lose: lose three kilos, lose weight',
        'stop / do: stop smoking, stop eating sweet things; do more exercise, do a computer course',
        'have / move: have a holiday, have fun; move to another country, move house'
      ],
      tips: [
        'With the verb go, we usually say "I\'m going to Spain" rather than "I\'m going to go to Spain" (though both are correct).'
      ]
    }
  ],
  'F2F_ELEM-U11B-1': [
    {
      title: 'degree vs. qualification & might vs. be going to (V11.2, G11.3–G11.4)',
      categories: [
        'be going to (decided plan): I\'m going to meet Tony in town.',
        'might + bare infinitive (possible, undecided): I might go for a drink; same form for all subjects',
        'Questions & short answers with might: Do you think he might come?; Are you going to stay? (Yes,) I might.'
      ],
      tips: [
        'a degree is awarded when you finish university; a qualification is more general (passing any official exam or training course).'
      ]
    }
  ],
  'F2F_ELEM-U11C-1': [
    {
      title: 'Asking for & giving directions (RW11.1–RW11.2)',
      categories: [
        'Asking: Excuse me, is there (a...) near here?; Where\'s (the...)?; Do you know (the...)?',
        'Movement: turn right/left, go over the bridge, go past the pub, go along this road/street',
        'Location: on the/your left/right, opposite, next to, over there, You can\'t miss it',
        'Unable to help: Sorry, I don\'t know; Sorry, I don\'t live around here'
      ],
      tips: [
        'Combine a movement verb first (Go along this road and turn left) with a final location phrase (It\'s opposite the supermarket).'
      ]
    }
  ],
  'F2F_ELEM-U11D-1': [
    {
      title: 'Verb patterns: to-infinitive vs. verb+ing (V11.3)',
      categories: [
        '+ infinitive with to: want (to do), need (to do), would like (to do), would love (to do)',
        '+ verb+ing: love (doing), hate (doing), enjoy (doing), like (doing)'
      ],
      tips: [
        'All of these verbs can also be followed by nouns or pronouns (You don\'t need a car; He hates it).',
        'to + infinitive is also possible after like, love and hate, but verb+ing is more common in British English.'
      ]
    }
  ],

  // UNIT 12
  'F2F_ELEM-U12A-1': [
    {
      title: 'Big & small numbers and decimals (V12.1)',
      categories: [
        'Decimals (. = point): 0.6 (nought/zero point six), 3.25 (three point two five)',
        'a / one + hundred, thousand, million: a/one hundred, a/one thousand, a/one million',
        'Use of "and": after hundred (156 = a hundred and fifty-six), NOT after thousand/million (2,300 = two thousand, three hundred)'
      ],
      tips: [
        'In English, write a decimal point (7.5), not a comma (7,5).',
        'Do not add plural -s to exact numbers: seventy million (not seventy millions); use plural -s only for vague quantities (hundreds of people).'
      ]
    },
    {
      title: 'Superlatives: spelling, irregulars & determiners (G12.1)',
      categories: [
        '1-syllable: + -est (longest, fastest; dry -> driest); -e + -st (safest, nicest); CVC double + -est (wettest, biggest; new -> newest)',
        '2-syllable -y (-y -> -iest): earliest, happiest; other 2+ syllables: most + adj (most boring, most expensive)',
        'Irregular: good -> best, bad -> worst, far -> furthest/farthest',
        'Determiners before superlatives: the (most common), possessive \'s (the world\'s most expensive), possessive adjectives (my best friend)'
      ],
      tips: [
        'Use "in" (not "of" or "for") with places: the best place in the world.'
      ]
    }
  ],
  'F2F_ELEM-U12B-1': [
    {
      title: 'Present Perfect vs. Past Simple & been vs. gone (G12.2–G12.3)',
      categories: [
        'Present Perfect (life experiences, no time stated): I\'ve been to forty countries; I\'ve never been to Australia; Have you ever...?',
        'Past Simple (specific past time / follow-up details): I went to England in 2003; Did you have a good time?',
        'go past participles: been (went and returned — used for life experiences) vs. gone (still away)'
      ],
      tips: [
        'Never use Present Perfect with a finished past time: I went to England in 2003 (not I\'ve been to England in 2003).',
        'ever + Present Perfect means "at any time in your life until now" and is used in questions.'
      ]
    }
  ],
  'F2F_ELEM-U12C-1': [
    {
      title: 'Airport check-in & saying goodbye patterns (RW12.1–RW12.2)',
      categories: [
        'Check-in essentials: window/middle/aisle seat, hand luggage, sharp items, boarding card, Which gate is it?, Is the flight on time?',
        'Have a...: nice weekend / nice holiday / good trip! -> You too / Thanks, I will.',
        'See you...: in two weeks / next year / on the next course -> Yes, see you.',
        'Send me/us...: an email / a postcard -> Yes, of course.'
      ],
      tips: [
        'Respond to "Have a good trip!" with "Thanks, I will" (or "You too" if the other person is also travelling).'
      ]
    }
  ]
};

function seedCurriculumF2FElem(dbArg) {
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
    F2F_ELEM_RAW,
    F2F_ELEM_VOCAB_RULES,
    'F2F_ELEM',
    'face2face Elementary'
  );

  let seq = 1;
  db.exec('BEGIN');
  try {
    for (const row of expandedRows) {
      const [id, cefr, sourceRef, goal, coreFocus, subPieces, outOfScope, vocab] = row;
      const vocabSetId = `VOC_${id.replace(/-/g, '_')}`;
      upsertStmt.run(
        id,
        'F2F_ELEM',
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
    F2F_ELEM: expandedRows.length
  };
}

if (require.main === module) {
  const result = seedCurriculumF2FElem(initDatabase());
  console.log(`Seed completado: ${result.total} hitos atómicos cargados/actualizados (F2F_ELEM: ${result.F2F_ELEM}).`);
}

module.exports = { seedCurriculumF2FElem, F2F_ELEM_RAW, F2F_ELEM_VOCAB_RULES };
