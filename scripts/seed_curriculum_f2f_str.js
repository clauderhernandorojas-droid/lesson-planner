/**
 * Seed del Catálogo Maestro de 40 Hitos Atómicos — face2face Starter (F2F_STR)
 * 10 Unidades × 4 Hitos por Unidad (A, B, C Real World, D Vocab/Grammar; U10D = End of Course Review)
 * sequence_order: 1..40 | book_code: "F2F_STR" | cefr_level: "A0-A1"
 * Diseñado para coexistir con F2F_ELEM, F2F_PRE, F2F_INT, F2F_UPP y F2F_ADV sin borrar ni alterar otros libros.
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

const F2F_STR_RAW = [
  // ============================================================
  // UNIT 1: New friends (pp. 6–13)
  // ============================================================
  ['F2F_STR-U01A-1', 'A0-A1', 'face2face Starter • Unit 1A (pp. 6-7)',
    'Say hello, introduce yourself and others, exchange phone numbers, and say goodbye politely',
    'I, my, you, your (I\'m..., My name\'s..., What\'s your name?) + Real World greetings, introductions, and numbers 0–12',
    [['Using I/you + verb vs. my/your + noun in first-meeting exchanges', 'introduce'], ['Introducing another person (David, this is Polly / Nice to meet you / You too)', 'introduce'], ['Saying numbers 0–12 and phone numbers (oh for 0, double four)', 'reinforce']],
    'he, his, she, her and countries (1B)',
    ['Hello, I\'m...', 'My name\'s...', 'What\'s your name?', 'How are you?', 'I\'m fine, thanks', 'This is...', 'Nice to meet you', 'You too', 'What\'s your phone number?', 'Goodbye', 'zero', 'one', 'two', 'three', 'five', 'eight', 'ten', 'twelve']],

  ['F2F_STR-U01B-1', 'A0-A1', 'face2face Starter • Unit 1B (pp. 8-9)',
    'Ask and say where people are from using countries and third-person singular pronouns',
    'he, his, she, her (What\'s his/her name?, Where\'s he/she from?, He\'s/She\'s from...) + countries',
    [['Using he/she + verb vs. his/her + noun accurately', 'introduce'], ['Asking and answering Where are you from? and Where\'s he/she from?', 'introduce'], ['Naming key countries accurately (the USA, the UK, Mexico, Brazil, Spain, Italy, Japan)', 'reinforce']],
    'The alphabet, a/an, and classroom language (1C)',
    ['the USA', 'Mexico', 'Brazil', 'the UK', 'Germany', 'Spain', 'Italy', 'Turkey', 'Egypt', 'Russia', 'China', 'Australia', 'Where are you from?', 'I\'m from...', 'Where\'s he from?', 'Where\'s she from?', 'What\'s his name?', 'What\'s her name?']],

  ['F2F_STR-U01C-1', 'A0-A1', 'face2face Starter • Unit 1C Real World (pp. 10-11)',
    'Spell names with the English alphabet, name bag items with a/an, and use essential classroom phrases',
    'The alphabet, things in your bag (a/an), and Real World classroom language (Can you repeat that?, How do you spell...?, What does... mean?)',
    [['Using a (consonant sound) vs. an (vowel sound: an apple, an umbrella, an iPod)', 'introduce'], ['Spelling first names and surnames clearly using the English alphabet', 'introduce'], ['Asking for help in class (Can you repeat that, please?, I don\'t understand, How do you spell...?)', 'reinforce']],
    'People, everyday things, and plural nouns (1D)',
    ['a bag', 'an apple', 'a dictionary', 'a book', 'a notebook', 'a mobile', 'an iPod', 'an umbrella', 'a pencil', 'a pen', 'first name', 'surname', 'Excuse me', 'Can you repeat that, please?', 'How do you spell...?', 'What does ... mean?', 'I\'m sorry, I don\'t know', 'I\'m sorry, I don\'t understand']],

  ['F2F_STR-U01D-1', 'A0-A1', 'face2face Starter • Unit 1D (pp. 12-13)',
    'Name everyday people and objects and form regular and irregular plural nouns accurately',
    'People, everyday things, and plural noun rules (+ -s, + -es, -y → -ies, and irregulars: men, women, people, children)',
    [['Forming regular plurals (+ -s: chairs/tables; + -es: watches/sandwiches; -y → -ies: diaries/babies)', 'introduce'], ['Memorising essential irregular plurals (a man → men, a woman → women, a person → people)', 'introduce'], ['Counting and naming everyday items in a room or bag', 'reinforce']],
    'be (singular) positive/negative and nationalities (Unit 2A)',
    ['a baby', 'a boy', 'a girl', 'a man', 'men', 'a woman', 'women', 'a person', 'people', 'a chair', 'a table', 'a watch', 'watches', 'a computer', 'a diary', 'diaries', 'a sandwich', 'a camera']],

  // ============================================================
  // UNIT 2: All about you (pp. 14–21)
  // ============================================================
  ['F2F_STR-U02A-1', 'A0-A1', 'face2face Starter • Unit 2A (pp. 14-15)',
    'State and deny nationalities and basic facts about yourself and others using singular be',
    'be (singular): positive (I\'m, you\'re, he\'s, she\'s, it\'s) and negative (I\'m not, you aren\'t, he/she/it isn\'t) + nationalities',
    [['Using singular positive contractions of be accurately with nationalities', 'introduce'], ['Forming singular negatives (I\'m not, you aren\'t, he/she/it isn\'t — never "I amn\'t")', 'introduce'], ['Matching countries to nationalities (Italy → Italian, China → Chinese, Spain → Spanish, Colombia → Colombian)', 'reinforce']],
    'Jobs and be (singular) yes/no and Wh- questions (2B)',
    ['Italian', 'Brazilian', 'Russian', 'American', 'German', 'Egyptian', 'Australian', 'Mexican', 'Turkish', 'British', 'Spanish', 'Chinese', 'Japanese', 'French', 'Colombian']],

  ['F2F_STR-U02B-1', 'A0-A1', 'face2face Starter • Unit 2B (pp. 16-17)',
    'Ask and answer about jobs and personal facts using singular be questions and short answers',
    'be (singular): yes/no questions, short answers (Yes, I am / No, he isn\'t), Wh- questions (What\'s your job?), and jobs with a/an',
    [['Forming yes/no questions by inverting be + subject (Are you...?, Is he/she...?) and short answers', 'introduce'], ['Asking Wh- questions with What\'s and Where\'s (What\'s his job?, Where\'s she from?)', 'introduce'], ['Naming common jobs with a/an (a doctor, a teacher, a police officer, a waiter, an actor)', 'reinforce']],
    'Titles, greetings, and email addresses (2C)',
    ['a shop assistant', 'an actor', 'an actress', 'a teacher', 'a taxi driver', 'a doctor', 'a musician', 'a police officer', 'a manager', 'a waiter', 'a waitress', 'a student', 'What\'s your job?', 'What\'s his job?', 'What\'s her job?', 'Are you a student?']],

  ['F2F_STR-U02C-1', 'A0-A1', 'face2face Starter • Unit 2C Real World (pp. 18-19)',
    'Greet people appropriately by time of day, use titles, and share email addresses and personal details',
    'Real World: Titles (Mr, Mrs, Ms, Miss), greetings, email addresses (dot, at, hyphen, underscore), and personal information questions',
    [['Using Mr, Mrs, Ms, Miss and time-of-day greetings (Good morning/afternoon/evening/night)', 'introduce'], ['Dictating and reading email addresses accurately (dot, at, underscore, hyphen, capital)', 'introduce'], ['Asking and answering simple personal-detail questions clearly', 'reinforce']],
    'Numbers 13–100 and asking ages with How old...? (2D)',
    ['Mr', 'Mrs', 'Ms', 'Miss', 'Good morning', 'Good afternoon', 'Good evening', 'Good night', 'dot', 'at', 'hyphen', 'underscore', 'capital letter', 'email address', 'What\'s your email address?', 'What\'s your first name?', 'What\'s your surname?']],

  ['F2F_STR-U02D-1', 'A0-A1', 'face2face Starter • Unit 2D (pp. 20-21)',
    'Count and recognise numbers 13–100 and ask or say people\'s ages with How old...?',
    'Numbers 13–100 (-teen vs. -ty) and Real World: How old...? (How old are you?, How old is she?)',
    [['Pronouncing and distinguishing 13–19 (-teen) vs. 20–100 (-ty) numbers accurately', 'introduce'], ['Asking and answering ages with be (I\'m twenty-five — never "I have 25")', 'introduce'], ['Practising numbers in everyday contexts like ages and room numbers', 'reinforce']],
    'be (plural) and adjective word order (Unit 3A)',
    ['thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'twenty-one', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety', 'a hundred', 'How old are you?']],

  // ============================================================
  // UNIT 3: People and places (pp. 22–29)
  // ============================================================
  ['F2F_STR-U03A-1', 'A0-A1', 'face2face Starter • Unit 3A (pp. 22-23)',
    'Describe cities, hotels, and people using plural be and basic adjectives with very',
    'be (plural): positive, negative, questions, short answers (we\'re, you\'re, they\'re / aren\'t) + adjectives (1) and word order with very',
    [['Using plural be positive, negative, and questions (We\'re, They aren\'t, Are they...?)', 'introduce'], ['Placing adjectives after be (The hotel is new) or before nouns (a new hotel — never plural adjectives)', 'introduce'], ['Intensifying everyday opposite adjectives with very (friendly/unfriendly, cheap/expensive, hot/cold)', 'reinforce']],
    'Family vocabulary, possessive \'s, and all possessive adjectives (3B)',
    ['friendly', 'unfriendly', 'beautiful', 'ugly', 'big', 'small', 'good', 'bad', 'hot', 'cold', 'expensive', 'cheap', 'new', 'old', 'nice', 'very']],

  ['F2F_STR-U03B-1', 'A0-A1', 'face2face Starter • Unit 3B (pp. 24-25)',
    'Talk about your family tree using possessive \'s and all subject pronouns and possessive adjectives',
    'Family vocabulary, possessive \'s (Fiona\'s family), and full table of subject pronouns (I–they) + possessive adjectives (my–their)',
    [['Naming core family members (husband, wife, parents, grandparents, children, grandchildren, brother, sister)', 'introduce'], ['Using possessive \'s to show family relationships clearly', 'introduce'], ['Matching all 7 subject pronouns to their possessive adjectives (our, their, its, his, her)', 'reinforce']],
    'Ordering in a cafe and money/prices (3C)',
    ['husband', 'wife', 'parents', 'mother', 'mum', 'father', 'dad', 'son', 'daughter', 'brother', 'sister', 'grandparents', 'grandfather', 'grandmother', 'children', 'child', 'grandchildren', 'grandchild']],

  ['F2F_STR-U03C-1', 'A0-A1', 'face2face Starter • Unit 3C Real World (pp. 26-27)',
    'Order drinks and snacks in a cafe, say eat in or take away, and understand prices',
    'Real World: Money and prices (pounds, p, euros, dollars, cents), How much...?, and cafe food/drink',
    [['Saying prices cleanly across currencies (ten pounds fifty, fifty p, ten euros, ten dollars)', 'introduce'], ['Ordering politely in a cafe (Can I have a cappuccino and a croissant, please? Eat in or take away?)', 'introduce'], ['Asking How much is/are...? and paying at a cafe counter', 'reinforce']],
    'Everyday food/drink and love, like, eat, drink, a lot of (3D)',
    ['a coffee', 'a cappuccino', 'an espresso', 'a tea', 'a Coke', 'a croissant', 'an egg sandwich', 'a cheese and tomato sandwich', 'a mineral water', 'an orange juice', 'eat in', 'take away', 'How much is...?', 'pounds', 'pence', 'euros', 'dollars', 'cents']],

  ['F2F_STR-U03D-1', 'A0-A1', 'face2face Starter • Unit 3D (pp. 28-29)',
    'Talk about everyday food and drink habits using love, like, eat, drink, and a lot of',
    'Food and drink (2) + love, like, eat, drink, and a lot of in simple present statements',
    [['Naming everyday groceries (fruit, vegetables, fish, meat, rice, pasta, bread, cheese, eggs)', 'introduce'], ['Using I love / like / eat / drink + a lot of with plural and uncountable food nouns', 'introduce'], ['Sharing simple food preferences and daily eating habits', 'reinforce']],
    'Present Simple I/you/we/they positive and negative (Unit 4A)',
    ['fruit', 'tea', 'coffee', 'vegetables', 'orange juice', 'milk', 'bread', 'water', 'fish', 'rice', 'meat', 'cheese', 'eggs', 'sugar', 'pasta', 'chocolate', 'a lot of', 'I love...']],

  // ============================================================
  // UNIT 4: My world (pp. 30–37)
  // ============================================================
  ['F2F_STR-U04A-1', 'A0-A1', 'face2face Starter • Unit 4A (pp. 30-31)',
    'Talk about where you live, work, study, and what you have or like using Present Simple (I/you/we/they)',
    'Present Simple (I, you, we, they): positive and negative (don\'t) + phrases with like, have, live, work, study',
    [['Forming Present Simple positive sentences with I/you/we/they (I work for..., We live in...)', 'introduce'], ['Forming negatives with don\'t + infinitive (I don\'t have a car, They don\'t like...)', 'introduce'], ['Combining core everyday verbs with natural nouns (live in a flat, study English, work for a company)', 'reinforce']],
    'Present Simple I/you/we/they questions and free-time activities (4B)',
    ['live in a flat', 'live in a house', 'live in a city', 'work for a company', 'work in an office', 'work at home', 'study English', 'study German', 'have a car', 'have a dog', 'have children', 'like football', 'like music', 'like homework']],

  ['F2F_STR-U04B-1', 'A0-A1', 'face2face Starter • Unit 4B (pp. 32-33)',
    'Ask and answer about jobs and free-time activities using Present Simple questions (Do you...?)',
    'Present Simple (I, you, we, they): Wh- questions (Where do you live?, What do you do?), yes/no questions, and short answers',
    [['Asking Wh- questions with question word + do + I/you/we/they + verb (including What do you do? for jobs)', 'introduce'], ['Forming yes/no questions and short answers (Do you...? → Yes, I do / No, I don\'t — no main verb in short answer)', 'introduce'], ['Talking about free-time activities (watch TV, go shopping, eat out, play tennis, go to concerts)', 'reinforce']],
    'Buying things in a shop and this/that/these/those (4C)',
    ['watch TV', 'watch DVDs', 'go shopping', 'eat out', 'play tennis', 'go to concerts', 'play computer games', 'read books', 'go to the cinema', 'listen to music', 'What do you do?', 'What do you do in your free time?', 'Where do you live?', 'What music do you like?']],

  ['F2F_STR-U04C-1', 'A0-A1', 'face2face Starter • Unit 4C Real World (pp. 34-35)',
    'Buy everyday items in a shop using this, that, these, those and polite shop phrases',
    'Real World: In a shop (Do you have any...?, How much is/are...?, Can I have...?, Anything else?, Here you are) + this/that/these/those',
    [['Choosing this/these (here) vs. that/those (there) accurately for singular and plural items', 'introduce'], ['Asking for items and prices in a shop (Excuse me, do you have any...?, How much are these postcards?)', 'introduce'], ['Completing a purchase politely (That\'s all, thanks; Here you are)', 'reinforce']],
    'Days of the week, time words, and telling the time (4D)',
    ['a postcard', 'a magazine', 'a birthday card', 'chewing gum', 'a box of chocolates', 'a map', 'a newspaper', 'batteries', 'this', 'that', 'these', 'those', 'Excuse me, do you have any...?', 'How much is this...?', 'How much are these...?', 'Can I have..., please?', 'Anything else?', 'Here you are']],

  ['F2F_STR-U04D-1', 'A0-A1', 'face2face Starter • Unit 4D Real World (pp. 36-37)',
    'Name days of the week and time units, and tell or ask the time clearly',
    'Days of the week, time words (second, minute, hour, week, month, year), and Real World: telling and talking about the time',
    [['Naming all 7 days of the week and time equivalents (quarter of an hour, a year and a half)', 'introduce'], ['Telling the time accurately (six o\'clock, twenty past six, twenty to seven, half past)', 'introduce'], ['Asking What time is it? and saying when events happen', 'reinforce']],
    'Present Simple he/she/it and daily routines (Unit 5A)',
    ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'second', 'minute', 'hour', 'day', 'week', 'month', 'year', 'quarter of an hour', 'six o\'clock', 'twenty past six', 'twenty to seven']],

  // ============================================================
  // UNIT 5: Day-to-day life (pp. 38–45)
  // ============================================================
  ['F2F_STR-U05A-1', 'A0-A1', 'face2face Starter • Unit 5A (pp. 38-39)',
    'Describe another person\'s daily routine using Present Simple (he, she, it) positive and negative',
    'Present Simple (he, she, it): positive (-s, -es, -ies, goes, does, has) and negative (doesn\'t + verb) + daily routines',
    [['Applying third-person singular spelling rules (works, watches, finishes, studies, goes, has)', 'introduce'], ['Forming he/she/it negatives with doesn\'t + base verb (He doesn\'t have a car)', 'introduce'], ['Describing a typical weekday routine (get up, have breakfast, leave home, start/finish work)', 'reinforce']],
    'Present Simple he/she/it questions and on/in/at time phrases (5B)',
    ['get up', 'have breakfast', 'leave home', 'start work', 'have lunch', 'finish work', 'get home', 'have dinner', 'watch TV', 'go to bed', 'sleep', 'study']],

  ['F2F_STR-U05B-1', 'A0-A1', 'face2face Starter • Unit 5B (pp. 40-41)',
    'Ask and answer about someone\'s work and schedule using Does he/she...? and on/in/at time phrases',
    'Present Simple (he, she, it): Wh- and yes/no questions with does + short answers + time phrases with on, in, at',
    [['Forming Does he/she/it...? and Wh- + does questions (no -s on the main verb) + Yes, she does / No, she doesn\'t', 'introduce'], ['Using on (+ day / Tuesday morning), in (+ the morning/afternoon/evening/week), and at (+ clock time / night / the weekend)', 'introduce'], ['Interviewing a partner about a friend\'s or family member\'s weekly routine', 'reinforce']],
    'Ordering a meal in a restaurant (5C)',
    ['on Sunday', 'on Monday', 'on Tuesday morning', 'on Friday afternoon', 'on Saturday evening', 'in the morning', 'in the afternoon', 'in the evening', 'in the week', 'at six o\'clock', 'at half past ten', 'at midday', 'at midnight', 'at night', 'at the weekend', 'What time does he get up?']],

  ['F2F_STR-U05C-1', 'A0-A1', 'face2face Starter • Unit 5C Real World (pp. 42-43)',
    'Read a restaurant menu and order main courses, desserts, and drinks politely',
    'Real World: In a restaurant (Are you ready to order?, I\'d like..., Would you like...?, Can we have the bill, please?) + menu food and drink',
    [['Understanding waiter questions (Are you ready to order?, Anything to drink?)', 'introduce'], ['Ordering starters, mains, desserts, and drinks politely (chicken salad, vegetable lasagne, apple pie)', 'introduce'], ['Asking for the bill and thanking staff naturally', 'reinforce']],
    'Frequency adverbs and phrases with every (5D)',
    ['chicken salad', 'vegetable lasagne', 'burger and chips', 'chocolate ice cream', 'vanilla ice cream', 'strawberry ice cream', 'apple pie and cream', 'a bottle of sparkling mineral water', 'a bottle of still mineral water', 'a Coke', 'an orange juice', 'Are you ready to order?', 'I\'d like...', 'Would you like...?', 'Anything to drink?', 'Can we have the bill, please?']],

  ['F2F_STR-U05D-1', 'A0-A1', 'face2face Starter • Unit 5D (pp. 44-45)',
    'Describe Sunday routines and how often you do activities using frequency adverbs and every phrases',
    'Frequency adverbs (always, usually, sometimes, not usually, never) and phrases with every (every day/week/Monday)',
    [['Placing frequency adverbs after be (I\'m always tired) and before other verbs (I never have breakfast)', 'introduce'], ['Using every + singular time expression (every day, every Friday evening, every six weeks)', 'introduce'], ['Comparing typical day-off and Sunday routines', 'reinforce']],
    'there is / there are and places in a town (Unit 6A)',
    ['always', 'usually', 'sometimes', 'not usually', 'never', 'every day', 'every week', 'every month', 'every year', 'every morning', 'every afternoon', 'every evening', 'every night', 'every Monday', 'every Friday evening', 'every six weeks']],

  // ============================================================
  // UNIT 6: Towns and cities (pp. 46–53)
  // ============================================================
  ['F2F_STR-U06A-1', 'A0-A1', 'face2face Starter • Unit 6A (pp. 46-47)',
    'Describe your home town and local sights using there is / there are with a, some, and a lot of',
    'there is / there are (positive) with a/an (singular), some, and a lot of (plural) + places in a town/city (1)',
    [['Using There\'s a/an... for singular places vs. There are some / a lot of... for plural places', 'introduce'], ['Naming key city landmarks (park, station, theatre, museum, airport, shopping centre, building)', 'introduce'], ['Giving a short spoken overview of your own town or neighbourhood', 'reinforce']],
    'there is / there are negatives, questions, and any (6B)',
    ['a park', 'a station', 'a theatre', 'a building', 'an airport', 'a bus station', 'a museum', 'a shopping centre', 'a hotel', 'a restaurant', 'a cafe', 'a shop', 'There\'s a...', 'There are some...', 'There are a lot of...']],

  ['F2F_STR-U06B-1', 'A0-A1', 'face2face Starter • Unit 6B (pp. 48-49)',
    'Ask about local facilities and say what a neighbourhood does not have using Is there / Are there any...?',
    'there is / there are: negative (isn\'t a / aren\'t any), yes/no questions (Is there a...?, Are there any...?), and places in a town (2)',
    [['Forming negatives with There isn\'t a... (singular) and There aren\'t any... (plural)', 'introduce'], ['Asking Is there a bank near here? and Are there any shops? + short answers', 'introduce'], ['Naming everyday town facilities (bank, cashpoint/ATM, bus stop, supermarket, square, market, post office)', 'reinforce']],
    'Tourist information dialogues and travel bag items (6C)',
    ['a bank', 'a cashpoint', 'an ATM', 'a bus stop', 'a road', 'a supermarket', 'a square', 'a market', 'a post office', 'There isn\'t a...', 'There aren\'t any...', 'Is there a...?', 'Are there any...?']],

  ['F2F_STR-U06C-1', 'A0-A1', 'face2face Starter • Unit 6C Real World (pp. 50-51)',
    'Ask about opening times and locations at a tourist information centre and name travel essentials',
    'Real World: At the tourist information centre (When is... open?, Is it closed on Mondays?, Where\'s...?, Can you show me on this map?) + bag items (2)',
    [['Asking about opening hours and closing days (It\'s open from 9 a.m. to 5 p.m. / open every day)', 'introduce'], ['Asking for map locations (Can you show me on this map?, It\'s about five minutes away)', 'introduce'], ['Naming travel bag essentials (passport, guide book, map, wallet, purse, credit card, ID card)', 'reinforce']],
    'Clothes, colours, and talking about favourites (6D)',
    ['a map', 'a purse', 'a camera', 'keys', 'a laptop', 'a passport', 'a guide book', 'a wallet', 'an ID card', 'a credit card', 'money', 'When is ... open?', 'Is it closed on Mondays?', 'Where\'s the...?', 'Can you show me on this map?', 'It\'s open from nine a.m. to five p.m.', 'It\'s open every day', 'It\'s about five minutes away']],

  ['F2F_STR-U06D-1', 'A0-A1', 'face2face Starter • Unit 6D (pp. 52-53)',
    'Name clothes and colours and talk about your favourite things and people',
    'Clothes (singular vs. plural clothes/trousers/jeans/boots), colours, and favourite (What\'s/Who\'s your favourite...?)',
    [['Naming everyday clothes (shirt, tie, suit, jumper, skirt, coat, dress, jeans, trainers, boots)', 'introduce'], ['Asking What colour\'s...? / What colour are...? and keeping clothes plural', 'introduce'], ['Talking about favourites with What\'s your favourite...? (things) vs. Who\'s your favourite...? (people)', 'reinforce']],
    'love/like/hate + -ing and object pronouns (Unit 7A)',
    ['a shirt', 'a tie', 'a suit', 'trousers', 'a jumper', 'a skirt', 'boots', 'a jacket', 'a T-shirt', 'jeans', 'trainers', 'a dress', 'a coat', 'shoes', 'What colour is...?', 'My favourite colour is...', 'What\'s your favourite...?', 'Who\'s your favourite...?']],

  // ============================================================
  // UNIT 7: Love it, like it, hate it! (pp. 54–61)
  // ============================================================
  ['F2F_STR-U07A-1', 'A0-A1', 'face2face Starter • Unit 7A (pp. 54-55)',
    'Talk about things you love, like, and hate and avoid repeating nouns using object pronouns',
    'love, like, don\'t like, hate + noun or verb+ing (spelling rules) and object pronouns (me, you, him, her, it, us, them)',
    [['Using love/like/hate + noun or verb+ing (dancing, shopping, visiting, watching) for general preferences', 'introduce'], ['Replacing repeated nouns with object pronouns after verbs (I love soap operas → Jack hates them)', 'introduce'], ['Comparing likes and dislikes with a partner naturally', 'reinforce']],
    'can / can\'t for ability (7B)',
    ['animals', 'classical music', 'visiting new places', 'horror films', 'watching sport on TV', 'shopping for clothes', 'soap operas', 'dancing', 'flying', 'I love...', 'I like...', 'I don\'t like...', 'I hate...', 'me', 'him', 'her', 'us', 'them']],

  ['F2F_STR-U07B-1', 'A0-A1', 'face2face Starter • Unit 7B (pp. 56-57)',
    'Talk about practical skills and abilities using can and can\'t (positive, negative, questions)',
    'can / can\'t for ability (positive, negative, yes/no questions, short answers; no "to" and no do/does) + abilities vocabulary',
    [['Using can / can\'t + bare infinitive (same form for all subjects, plus well/very well)', 'introduce'], ['Asking Can you...? / Can he...? (never "Do you can...?") and giving short answers (Yes, I can / No, I can\'t)', 'introduce'], ['Naming everyday abilities (drive, swim, cook, ride a bike, play the piano/guitar, play basketball)', 'reinforce']],
    'Prepositions of place and asking for/giving street directions (7C)',
    ['ride a bike', 'swim', 'speak German', 'speak Chinese', 'play the piano', 'sing', 'play the guitar', 'play basketball', 'play football', 'play tennis', 'cook', 'ski', 'drive', 'very well', 'Can you...?', 'Yes, I can', 'No, I can\'t']],

  ['F2F_STR-U07C-1', 'A0-A1', 'face2face Starter • Unit 7C Real World (pp. 58-59)',
    'Ask for and give simple street directions using prepositions of place',
    'Real World: Asking for and giving directions (Excuse me, where\'s...?, Is there a... near here?, Go along this road and turn left) + prepositions of place',
    [['Opening politely with Excuse me, where\'s the...? or Is there a... near here?', 'introduce'], ['Giving simple street directions (Go along this road, turn left/right)', 'introduce'], ['Locating buildings with prepositions of place (next to, near, opposite, on the left/right)', 'reinforce']],
    'Things people do online (7D)',
    ['next to', 'near', 'opposite', 'in front of', 'behind', 'between', 'on the left', 'on the right', 'Excuse me, where\'s the...?', 'Excuse me, is there a ... near here?', 'Go along this road', 'turn left', 'turn right']],

  ['F2F_STR-U07D-1', 'A0-A1', 'face2face Starter • Unit 7D (pp. 60-61)',
    'Describe what you and others do online using core Internet verb-noun collocations',
    'Things people do online (send and receive emails, chat to friends, book flights, download music, buy and sell things, watch videos)',
    [['Using high-frequency online collocations accurately in Present Simple questions and statements', 'introduce'], ['Combining online activities with frequency adverbs and love/like/hate', 'introduce'], ['Discussing everyday Internet habits clearly', 'reinforce']],
    'Past Simple of be (was/were) positive and negative (Unit 8A)',
    ['send and receive emails', 'listen to the radio', 'watch videos', 'watch TV programmes', 'buy and sell things', 'chat to friends online', 'chat to family online', 'book flights', 'book holidays', 'download music', 'online', 'the Internet']],

  // ============================================================
  // UNIT 8: Days to remember (pp. 62–69)
  // ============================================================
  ['F2F_STR-U08A-1', 'A0-A1', 'face2face Starter • Unit 8A (pp. 62-63)',
    'Describe memorable past events and places using Past Simple of be (was/were, wasn\'t/weren\'t)',
    'Past Simple of be: positive (was/were), negative (wasn\'t/weren\'t), there was/were + adjectives (2)',
    [['Using was/wasn\'t (I/he/she/it) and were/weren\'t (you/we/they) accurately', 'introduce'], ['Describing past events with there was / there were (There were amazing fireworks)', 'introduce'], ['Using opposite adjectives (easy/difficult, long/short, terrible/fantastic, full/empty, interesting/boring)', 'reinforce']],
    'Past Simple of be questions, was born/were born, and years/past time phrases (8B)',
    ['easy', 'difficult', 'short', 'long', 'terrible', 'awful', 'great', 'fantastic', 'amazing', 'right', 'wrong', 'interesting', 'boring', 'happy', 'unhappy', 'young', 'full', 'empty']],

  ['F2F_STR-U08B-1', 'A0-A1', 'face2face Starter • Unit 8B (pp. 64-65)',
    'Ask about past events, say when and where people were born, and use years and past time phrases',
    'Past Simple of be: questions and short answers, was born / were born, years (1980, 2009), and past time phrases (yesterday, last, ago)',
    [['Forming Wh- and yes/no questions with was/were (Where were you last week?, Was there a party?)', 'introduce'], ['Using was born / were born accurately (When/Where were you born? I was born in...)', 'introduce'], ['Saying years (in 1980, in 2009) and past time phrases (yesterday afternoon, last night, four hours ago)', 'reinforce']],
    'Months, ordinal dates, and making suggestions (8C)',
    ['in 1980', 'in 2000', 'in 2009', 'in 2010', 'yesterday morning', 'yesterday afternoon', 'yesterday evening', 'last night', 'last week', 'last month', 'last year', 'four hours ago', 'When were you born?', 'Where were you born?', 'I was born in...', 'Was there a...?', 'Were there...?']],

  ['F2F_STR-U08C-1', 'A0-A1', 'face2face Starter • Unit 8C Real World (pp. 66-67)',
    'Say months and birthdays accurately and make or respond to simple evening plans',
    'Real World: Months and ordinal dates (1st–31st), talking about dates (When\'s your birthday? It\'s on...), and making suggestions (What shall we do?, Why don\'t we...?, Let\'s...)',
    [['Saying months (in January) and ordinal dates (on June the second, 1st–31st) clearly', 'introduce'], ['Making and responding to suggestions (What shall we do?, Why don\'t we...?, Let\'s... → That\'s a good idea / Maybe)', 'introduce'], ['Agreeing where and when to meet (Where/What time shall we meet?)', 'reinforce']],
    'Big numbers and talking about festivals (8D)',
    ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December', 'When\'s your birthday?', 'What shall we do?', 'Why don\'t we...?', 'Let\'s...', 'Yes, that\'s a good idea', 'No, I don\'t think so']],

  ['F2F_STR-U08D-1', 'A0-A1', 'face2face Starter • Unit 8D (pp. 68-69)',
    'Understand and say big numbers accurately when talking about famous festivals and crowds',
    'Big numbers (hundreds, thousands, millions) and talking about public festivals and celebrations',
    [['Reading and saying hundreds, thousands, and millions cleanly without plural -s', 'introduce'], ['Using and accurately in British-style big numbers (two hundred and fifty)', 'introduce'], ['Describing a local or world festival using dates, numbers, and there is/was', 'reinforce']],
    'Past Simple positive regular and irregular verbs (Unit 9A)',
    ['a hundred', 'two hundred and fifty', 'five hundred', 'a thousand', 'two thousand', 'ten thousand', 'a hundred thousand', 'a million', 'two million', 'thousands of people']],

  // ============================================================
  // UNIT 9: Going away (pp. 70–77)
  // ============================================================
  ['F2F_STR-U09A-1', 'A0-A1', 'face2face Starter • Unit 9A (pp. 70-71)',
    'Talk about past journeys and transport using Past Simple positive regular and irregular verbs',
    'Past Simple: positive regular (-ed/-d/-ied, travelled) and high-frequency irregular verbs (went, saw, bought, took, got, had) + transport',
    [['Forming Past Simple regular verbs (started, liked, arrived, studied, travelled)', 'introduce'], ['Using essential irregular Past Simple verbs (go → went, buy → bought, take → took, see → saw, leave → left)', 'introduce'], ['Talking about transport modes (go by bus/car/plane/boat/train, walk, cycle, drive, fly)', 'reinforce']],
    'Past Simple negative, questions, and holiday activities (9B)',
    ['a bus', 'a car', 'a plane', 'a taxi', 'a motorbike', 'a boat', 'a train', 'a bike', 'go by car', 'walk', 'fly', 'drive', 'cycle', 'went', 'bought', 'took', 'saw', 'left']],

  ['F2F_STR-U09B-1', 'A0-A1', 'face2face Starter • Unit 9B (pp. 72-73)',
    'Ask and answer about your last holiday using Past Simple negatives, questions, and short answers',
    'Past Simple: negative (didn\'t + infinitive), Wh- and yes/no questions (Did...?), short answers + holiday activities',
    [['Forming Past Simple negatives with didn\'t + base verb (I didn\'t stay in a hotel)', 'introduce'], ['Asking Past Simple Wh- and yes/no questions (Where did you go?, Did you go swimming? → Yes, I did)', 'introduce'], ['Talking about holiday activities (go on holiday, stay with friends, go sightseeing, rent a car, have a good time)', 'reinforce']],
    'Buying train tickets at a station (9C)',
    ['go on holiday', 'take photos', 'go to the beach', 'stay with friends or family', 'stay in a hotel', 'go sightseeing', 'go swimming', 'go for a walk', 'rent a car', 'travel around', 'have a good time', 'go on vacation', 'Where did you go?', 'Who did you stay with?', 'Did you go swimming?']],

  ['F2F_STR-U09C-1', 'A0-A1', 'face2face Starter • Unit 9C Real World (pp. 74-75)',
    'Buy single or return train tickets at a station and check departure times and platforms',
    'Real World: Buying train tickets and station vocabulary (a single, a return, a platform, a ticket machine, What time\'s the next train?)',
    [['Asking for a single or return ticket to a destination politely', 'introduce'], ['Asking about prices, departure times, and platforms (Which platform is it?)', 'introduce'], ['Understanding short station announcements and ticket-office replies', 'reinforce']],
    'Review of all question words in Present and Past Simple (9D)',
    ['a platform', 'a ticket machine', 'a single', 'a return', 'a ticket office', 'a train', 'Can I have a single to..., please?', 'Can I have a return to..., please?', 'How much is a return to...?', 'What time\'s the next train to...?', 'Which platform is it?', 'Here\'s your ticket']],

  ['F2F_STR-U09D-1', 'A0-A1', 'face2face Starter • Unit 9D (pp. 76-77)',
    'Ask and answer quiz and travel questions using all core English question words accurately',
    'Question words review: Who, What, When, Where, Why (Because...), How old, How many, How much, What time',
    [['Choosing the exact question word for person, thing, time, place, reason, age, quantity, and price', 'review'], ['Answering Why...? questions clearly with Because...', 'introduce'], ['Building accurate Present Simple and Past Simple quiz questions', 'reinforce']],
    'be going to for future plans (Unit 10A)',
    ['Who', 'What', 'When', 'Where', 'Why', 'Because', 'How old', 'How many', 'How much', 'What time']],

  // ============================================================
  // UNIT 10: My future (pp. 78–85)
  // ============================================================
  ['F2F_STR-U10A-1', 'A0-A1', 'face2face Starter • Unit 10A (pp. 78-79)',
    'Share upcoming life changes and future plans using be going to (positive and negative) and future time phrases',
    'be going to: positive (\'m/\'s/\'re going to) and negative (not going to) + future plans and future time phrases (tonight, tomorrow, next week, in December)',
    [['Forming be going to + verb positive and negative for future plans (and going to the cinema)', 'introduce'], ['Using future time phrases accurately (tonight, tomorrow morning, next month, in December, in 2025)', 'introduce'], ['Talking about life changes (do an exam, move house, get married, look for a new job)', 'reinforce']],
    'be going to questions and short answers (10B)',
    ['do an exam', 'move house', 'get married', 'look for a new job', 'do a computer course', 'leave my job', 'start university', 'travel around', 'tonight', 'tomorrow morning', 'tomorrow afternoon', 'tomorrow evening', 'next week', 'next weekend', 'next month', 'next year', 'in December', 'in 2025']],

  ['F2F_STR-U10B-1', 'A0-A1', 'face2face Starter • Unit 10B (pp. 80-81)',
    'Ask and answer about someone\'s future plans using be going to questions and common verb phrases',
    'be going to: Wh- questions, yes/no questions, and short answers + phrases with have, watch, go, go to',
    [['Asking Wh- questions with be going to (What are you going to do?, Where are you going to live?)', 'introduce'], ['Asking yes/no questions and answering (Are you going to...? → Yes, I am / No, I\'m not)', 'introduce'], ['Using everyday activity collocations (have a party, watch the news, go running, go to the gym)', 'reinforce']],
    'Feelings adjectives and saying goodbye/good luck (10C)',
    ['have a party', 'have coffee with friends', 'watch the news', 'watch a film', 'go running', 'go shopping', 'go swimming', 'go to the gym', 'go to the cinema', 'sell your flat', 'What are you going to do?', 'Where are you going to live?', 'Are you going to...?']],

  ['F2F_STR-U10C-1', 'A0-A1', 'face2face Starter • Unit 10C Real World (pp. 82-83)',
    'Express basic feelings about future events, wish people good luck, and say goodbye warmly',
    'Real World: Saying goodbye and good luck (Have a good holiday/journey/weekend!, See you in/next/on..., Good luck with...) + feelings adjectives',
    [['Wishing someone well for trips and events (Have a good holiday/journey/day/weekend!)', 'introduce'], ['Arranging to see someone again (See you in September / in two weeks / next month / on Monday)', 'introduce'], ['Wishing good luck (Good luck with your exam/new job!) and expressing basic feelings', 'reinforce']],
    'End of Course Review consolidation (10D)',
    ['happy', 'sad', 'excited', 'nervous', 'tired', 'angry', 'worried', 'Have a good holiday!', 'Have a good journey!', 'Have a good day!', 'Have a good weekend!', 'Have a good time!', 'See you soon!', 'See you in September', 'See you next month', 'See you on Monday', 'Good luck with your exam!', 'Good luck with your new job!']],

  ['F2F_STR-U10D-1', 'A0-A1', 'face2face Starter • Unit 10 Review & End of Course Review (pp. 84-85)',
    'Consolidate essential A0–A1 survival English across be, Present Simple, can, Past Simple, and be going to',
    'End of Course Review: integrated Starter check (be, plurals, some/any, Present Simple, love/like + -ing, can/can\'t, Past Simple irregulars, be going to)',
    [['Reviewing core verb forms (be, Present Simple do/does, Past Simple did, can/can\'t, be going to)', 'review'], ['Consolidating high-frequency nouns, plurals, opposites, and verb collocations (do/get/have)', 'review'], ['Speaking confidently about yourself, family, routines, past holidays, and future plans', 'reinforce']],
    'Elementary A1–A2 structures (face2face Elementary)',
    ['have a party', 'do a course', 'get married', 'get engaged', 'do an exam', 'have coffee with friends', 'bought', 'travelled', 'got', 'met', 'told', 'came', 'visited', 'left', 'some', 'any']]
];

const F2F_STR_VOCAB_RULES = {
  // Unit 1
  'F2F_STR-U01A-1': [
    {
      title: 'Phone numbers and introductions',
      categories: [
        'I / you + verb (I read, you listen) vs. my / your + noun (my name, your book)',
        'Origin: I\'m from + city (I\'m from Moscow)'
      ],
      tips: [
        'In phone numbers, say "oh" for 0 and "double four" for 44.'
      ]
    }
  ],
  'F2F_STR-U01B-1': [
    {
      title: 'Countries and he/his, she/her',
      categories: [
        'With "the": the USA, the UK',
        'Without "the": Mexico, Brazil, Germany, Spain, Italy, Turkey, Egypt, Russia, China, Australia',
        'he / she + verb vs. his / her + noun'
      ],
      tips: [
        'Use he/his for a man or boy, and she/her for a woman or girl.'
      ]
    }
  ],
  'F2F_STR-U01C-1': [
    {
      title: 'a and an (with bag items)',
      categories: [
        'a + consonant sound: a bag, a dictionary, a book, a notebook, a mobile, a pencil, a pen',
        'an + vowel sound: an apple, an iPod, an umbrella'
      ],
      tips: [
        'The alphabet has 5 vowels (A, E, I, O, U) and 21 consonants.',
        'a mobile = a mobile phone (UK) / a cell phone (US); an iPod = an MP3 player.',
        'You can say "Can you repeat that, please?" or "Can you say that again, please?"'
      ]
    }
  ],
  'F2F_STR-U01D-1': [
    {
      title: 'Regular and irregular plural nouns',
      categories: [
        'Most nouns (+ -s): chair → chairs, table → tables, thing → things, boy → boys',
        'Nouns ending in -ch, -s, -ss, -sh, -x, -z (+ -es): watch → watches, sandwich → sandwiches, bus → buses, class → classes',
        'Consonant + -y (-y → -ies): diary → diaries, baby → babies',
        'Irregular plurals: a man → men, a woman → women, a person → people'
      ],
      tips: [
        'Add -es to nouns ending in -s, -ss, -sh, -ch, -x, and -z (e.g., bus → buses, class → classes).'
      ]
    }
  ],

  // Unit 2
  'F2F_STR-U02A-1': [
    {
      title: 'Countries and nationalities',
      categories: [
        '-an / -ian: Italy → Italian, Brazil → Brazilian, Russia → Russian, the USA → American, Germany → German, Egypt → Egyptian, Australia → Australian, Mexico → Mexican, Colombia → Colombian',
        '-ish: Turkey → Turkish, the UK → British, Spain → Spanish',
        '-ese: China → Chinese, Japan → Japanese',
        'Other: France → French'
      ],
      tips: [
        'Use "it" for a thing (a car, a book, etc.).',
        'Negative alternatives: you\'re not, he\'s not, she\'s not, it\'s not — never say "I amn\'t".'
      ]
    }
  ],
  'F2F_STR-U02B-1': [
    {
      title: 'Jobs with a / an',
      categories: [
        'a + consonant sound: a shop assistant, a teacher, a taxi driver, a doctor, a musician, a police officer, a manager, a waiter, a waitress',
        'an + vowel sound: an actor, an actress'
      ],
      tips: [
        'Always use a or an before a singular job noun (He\'s a doctor, not He\'s doctor).',
        'Do not use contractions in positive short answers (Yes, I am — not Yes, I\'m).'
      ]
    }
  ],
  'F2F_STR-U02C-1': [
    {
      title: 'Titles and greetings',
      categories: [
        'Titles: Mr (a man, married or single), Mrs (a married woman), Ms (a married or single woman), Miss (a single woman)',
        'Hello greetings: Good morning, Good afternoon, Good evening',
        'Goodbye greeting: Good night'
      ],
      tips: [
        'Always use Mr, Mrs, Ms, or Miss + surname (Mr Brown, Mrs King, Ms Roberts).',
        'Good night means Goodbye, not Hello.'
      ]
    },
    {
      title: 'Email address symbols',
      categories: [
        'Symbols: . (dot), @ (at), - (hyphen), _ (underscore), A (capital a)'
      ],
      tips: [
        'Read eve.smith@webmail.com as "eve dot smith at webmail dot com".'
      ]
    }
  ],
  'F2F_STR-U02D-1': [
    {
      title: 'Numbers 13–100 and ages (How old...?)',
      categories: [
        '-teen (13–19): thirteen, fourteen, fifteen, sixteen, seventeen, eighteen, nineteen',
        '-ty (20–90): twenty, thirty, forty, fifty, sixty, seventy, eighty, ninety; 100 = a hundred'
      ],
      tips: [
        'Use be (not have) for age: I\'m thirty (not I have thirty or I\'m thirty years).',
        'We do not usually add "years old" for people (I\'m thirty; Emily\'s nine), though we can use it for things (It\'s a hundred years old).'
      ]
    }
  ],

  // Unit 3
  'F2F_STR-U03A-1': [
    {
      title: 'Adjective opposites and word order with very',
      categories: [
        'Opposites: friendly/unfriendly, beautiful/ugly, big/small, good/bad, hot/cold, expensive/cheap, new/old (+ nice)',
        'After be: Your watch is nice. / Before nouns: It\'s a new car.',
        'With very: very + adjective (It\'s very hot.)'
      ],
      tips: [
        'Adjectives never take a plural -s with plural nouns (They\'re good friends, not goods friends).',
        'In questions, put be before the subject and keep the adjective at the end (Is the camera expensive?).'
      ]
    }
  ],
  'F2F_STR-U03B-1': [
    {
      title: 'Family nouns and irregular plurals',
      categories: [
        'Pairs: husband/wife, mother (mum)/father (dad), son/daughter, brother/sister, grandfather/grandmother',
        'Plural group nouns: parents, grandparents, children, grandchildren'
      ],
      tips: [
        'The plural of wife is wives (not wifes).',
        'The singular of children is child, and the singular of grandchildren is grandchild.'
      ]
    },
    {
      title: 'Possessive \'s and s\'',
      categories: [
        'Singular person + \'s: Fiona is Nick\'s wife; It\'s my sister\'s car.',
        'Plural noun + s\': It\'s my parents\' house; He\'s my friends\' son.'
      ],
      tips: [
        '\'s can mean "is" (She\'s my sister) or possessive (Kevin is Nick\'s son).'
      ]
    }
  ],
  'F2F_STR-U03C-1': [
    {
      title: 'Cafe food, drink, and prices',
      categories: [
        'Drinks with a/an: a coffee, a cappuccino, an espresso, a tea, a Coke, a mineral water, an orange juice',
        'Food with a/an: a croissant, an egg sandwich, a cheese and tomato sandwich',
        'Currencies: pounds & p (pence), euros, dollars & cents'
      ],
      tips: [
        'A white coffee has milk; a black coffee has no milk.',
        'In UK prices, p = pence (ten p) and £10.50 is said "ten (pounds) fifty".'
      ]
    }
  ],
  'F2F_STR-U03D-1': [
    {
      title: 'Food and drink with love, like, eat, drink, and a lot of',
      categories: [
        'eat: fruit, vegetables, bread, fish, rice, meat, cheese, eggs, pasta, chocolate',
        'drink: tea, coffee, orange juice, milk, water',
        'Quantity: a lot of + uncountable or plural food/drink (a lot of rice, a lot of coffee)'
      ],
      tips: [
        'Use love, like, eat, and drink directly with uncountable or plural food nouns without a/an (I love chocolate; I eat a lot of rice).'
      ]
    }
  ],

  // Unit 4
  'F2F_STR-U04A-1': [
    {
      title: 'Verb collocations: live, work, study, have, like',
      categories: [
        'live: live in a flat / a house / a city',
        'work: work for a company / in an office / at home',
        'study / have / like: study English, have a new car, like football'
      ],
      tips: [
        'Present Simple positive and negative (don\'t + verb) have the same form for I, you, we, and they.'
      ]
    }
  ],
  'F2F_STR-U04B-1': [
    {
      title: 'Free time verb collocations',
      categories: [
        'go / go to: go shopping, go to concerts',
        'play: play tennis, play computer games',
        'Other phrases: watch TV or DVDs, eat out'
      ],
      tips: [
        'Add "a lot" at the end of a sentence to show frequency (I watch TV a lot.).',
        'Use "What do you do?" to ask about someone\'s job (I\'m a doctor.).',
        'Never repeat the main verb in short answers (Yes, I do — not Yes, I like).'
      ]
    }
  ],
  'F2F_STR-U04C-1': [
    {
      title: 'this, that, these, those',
      categories: [
        'here (near): this (singular), these (plural)',
        'there (far): that (singular), those (plural)'
      ],
      tips: [
        'Put this/that/these/those before be in statements (Those are nice.) and after be in questions (How much are these?).',
        'Irregular shop item forms: box → boxes; batteries → a battery.'
      ]
    }
  ],
  'F2F_STR-U04D-1': [
    {
      title: 'Days of the week and time words',
      categories: [
        'Days: Monday–Friday (weekdays), Saturday and Sunday (the weekend)',
        'Units: 60 seconds = 1 minute, 60 minutes = 1 hour, 24 hours = 1 day, 7 days = 1 week, 12 months / 365 days = 1 year',
        'Fractions: 30 minutes = half an hour, 15 minutes = quarter of an hour, 18 months = a year and a half'
      ],
      tips: [
        'Say "two and a half years" (not "two years and a half").'
      ]
    },
    {
      title: 'Telling and talking about the time',
      categories: [
        'Past / to: quarter past six, half past six, twenty past six, twenty to seven, quarter to seven',
        'Digital style: six fifteen, six thirty, six forty-five'
      ],
      tips: [
        'You can say "quarter past/to" or "a quarter past/to"; UK "five past six" = US "five after six".',
        'Use "at" for clock times (My class is at four o\'clock); a.m. = 0.00–12.00, p.m. = 12.00–24.00.'
      ]
    }
  ],

  // Unit 5
  'F2F_STR-U05A-1': [
    {
      title: 'Present Simple (he, she, it) spelling rules',
      categories: [
        'Most verbs (+ -s): likes, leaves, works, gets, sleeps',
        'Ending in -ch or -sh (+ -es): watches, teaches, finishes',
        'Consonant + -y (-y → -ies): studies',
        'Irregular / -o verbs: go → goes, do → does, have → has'
      ],
      tips: [
        'The negative uses doesn\'t + base verb for he, she, and it (He doesn\'t have a car — no -s on the main verb).'
      ]
    }
  ],
  'F2F_STR-U05B-1': [
    {
      title: 'Time phrases with on, in, at',
      categories: [
        'on: Sunday, Monday, Tuesday morning, Friday afternoon, Saturday evening',
        'in: the morning, the afternoon, the evening, the week',
        'at: six o\'clock, half past ten, midday, midnight, night, the weekend'
      ],
      tips: [
        'Say "in the morning/afternoon/evening", but "at night" (not "in the night").',
        'midday = 12.00; midnight = 24.00.',
        'In questions with does, keep the main verb in base form (Does she work at home?, not works).'
      ]
    }
  ],
  'F2F_STR-U05C-1': [
    {
      title: 'Restaurant menu categories',
      categories: [
        'Main courses: chicken salad, vegetable lasagne, burger and chips',
        'Desserts: chocolate/vanilla/strawberry ice cream, apple pie and cream',
        'Drinks: a bottle of sparkling/still mineral water, a Coke, an orange juice'
      ],
      tips: [
        'Order mineral water as "still" (no bubbles) or "sparkling" (with bubbles).'
      ]
    }
  ],
  'F2F_STR-U05D-1': [
    {
      title: 'Frequency adverbs and phrases with every',
      categories: [
        'Scale (100% → 0%): always, usually, sometimes, not usually, never',
        'every + time word: every day/week/month/year, every morning/night, every Monday, every Friday evening, every six weeks',
        'Word order: after be (I\'m always tired), before other verbs (I never have breakfast), every phrases at the end (I work every Saturday)'
      ],
      tips: [
        'Use a singular noun after every: every day (not every days), every week (not every weeks).',
        'You can say "I\'m always tired on Sunday" or "on Sundays".'
      ]
    }
  ],

  // Unit 6
  'F2F_STR-U06A-1': [
    {
      title: 'a / an, some, a lot of with there is / there are',
      categories: [
        'Singular (there\'s + a/an): There\'s a big new shopping centre; There\'s an airport.',
        'Plural (there are + number / some / a lot of): There are five theatres; There are some nice parks; There are a lot of old buildings.'
      ],
      tips: [
        'a station = a train station.',
        'You can say "a lot of" or "lots of" (There are lots of people in the park).',
        'Write "there are", not "there\'re".'
      ]
    }
  ],
  'F2F_STR-U06B-1': [
    {
      title: 'some vs. any with there is / there are',
      categories: [
        'Positive plural (some): There are some very nice restaurants.',
        'Negative & questions plural (any): There aren\'t any good restaurants; Are there any shops?',
        'Singular (a / an): There isn\'t a station; Is there a bank?'
      ],
      tips: [
        'UK "a cashpoint" = US "an ATM".',
        'Never contract positive short answers: say "Yes, there is." (not "Yes, there\'s.").'
      ]
    }
  ],
  'F2F_STR-U06C-1': [
    {
      title: 'Travel bag items and tourist information phrases',
      categories: [
        'Singular with a/an: a map, a purse, a camera, a laptop, a passport, a guide book, a wallet, an ID card, a credit card',
        'No a/an: keys (plural), money (uncountable)',
        'Opening times & location: open from (9 a.m.) to (5 p.m.), closed on (Mondays), in (Hot Bath Street)'
      ],
      tips: [
        'Do not use a/an before "keys" or "money".'
      ]
    }
  ],
  'F2F_STR-U06D-1': [
    {
      title: 'Clothes (singular vs. plural), colours, and favourite',
      categories: [
        'Singular clothes (a): a shirt, a tie, a suit, a jumper, a skirt, a jacket, a T-shirt, a dress, a coat',
        'Plural clothes (no a): trousers, jeans, shoes, trainers, boots',
        'Asking about favourites: What\'s your favourite + thing? vs. Who\'s your favourite + person?'
      ],
      tips: [
        'You can say "a pair of trousers / jeans / shoes / trainers / boots".',
        '"Clothes" is always plural (Your clothes are over there.).',
        'Ask "What colour\'s ... ?" for singular items and "What colour are ... ?" for plural items.'
      ]
    }
  ],

  // Unit 7
  'F2F_STR-U07A-1': [
    {
      title: 'love / like / hate + noun or verb+ing',
      categories: [
        'Most verbs (+ -ing): visit → visiting, watch → watching, fly → flying',
        'Verbs ending in -e (drop -e + -ing): dance → dancing (not danceing)',
        'Consonant + vowel + consonant (double last letter): shop → shopping (not shoping)'
      ],
      tips: [
        'Do not use "the" for general likes and dislikes (I love dogs; I don\'t like sport).',
        'UK "film" = US "movie"; TV = television.'
      ]
    },
    {
      title: 'Subject vs. object pronouns',
      categories: [
        'Subject pronouns (before the verb): I, you, he, she, it, we, they',
        'Object pronouns (after the verb): me, you, him, her, it, us, them'
      ],
      tips: [
        'Use object pronouns after verbs to avoid repeating nouns (I love soap operas → Jack hates them).'
      ]
    }
  ],
  'F2F_STR-U07B-1': [
    {
      title: 'Abilities: play + sport vs. play the + instrument',
      categories: [
        'play + sport (no "the"): play basketball, play football, play tennis',
        'play the + instrument: play the piano, play the guitar',
        'Other abilities: ride a bike, swim, speak German/Chinese, sing, cook, ski, drive'
      ],
      tips: [
        'a bike = a bicycle.',
        'Use can/can\'t + bare infinitive (She can play the piano, not She can to play) and never use do/does in questions with can.',
        'Add "(very) well" at the end of a sentence with can (They can ski very well.).'
      ]
    }
  ],
  'F2F_STR-U07C-1': [
    {
      title: 'Prepositions of place and street directions',
      categories: [
        'Prepositions: next to, near, opposite, in front of, behind, between',
        'Directions: Go along this road, turn left/right, on the left/right, over there'
      ],
      tips: [
        'You can say "in King Street" or "on King Street".',
        'You can say "on the right / left" or "on your right / left".'
      ]
    }
  ],
  'F2F_STR-U07D-1': [
    {
      title: 'Online verb-noun collocations',
      categories: [
        'Communication: send and receive (or get) emails, chat to friends or family online',
        'Media: listen to the radio, watch videos or TV programmes, download music',
        'Shopping & travel: buy and sell things, book flights or holidays'
      ],
      tips: [
        'You can say "receive emails" or "get emails" (I get lots of emails every day.).',
        '"online" means connected to the Internet (Do you chat to friends online?).'
      ]
    }
  ],

  // Unit 8
  'F2F_STR-U08A-1': [
    {
      title: 'Adjective opposites (2) and there was / there were',
      categories: [
        'Opposites: easy/difficult, short/long, right/wrong, interesting/boring, happy/unhappy, old/young, full/empty',
        'Strong adjectives: terrible, awful (negative) vs. great, fantastic, amazing (positive)'
      ],
      tips: [
        'The past of "there is / there are" is "there was / there were" (There was a big party; There were some amazing fireworks).'
      ]
    }
  ],
  'F2F_STR-U08B-1': [
    {
      title: 'Years and past time phrases (last, yesterday, ago)',
      categories: [
        'Years with in: 1980 (nineteen eighty), 2000–2009 (two thousand and nine), 2010+ (twenty ten)',
        'last: last night, last week, last weekend, last month, last year, last Monday, last June',
        'yesterday & ago: yesterday morning/afternoon/evening; four hours ago (= four hours before now)'
      ],
      tips: [
        'Always use "in" before a year (in 1980, in 2009).',
        'Say "last night" — never "yesterday night".',
        'Say "I was born in Rome" (never "I borned in Rome").'
      ]
    }
  ],
  'F2F_STR-U08C-1': [
    {
      title: 'Months and ordinal dates',
      categories: [
        'in + month: in January, in May, in December (always capitalised)',
        'on + date: on June the second / on the second of June',
        'Ordinals: 1st (first), 2nd (second), 3rd (third), 4th–20th (-th), 21st (twenty-first), 30th (thirtieth), 31st (thirty-first)'
      ],
      tips: [
        'Say "March the seventh" or "the seventh of March"; write "March 7th" or "7th March".',
        'UK date format is day/month/year (5/6/09 = 5th June 2009); US format is month/day/year (6th May 2009).'
      ]
    }
  ],
  'F2F_STR-U08D-1': [
    {
      title: 'Big numbers (hundred, thousand, million)',
      categories: [
        'Hundreds: 150 (a hundred and fifty), 390 (three hundred and ninety)',
        'Thousands: 1,000 (a thousand), 16,200 (sixteen thousand, two hundred), 750,000 (seven hundred and fifty thousand)',
        'Millions: 1,000,000 (a million), 50,000,000 (fifty million)'
      ],
      tips: [
        'Never add plural -s to hundred, thousand, or million in exact numbers (three hundred, not three hundreds).',
        'Use "and" after hundred, but not after thousand (a hundred and fifty; sixteen thousand, two hundred).',
        'You can say "a hundred / thousand / million" or "one hundred / thousand / million".'
      ]
    }
  ],

  // Unit 9
  'F2F_STR-U09A-1': [
    {
      title: 'Transport: by + vehicle vs. single verbs',
      categories: [
        'go / come / travel by + transport: by bus, by car, by plane, by taxi, by motorbike, by boat, by train, by bike',
        'Single-verb equivalents: go by plane = fly, go by car = drive, go by bike = cycle, go on foot = walk'
      ],
      tips: [
        'UK "a taxi" = US "a cab".',
        'Do not use a/the after "by" (go by car, not go by a car).'
      ]
    },
    {
      title: 'Past Simple regular spelling rules',
      categories: [
        'Most verbs (+ -ed): wanted, started, visited',
        'Verbs ending in -e (+ -d): liked, arrived',
        'Special regular verbs: travel → travelled, study → studied'
      ],
      tips: [
        'Past Simple forms (regular and irregular) are the same for all subjects (I, you, he, she, it, we, they).'
      ]
    }
  ],
  'F2F_STR-U09B-1': [
    {
      title: 'Holiday activity collocations',
      categories: [
        'go / go to / go for: go on holiday, go to the beach, go sightseeing, go swimming, go for a walk',
        'stay: stay with friends or family, stay in a hotel',
        'Other phrases: take photos, rent a car, travel around, have a good time'
      ],
      tips: [
        'UK "go on holiday" = US "go on vacation".',
        'Do not use did/didn\'t with be in the past — use was/were and wasn\'t/weren\'t.'
      ]
    }
  ],
  'F2F_STR-U09C-1': [
    {
      title: 'Train station and ticket vocabulary',
      categories: [
        'Tickets: a single (= a single ticket), a return (= a return ticket)',
        'Station places: a platform, a ticket machine, a ticket office'
      ],
      tips: [
        'You can shorten "a single ticket" to "a single" and "a return ticket" to "a return" (Two returns to Liverpool, please.).'
      ]
    }
  ],
  'F2F_STR-U09D-1': [
    {
      title: 'Question words reference',
      categories: [
        'Core Wh- words: Who (person), What (thing), When / What time (time), Where (place), Why (reason)',
        'How questions: How old (age), How many (number), How much (amount of money)'
      ],
      tips: [
        'Use "What time ... ?" to ask for a specific clock time (At half past eleven.).',
        'Usually answer "Why ... ?" questions with "Because ..." (Because I got up at 5 a.m.).'
      ]
    }
  ],

  // Unit 10
  'F2F_STR-U10A-1': [
    {
      title: 'Future time phrases (tonight, tomorrow, next, in, on)',
      categories: [
        'tonight & tomorrow: tonight, tomorrow morning / afternoon / evening / night',
        'next: next week, next weekend, next month, next year, next June, next Monday',
        'in & on: in + month/year (in December, in 2025); on + day (on Monday)'
      ],
      tips: [
        'Say "tonight" — never "this night".',
        'With the verb "go", we usually say "I\'m going to the cinema" instead of "I\'m going to go to the cinema" (though both are correct).'
      ]
    }
  ],
  'F2F_STR-U10B-1': [
    {
      title: 'Phrases with have, watch, go, and go to',
      categories: [
        'have: have a party, have coffee with friends',
        'watch: watch the news, watch a film',
        'go (+ -ing): go running, go shopping, go swimming',
        'go to (+ place): go to the gym, go to the cinema'
      ],
      tips: [
        'Use "go + verb-ing" for activities (go running) and "go to + place" for destinations (go to the gym).'
      ]
    }
  ],
  'F2F_STR-U10C-1': [
    {
      title: 'Feelings and saying goodbye / good luck',
      categories: [
        'Have a good + event: holiday, journey, day, weekend, birthday, time',
        'See you + time: in (September / two weeks), next (month), on (Monday)',
        'Good luck with your + noun: exam, new job, English test, new school'
      ],
      tips: [
        'With feelings adjectives (happy, sad, excited, nervous, tired, angry, worried), you can use be or feel: "I\'m excited" or "I feel excited".'
      ]
    }
  ]
};

function seedCurriculumF2FStr(dbArg) {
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
    F2F_STR_RAW,
    F2F_STR_VOCAB_RULES,
    'F2F_STR',
    'face2face Starter'
  );

  let seq = 1;
  db.exec('BEGIN');
  try {
    for (const row of expandedRows) {
      const [id, cefr, sourceRef, goal, coreFocus, subPieces, outOfScope, vocab] = row;
      const vocabSetId = `VOC_${id.replace(/-/g, '_')}`;
      upsertStmt.run(
        id,
        'F2F_STR',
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
    F2F_STR: expandedRows.length
  };
}

if (require.main === module) {
  const result = seedCurriculumF2FStr(initDatabase());
  console.log(`Seed completado: ${result.total} hitos atómicos cargados/actualizados (F2F_STR: ${result.F2F_STR}).`);
}

module.exports = { seedCurriculumF2FStr, F2F_STR_RAW, F2F_STR_VOCAB_RULES };
