import type { SourceKey, Term } from './types.ts';

const ALL_SOURCES: SourceKey[] = ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'];

/**
 * Every word, once. `chains` says which relatives it names, and everything else is worked out from
 * it: the builder's answer, what they call you back, the dictionary row and the quiz questions.
 *
 * In a chain, P is a parent, C a child, Br a brother, Si a sister and Sp a husband or wife.
 * A word has no `approved` until a Nepali speaker has checked it. Never add that from code.
 */
const WORDS = {
  // Parents, siblings and children
  buba: {
    section: 'home', chains: ['buba'],
    relationLabel: 'Father',
    search: 'dad',
    devanagari: 'बुबा', roman: 'buba',
    variants: [
      { devanagari: 'बुवा', roman: 'buwa' },
      { devanagari: 'बाबा', roman: 'baba' },
      { devanagari: 'बा', roman: 'ba' }
    ],
    reason: 'Your father is called buba in standard Nepali, and many families also say buwa, baba, or ba.',
    sources: [...ALL_SOURCES, 'turner-1931', 'van-driem-2019', 'peace-corps', 'nepalayak']
  },
  ama: {
    section: 'home', chains: ['ama'],
    relationLabel: 'Mother',
    search: 'mom mum',
    devanagari: 'आमा', roman: 'ama',
    variants: [{ devanagari: 'मुमा', roman: 'muma', note: 'Naatri' }],
    reason: 'Your mother is called ama across Nepali-speaking households.',
    sources: [...ALL_SOURCES, 'turner-1931', 'van-driem-2019', 'peace-corps', 'nepalayak']
  },
  dai: {
    section: 'home', chains: ['dai'],
    relationLabel: 'Elder brother',
    devanagari: 'दाइ', roman: 'dai',
    variants: [{ devanagari: 'दाजु', roman: 'daju', note: 'formal' }],
    reason: 'Nepali splits brothers by age, so a brother older than you is called dai or daju.',
    sources: [...ALL_SOURCES, 'turner-1931', 'van-driem-2019', 'peace-corps', 'nepalayak']
  },
  bhai: {
    section: 'home', chains: ['bhai'],
    relationLabel: 'Younger brother',
    devanagari: 'भाइ', roman: 'bhai',
    reason: 'Nepali splits brothers by age, so a brother younger than you is called bhai.',
    sources: [...ALL_SOURCES, 'turner-1931', 'van-driem-2019', 'peace-corps', 'nepalayak']
  },
  didi: {
    section: 'home', chains: ['didi'],
    relationLabel: 'Elder sister',
    devanagari: 'दिदी', roman: 'didi',
    reason: 'Nepali splits sisters by age, so a sister older than you is called didi.',
    sources: [...ALL_SOURCES, 'turner-1931', 'van-driem-2019', 'peace-corps', 'nepalayak']
  },
  bahini: {
    section: 'home', chains: ['bahini'],
    relationLabel: 'Younger sister',
    search: 'baini',
    devanagari: 'बहिनी', roman: 'bahini',
    reason: 'Nepali splits sisters by age, so a sister younger than you is called bahini.',
    sources: [...ALL_SOURCES, 'turner-1931', 'van-driem-2019', 'peace-corps', 'nepalayak']
  },
  shriman: {
    section: 'home', chains: ['shriman'],
    speaker: 'f',
    relationLabel: 'Husband',
    devanagari: 'श्रीमान्', roman: 'shriman',
    address: [{ devanagari: 'हजुर', roman: 'hajur' }, { devanagari: 'बुढा', roman: 'budha' }],
    variants: [
      { devanagari: 'पति', roman: 'pati', note: 'formal' },
      { devanagari: 'लोग्ने', roman: 'logne', note: 'colloquial, Omniglot' }
    ],
    reason: 'Shriman is the polite word for telling others about your husband. You don’t call him that yourself.',
    sources: ['bamsawali', 'nepalgo', 'naatri-blog', 'nepalansh', 'peace-corps', 'nepalayak']
  },
  shrimati: {
    section: 'home', chains: ['shrimati'],
    speaker: 'm',
    relationLabel: 'Wife',
    devanagari: 'श्रीमती', roman: 'shrimati',
    address: [{ devanagari: 'बुढी', roman: 'budhi' }],
    byName: true,
    variants: [
      { devanagari: 'पत्नी', roman: 'patni', note: 'formal' },
      { devanagari: 'स्वास्नी', roman: 'swasni', note: 'colloquial, Omniglot' }
    ],
    reason: 'Shrimati is the polite word for telling others about your wife. You don’t call her that yourself.',
    sources: ['bamsawali', 'nepalgo', 'naatri-blog', 'nepalansh', 'peace-corps', 'nepalayak']
  },
  chhora: {
    section: 'home', chains: ['chhora'],
    relationLabel: 'Son',
    devanagari: 'छोरा', roman: 'chhora',
    address: [{ devanagari: 'छोरा', roman: 'chhora' }, { devanagari: 'बाबु', roman: 'babu' }],
    byName: true,
    reason: 'Your son is called chhora in Nepali.',
    sources: [...ALL_SOURCES, 'turner-1931', 'van-driem-2019', 'peace-corps', 'nepalayak']
  },
  chhori: {
    section: 'home', chains: ['chhori'],
    relationLabel: 'Daughter',
    devanagari: 'छोरी', roman: 'chhori',
    address: [{ devanagari: 'छोरी', roman: 'chhori' }, { devanagari: 'नानी', roman: 'nani' }],
    byName: true,
    reason: 'Your daughter is called chhori in Nepali.',
    sources: [...ALL_SOURCES, 'van-driem-2019', 'nepalayak']
  },

  // Grandparents
  hajurbuba: {
    section: 'grandparents', chains: ['P.buba'],
    relationLabel: 'Grandfather',
    search: 'grandpa hajurba हजुरबा',
    devanagari: 'हजुरबुबा', roman: 'hajurbuba',
    variants: [
      { devanagari: 'हजुरबुवा', roman: 'hajurbuwa' },
      { devanagari: 'बाजे', roman: 'baje', note: 'everyday hill usage' }
    ],
    reason: 'Nepali uses the same word hajurbuba for both your paternal and maternal grandfather.',
    sources: [...ALL_SOURCES, 'van-driem-2019', 'peace-corps', 'nepalayak']
  },
  hajurama: {
    section: 'grandparents', chains: ['P.ama'],
    relationLabel: 'Grandmother',
    search: 'grandma',
    devanagari: 'हजुरआमा', roman: 'hajurama',
    variants: [
      { devanagari: 'बज्यै', roman: 'bajyai', note: 'everyday hill usage' },
      { devanagari: 'बजै', roman: 'bajai', note: 'Naatri' }
    ],
    reason: 'Nepali uses the same word hajurama for both your paternal and maternal grandmother.',
    sources: [...ALL_SOURCES, 'van-driem-2019', 'peace-corps', 'nepalayak']
  },
  thulohajurbuba: {
    section: 'grandparents', chains: ['P.buba.dai'],
    relationLabel: 'Grandfather’s elder brother',
    devanagari: 'ठूलोहजुरबुबा', roman: 'thulohajurbuba',
    reason: 'Your grandfather’s elder brother is called thulohajurbuba, literally “big grandfather”.',
    sources: ['bamsawali'],
    reviewStatus: 'single-source',
    reviewNote: 'Only Bamsawali gives this word. Gautam’s Bhutanese guide says बा (ba) or आमा (ama) with birth order in front, such as माइला बा (maila ba), whether older or younger.'
  },
  jethihajurama: {
    section: 'grandparents', chains: ['P.buba.dai.shrimati'],
    relationLabel: 'Grandfather’s elder brother’s wife',
    devanagari: 'जेठीहजुरआमा', roman: 'jethihajurama',
    reason: 'The wife of your grandfather’s elder brother is called jethihajurama.',
    sources: ['bamsawali'],
    reviewStatus: 'single-source',
    reviewNote: 'Only Bamsawali gives this word. Gautam’s Bhutanese guide says बा (ba) or आमा (ama) with birth order in front, such as माइला बा (maila ba), whether older or younger.'
  },
  kanchhahajurbuba: {
    section: 'grandparents', chains: ['P.buba.bhai'],
    relationLabel: 'Grandfather’s younger brother',
    devanagari: 'कान्छाहजुरबुबा', roman: 'kanchhahajurbuba',
    reason: 'Your grandfather’s younger brother is called kanchhahajurbuba.',
    sources: ['bamsawali'],
    reviewStatus: 'single-source',
    reviewNote: 'Only Bamsawali gives this word. Gautam’s Bhutanese guide says बा (ba) or आमा (ama) with birth order in front, such as माइला बा (maila ba), whether older or younger.'
  },
  kanchhihajurama: {
    section: 'grandparents', chains: ['P.buba.bhai.shrimati'],
    relationLabel: 'Grandfather’s younger brother’s wife',
    devanagari: 'कान्छीहजुरआमा', roman: 'kanchhihajurama',
    reason: 'The wife of your grandfather’s younger brother is called kanchhihajurama.',
    sources: ['bamsawali'],
    reviewStatus: 'single-source',
    reviewNote: 'Only Bamsawali gives this word. Gautam’s Bhutanese guide says बा (ba) or आमा (ama) with birth order in front, such as माइला बा (maila ba), whether older or younger.'
  },
  phupu_hajurama: {
    section: 'grandparents', chains: ['P.buba.Si'],
    relationLabel: 'Grandfather’s sister',
    search: 'great aunt grandaunt',
    devanagari: 'फुपू हजुरआमा', roman: 'phupu hajurama',
    variants: [{ devanagari: 'फुपू आमा', roman: 'phupu ama', note: 'Gautam' }],
    reason: 'Your parent calls her phupu and she is as old as a grandmother, so she is your phupu hajurama.',
    sources: ['ratopati', 'gautam-2026'],
    reviewStatus: 'single-source',
    reviewNote: 'A Ratopati writer calls their own grandfather’s sister फुपू हजुरआमा (phupu hajurama). Gautam’s Bhutanese guide says फुपू आमा (phupu ama). No dictionary we checked lists either.'
  },
  phupaju_hajurbuba: {
    section: 'grandparents', chains: ['P.buba.Si.shriman'],
    relationLabel: 'Grandfather’s sister’s husband',
    search: 'great uncle granduncle',
    devanagari: 'फुपाजु हजुरबुबा', roman: 'phupaju hajurbuba',
    variants: [{ devanagari: 'फुपाजु बा', roman: 'phupaju ba', note: 'Gautam' }],
    reason: 'Your parent calls him phupaju and he is as old as a grandfather, so he is your phupaju hajurbuba.',
    sources: ['gautam-2026'],
    reviewStatus: 'single-source',
    reviewNote: 'Gautam’s Bhutanese guide says फुपाजु बा (phupaju ba), where बा is a grandfather. We wrote it with हजुरबुबा to match फुपू हजुरआमा (phupu hajurama).'
  },
  mama_hajurbuba: {
    section: 'grandparents', chains: ['P.ama.Br'],
    relationLabel: 'Grandmother’s brother',
    search: 'great uncle granduncle',
    devanagari: 'मामा हजुरबुबा', roman: 'mama hajurbuba',
    reason: 'Your parent calls him mama and he is as old as a grandfather, so you say mama hajurbuba.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'No source we checked lists this relation. We built the word the way फुपू हजुरआमा (phupu hajurama) is built: your parent’s word, then grandparent. It is not the same as मामाबाजे (mamabaje), which the Nepal Academy dictionary gives for your mother’s father.'
  },
  maiju_hajurama: {
    section: 'grandparents', chains: ['P.ama.Br.shrimati'],
    relationLabel: 'Grandmother’s brother’s wife',
    search: 'great aunt grandaunt',
    devanagari: 'माइजू हजुरआमा', roman: 'maiju hajurama',
    reason: 'Your parent calls her maiju and she is as old as a grandmother, so you say maiju hajurama.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'No source we checked lists this relation. We built the word the way फुपू हजुरआमा (phupu hajurama) is built: your parent’s word, then grandparent.'
  },
  thuli_hajurama: {
    section: 'grandparents', chains: ['P.ama.didi'],
    relationLabel: 'Grandmother’s elder sister',
    search: 'great aunt grandaunt',
    devanagari: 'ठूलीहजुरआमा', roman: 'thulihajurama',
    reason: 'Your parent calls her thuliama and she is as old as a grandmother, so you say thulihajurama.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'No source we checked lists this relation. We built the word the way फुपू हजुरआमा (phupu hajurama) is built: your parent’s word, then grandparent.'
  },
  thuli_hajurama_husband: {
    section: 'grandparents', chains: ['P.ama.didi.shriman'],
    relationLabel: 'Grandmother’s elder sister’s husband',
    search: 'great uncle granduncle',
    devanagari: 'ठूलोहजुरबुबा', roman: 'thulohajurbuba',
    reason: 'Your parent calls him thulobuba and he is as old as a grandfather, so you say thulohajurbuba.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'No source we checked lists this relation. We built the word the way फुपू हजुरआमा (phupu hajurama) is built: your parent’s word, then grandparent.'
  },
  sani_hajurama: {
    section: 'grandparents', chains: ['P.ama.bahini'],
    relationLabel: 'Grandmother’s younger sister',
    search: 'great aunt grandaunt',
    devanagari: 'सानीहजुरआमा', roman: 'sanihajurama',
    reason: 'Your parent calls her saniama and she is as old as a grandmother, so you say sanihajurama.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'No source we checked lists this relation. We built the word the way फुपू हजुरआमा (phupu hajurama) is built: your parent’s word, then grandparent.'
  },
  sano_hajurbuba: {
    section: 'grandparents', chains: ['P.ama.bahini.shriman'],
    relationLabel: 'Grandmother’s younger sister’s husband',
    search: 'great uncle granduncle',
    devanagari: 'सानोहजुरबुबा', roman: 'sanohajurbuba',
    reason: 'Your parent calls him sanobuba and he is as old as a grandfather, so you say sanohajurbuba.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'No source we checked lists this relation. We built the word the way फुपू हजुरआमा (phupu hajurama) is built: your parent’s word, then grandparent.'
  },
  jijububa: {
    section: 'grandparents', chains: ['P.P.buba'],
    relationLabel: 'Great-grandfather',
    devanagari: 'जिजुबुबा', roman: 'jijububa',
    variants: [
      { devanagari: 'जिजुबाजे', roman: 'jijubaje', note: 'Nepal Academy, van Driem, Turner' },
      { devanagari: 'बराजु', roman: 'baraju', note: 'Nepal Academy, second meaning' }
    ],
    reason: 'A grandparent’s father on either side is called jijububa.',
    sources: ['bamsawali', 'naatri-blog', 'academy', 'turner-1931', 'van-driem-2019']
  },
  jijuama: {
    section: 'grandparents', chains: ['P.P.ama'],
    relationLabel: 'Great-grandmother',
    devanagari: 'जिजुआमा', roman: 'jijuama',
    variants: [{ devanagari: 'जिजुबज्यै', roman: 'jijubajyai', note: 'Nepal Academy, van Driem' }],
    reason: 'A grandparent’s mother on either side is called jijuama.',
    sources: ['bamsawali', 'naatri-blog', 'academy', 'turner-1931', 'van-driem-2019']
  },
  baraju: {
    section: 'grandparents', chains: ['P.P.P.buba'],
    relationLabel: 'Great-great-grandfather',
    devanagari: 'बराजु', roman: 'baraju',
    variants: [{ devanagari: 'बराज्यू', roman: 'barajyu', note: 'Nepal Academy' }],
    reason: 'The Nepal Academy dictionary says baraju is an ancestor four generations above you.',
    sources: ['academy'],
    reviewStatus: 'disputed',
    reviewNote: 'The Nepal Academy dictionary also gives a second meaning, a great-grandfather. Turner’s 1931 dictionary says it means a father’s father.'
  },
  barajyai: {
    section: 'grandparents', chains: ['P.P.P.ama'],
    relationLabel: 'Great-great-grandmother',
    search: 'barajai',
    devanagari: 'बराज्यै', roman: 'barajyai',
    reason: 'Barajyai is the feminine form of baraju, an ancestor four generations above you.',
    sources: ['academy'],
    reviewStatus: 'disputed',
    reviewNote: 'The Nepal Academy dictionary lists this word under बराजु (baraju), which can also mean a great-grandfather. So this may also mean a great-grandmother.'
  },
  purkha: {
    section: 'grandparents', chains: ['P.P.P.P.P'],
    relationLabel: 'Great-great-great-grandparent',
    search: 'forefather kuju kujubaje',
    devanagari: 'पुर्खा', roman: 'purkha',
    variants: [{ devanagari: 'पूर्वज', roman: 'purwaj', note: 'Nepal Academy' }],
    reason: 'Purkha means any ancestor. We found no separate title for one this far back.',
    sources: ['academy'],
    reviewStatus: 'single-source',
    reviewNote: 'Some families say कुजुबाजे (kujubaje) for five generations up. We have not found it in any dictionary or guide we checked, so Saino does not use it.'
  },

  // Father’s side
  thulobuba_paternal: {
    section: 'father', chains: ['buba.dai'],
    relationLabel: 'Father’s elder brother',
    search: 'uncle thuloba thulba',
    devanagari: 'ठूलोबुबा', roman: 'thulobuba',
    variants: [
      { devanagari: 'ठूलोबुवा', roman: 'thulobuwa' },
      { devanagari: 'ठुलाबा', roman: 'thulaba', note: 'Omniglot' },
      { devanagari: 'बडाबुबा', roman: 'badabuba', note: 'Eastern Nepal' },
      { devanagari: 'जेठाबुबा', roman: 'jethabuba', note: 'by birth order' }
    ],
    reason: 'Your father’s elder brother holds a senior father role, so Nepali calls him thulobuba (“big father”).',
    sources: [...ALL_SOURCES, 'van-driem-2019', 'peace-corps', 'prasain-2007', 'nepalayak']
  },
  thuliama_paternal: {
    section: 'father', chains: ['buba.dai.shrimati'],
    relationLabel: 'Father’s elder brother’s wife',
    search: 'aunt',
    devanagari: 'ठूलीआमा', roman: 'thuliama',
    variants: [
      { devanagari: 'ठुलीमा', roman: 'thulima', note: 'Omniglot' },
      { devanagari: 'बडीआमा', roman: 'badiama', note: 'Eastern Nepal' },
      { devanagari: 'जेठीआमा', roman: 'jethiama', note: 'by birth order' }
    ],
    reason: 'Because she is married to your father’s elder brother (thulobuba), she is called thuliama (“big mother”).',
    sources: [...ALL_SOURCES, 'academy', 'turner-1931', 'van-driem-2019', 'peace-corps', 'prasain-2007', 'nepalayak']
  },
  kaka: {
    section: 'father', chains: ['buba.bhai'],
    relationLabel: 'Father’s younger brother',
    search: 'uncle',
    devanagari: 'काका', roman: 'kaka',
    variants: [{ devanagari: 'कान्छाबुबा', roman: 'kanchhabuba', note: 'by birth order' }],
    reason: 'Your father’s younger brother is called kaka to distinguish him from your father’s elder brother.',
    sources: [...ALL_SOURCES, 'academy', 'turner-1931', 'van-driem-2019', 'peace-corps', 'prasain-2007', 'nepalayak']
  },
  kaki: {
    section: 'father', chains: ['buba.bhai.shrimati'],
    relationLabel: 'Father’s younger brother’s wife',
    search: 'aunt',
    devanagari: 'काकी', roman: 'kaki',
    variants: [{ devanagari: 'कान्छीआमा', roman: 'kanchhiama', note: 'by birth order' }],
    reason: 'Your kaka’s wife takes the matching feminine word kaki.',
    sources: [...ALL_SOURCES, 'van-driem-2019', 'peace-corps', 'prasain-2007', 'nepalayak']
  },
  phupu: {
    section: 'father', chains: ['buba.Si'],
    relationLabel: 'Father’s sister',
    search: 'aunt',
    devanagari: 'फुपू', roman: 'phupu',
    reason: 'Your father’s sister is always called phupu, whether she is older or younger than your father.',
    sources: [...ALL_SOURCES, 'academy', 'turner-1931', 'van-driem-2019', 'peace-corps', 'nepalayak']
  },
  phupaju: {
    section: 'father', chains: ['buba.Si.shriman'],
    relationLabel: 'Father’s sister’s husband',
    search: 'uncle',
    devanagari: 'फुपाजु', roman: 'phupaju',
    variants: [{ devanagari: 'फुपा', roman: 'phupa', note: 'Nepalgo' }],
    reason: 'Your phupu’s husband is called phupaju, adding the respectful -ju ending.',
    sources: [...ALL_SOURCES, 'academy', 'turner-1931', 'van-driem-2019', 'peace-corps', 'nepalayak']
  },

  // Mother’s side
  mama: {
    section: 'mother', chains: ['ama.Br'],
    relationLabel: 'Mother’s brother',
    search: 'uncle',
    devanagari: 'मामा', roman: 'mama',
    reason: 'Your mother’s brother is always called mama, whether he is older or younger than your mother.',
    sources: [...ALL_SOURCES, 'turner-1931', 'van-driem-2019', 'peace-corps', 'prasain-2007', 'nepalayak']
  },
  maiju: {
    section: 'mother', chains: ['ama.Br.shrimati'],
    relationLabel: 'Mother’s brother’s wife',
    search: 'aunt',
    devanagari: 'माइजू', roman: 'maiju',
    variants: [{ devanagari: 'मामी', roman: 'mami', note: 'Bamsawali' }],
    reason: 'Your mama’s wife is called maiju on the maternal side.',
    sources: [...ALL_SOURCES, 'academy', 'turner-1931', 'van-driem-2019', 'peace-corps', 'prasain-2007', 'nepalayak']
  },
  thuliama_maternal: {
    section: 'mother', chains: ['ama.didi'],
    relationLabel: 'Mother’s elder sister',
    search: 'aunt mausi mousi',
    devanagari: 'ठूलीआमा', roman: 'thuliama',
    variants: [
      { devanagari: 'ठूलीमा', roman: 'thulima' },
      { devanagari: 'बडीआमा', roman: 'badiama', note: 'Eastern Nepal' }
    ],
    reason: 'Nepali treats your mother’s elder sister like a senior mother, so she is called thuliama (“big mother”).',
    sources: ['bamsawali', 'nepalgo', 'naatri-blog', 'nepalansh', 'rana-2005', 'sinha-2012', 'gautam-2026', 'academy', 'turner-1931', 'van-driem-2019', 'nepalayak']
  },
  thulobuba_maternal: {
    section: 'mother', chains: ['ama.didi.shriman'],
    relationLabel: 'Mother’s elder sister’s husband',
    search: 'uncle thuloba thulba',
    devanagari: 'ठूलोबुबा', roman: 'thulobuba',
    variants: [
      { devanagari: 'ठूलोबुवा', roman: 'thulobuwa' },
      { devanagari: 'बडाबुबा', roman: 'badabuba', note: 'Eastern Nepal' }
    ],
    reason: 'Because your mother’s elder sister is called thuliama (“big mother”), her husband steps into the matching role of thulobuba (“big father”).',
    sources: ['bamsawali', 'nepalgo', 'naatri-blog', 'rana-2005', 'sinha-2012', 'gautam-2026', 'van-driem-2019', 'nepalayak']
  },
  saniama: {
    section: 'mother', chains: ['ama.bahini'],
    relationLabel: 'Mother’s younger sister',
    search: 'aunt mausi mousi',
    devanagari: 'सानीआमा', roman: 'saniama',
    variants: [
      { devanagari: 'सानीमा', roman: 'sanima', note: 'Omniglot, Nepalansh' },
      { devanagari: 'छ्यामा', roman: 'chhyama', note: 'Nepalgo' }
    ],
    reason: 'Nepali treats your mother’s younger sister like a younger mother, so she is called saniama, sanima, or chhyama.',
    sources: [...ALL_SOURCES, 'academy', 'van-driem-2019', 'peace-corps', 'nepalayak']
  },
  sanobuba: {
    section: 'mother', chains: ['ama.bahini.shriman'],
    relationLabel: 'Mother’s younger sister’s husband',
    search: 'uncle sanoba',
    devanagari: 'सानोबुबा', roman: 'sanobuba',
    variants: [
      { devanagari: 'सानाबा', roman: 'sanaba', note: 'Nepal Academy, Omniglot, Gautam' },
      { devanagari: 'बुवा', roman: 'buwa', note: 'Nepalgo' }
    ],
    reason: 'Because your mother’s younger sister is called saniama (“little mother”), her husband is called sanobuba (“little father”).',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'rana-2005', 'gautam-2026', 'academy', 'van-driem-2019', 'peace-corps', 'nepalayak']
  },

  // Siblings’ families
  bhauju: {
    section: 'siblings', chains: ['dai.shrimati'],
    relationLabel: 'Elder brother’s wife',
    search: 'sister-in-law',
    devanagari: 'भाउजू', roman: 'bhauju',
    reason: 'An elder brother’s wife receives the respectful sister-in-law title bhauju.',
    sources: [...ALL_SOURCES, 'academy', 'turner-1931', 'van-driem-2019', 'peace-corps', 'nepalayak']
  },
  bhaibuhari: {
    section: 'siblings', chains: ['bhai.shrimati'],
    relationLabel: 'Younger brother’s wife',
    search: 'sister-in-law',
    devanagari: 'भाइबुहारी', roman: 'bhaibuhari',
    address: [{ devanagari: 'बुहारी', roman: 'buhari' }, { devanagari: 'नानी', roman: 'nani' }],
    byName: true,
    reason: 'Nepali puts a younger brother’s wife in the same junior in-law role as a son’s wife. Bhai in front shows which buhari you mean.',
    sources: ['bamsawali', 'omniglot', 'naatri-blog', 'rana-2005', 'gautam-2026', 'academy', 'turner-1931', 'van-driem-2019', 'peace-corps', 'nepalayak']
  },
  bhinaju: {
    section: 'siblings', chains: ['didi.shriman'],
    relationLabel: 'Elder sister’s husband',
    search: 'brother-in-law bhena',
    devanagari: 'भिनाजु', roman: 'bhinaju',
    reason: 'An elder sister’s husband receives the respectful brother-in-law title bhinaju.',
    sources: [...ALL_SOURCES, 'academy', 'turner-1931', 'van-driem-2019', 'peace-corps', 'prasain-2007', 'nepalayak']
  },
  bahinijwain: {
    section: 'siblings', chains: ['bahini.shriman'],
    relationLabel: 'Younger sister’s husband',
    search: 'brother-in-law',
    devanagari: 'बहिनीज्वाइँ', roman: 'bahinijwain',
    address: [{ devanagari: 'ज्वाइँ', roman: 'jwain' }],
    variants: [
      { devanagari: 'जुवाइँ', roman: 'juwain', note: 'Omniglot' }
    ],
    reason: 'Nepali puts a younger sister’s husband in the same junior in-law role as a daughter’s husband. Bahini in front shows which jwain you mean.',
    sources: ['bamsawali', 'omniglot', 'naatri-blog', 'rana-2005', 'sinha-2012', 'gautam-2026', 'academy', 'van-driem-2019', 'peace-corps', 'prasain-2007', 'nepalayak']
  },
  bhatija: {
    section: 'siblings', chains: ['Br.chhora'],
    speaker: 'm',
    relationLabel: 'Brother’s son',
    search: 'nephew',
    devanagari: 'भतिजा', roman: 'bhatija',
    address: [{ devanagari: 'छोरा', roman: 'chhora' }],
    byName: true,
    variants: [
      { devanagari: 'भतिजो', roman: 'bhatijo', note: 'Omniglot, Nepalgo, Nepalansh' }
    ],
    reason: 'When a man speaks, his brother’s son is his bhatija (while a woman uses bhada).',
    sources: [...ALL_SOURCES, 'academy', 'turner-1931', 'van-driem-2019', 'nepalayak']
  },
  bhatiji: {
    section: 'siblings', chains: ['Br.chhori'],
    speaker: 'm',
    relationLabel: 'Brother’s daughter',
    search: 'niece',
    devanagari: 'भतिजी', roman: 'bhatiji',
    address: [{ devanagari: 'छोरी', roman: 'chhori' }],
    byName: true,
    reason: 'When a man speaks, his brother’s daughter is his bhatiji (while a woman uses bhadai).',
    sources: [...ALL_SOURCES, 'academy', 'van-driem-2019', 'nepalayak']
  },
  bhanja: {
    section: 'siblings', chains: ['Si.chhora'],
    speaker: 'm',
    relationLabel: 'Sister’s son',
    search: 'nephew bhanij',
    devanagari: 'भान्जा', roman: 'bhanja',
    variants: [
      { devanagari: 'भान्जो', roman: 'bhanjo', note: 'Omniglot' },
      { devanagari: 'भाञ्जा', roman: 'bhanja', note: 'Naatri, Nepalansh' }
    ],
    reason: 'When a man speaks, his sister’s son is his bhanja, the mirror image of mama.',
    sources: [...ALL_SOURCES, 'academy', 'van-driem-2019', 'peace-corps', 'nepalayak']
  },
  bhanji: {
    section: 'siblings', chains: ['Si.chhori'],
    speaker: 'm',
    relationLabel: 'Sister’s daughter',
    search: 'niece',
    devanagari: 'भान्जी', roman: 'bhanji',
    variants: [{ devanagari: 'भाञ्जी', roman: 'bhanji', note: 'Naatri, Nepalansh' }],
    reason: 'When a man speaks, his sister’s daughter is his bhanji, the mirror image of mama.',
    sources: [...ALL_SOURCES, 'academy', 'van-driem-2019', 'peace-corps', 'nepalayak']
  },
  bhada: {
    section: 'siblings', chains: ['Br.chhora'],
    speaker: 'f',
    relationLabel: 'Brother’s son',
    search: 'nephew',
    devanagari: 'भदा', roman: 'bhada',
    variants: [{ devanagari: 'भदाहा', roman: 'bhadaha', note: 'Nepalgo' }],
    reason: 'When a woman speaks, her brother’s son is called bhada (or bhadaha), distinct from a man’s bhatija.',
    sources: ['bamsawali', 'nepalgo', 'rana-2005', 'sinha-2012', 'gautam-2026', 'academy', 'turner-1931', 'van-driem-2019']
  },
  bhadai: {
    section: 'siblings', chains: ['Br.chhori'],
    speaker: 'f',
    relationLabel: 'Brother’s daughter',
    search: 'niece',
    devanagari: 'भदै', roman: 'bhadai',
    variants: [{ devanagari: 'भदैनी', roman: 'bhadaini', note: 'Nepalgo' }, { devanagari: 'भदेनी', roman: 'bhadeni', note: 'Rana' }],
    reason: 'When a woman speaks, her brother’s daughter is called bhadai (or bhadaini), distinct from a man’s bhatiji.',
    sources: ['bamsawali', 'nepalgo', 'rana-2005', 'sinha-2012', 'gautam-2026', 'academy', 'van-driem-2019']
  },
  sister_chhora_f: {
    section: 'siblings', chains: ['Si.chhora'],
    speaker: 'f',
    relationLabel: 'Sister’s son',
    search: 'nephew',
    devanagari: 'छोरा', roman: 'chhora',
    reason: 'A woman calls her sister’s son chhora, just like her own son, matching why he calls her thuliama or saniama.',
    sources: ['bamsawali', 'nepalgo', 'sinha-2012', 'gautam-2026', 'van-driem-2019'],
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali, Nepalgo, van Driem, Sinha and Gautam say a woman uses छोरा (chhora). Omniglot, Naatri and Nepalansh list भान्जा (bhanja) for everyone, and Rana lists भतिजा (bhatija) for a woman.'
  },
  sister_chhori_f: {
    section: 'siblings', chains: ['Si.chhori'],
    speaker: 'f',
    relationLabel: 'Sister’s daughter',
    search: 'niece',
    devanagari: 'छोरी', roman: 'chhori',
    reason: 'A woman calls her sister’s daughter chhori, just like her own daughter, matching why she calls her thuliama or saniama.',
    sources: ['bamsawali', 'nepalgo', 'sinha-2012', 'gautam-2026', 'van-driem-2019'],
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali, Nepalgo, van Driem, Sinha and Gautam say a woman uses छोरी (chhori). Omniglot, Naatri and Nepalansh list भान्जी (bhanji) for everyone, and Rana lists भतिजी (bhatiji) for a woman.'
  },
  bhatija_wife: {
    section: 'siblings', chains: ['Br.chhora.shrimati'],
    speaker: 'm',
    relationLabel: 'Brother’s son’s wife',
    devanagari: 'भतिजाबुहारी', roman: 'bhatijabuhari',
    address: [{ devanagari: 'बुहारी', roman: 'buhari' }],
    variants: [{ devanagari: 'भतिजी बुहारी', roman: 'bhatiji buhari', note: 'van Driem' }],
    reason: 'She is married to your bhatija, so she is a buhari like your son’s wife. Bhatija in front shows which one.',
    sources: ['academy', 'rana-2005', 'sinha-2012', 'van-driem-2019']
  },
  bhatiji_husband: {
    section: 'siblings', chains: ['Br.chhori.shriman'],
    speaker: 'm',
    relationLabel: 'Brother’s daughter’s husband',
    devanagari: 'भतिजीज्वाइँ', roman: 'bhatijijwain',
    address: [{ devanagari: 'ज्वाइँ', roman: 'jwain' }],
    reason: 'He is married to your bhatiji, so he is a jwain like your daughter’s husband. Bhatiji in front shows which one.',
    sources: ['academy', 'rana-2005', 'sinha-2012', 'van-driem-2019']
  },
  bhanja_wife: {
    section: 'siblings', chains: ['Si.chhora.shrimati'],
    speaker: 'm',
    relationLabel: 'Sister’s son’s wife',
    devanagari: 'भान्जीबुहारी', roman: 'bhanjibuhari',
    address: [{ devanagari: 'बुहारी', roman: 'buhari' }],
    variants: [{ devanagari: 'भान्जाबुहारी', roman: 'bhanjabuhari', note: 'Sinha' }, { devanagari: 'भान्जे बुहारी', roman: 'bhanje buhari', note: 'van Driem' }],
    reason: 'She is married to your bhanja, so she is a buhari. The word starts with bhanji, not bhanja.',
    sources: ['academy', 'rana-2005', 'sinha-2012', 'van-driem-2019']
  },
  bhanji_husband: {
    section: 'siblings', chains: ['Si.chhori.shriman'],
    speaker: 'm',
    relationLabel: 'Sister’s daughter’s husband',
    devanagari: 'भान्जीज्वाइँ', roman: 'bhanjijwain',
    address: [{ devanagari: 'ज्वाइँ', roman: 'jwain' }],
    variants: [{ devanagari: 'भान्जेज्वाइँ', roman: 'bhanjejwain', note: 'Nepal Academy, van Driem' }],
    reason: 'He is married to your bhanji, so he is a jwain like your daughter’s husband. Bhanji in front shows which one.',
    sources: ['academy', 'rana-2005', 'sinha-2012', 'van-driem-2019']
  },
  bhada_wife: {
    section: 'siblings', chains: ['Br.chhora.shrimati'],
    speaker: 'f',
    relationLabel: 'Brother’s son’s wife',
    devanagari: 'भदाबुहारी', roman: 'bhadabuhari',
    address: [{ devanagari: 'बुहारी', roman: 'buhari' }],
    variants: [{ devanagari: 'भदाहा बुहारी', roman: 'bhadaha buhari', note: 'van Driem' }],
    reason: 'She is married to your bhada, so she is a buhari like your son’s wife. Bhada in front shows which one.',
    sources: ['rana-2005', 'academy', 'van-driem-2019']
  },
  bhadai_husband: {
    section: 'siblings', chains: ['Br.chhori.shriman'],
    speaker: 'f',
    relationLabel: 'Brother’s daughter’s husband',
    devanagari: 'भदेनीज्वाइँ', roman: 'bhadenijwain',
    address: [{ devanagari: 'ज्वाइँ', roman: 'jwain' }],
    variants: [{ devanagari: 'भदाहा जुवाइँ', roman: 'bhadaha juwain', note: 'van Driem' }],
    reason: 'He is married to your bhadai (also said bhadeni), so he is a jwain like your daughter’s husband.',
    sources: ['rana-2005', 'van-driem-2019'],
    reviewStatus: 'disputed',
    reviewNote: 'Both sources join a word for the niece with jwain, but not the same one. Rana lists भदेनीज्वाइँ (bhadenijwain) and van Driem lists भदाहा जुवाइँ (bhadaha juwain).'
  },
  sister_son_wife_f: {
    section: 'siblings', chains: ['Si.chhora.shrimati'],
    speaker: 'f',
    relationLabel: 'Sister’s son’s wife',
    devanagari: 'बुहारी', roman: 'buhari',
    reason: 'A woman calls her sister’s son chhora, like her own son, so his wife is her buhari.',
    sources: ['van-driem-2019'],
    reviewStatus: 'disputed',
    reviewNote: 'Van Driem says a woman uses बुहारी (buhari), as for her own son’s wife. Rana lists भतिजाबुहारी (bhatijabuhari), and the Nepal Academy dictionary has भान्जीबुहारी (bhanjibuhari) for any sister’s daughter-in-law.'
  },
  sister_daughter_husband_f: {
    section: 'siblings', chains: ['Si.chhori.shriman'],
    speaker: 'f',
    relationLabel: 'Sister’s daughter’s husband',
    devanagari: 'ज्वाइँ', roman: 'jwain',
    reason: 'A woman calls her sister’s daughter chhori, like her own daughter, so the husband is her jwain.',
    sources: ['van-driem-2019'],
    reviewStatus: 'disputed',
    reviewNote: 'Van Driem says a woman uses जुवाइँ (juwain), as for her own daughter’s husband. Rana lists भतिजीज्वाइँ (bhatijijwain), and the Nepal Academy dictionary has भान्जीज्वाइँ (bhanjijwain) for any bhanji’s husband.'
  },
  sibling_grandson: {
    section: 'siblings', chains: ['Br.C.chhora', 'Si.C.chhora'],
    relationLabel: 'Brother’s or sister’s grandson',
    search: 'grandnephew great nephew',
    devanagari: 'नाति', roman: 'nati',
    reason: 'You are like a grandparent to your brother’s or sister’s grandchildren, so you say nati, as for your own.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'No source we checked lists this relation directly. We worked it out from what he calls you, a word that ends in grandparent.'
  },
  sibling_granddaughter: {
    section: 'siblings', chains: ['Br.C.chhori', 'Si.C.chhori'],
    relationLabel: 'Brother’s or sister’s granddaughter',
    search: 'grandniece great niece',
    devanagari: 'नातिनी', roman: 'natini',
    reason: 'You are like a grandparent to your brother’s or sister’s grandchildren, so you say natini, as for your own.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'No source we checked lists this relation directly. We worked it out from what she calls you, a word that ends in grandparent.'
  },
  solti: {
    section: 'siblings', chains: ['Br.shrimati.Br', 'Si.shriman.Br'],
    relationLabel: 'Sibling’s spouse’s brother',
    devanagari: 'सोल्टी', roman: 'solti',
    address: [{ devanagari: 'दाइ', roman: 'dai', when: 'older' }, { devanagari: 'भाइ', roman: 'bhai', when: 'younger' }],
    variants: [{ devanagari: 'सोल्टा', roman: 'solta', note: 'Nepalgo' }],
    reason: 'Both of you use the same word: your sibling’s spouse’s brother is your solti, and you are theirs. Sala is for a wife’s younger brother.',
    sources: ['nepalgo', 'gautam-2026', 'turner-1931'],
    reviewStatus: 'disputed',
    reviewNote: 'Turner’s dictionary, Nepalgo and Gautam use सोल्टी (solti) for any sibling’s spouse’s brother. Van Driem gives जेठान (jethan) or सालो (salo) on a brother’s wife’s side, and भिनाजु (bhinaju) or जुवाइँ (juwain) on a sister’s husband’s side. Sinha lists बुवा (buwa) and साइबा (saiba). In Tamang, Gurung, Rai, Limbu and Magar families solti can also mean a phupu’s or mama’s son. No source we checked says what to call him to his face. We worked out दाइ (dai) and भाइ (bhai) from how other in-laws of your generation are spoken to.'
  },
  soltini: {
    section: 'siblings', chains: ['Br.shrimati.Si', 'Si.shriman.Si'],
    relationLabel: 'Sibling’s spouse’s sister',
    devanagari: 'सोल्टिनी', roman: 'soltini',
    address: [{ devanagari: 'दिदी', roman: 'didi', when: 'older' }, { devanagari: 'बहिनी', roman: 'bahini', when: 'younger' }],
    variants: [{ devanagari: 'सोल्टिना', roman: 'soltina', note: 'Nepalgo' }],
    reason: 'Your sibling’s spouse’s sister is your soltini, the matching word to solti. Sali is for a wife’s younger sister.',
    sources: ['nepalgo', 'gautam-2026', 'academy', 'turner-1931'],
    reviewStatus: 'disputed',
    reviewNote: 'The Nepal Academy dictionary uses सोल्टिनी (soltini) for a sister’s husband’s sister, and Turner, Nepalgo and Gautam use it for any sibling’s spouse’s sister. Van Driem gives जेठानी (jethani) or साली (sali) on a brother’s wife’s side, and भिनाजु (bhinaju) or जुवाइँनी (juwaini) on a sister’s husband’s side. In Tamang, Gurung, Rai, Limbu and Magar families soltini can also mean a phupu’s or mama’s daughter. No source we checked says what to call her to her face. We worked out दिदी (didi) and बहिनी (bahini) from how other in-laws of your generation are spoken to.'
  },

  // Children’s families
  buhari: {
    section: 'grandchildren', chains: ['chhora.shrimati'],
    relationLabel: 'Son’s wife',
    search: 'daughter-in-law',
    devanagari: 'बुहारी', roman: 'buhari',
    address: [{ devanagari: 'नानी', roman: 'nani' }, { devanagari: 'छोरी', roman: 'chhori' }],
    byName: true,
    reason: 'Your son’s wife is your buhari.',
    sources: [...ALL_SOURCES, 'academy', 'van-driem-2019', 'peace-corps', 'prasain-2007', 'nepalayak']
  },
  jwain: {
    section: 'grandchildren', chains: ['chhori.shriman'],
    relationLabel: 'Daughter’s husband',
    search: 'son-in-law',
    devanagari: 'ज्वाइँ', roman: 'jwain',
    variants: [{ devanagari: 'जुवाइँ', roman: 'juwain', note: 'Omniglot' }],
    reason: 'Your daughter’s husband is called jwain in Nepali.',
    sources: [...ALL_SOURCES, 'academy', 'van-driem-2019', 'peace-corps', 'prasain-2007', 'nepalayak']
  },
  samdhi: {
    section: 'grandchildren', chains: ['chhora.shrimati.buba', 'chhori.shriman.buba'],
    relationLabel: 'Child’s father-in-law',
    devanagari: 'सम्धी', roman: 'samdhi',
    address: [{ devanagari: 'सम्धीज्यू', roman: 'samdhijyu' }],
    reason: 'The father of your son’s wife or daughter’s husband is your samdhi.',
    sources: ['bamsawali', 'nepalansh', 'academy', 'turner-1931', 'van-driem-2019']
  },
  samdhini: {
    section: 'grandchildren', chains: ['chhora.shrimati.ama', 'chhori.shriman.ama'],
    relationLabel: 'Child’s mother-in-law',
    devanagari: 'सम्धिनी', roman: 'samdhini',
    address: [{ devanagari: 'सम्धिनीज्यू', roman: 'samdhinijyu' }],
    reason: 'The mother of your son’s wife or daughter’s husband is your samdhini.',
    sources: ['bamsawali', 'nepalansh', 'academy', 'van-driem-2019']
  },
  nati: {
    section: 'grandchildren', chains: ['C.chhora'],
    relationLabel: 'Grandson',
    devanagari: 'नाति', roman: 'nati',
    reason: 'Nepali uses nati for a grandson through either a son or a daughter.',
    sources: [...ALL_SOURCES, 'academy', 'turner-1931', 'van-driem-2019', 'peace-corps', 'nepalayak']
  },
  natini: {
    section: 'grandchildren', chains: ['C.chhori'],
    relationLabel: 'Granddaughter',
    devanagari: 'नातिनी', roman: 'natini',
    reason: 'Nepali uses natini for a granddaughter through either a son or a daughter.',
    sources: [...ALL_SOURCES, 'academy', 'turner-1931', 'van-driem-2019', 'peace-corps', 'nepalayak']
  },
  natibuhari: {
    section: 'grandchildren', chains: ['C.chhora.shrimati'],
    relationLabel: 'Grandson’s wife',
    devanagari: 'नातिबुहारी', roman: 'natibuhari',
    address: [{ devanagari: 'बुहारी', roman: 'buhari' }, { devanagari: 'नानी', roman: 'nani' }],
    byName: true,
    reason: 'Your grandson’s wife combines nati (grandson) and buhari (daughter-in-law).',
    sources: ['bamsawali'],
    reviewStatus: 'single-source',
    reviewNote: 'Only Bamsawali gives exactly this word. Rana lists नातिनीबुहारी (natini buhari), and Sinha uses बुहारी (buhari) alone.'
  },
  natijwain: {
    section: 'grandchildren', chains: ['C.chhori.shriman'],
    relationLabel: 'Granddaughter’s husband',
    devanagari: 'नातिज्वाइँ', roman: 'natijwain',
    address: [{ devanagari: 'ज्वाइँ', roman: 'jwain' }],
    variants: [{ devanagari: 'नातिनीज्वाइँ', roman: 'natini jwain', note: 'Rana' }],
    reason: 'Your granddaughter’s husband combines nati (grandchild) and jwain (son-in-law).',
    sources: ['bamsawali', 'sinha-2012']
  },
  panati: {
    section: 'grandchildren', chains: ['C.C.chhora'],
    relationLabel: 'Great-grandson',
    devanagari: 'पनाति', roman: 'panati',
    variants: [
      { devanagari: 'जिजुनाति', roman: 'jijunati', note: 'Naatri' },
      { devanagari: 'पलाती', roman: 'palati', note: 'van Driem, Turner' }
    ],
    reason: 'A grandchild’s son is called panati by most sources, including the Nepal Academy dictionary.',
    sources: ['bamsawali', 'naatri-blog', 'academy', 'turner-1931', 'van-driem-2019']
  },
  panatini: {
    section: 'grandchildren', chains: ['C.C.chhori'],
    relationLabel: 'Great-granddaughter',
    devanagari: 'पनातिनी', roman: 'panatini',
    variants: [
      { devanagari: 'जिजुनातिनी', roman: 'jijunatini', note: 'Naatri' },
      { devanagari: 'पलातिनी', roman: 'palatini', note: 'van Driem' }
    ],
    reason: 'A grandchild’s daughter is called panatini, the feminine form of panati.',
    sources: ['bamsawali', 'naatri-blog', 'academy', 'van-driem-2019']
  },
  janati: {
    section: 'grandchildren', chains: ['C.C.C.chhora'],
    relationLabel: 'Great-great-grandson',
    devanagari: 'जनाति', roman: 'janati',
    variants: [{ devanagari: 'खलाती', roman: 'khalati', note: 'van Driem' }],
    reason: 'The Nepal Academy dictionary says janati is a grandson’s grandson, four generations down.',
    sources: ['bamsawali', 'academy'],
    reviewStatus: 'disputed',
    reviewNote: 'Naatri says पनाति (panati) here and keeps जनाति for six generations down. Turner’s 1931 dictionary says खनाति (khanati).'
  },
  janatini: {
    section: 'grandchildren', chains: ['C.C.C.chhori'],
    relationLabel: 'Great-great-granddaughter',
    devanagari: 'जनातिनी', roman: 'janatini',
    variants: [{ devanagari: 'खलातिनी', roman: 'khalatini', note: 'van Driem' }],
    reason: 'Janatini is the feminine form of janati, four generations down.',
    sources: ['academy'],
    reviewStatus: 'disputed',
    reviewNote: 'Naatri says पनातिनी (panatini) here and keeps जनातिनी for six generations down.'
  },
  khanati: {
    section: 'grandchildren', chains: ['C.C.C.C.chhora'],
    relationLabel: 'Great-great-great-grandson',
    devanagari: 'खनाति', roman: 'khanati',
    reason: 'The Nepal Academy dictionary says khanati is a male descendant five generations down.',
    sources: ['bamsawali', 'naatri-blog', 'academy'],
    reviewStatus: 'disputed',
    reviewNote: 'Turner’s 1931 dictionary puts it one generation closer, as a great-great-grandson. The Nepal Academy entry says five generations, but one edition also calls him a panati’s son, which is four.'
  },
  khanatini: {
    section: 'grandchildren', chains: ['C.C.C.C.chhori'],
    relationLabel: 'Great-great-great-granddaughter',
    devanagari: 'खनातिनी', roman: 'khanatini',
    reason: 'Khanatini is the feminine form of khanati, five generations down.',
    sources: ['naatri-blog', 'academy'],
    reviewStatus: 'disputed',
    reviewNote: 'The Nepal Academy entry says five generations, but also calls her a panati’s daughter, which is four.'
  },
  santan: {
    section: 'grandchildren', chains: ['C.C.C.C.C.C'],
    relationLabel: 'Descendant six or more generations down',
    search: 'chanati sanati चनाति सनाति great great great great grandchild',
    devanagari: 'सन्तान', roman: 'santan',
    address: [{ devanagari: 'बाबु', roman: 'babu' }, { devanagari: 'नानी', roman: 'nani' }],
    byName: true,
    variants: [{ devanagari: 'सन्तति', roman: 'santati', note: 'Nepal Academy' }],
    reason: 'Santan means any descendant. We found no separate word for one this far down.',
    sources: ['academy'],
    reviewStatus: 'single-source',
    reviewNote: 'The dictionaries we checked stop at खनाति (khanati), five generations down. Some families go on with चनाति (chanati) and सनाति (sanati), but we have not found either in any source.'
  },

  // Husband’s or wife’s parents
  sasura: {
    section: 'spouse', chains: ['Sp.buba'],
    relationLabel: 'Father-in-law',
    devanagari: 'ससुरा', roman: 'sasura',
    address: [{ devanagari: 'बुबा', roman: 'buba' }],
    variants: [{ devanagari: 'ससुरो', roman: 'sasuro', note: 'Omniglot' }],
    reason: 'Your spouse’s father is your sasura whether you are a man or a woman.',
    sources: [...ALL_SOURCES, 'turner-1931', 'van-driem-2019', 'peace-corps', 'nepalayak']
  },
  sasu: {
    section: 'spouse', chains: ['Sp.ama'],
    relationLabel: 'Mother-in-law',
    devanagari: 'सासू', roman: 'sasu',
    address: [{ devanagari: 'आमा', roman: 'ama' }],
    reason: 'Your spouse’s mother is your sasu whether you are a man or a woman.',
    sources: [...ALL_SOURCES, 'turner-1931', 'van-driem-2019', 'peace-corps', 'nepalayak']
  },
  spouse_hajurbuba: {
    section: 'spouse', chains: ['Sp.P.buba'],
    relationLabel: 'Spouse’s grandfather',
    search: 'grandpa',
    devanagari: 'बुढाससुरा', roman: 'budhasasura',
    address: [{ devanagari: 'हजुरबुबा', roman: 'hajurbuba' }, { devanagari: 'बाजे', roman: 'baje' }],
    variants: [{ devanagari: 'बाजेससुरा', roman: 'bajesasura', note: 'Sinha' }],
    reason: 'Budhasasura joins the word for an old man with the word for a father-in-law.',
    sources: ['rana-2005', 'sinha-2012'],
    reviewStatus: 'inferred',
    reviewNote: 'Rana lists बुढाससुरा (budhasasura) and Sinha lists बाजेससुरा (bajesasura). That you say the plain grandparent word to their face is our inference.'
  },
  spouse_hajurama: {
    section: 'spouse', chains: ['Sp.P.ama'],
    relationLabel: 'Spouse’s grandmother',
    search: 'grandma',
    devanagari: 'बुढीसासू', roman: 'budhisasu',
    address: [{ devanagari: 'हजुरआमा', roman: 'hajurama' }, { devanagari: 'बज्यै', roman: 'bajyai' }],
    variants: [{ devanagari: 'बोजुसासू', roman: 'bojusasu', note: 'Sinha' }],
    reason: 'Budhisasu joins the word for an old woman with the word for a mother-in-law.',
    sources: ['rana-2005', 'sinha-2012'],
    reviewStatus: 'inferred',
    reviewNote: 'Rana lists बुढीसासू (budhisasu) and Sinha lists बोजुसासू (bojusasu). That you say the plain grandparent word to their face is our inference.'
  },
  spouse_father_elder_brother: {
    section: 'spouse', chains: ['Sp.buba.dai'],
    relationLabel: 'Spouse’s father’s elder brother',
    search: 'uncle',
    devanagari: 'ठूलोबुबाससुरा', roman: 'thulobubasasura',
    variants: [{ devanagari: 'जेठो ससुरा', roman: 'jetho sasura', note: 'van Driem' }],
    reason: 'Your spouse calls him thulobuba. Adding sasura (father-in-law) shows he is your spouse’s side.',
    sources: ['rana-2005', 'sinha-2012']
  },
  spouse_father_elder_brother_wife: {
    section: 'spouse', chains: ['Sp.buba.dai.shrimati'],
    relationLabel: 'Spouse’s father’s elder brother’s wife',
    search: 'aunt',
    devanagari: 'ठूलीआमासासू', roman: 'thuliamasasu',
    reason: 'Your spouse calls her thuliama. Adding sasu (mother-in-law) shows she is your spouse’s side.',
    sources: ['rana-2005', 'sinha-2012']
  },
  kaka_sasura: {
    section: 'spouse', chains: ['Sp.buba.bhai'],
    relationLabel: 'Spouse’s father’s younger brother',
    search: 'uncle',
    devanagari: 'काकाससुरा', roman: 'kakasasura',
    variants: [{ devanagari: 'कान्छा ससुरा', roman: 'kanchha sasura', note: 'Sinha' }],
    reason: 'Your spouse calls him kaka. Adding sasura (father-in-law) shows he is your spouse’s side.',
    sources: ['rana-2005', 'sinha-2012']
  },
  kaki_sasu: {
    section: 'spouse', chains: ['Sp.buba.bhai.shrimati'],
    relationLabel: 'Spouse’s father’s younger brother’s wife',
    search: 'aunt',
    devanagari: 'काकीसासू', roman: 'kakisasu',
    variants: [{ devanagari: 'कान्छी सासू', roman: 'kanchhi sasu', note: 'Sinha' }],
    reason: 'Your spouse calls her kaki. Adding sasu (mother-in-law) shows she is your spouse’s side.',
    sources: ['rana-2005', 'sinha-2012']
  },
  phupu_sasu: {
    section: 'spouse', chains: ['Sp.buba.Si'],
    relationLabel: 'Spouse’s father’s sister',
    search: 'aunt',
    devanagari: 'फुपूसासू', roman: 'phupusasu',
    reason: 'Your spouse calls her phupu. Adding sasu (mother-in-law) shows she is your spouse’s side.',
    sources: ['academy', 'rana-2005', 'sinha-2012']
  },
  phupaju_sasura: {
    section: 'spouse', chains: ['Sp.buba.Si.shriman'],
    relationLabel: 'Spouse’s father’s sister’s husband',
    search: 'uncle',
    devanagari: 'फुपाजुससुरा', roman: 'phupajusasura',
    reason: 'Your spouse calls him phupaju. Adding sasura (father-in-law) shows he is your spouse’s side.',
    sources: ['rana-2005', 'sinha-2012']
  },
  mama_sasura: {
    section: 'spouse', chains: ['Sp.ama.Br'],
    relationLabel: 'Spouse’s mother’s brother',
    search: 'uncle',
    devanagari: 'मामाससुरा', roman: 'mamasasura',
    reason: 'Your spouse calls him mama. Adding sasura (father-in-law) shows he is your spouse’s side.',
    sources: ['academy', 'rana-2005', 'sinha-2012']
  },
  maiju_sasu: {
    section: 'spouse', chains: ['Sp.ama.Br.shrimati'],
    relationLabel: 'Spouse’s mother’s brother’s wife',
    search: 'aunt',
    devanagari: 'माइजूसासू', roman: 'maijusasu',
    variants: [{ devanagari: 'मामासासू', roman: 'mamasasu', note: 'Nepal Academy' }],
    reason: 'Your spouse calls her maiju. Adding sasu (mother-in-law) shows she is your spouse’s side.',
    sources: ['academy', 'rana-2005', 'sinha-2012']
  },
  spouse_mother_elder_sister: {
    section: 'spouse', chains: ['Sp.ama.didi'],
    relationLabel: 'Spouse’s mother’s elder sister',
    search: 'aunt',
    devanagari: 'ठूलीआमासासू', roman: 'thuliamasasu',
    reason: 'Your spouse calls her thuliama. Adding sasu (mother-in-law) shows she is your spouse’s side.',
    sources: ['rana-2005'],
    reviewStatus: 'single-source',
    reviewNote: 'Rana lists ठूलीआमासासू (thuliamasasu). Sinha uses सानीमासासू (sanimasasu) for both the elder and the younger sister.'
  },
  spouse_mother_elder_sister_husband: {
    section: 'spouse', chains: ['Sp.ama.didi.shriman'],
    relationLabel: 'Spouse’s mother’s elder sister’s husband',
    search: 'uncle',
    devanagari: 'ठूलोबुबाससुरा', roman: 'thulobubasasura',
    reason: 'Your spouse calls him thulobuba. Adding sasura (father-in-law) shows he is your spouse’s side.',
    sources: ['rana-2005'],
    reviewStatus: 'single-source',
    reviewNote: 'Rana lists ठूलोबुबाससुरा (thulobubasasura). Sinha uses सानोबुबाससुरा (sanobubasasura) for the husbands of both sisters.'
  },
  saniama_sasu: {
    section: 'spouse', chains: ['Sp.ama.bahini'],
    relationLabel: 'Spouse’s mother’s younger sister',
    search: 'aunt',
    devanagari: 'सानीआमासासू', roman: 'saniamasasu',
    variants: [{ devanagari: 'सानीमासासू', roman: 'sanimasasu', note: 'Rana, Sinha' }],
    reason: 'Your spouse calls her saniama. Adding sasu (mother-in-law) shows she is your spouse’s side.',
    sources: ['rana-2005', 'sinha-2012']
  },
  sanobuba_sasura: {
    section: 'spouse', chains: ['Sp.ama.bahini.shriman'],
    relationLabel: 'Spouse’s mother’s younger sister’s husband',
    search: 'uncle',
    devanagari: 'सानोबुबाससुरा', roman: 'sanobubasasura',
    reason: 'Your spouse calls him sanobuba. Adding sasura (father-in-law) shows he is your spouse’s side.',
    sources: ['rana-2005', 'sinha-2012']
  },

  // Wife’s side
  jethan: {
    section: 'wife', chains: ['shrimati.dai'],
    speaker: 'm',
    relationLabel: 'Wife’s elder brother',
    search: 'brother-in-law',
    devanagari: 'जेठान', roman: 'jethan',
    address: [{ devanagari: 'दाइ', roman: 'dai' }],
    reason: 'Your wife’s elder brother is your jethan, the senior match to sala.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'academy', 'turner-1931', 'van-driem-2019', 'prasain-2007']
  },
  jethan_didi: {
    section: 'wife', chains: ['shrimati.dai.shrimati'],
    speaker: 'm',
    relationLabel: 'Wife’s elder brother’s wife',
    search: 'sister-in-law',
    devanagari: 'जेठान दिदी', roman: 'jethan didi',
    address: [{ devanagari: 'दिदी', roman: 'didi' }],
    variants: [{ devanagari: 'जेठानी दिदी', roman: 'jethani didi', note: 'Rana, Gautam' }],
    reason: 'She is married to your jethan, and didi gives her the respect of an elder sister.',
    sources: ['omniglot', 'nepalgo', 'rana-2005', 'sinha-2012', 'gautam-2026', 'academy', 'van-driem-2019']
  },
  sala: {
    section: 'wife', chains: ['shrimati.bhai'],
    speaker: 'm',
    relationLabel: 'Wife’s younger brother',
    search: 'brother-in-law',
    devanagari: 'साला', roman: 'sala',
    address: [{ devanagari: 'भाइ', roman: 'bhai' }],
    byName: true,
    variants: [{ devanagari: 'सालो', roman: 'salo', note: 'Omniglot, Nepalgo' }],
    reason: 'Your wife’s younger brother is your sala (or salo).',
    sources: [...ALL_SOURCES, 'academy', 'turner-1931', 'van-driem-2019', 'peace-corps', 'prasain-2007']
  },
  sala_wife: {
    section: 'wife', chains: ['shrimati.bhai.shrimati'],
    speaker: 'm',
    relationLabel: 'Wife’s younger brother’s wife',
    search: 'sister-in-law',
    devanagari: 'साली बहिनी', roman: 'sali bahini',
    address: [{ devanagari: 'बहिनी', roman: 'bahini' }],
    byName: true,
    variants: [
      { devanagari: 'साली', roman: 'sali', note: 'van Driem' }
    ],
    reason: 'She is married to your sala, who is younger than your wife, so she gets the same word as your wife’s younger sister.',
    sources: ['omniglot', 'nepalgo', 'rana-2005', 'sinha-2012', 'gautam-2026']
  },
  jethisasu: {
    section: 'wife', chains: ['shrimati.didi'],
    speaker: 'm',
    relationLabel: 'Wife’s elder sister',
    search: 'sister-in-law',
    devanagari: 'जेठीसासू', roman: 'jethisasu',
    address: [{ devanagari: 'दिदी', roman: 'didi' }],
    variants: [
      { devanagari: 'ठूली साली', roman: 'thuli sali', note: 'Naatri' }
    ],
    reason: 'Because she is older than your wife, she holds the senior title jethisasu, but you speak to her like your own elder sister.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'rana-2005', 'sinha-2012', 'gautam-2026', 'academy', 'turner-1931', 'van-driem-2019', 'prasain-2007']
  },
  sadhu_dai: {
    section: 'wife', chains: ['shrimati.didi.shriman'],
    speaker: 'm',
    relationLabel: 'Wife’s elder sister’s husband',
    search: 'brother-in-law co-brother',
    devanagari: 'साढुदाइ', roman: 'sadhu-dai',
    address: [{ devanagari: 'दाइ', roman: 'dai' }],
    variants: [
      { devanagari: 'साढु', roman: 'sadhu', note: 'Bamsawali' }
    ],
    reason: 'Husbands of two sisters are sadhu to each other, with -dai for the elder sister’s husband.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'rana-2005', 'sinha-2012', 'gautam-2026', 'academy', 'van-driem-2019']
  },
  sali: {
    section: 'wife', chains: ['shrimati.bahini'],
    speaker: 'm',
    relationLabel: 'Wife’s younger sister',
    search: 'sister-in-law',
    devanagari: 'साली', roman: 'sali',
    address: [{ devanagari: 'बहिनी', roman: 'bahini' }],
    byName: true,
    reason: 'Your wife’s younger sister is your sali.',
    sources: [...ALL_SOURCES, 'academy', 'turner-1931', 'van-driem-2019', 'peace-corps', 'prasain-2007']
  },
  sadhu_bhai: {
    section: 'wife', chains: ['shrimati.bahini.shriman'],
    speaker: 'm',
    relationLabel: 'Wife’s younger sister’s husband',
    search: 'brother-in-law co-brother',
    devanagari: 'साढुभाइ', roman: 'sadhu-bhai',
    address: [{ devanagari: 'भाइ', roman: 'bhai' }],
    variants: [{ devanagari: 'साढु', roman: 'sadhu', note: 'Bamsawali' }],
    reason: 'Husbands of two sisters are sadhu to each other, with -bhai for the younger sister’s husband.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'academy', 'van-driem-2019']
  },
  spouse_brother_son_m: {
    section: 'wife', chains: ['shrimati.Br.chhora'],
    speaker: 'm',
    relationLabel: 'Wife’s brother’s son',
    search: 'nephew',
    devanagari: 'भदा', roman: 'bhada',
    variants: [{ devanagari: 'भदाहा', roman: 'bhadaha' }],
    reason: 'Because your wife is his phupu and calls him bhada, you are his phupaju and use the same term.',
    sources: ['academy', 'turner-1931', 'van-driem-2019']
  },
  spouse_brother_daughter_m: {
    section: 'wife', chains: ['shrimati.Br.chhori'],
    speaker: 'm',
    relationLabel: 'Wife’s brother’s daughter',
    search: 'niece',
    devanagari: 'भदै', roman: 'bhadai',
    variants: [{ devanagari: 'भदैनी', roman: 'bhadaini' }],
    reason: 'Because your wife is her phupu and calls her bhadai, you are her phupaju and use the same term.',
    sources: ['turner-1931', 'van-driem-2019']
  },
  spouse_sister_son_m: {
    section: 'wife', chains: ['shrimati.Si.chhora'],
    speaker: 'm',
    relationLabel: 'Wife’s sister’s son',
    search: 'nephew',
    devanagari: 'छोरा', roman: 'chhora',
    reason: 'Because your wife calls her sister’s son chhora and he calls you thulobuba or sanobuba, he is treated like your own son.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; inferred from maternal thulobuba/sanobuba and needs a Nepali speaker’s check.'
  },
  spouse_sister_daughter_m: {
    section: 'wife', chains: ['shrimati.Si.chhori'],
    speaker: 'm',
    relationLabel: 'Wife’s sister’s daughter',
    search: 'niece',
    devanagari: 'छोरी', roman: 'chhori',
    reason: 'Because your wife calls her sister’s daughter chhori and she calls you thulobuba or sanobuba, she is treated like your own daughter.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; inferred from maternal thulobuba/sanobuba and needs a Nepali speaker’s check.'
  },
  wife_brother_son_wife: {
    section: 'wife', chains: ['shrimati.Br.chhora.shrimati'],
    speaker: 'm',
    relationLabel: 'Wife’s brother’s son’s wife',
    devanagari: 'भदाबुहारी', roman: 'bhadabuhari',
    address: [{ devanagari: 'बुहारी', roman: 'buhari' }],
    reason: 'She is married to your wife’s bhada, whom you call bhada too, so she is bhadabuhari to both of you.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'No source lists this exact relation. It joins two that are listed: your wife’s brother’s son is bhada, and a bhada’s wife is bhadabuhari.'
  },
  wife_brother_daughter_husband: {
    section: 'wife', chains: ['shrimati.Br.chhori.shriman'],
    speaker: 'm',
    relationLabel: 'Wife’s brother’s daughter’s husband',
    devanagari: 'भदेनीज्वाइँ', roman: 'bhadenijwain',
    address: [{ devanagari: 'ज्वाइँ', roman: 'jwain' }],
    reason: 'He is married to your wife’s bhadai, whom you call bhadai too, so he is bhadenijwain to both of you.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'No source lists this exact relation. It joins two that are listed: your wife’s brother’s daughter is bhadai or bhadeni, and her husband is bhadenijwain.'
  },
  wife_sister_son_wife: {
    section: 'wife', chains: ['shrimati.Si.chhora.shrimati'],
    speaker: 'm',
    relationLabel: 'Wife’s sister’s son’s wife',
    devanagari: 'बुहारी', roman: 'buhari',
    reason: 'Your wife’s sister’s son is like your own son, so his wife is your buhari.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'No source lists this exact relation. It joins two that are listed: your wife’s sister’s son is chhora, and a son’s wife is buhari.'
  },
  wife_sister_daughter_husband: {
    section: 'wife', chains: ['shrimati.Si.chhori.shriman'],
    speaker: 'm',
    relationLabel: 'Wife’s sister’s daughter’s husband',
    devanagari: 'ज्वाइँ', roman: 'jwain',
    reason: 'Your wife’s sister’s daughter is like your own daughter, so her husband is your jwain.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'No source lists this exact relation. It joins two that are listed: your wife’s sister’s daughter is chhori, and a daughter’s husband is jwain.'
  },

  // Husband’s side
  jethaju: {
    section: 'husband', chains: ['shriman.dai'],
    speaker: 'f',
    relationLabel: 'Husband’s elder brother',
    search: 'brother-in-law',
    devanagari: 'जेठाजु', roman: 'jethaju',
    address: [{ devanagari: 'दाइ', roman: 'dai' }],
    reason: 'Your husband’s elder brother is your jethaju, the senior match to dewar.',
    sources: [...ALL_SOURCES, 'academy', 'turner-1931', 'van-driem-2019', 'peace-corps', 'prasain-2007']
  },
  jethani: {
    section: 'husband', chains: ['shriman.dai.shrimati'],
    speaker: 'f',
    relationLabel: 'Husband’s elder brother’s wife',
    search: 'sister-in-law',
    devanagari: 'जेठानी', roman: 'jethani',
    address: [{ devanagari: 'दिदी', roman: 'didi' }],
    reason: 'Your husband’s elder brother’s wife is called jethani (the senior co-sister-in-law).',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'nepalansh', 'academy', 'van-driem-2019', 'peace-corps']
  },
  dewar: {
    section: 'husband', chains: ['shriman.bhai'],
    speaker: 'f',
    relationLabel: 'Husband’s younger brother',
    search: 'brother-in-law',
    devanagari: 'देवर', roman: 'dewar',
    address: [{ devanagari: 'बाबु', roman: 'babu' }, { devanagari: 'भाइ', roman: 'bhai' }],
    byName: true,
    reason: 'Your husband’s younger brother is your dewar, but you rarely say dewar straight to him.',
    sources: [...ALL_SOURCES, 'academy', 'van-driem-2019', 'peace-corps', 'prasain-2007']
  },
  deurani: {
    section: 'husband', chains: ['shriman.bhai.shrimati'],
    speaker: 'f',
    relationLabel: 'Husband’s younger brother’s wife',
    search: 'sister-in-law',
    devanagari: 'देउरानी', roman: 'deurani',
    address: [{ devanagari: 'बहिनी', roman: 'bahini' }],
    byName: true,
    variants: [{ devanagari: 'देवरानी', roman: 'dewarani', note: 'Omniglot' }],
    reason: 'Your husband’s younger brother’s wife is called deurani (the junior co-sister-in-law).',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'nepalansh', 'academy', 'van-driem-2019', 'peace-corps']
  },
  amaju: {
    section: 'husband', chains: ['shriman.didi'],
    speaker: 'f',
    relationLabel: 'Husband’s elder sister',
    search: 'sister-in-law',
    devanagari: 'आमाजू', roman: 'amaju',
    address: [{ devanagari: 'दिदी', roman: 'didi' }],
    reason: 'Your husband’s elder sister is your amaju, the senior match to nanda.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'academy', 'van-driem-2019', 'peace-corps']
  },
  amaju_husband: {
    section: 'husband', chains: ['shriman.didi.shriman'],
    speaker: 'f',
    relationLabel: 'Husband’s elder sister’s husband',
    search: 'brother-in-law',
    devanagari: 'आमाजूदाइ', roman: 'amaju-dai',
    address: [{ devanagari: 'दाइ', roman: 'dai' }, { devanagari: 'बुबा', roman: 'buba' }],
    reason: 'He is the husband of your amaju, and dai gives him the respect of an elder brother.',
    sources: ['omniglot', 'nepalgo', 'rana-2005', 'sinha-2012', 'van-driem-2019'],
    reviewStatus: 'disputed',
    reviewNote: 'Van Driem gives आमाजूदाइ (amaju dai) for describing him and दाइ (dai) to his face, and Rana also gives दाइ. Omniglot, Nepalgo and Sinha give बुबा or बुवा (buba, buwa). Ask in your own family.'
  },
  nanda: {
    section: 'husband', chains: ['shriman.bahini'],
    speaker: 'f',
    relationLabel: 'Husband’s younger sister',
    search: 'sister-in-law',
    devanagari: 'नन्द', roman: 'nanda',
    address: [{ devanagari: 'बहिनी', roman: 'bahini' }],
    byName: true,
    reason: 'Your husband’s younger sister is your nanda.',
    sources: [...ALL_SOURCES, 'academy', 'turner-1931', 'van-driem-2019', 'peace-corps']
  },
  nandebhai: {
    section: 'husband', chains: ['shriman.bahini.shriman'],
    speaker: 'f',
    relationLabel: 'Husband’s younger sister’s husband',
    search: 'brother-in-law',
    devanagari: 'नन्देभाइ', roman: 'nandebhai',
    address: [{ devanagari: 'भाइ', roman: 'bhai' }],
    variants: [
      { devanagari: 'नन्दे भाइ', roman: 'nande bhai', note: 'Omniglot' },
      { devanagari: 'नन्दभाइ', roman: 'nandabhai', note: 'Nepalgo' }
    ],
    reason: 'He is the husband of your nanda, and bhai places him as a younger brother.',
    sources: ['omniglot', 'nepalgo', 'rana-2005', 'sinha-2012', 'academy', 'van-driem-2019']
  },
  spouse_brother_son_f: {
    section: 'husband', chains: ['shriman.Br.chhora'],
    speaker: 'f',
    relationLabel: 'Husband’s brother’s son',
    search: 'nephew',
    devanagari: 'भतिजा', roman: 'bhatija',
    address: [{ devanagari: 'छोरा', roman: 'chhora' }],
    byName: true,
    variants: [
      { devanagari: 'भतिजो', roman: 'bhatijo' }
    ],
    reason: 'A woman shares her husband’s word for his brother’s son: the son of your jethaju or dewar is your bhatija.',
    sources: ['academy', 'van-driem-2019']
  },
  spouse_brother_daughter_f: {
    section: 'husband', chains: ['shriman.Br.chhori'],
    speaker: 'f',
    relationLabel: 'Husband’s brother’s daughter',
    search: 'niece',
    devanagari: 'भतिजी', roman: 'bhatiji',
    address: [{ devanagari: 'छोरी', roman: 'chhori' }],
    byName: true,
    reason: 'A woman shares her husband’s word for his brother’s daughter: the daughter of your jethaju or dewar is your bhatiji.',
    sources: ['academy', 'van-driem-2019']
  },
  spouse_sister_son_f: {
    section: 'husband', chains: ['shriman.Si.chhora'],
    speaker: 'f',
    relationLabel: 'Husband’s sister’s son',
    search: 'nephew bhanij',
    devanagari: 'भान्जा', roman: 'bhanja',
    variants: [{ devanagari: 'भाञ्जा', roman: 'bhanja' }],
    reason: 'Because your husband is his mama, you are his maiju and call him bhanja.',
    sources: ['gautam-2026', 'academy', 'van-driem-2019']
  },
  spouse_sister_daughter_f: {
    section: 'husband', chains: ['shriman.Si.chhori'],
    speaker: 'f',
    relationLabel: 'Husband’s sister’s daughter',
    search: 'niece',
    devanagari: 'भान्जी', roman: 'bhanji',
    variants: [{ devanagari: 'भाञ्जी', roman: 'bhanji' }],
    reason: 'Because your husband is her mama, you are her maiju and call her bhanji.',
    sources: ['gautam-2026', 'academy', 'van-driem-2019']
  },
  husband_brother_son_wife: {
    section: 'husband', chains: ['shriman.Br.chhora.shrimati'],
    speaker: 'f',
    relationLabel: 'Husband’s brother’s son’s wife',
    devanagari: 'भतिजाबुहारी', roman: 'bhatijabuhari',
    address: [{ devanagari: 'बुहारी', roman: 'buhari' }],
    reason: 'She is married to your husband’s bhatija, whom you call bhatija too, so she is bhatijabuhari to both of you.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'No source lists this exact relation. It joins two that are listed: your husband’s brother’s son is bhatija, and a bhatija’s wife is bhatijabuhari.'
  },
  husband_brother_daughter_husband: {
    section: 'husband', chains: ['shriman.Br.chhori.shriman'],
    speaker: 'f',
    relationLabel: 'Husband’s brother’s daughter’s husband',
    devanagari: 'भतिजीज्वाइँ', roman: 'bhatijijwain',
    address: [{ devanagari: 'ज्वाइँ', roman: 'jwain' }],
    reason: 'He is married to your husband’s bhatiji, whom you call bhatiji too, so he is bhatijijwain to both of you.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'No source lists this exact relation. It joins two that are listed: your husband’s brother’s daughter is bhatiji, and a bhatiji’s husband is bhatijijwain.'
  },
  husband_sister_son_wife: {
    section: 'husband', chains: ['shriman.Si.chhora.shrimati'],
    speaker: 'f',
    relationLabel: 'Husband’s sister’s son’s wife',
    devanagari: 'भान्जीबुहारी', roman: 'bhanjibuhari',
    address: [{ devanagari: 'बुहारी', roman: 'buhari' }],
    reason: 'She is married to your bhanja, so she is your bhanjibuhari and you are her maijusasu.',
    sources: ['academy'],
    reviewStatus: 'single-source',
    reviewNote: 'Only the Nepal Academy dictionary covers this. It says bhanja includes a husband’s sister’s son, and bhanjibuhari is a bhanja’s wife.'
  },
  husband_sister_daughter_husband: {
    section: 'husband', chains: ['shriman.Si.chhori.shriman'],
    speaker: 'f',
    relationLabel: 'Husband’s sister’s daughter’s husband',
    devanagari: 'भान्जीज्वाइँ', roman: 'bhanjijwain',
    address: [{ devanagari: 'ज्वाइँ', roman: 'jwain' }],
    reason: 'He is married to your bhanji, so he is your bhanjijwain and you are his maijusasu.',
    sources: ['academy'],
    reviewStatus: 'single-source',
    reviewNote: 'Only the Nepal Academy dictionary covers this. It says bhanji includes a husband’s sister’s daughter, and bhanjijwain is a bhanji’s husband.'
  },
  husband_brother_grandson: {
    section: 'husband', chains: ['shriman.Br.C.chhora'],
    speaker: 'f',
    relationLabel: 'Husband’s brother’s grandson',
    devanagari: 'नाति', roman: 'nati',
    reason: 'Your husband’s brother’s grandson is called nati, matching why he calls you jethihajurama or kanchhihajurama.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; inferred as the reciprocal of grandfather’s brother’s wife.'
  },
  husband_brother_granddaughter: {
    section: 'husband', chains: ['shriman.Br.C.chhori'],
    speaker: 'f',
    relationLabel: 'Husband’s brother’s granddaughter',
    devanagari: 'नातिनी', roman: 'natini',
    reason: 'Your husband’s brother’s granddaughter is called natini, matching why she calls you jethihajurama or kanchhihajurama.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; inferred as the reciprocal of grandfather’s brother’s wife.'
  }
} satisfies Record<string, Omit<Term, 'id'>>;

export type TermId = keyof typeof WORDS;

export const TERMS: readonly Term[] = Object.entries<Omit<Term, 'id'>>(WORDS).map(
  ([id, word]) => ({ id, ...word })
);
