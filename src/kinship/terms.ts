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
    sources: ALL_SOURCES
  },
  ama: {
    section: 'home', chains: ['ama'],
    relationLabel: 'Mother',
    search: 'mom mum',
    devanagari: 'आमा', roman: 'ama',
    variants: [{ devanagari: 'मुमा', roman: 'muma', note: 'Naatri' }],
    reason: 'Your mother is called ama across Nepali-speaking households.',
    sources: ALL_SOURCES
  },
  dai: {
    section: 'home', chains: ['dai'],
    relationLabel: 'Elder brother',
    devanagari: 'दाइ', roman: 'dai',
    variants: [{ devanagari: 'दाजु', roman: 'daju', note: 'formal' }],
    reason: 'Nepali splits brothers by age, so a brother older than you is called dai or daju.',
    sources: ALL_SOURCES
  },
  bhai: {
    section: 'home', chains: ['bhai'],
    relationLabel: 'Younger brother',
    devanagari: 'भाइ', roman: 'bhai',
    reason: 'Nepali splits brothers by age, so a brother younger than you is called bhai.',
    sources: ALL_SOURCES
  },
  didi: {
    section: 'home', chains: ['didi'],
    relationLabel: 'Elder sister',
    devanagari: 'दिदी', roman: 'didi',
    reason: 'Nepali splits sisters by age, so a sister older than you is called didi.',
    sources: ALL_SOURCES
  },
  bahini: {
    section: 'home', chains: ['bahini'],
    relationLabel: 'Younger sister',
    devanagari: 'बहिनी', roman: 'bahini',
    reason: 'Nepali splits sisters by age, so a sister younger than you is called bahini.',
    sources: ALL_SOURCES
  },
  shriman: {
    section: 'home', chains: ['shriman'],
    speaker: 'f',
    relationLabel: 'Husband',
    devanagari: 'श्रीमान्', roman: 'shriman',
    variants: [
      { devanagari: 'पति', roman: 'pati', note: 'formal' },
      { devanagari: 'लोग्ने', roman: 'logne', note: 'colloquial, Omniglot' },
      { devanagari: 'बुढा', roman: 'budha', note: 'Nepalgo' }
    ],
    reason: 'Shriman is the standard polite Nepali word for your husband.',
    sources: ['bamsawali', 'nepalgo', 'naatri-blog', 'nepalansh']
  },
  shrimati: {
    section: 'home', chains: ['shrimati'],
    speaker: 'm',
    relationLabel: 'Wife',
    devanagari: 'श्रीमती', roman: 'shrimati',
    variants: [
      { devanagari: 'पत्नी', roman: 'patni', note: 'formal' },
      { devanagari: 'स्वास्नी', roman: 'swasni', note: 'colloquial, Omniglot' },
      { devanagari: 'बुढी', roman: 'budhi', note: 'Nepalgo' }
    ],
    reason: 'Shrimati is the standard polite Nepali word for your wife.',
    sources: ['bamsawali', 'nepalgo', 'naatri-blog', 'nepalansh']
  },
  chhora: {
    section: 'home', chains: ['chhora'],
    relationLabel: 'Son',
    devanagari: 'छोरा', roman: 'chhora',
    reason: 'Your son is called chhora in Nepali.',
    sources: ALL_SOURCES
  },
  chhori: {
    section: 'home', chains: ['chhori'],
    relationLabel: 'Daughter',
    devanagari: 'छोरी', roman: 'chhori',
    reason: 'Your daughter is called chhori in Nepali.',
    sources: ALL_SOURCES
  },

  // Grandparents
  hajurbuba: {
    section: 'grandparents', chains: ['P.buba'],
    relationLabel: 'Grandfather',
    search: 'grandpa',
    devanagari: 'हजुरबुबा', roman: 'hajurbuba',
    variants: [
      { devanagari: 'हजुरबुवा', roman: 'hajurbuwa' },
      { devanagari: 'बाजे', roman: 'baje', note: 'everyday hill usage' }
    ],
    reason: 'Nepali uses the same word hajurbuba for both your paternal and maternal grandfather.',
    sources: ALL_SOURCES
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
    sources: ALL_SOURCES
  },
  thulohajurbuba: {
    section: 'grandparents', chains: ['P.buba.dai'],
    relationLabel: 'Grandfather’s elder brother',
    devanagari: 'ठूलोहजुरबुबा', roman: 'thulohajurbuba',
    reason: 'Your grandfather’s elder brother is called thulohajurbuba, literally “big grandfather”.',
    sources: ['bamsawali'],
    reviewStatus: 'single-source',
    reviewNote: 'Only Bamsawali lists grandfather’s elder brother among our saved references.'
  },
  jethihajurama: {
    section: 'grandparents', chains: ['P.buba.dai.shrimati'],
    relationLabel: 'Grandfather’s elder brother’s wife',
    devanagari: 'जेठीहजुरआमा', roman: 'jethihajurama',
    reason: 'The wife of your grandfather’s elder brother is called jethihajurama.',
    sources: ['bamsawali'],
    reviewStatus: 'single-source',
    reviewNote: 'Only Bamsawali lists grandfather’s elder brother’s wife among our saved references.'
  },
  kanchhahajurbuba: {
    section: 'grandparents', chains: ['P.buba.bhai'],
    relationLabel: 'Grandfather’s younger brother',
    devanagari: 'कान्छाहजुरबुबा', roman: 'kanchhahajurbuba',
    reason: 'Your grandfather’s younger brother is called kanchhahajurbuba.',
    sources: ['bamsawali'],
    reviewStatus: 'single-source',
    reviewNote: 'Only Bamsawali lists grandfather’s younger brother among our saved references.'
  },
  kanchhihajurama: {
    section: 'grandparents', chains: ['P.buba.bhai.shrimati'],
    relationLabel: 'Grandfather’s younger brother’s wife',
    devanagari: 'कान्छीहजुरआमा', roman: 'kanchhihajurama',
    reason: 'The wife of your grandfather’s younger brother is called kanchhihajurama.',
    sources: ['bamsawali'],
    reviewStatus: 'single-source',
    reviewNote: 'Only Bamsawali lists grandfather’s younger brother’s wife among our saved references.'
  },
  jijububa: {
    section: 'grandparents', chains: ['P.P.buba'],
    relationLabel: 'Great-grandfather',
    devanagari: 'जिजुबुबा', roman: 'jijububa',
    reason: 'A grandparent’s father on either side is called jijububa.',
    sources: ['bamsawali', 'naatri-blog']
  },
  jijuama: {
    section: 'grandparents', chains: ['P.P.ama'],
    relationLabel: 'Great-grandmother',
    devanagari: 'जिजुआमा', roman: 'jijuama',
    reason: 'A grandparent’s mother on either side is called jijuama.',
    sources: ['bamsawali', 'naatri-blog']
  },

  // Father’s side
  thulobuba_paternal: {
    section: 'father', chains: ['buba.dai'],
    relationLabel: 'Father’s elder brother',
    search: 'uncle',
    devanagari: 'ठूलोबुबा', roman: 'thulobuba',
    variants: [
      { devanagari: 'ठूलोबुवा', roman: 'thulobuwa' },
      { devanagari: 'ठुलाबा', roman: 'thulaba', note: 'Omniglot' },
      { devanagari: 'बडाबुबा', roman: 'badabuba', note: 'Eastern Nepal' },
      { devanagari: 'जेठाबुबा', roman: 'jethabuba', note: 'by birth order' }
    ],
    reason: 'Your father’s elder brother holds a senior father role, so Nepali calls him thulobuba (“big father”).',
    sources: ALL_SOURCES
  },
  thuliama_paternal: {
    section: 'father', chains: ['buba.dai.shrimati'],
    relationLabel: 'Father’s elder brother’s wife',
    search: 'aunt aunty',
    devanagari: 'ठूलीआमा', roman: 'thuliama',
    variants: [
      { devanagari: 'ठुलीमा', roman: 'thulima', note: 'Omniglot' },
      { devanagari: 'बडीआमा', roman: 'badiama', note: 'Eastern Nepal' },
      { devanagari: 'जेठीआमा', roman: 'jethiama', note: 'by birth order' }
    ],
    reason: 'Because she is married to your father’s elder brother (thulobuba), she is called thuliama (“big mother”).',
    sources: ALL_SOURCES
  },
  kaka: {
    section: 'father', chains: ['buba.bhai'],
    relationLabel: 'Father’s younger brother',
    search: 'uncle',
    devanagari: 'काका', roman: 'kaka',
    variants: [{ devanagari: 'कान्छाबुबा', roman: 'kanchhabuba', note: 'by birth order' }],
    reason: 'Your father’s younger brother is called kaka to distinguish him from your father’s elder brother.',
    sources: ALL_SOURCES
  },
  kaki: {
    section: 'father', chains: ['buba.bhai.shrimati'],
    relationLabel: 'Father’s younger brother’s wife',
    search: 'aunt aunty',
    devanagari: 'काकी', roman: 'kaki',
    variants: [{ devanagari: 'कान्छीआमा', roman: 'kanchhiama', note: 'by birth order' }],
    reason: 'Your kaka’s wife takes the matching feminine word kaki.',
    sources: ALL_SOURCES
  },
  phupu: {
    section: 'father', chains: ['buba.Si'],
    relationLabel: 'Father’s sister',
    search: 'aunt aunty',
    devanagari: 'फुपू', roman: 'phupu',
    reason: 'Your father’s sister is always called phupu, whether she is older or younger than your father.',
    sources: ALL_SOURCES
  },
  phupaju: {
    section: 'father', chains: ['buba.Si.shriman'],
    relationLabel: 'Father’s sister’s husband',
    search: 'uncle',
    devanagari: 'फुपाजु', roman: 'phupaju',
    variants: [{ devanagari: 'फुपा', roman: 'phupa', note: 'Nepalgo' }],
    reason: 'Your phupu’s husband is called phupaju, adding the respectful -ju ending.',
    sources: ALL_SOURCES
  },

  // Mother’s side
  mama: {
    section: 'mother', chains: ['ama.Br'],
    relationLabel: 'Mother’s brother',
    search: 'uncle',
    devanagari: 'मामा', roman: 'mama',
    reason: 'Your mother’s brother is always called mama, whether he is older or younger than your mother.',
    sources: ALL_SOURCES
  },
  maiju: {
    section: 'mother', chains: ['ama.Br.shrimati'],
    relationLabel: 'Mother’s brother’s wife',
    search: 'aunt aunty',
    devanagari: 'माइजू', roman: 'maiju',
    variants: [{ devanagari: 'मामी', roman: 'mami', note: 'Bamsawali' }],
    reason: 'Your mama’s wife is called maiju on the maternal side.',
    sources: ALL_SOURCES
  },
  thuliama_maternal: {
    section: 'mother', chains: ['ama.didi'],
    relationLabel: 'Mother’s elder sister',
    search: 'aunt aunty',
    devanagari: 'ठूलीआमा', roman: 'thuliama',
    variants: [
      { devanagari: 'ठूलीमा', roman: 'thulima' },
      { devanagari: 'बडीआमा', roman: 'badiama', note: 'Eastern Nepal' }
    ],
    reason: 'Nepali treats your mother’s elder sister like a senior mother, so she is called thuliama (“big mother”).',
    sources: ['bamsawali', 'nepalgo', 'naatri-blog', 'nepalansh'],
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali, Nepalgo, Naatri, and Nepalansh split mother’s elder sister as ठूलीआमा (thuliama), while Omniglot gives सानीमा (sanima) for any mother’s sister.'
  },
  thulobuba_maternal: {
    section: 'mother', chains: ['ama.didi.shriman'],
    relationLabel: 'Mother’s elder sister’s husband',
    search: 'uncle',
    devanagari: 'ठूलोबुबा', roman: 'thulobuba',
    variants: [
      { devanagari: 'ठूलोबुवा', roman: 'thulobuwa' },
      { devanagari: 'बडाबुबा', roman: 'badabuba', note: 'Eastern Nepal' }
    ],
    reason: 'Because your mother’s elder sister is called thuliama (“big mother”), her husband steps into the matching role of thulobuba (“big father”).',
    sources: ['bamsawali', 'nepalgo', 'naatri-blog'],
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali, Nepalgo, and Naatri give ठूलोबुबा/ठुलो बुवा for mother’s elder sister’s husband, while Omniglot gives सानाबा (sanaba) without splitting by age.'
  },
  saniama: {
    section: 'mother', chains: ['ama.bahini'],
    relationLabel: 'Mother’s younger sister',
    search: 'aunt aunty',
    devanagari: 'सानीआमा', roman: 'saniama',
    variants: [
      { devanagari: 'सानीमा', roman: 'sanima', note: 'Omniglot, Nepalansh' },
      { devanagari: 'छ्यामा', roman: 'chhyama', note: 'Nepalgo' }
    ],
    reason: 'Nepali treats your mother’s younger sister like a younger mother, so she is called saniama, sanima, or chhyama.',
    sources: ALL_SOURCES
  },
  sanobuba: {
    section: 'mother', chains: ['ama.bahini.shriman'],
    relationLabel: 'Mother’s younger sister’s husband',
    search: 'uncle',
    devanagari: 'सानोबुबा', roman: 'sanobuba',
    variants: [
      { devanagari: 'सानाबा', roman: 'sanaba', note: 'Omniglot' },
      { devanagari: 'बुवा', roman: 'buwa', note: 'Nepalgo' }
    ],
    reason: 'Because your mother’s younger sister is called saniama (“little mother”), her husband is called sanobuba (“little father”).',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog'],
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali and Naatri give सानोबुबा (sanobuba), Omniglot gives सानाबा (sanaba), and Nepalgo gives बुवा (buwa).'
  },

  // Siblings’ families
  bhauju: {
    section: 'siblings', chains: ['dai.shrimati'],
    relationLabel: 'Elder brother’s wife',
    search: 'sister-in-law',
    devanagari: 'भाउजू', roman: 'bhauju',
    reason: 'An elder brother’s wife receives the respectful sister-in-law title bhauju.',
    sources: ALL_SOURCES
  },
  bhaibuhari: {
    section: 'siblings', chains: ['bhai.shrimati'],
    relationLabel: 'Younger brother’s wife',
    search: 'sister-in-law',
    devanagari: 'बुहारी', roman: 'buhari',
    variants: [{ devanagari: 'भाइबुहारी', roman: 'bhaibuhari', note: 'Bamsawali' }],
    reason: 'Nepali places a younger brother’s wife in the same junior in-law role as a son’s wife, so she is called buhari or bhaibuhari.',
    sources: ['bamsawali', 'omniglot', 'naatri-blog'],
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali, Omniglot, and Naatri split younger brother’s wife as बुहारी/भाइबुहारी, while Nepalgo lists भाउजू (bhauju) for any brother’s wife.'
  },
  bhinaju: {
    section: 'siblings', chains: ['didi.shriman'],
    relationLabel: 'Elder sister’s husband',
    search: 'brother-in-law',
    devanagari: 'भिनाजु', roman: 'bhinaju',
    reason: 'An elder sister’s husband receives the respectful brother-in-law title bhinaju.',
    sources: ALL_SOURCES
  },
  bahinijwain: {
    section: 'siblings', chains: ['bahini.shriman'],
    relationLabel: 'Younger sister’s husband',
    search: 'brother-in-law',
    devanagari: 'ज्वाइँ', roman: 'jwain',
    variants: [
      { devanagari: 'बहिनीज्वाइँ', roman: 'bahinijwain', note: 'Bamsawali' },
      { devanagari: 'जुवाइँ', roman: 'juwain', note: 'Omniglot' }
    ],
    reason: 'Nepali places a younger sister’s husband in the same junior in-law role as a daughter’s husband, so he is called jwain or bahinijwain.',
    sources: ['bamsawali', 'omniglot', 'naatri-blog'],
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali, Omniglot, and Naatri split younger sister’s husband as ज्वाइँ/बहिनीज्वाइँ, while Nepalgo and Nepalansh list भिनाजु (bhinaju) for any sister’s husband.'
  },
  bhatija: {
    section: 'siblings', chains: ['Br.chhora'],
    speaker: 'm',
    relationLabel: 'Brother’s son',
    search: 'nephew',
    devanagari: 'भतिजा', roman: 'bhatija',
    variants: [{ devanagari: 'भतिजो', roman: 'bhatijo', note: 'Omniglot, Nepalgo, Nepalansh' }],
    reason: 'When a man speaks, his brother’s son is his bhatija (while a woman uses bhada).',
    sources: ALL_SOURCES
  },
  bhatiji: {
    section: 'siblings', chains: ['Br.chhori'],
    speaker: 'm',
    relationLabel: 'Brother’s daughter',
    search: 'niece',
    devanagari: 'भतिजी', roman: 'bhatiji',
    reason: 'When a man speaks, his brother’s daughter is his bhatiji (while a woman uses bhadai).',
    sources: ALL_SOURCES
  },
  bhanja: {
    section: 'siblings', chains: ['Si.chhora'],
    speaker: 'm',
    relationLabel: 'Sister’s son',
    search: 'nephew',
    devanagari: 'भान्जा', roman: 'bhanja',
    variants: [
      { devanagari: 'भान्जो', roman: 'bhanjo', note: 'Omniglot' },
      { devanagari: 'भाञ्जा', roman: 'bhanja', note: 'Naatri, Nepalansh' }
    ],
    reason: 'When a man speaks, his sister’s son is his bhanja, the mirror image of mama.',
    sources: ALL_SOURCES
  },
  bhanji: {
    section: 'siblings', chains: ['Si.chhori'],
    speaker: 'm',
    relationLabel: 'Sister’s daughter',
    search: 'niece',
    devanagari: 'भान्जी', roman: 'bhanji',
    variants: [{ devanagari: 'भाञ्जी', roman: 'bhanji', note: 'Naatri, Nepalansh' }],
    reason: 'When a man speaks, his sister’s daughter is his bhanji, the mirror image of mama.',
    sources: ALL_SOURCES
  },
  bhada: {
    section: 'siblings', chains: ['Br.chhora'],
    speaker: 'f',
    relationLabel: 'Brother’s son',
    search: 'nephew',
    devanagari: 'भदा', roman: 'bhada',
    variants: [{ devanagari: 'भदाहा', roman: 'bhadaha', note: 'Nepalgo' }],
    reason: 'When a woman speaks, her brother’s son is called bhada (or bhadaha), distinct from a man’s bhatija.',
    sources: ['bamsawali', 'nepalgo'],
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali gives भदा (bhada) and Nepalgo gives भदाहा (bhadaha), while Omniglot, Naatri, and Nepalansh list only भतिजा/भतिजो without a speaker split.'
  },
  bhadai: {
    section: 'siblings', chains: ['Br.chhori'],
    speaker: 'f',
    relationLabel: 'Brother’s daughter',
    search: 'niece',
    devanagari: 'भदै', roman: 'bhadai',
    variants: [{ devanagari: 'भदैनी', roman: 'bhadaini', note: 'Nepalgo' }],
    reason: 'When a woman speaks, her brother’s daughter is called bhadai (or bhadaini), distinct from a man’s bhatiji.',
    sources: ['bamsawali', 'nepalgo'],
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali gives भदै (bhadai) and Nepalgo gives भदै(नी) (bhadai/bhadaini), while Omniglot, Naatri, and Nepalansh list only भतिजी without a speaker split.'
  },
  sister_chhora_f: {
    section: 'siblings', chains: ['Si.chhora'],
    speaker: 'f',
    relationLabel: 'Sister’s son',
    search: 'nephew',
    devanagari: 'छोरा', roman: 'chhora',
    reason: 'A woman calls her sister’s son chhora, just like her own son, matching why he calls her thuliama or saniama.',
    sources: ['bamsawali', 'nepalgo'],
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali and Nepalgo specify छोरा (chhora) for a woman’s sister’s son, while Omniglot, Naatri, and Nepalansh list भान्जा without a speaker split.'
  },
  sister_chhori_f: {
    section: 'siblings', chains: ['Si.chhori'],
    speaker: 'f',
    relationLabel: 'Sister’s daughter',
    search: 'niece',
    devanagari: 'छोरी', roman: 'chhori',
    reason: 'A woman calls her sister’s daughter chhori, just like her own daughter, matching why she calls her thuliama or saniama.',
    sources: ['bamsawali', 'nepalgo'],
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali and Nepalgo specify छोरी (chhori) for a woman’s sister’s daughter, while Omniglot, Naatri, and Nepalansh list भान्जी without a speaker split.'
  },
  sibling_grandson: {
    section: 'siblings', chains: ['Br.C.chhora'],
    speaker: 'm',
    relationLabel: 'Brother’s grandson',
    devanagari: 'नाति', roman: 'nati',
    reason: 'Your brother’s grandson is called nati, matching why he calls you thulohajurbuba or kanchhahajurbuba.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; inferred as the reciprocal of grandfather’s brother.'
  },
  sibling_granddaughter: {
    section: 'siblings', chains: ['Br.C.chhori'],
    speaker: 'm',
    relationLabel: 'Brother’s granddaughter',
    devanagari: 'नातिनी', roman: 'natini',
    reason: 'Your brother’s granddaughter is called natini, matching why she calls you thulohajurbuba or kanchhahajurbuba.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; inferred as the reciprocal of grandfather’s brother.'
  },
  solti: {
    section: 'siblings', chains: ['Br.shrimati.Br', 'Si.shriman.Br'],
    relationLabel: 'Sibling’s spouse’s brother',
    devanagari: 'सोल्टी', roman: 'solti',
    variants: [{ devanagari: 'सोल्टा', roman: 'solta', note: 'Nepalgo' }],
    reason: 'Nepalgo lists solti as a two-way in-law peer term for a sibling’s spouse’s brother.',
    sources: ['nepalgo'],
    reviewStatus: 'single-source',
    reviewNote: 'Only Nepalgo documents सोल्टी (solti) among our saved references; originally brother’s wife’s brother, often used broadly for any sibling’s spouse’s brother.'
  },
  soltini: {
    section: 'siblings', chains: ['Br.shrimati.Si', 'Si.shriman.Si'],
    relationLabel: 'Sibling’s spouse’s sister',
    devanagari: 'सोल्टिनी', roman: 'soltini',
    variants: [{ devanagari: 'सोल्टिना', roman: 'soltina', note: 'Nepalgo' }],
    reason: 'Nepalgo lists soltini as a two-way in-law peer term for a sibling’s spouse’s sister.',
    sources: ['nepalgo'],
    reviewStatus: 'single-source',
    reviewNote: 'Only Nepalgo documents सोल्टिनी (soltini) among our saved references; check whether your family uses it on both sides.'
  },

  // Children’s families
  buhari: {
    section: 'grandchildren', chains: ['chhora.shrimati'],
    relationLabel: 'Son’s wife',
    search: 'daughter-in-law',
    devanagari: 'बुहारी', roman: 'buhari',
    reason: 'Your son’s wife is called buhari in Nepali.',
    sources: ALL_SOURCES
  },
  jwain: {
    section: 'grandchildren', chains: ['chhori.shriman'],
    relationLabel: 'Daughter’s husband',
    search: 'son-in-law',
    devanagari: 'ज्वाइँ', roman: 'jwain',
    variants: [{ devanagari: 'जुवाइँ', roman: 'juwain', note: 'Omniglot' }],
    reason: 'Your daughter’s husband is called jwain in Nepali.',
    sources: ALL_SOURCES
  },
  samdhi: {
    section: 'grandchildren', chains: ['chhora.shrimati.buba', 'chhori.shriman.buba'],
    relationLabel: 'Child’s father-in-law',
    devanagari: 'सम्धी', roman: 'samdhi',
    reason: 'The father of your son’s wife or daughter’s husband is your samdhi.',
    sources: ['bamsawali', 'nepalansh']
  },
  samdhini: {
    section: 'grandchildren', chains: ['chhora.shrimati.ama', 'chhori.shriman.ama'],
    relationLabel: 'Child’s mother-in-law',
    devanagari: 'सम्धिनी', roman: 'samdhini',
    reason: 'The mother of your son’s wife or daughter’s husband is your samdhini.',
    sources: ['bamsawali', 'nepalansh']
  },
  nati: {
    section: 'grandchildren', chains: ['C.chhora'],
    relationLabel: 'Grandson',
    devanagari: 'नाति', roman: 'nati',
    reason: 'Nepali uses nati for a grandson through either a son or a daughter.',
    sources: ALL_SOURCES
  },
  natini: {
    section: 'grandchildren', chains: ['C.chhori'],
    relationLabel: 'Granddaughter',
    devanagari: 'नातिनी', roman: 'natini',
    reason: 'Nepali uses natini for a granddaughter through either a son or a daughter.',
    sources: ALL_SOURCES
  },
  natibuhari: {
    section: 'grandchildren', chains: ['C.chhora.shrimati'],
    relationLabel: 'Grandson’s wife',
    devanagari: 'नातिबुहारी', roman: 'natibuhari',
    reason: 'Your grandson’s wife combines nati (grandson) and buhari (daughter-in-law).',
    sources: ['bamsawali'],
    reviewStatus: 'single-source',
    reviewNote: 'Only Bamsawali lists natibuhari among our saved references.'
  },
  natijwain: {
    section: 'grandchildren', chains: ['C.chhori.shriman'],
    relationLabel: 'Granddaughter’s husband',
    devanagari: 'नातिज्वाइँ', roman: 'natijwain',
    reason: 'Your granddaughter’s husband combines nati (grandchild) and jwain (son-in-law).',
    sources: ['bamsawali'],
    reviewStatus: 'single-source',
    reviewNote: 'Only Bamsawali lists natijwain among our saved references.'
  },
  panati: {
    section: 'grandchildren', chains: ['C.C.chhora'],
    relationLabel: 'Great-grandson',
    devanagari: 'पनाति', roman: 'panati',
    variants: [{ devanagari: 'जिजुनाति', roman: 'jijunati', note: 'Naatri' }],
    reason: 'A grandchild’s son is called panati in Bamsawali’s generation order.',
    sources: ['bamsawali', 'naatri-blog'],
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali lists पनाति (panati) for great-grandson, while Naatri lists जिजुनाति (jijunati) and places पनाति one generation lower.'
  },
  panatini: {
    section: 'grandchildren', chains: ['C.C.chhori'],
    relationLabel: 'Great-granddaughter',
    devanagari: 'पनातिनी', roman: 'panatini',
    variants: [{ devanagari: 'जिजुनातिनी', roman: 'jijunatini', note: 'Naatri' }],
    reason: 'A grandchild’s daughter is called panatini, the feminine form of panati.',
    sources: ['bamsawali', 'naatri-blog'],
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali lists पनातिनी (panatini) for great-granddaughter, while Naatri lists जिजुनातिनी (jijunatini) and places पनातिनी one generation lower.'
  },

  // Husband’s or wife’s parents
  sasura: {
    section: 'spouse', chains: ['Sp.buba'],
    relationLabel: 'Father-in-law',
    devanagari: 'ससुरा', roman: 'sasura',
    variants: [{ devanagari: 'ससुरो', roman: 'sasuro', note: 'Omniglot' }],
    reason: 'Your spouse’s father is your sasura whether you are a man or a woman.',
    sources: ALL_SOURCES
  },
  sasu: {
    section: 'spouse', chains: ['Sp.ama'],
    relationLabel: 'Mother-in-law',
    devanagari: 'सासू', roman: 'sasu',
    reason: 'Your spouse’s mother is your sasu whether you are a man or a woman.',
    sources: ALL_SOURCES
  },
  spouse_hajurbuba: {
    section: 'spouse', chains: ['Sp.P.buba'],
    relationLabel: 'Spouse’s grandfather',
    search: 'grandpa',
    devanagari: 'हजुरबुबा', roman: 'hajurbuba',
    variants: [{ devanagari: 'बाजे', roman: 'baje' }],
    reason: 'You call your spouse’s grandfather hajurbuba, matching how they call you natibuhari or natijwain.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; inferred as the reciprocal of natibuhari/natijwain.'
  },
  spouse_hajurama: {
    section: 'spouse', chains: ['Sp.P.ama'],
    relationLabel: 'Spouse’s grandmother',
    search: 'grandma',
    devanagari: 'हजुरआमा', roman: 'hajurama',
    variants: [{ devanagari: 'बज्यै', roman: 'bajyai' }],
    reason: 'You call your spouse’s grandmother hajurama, matching how they call you natibuhari or natijwain.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; inferred as the reciprocal of natibuhari/natijwain.'
  },

  // Wife’s side
  jethan: {
    section: 'wife', chains: ['shrimati.dai'],
    speaker: 'm',
    relationLabel: 'Wife’s elder brother',
    search: 'brother-in-law',
    devanagari: 'जेठान', roman: 'jethan',
    reason: 'A man calls his wife’s elder brother jethan to show seniority over sala.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog']
  },
  jethan_didi: {
    section: 'wife', chains: ['shrimati.dai.shrimati'],
    speaker: 'm',
    relationLabel: 'Wife’s elder brother’s wife',
    search: 'sister-in-law',
    devanagari: 'जेठान दिदी', roman: 'jethan didi',
    reason: 'Your wife’s elder brother’s wife is listed as jethan didi in Omniglot and Nepalgo.',
    sources: ['omniglot', 'nepalgo'],
    reviewStatus: 'single-source',
    reviewNote: 'Listed in Omniglot and Nepalgo, omitted by Bamsawali and Naatri; confirm with a Nepali speaker.'
  },
  sala: {
    section: 'wife', chains: ['shrimati.bhai'],
    speaker: 'm',
    relationLabel: 'Wife’s younger brother',
    search: 'brother-in-law',
    devanagari: 'साला', roman: 'sala',
    variants: [{ devanagari: 'सालो', roman: 'salo', note: 'Omniglot, Nepalgo' }],
    reason: 'A man calls his wife’s younger brother sala (or salo).',
    sources: ALL_SOURCES
  },
  sala_wife: {
    section: 'wife', chains: ['shrimati.bhai.shrimati'],
    speaker: 'm',
    relationLabel: 'Wife’s younger brother’s wife',
    search: 'sister-in-law',
    devanagari: 'बहिनी', roman: 'bahini',
    reason: 'Omniglot and Nepalgo both list bahini for a wife’s younger brother’s wife.',
    sources: ['omniglot', 'nepalgo'],
    reviewStatus: 'single-source',
    reviewNote: 'Omniglot and Nepalgo list बहिनी (bahini), while Bamsawali and Naatri omit this relation; ask a Nepali speaker.'
  },
  jethisasu: {
    section: 'wife', chains: ['shrimati.didi'],
    speaker: 'm',
    relationLabel: 'Wife’s elder sister',
    search: 'sister-in-law',
    devanagari: 'जेठीसासू', roman: 'jethisasu',
    variants: [
      { devanagari: 'दिदी', roman: 'didi', note: 'Nepalgo' },
      { devanagari: 'ठूली साली', roman: 'thuli sali', note: 'Naatri' }
    ],
    reason: 'Because she is older than your wife, Bamsawali and Omniglot give her the senior title jethisasu, while Nepalgo uses didi.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog'],
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali and Omniglot give जेठीसासू (jethisasu), Nepalgo gives दिदी (didi), and Naatri gives ठूली साली (thuli sali).'
  },
  sadhu_dai: {
    section: 'wife', chains: ['shrimati.didi.shriman'],
    speaker: 'm',
    relationLabel: 'Wife’s elder sister’s husband',
    search: 'brother-in-law',
    devanagari: 'साढुदाइ', roman: 'sadhu-dai',
    variants: [
      { devanagari: 'साढु', roman: 'sadhu', note: 'Bamsawali' },
      { devanagari: 'दाइ', roman: 'dai', note: 'Nepalgo' }
    ],
    reason: 'Husbands of two sisters are sadhu to each other, with -dai for the elder sister’s husband.',
    sources: ['bamsawali', 'omniglot', 'nepalgo'],
    reviewStatus: 'disputed',
    reviewNote: 'Omniglot and Bamsawali give साढु दाइ (sadhu-dai), while Nepalgo lists दाइ (dai).'
  },
  sali: {
    section: 'wife', chains: ['shrimati.bahini'],
    speaker: 'm',
    relationLabel: 'Wife’s younger sister',
    search: 'sister-in-law',
    devanagari: 'साली', roman: 'sali',
    reason: 'A man calls his wife’s younger sister sali.',
    sources: ALL_SOURCES
  },
  sadhu_bhai: {
    section: 'wife', chains: ['shrimati.bahini.shriman'],
    speaker: 'm',
    relationLabel: 'Wife’s younger sister’s husband',
    search: 'brother-in-law',
    devanagari: 'साढुभाइ', roman: 'sadhu-bhai',
    variants: [{ devanagari: 'साढु', roman: 'sadhu', note: 'Bamsawali' }],
    reason: 'Husbands of two sisters are sadhu to each other, with -bhai for the younger sister’s husband.',
    sources: ['bamsawali', 'omniglot', 'nepalgo']
  },
  spouse_brother_son_m: {
    section: 'wife', chains: ['shrimati.Br.chhora'],
    speaker: 'm',
    relationLabel: 'Wife’s brother’s son',
    search: 'nephew',
    devanagari: 'भदा', roman: 'bhada',
    variants: [{ devanagari: 'भदाहा', roman: 'bhadaha' }],
    reason: 'Because your wife is his phupu and calls him bhada, you are his phupaju and use the same term.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; check whether phupaju says भदा (bhada) or भतिजा (bhatija) in your family.'
  },
  spouse_brother_daughter_m: {
    section: 'wife', chains: ['shrimati.Br.chhori'],
    speaker: 'm',
    relationLabel: 'Wife’s brother’s daughter',
    search: 'niece',
    devanagari: 'भदै', roman: 'bhadai',
    variants: [{ devanagari: 'भदैनी', roman: 'bhadaini' }],
    reason: 'Because your wife is her phupu and calls her bhadai, you are her phupaju and use the same term.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; check whether phupaju says भदै (bhadai) or भतिजी (bhatiji) in your family.'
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

  // Husband’s side
  jethaju: {
    section: 'husband', chains: ['shriman.dai'],
    speaker: 'f',
    relationLabel: 'Husband’s elder brother',
    search: 'brother-in-law',
    devanagari: 'जेठाजु', roman: 'jethaju',
    reason: 'A woman calls her husband’s elder brother jethaju, marking seniority over dewar.',
    sources: ALL_SOURCES
  },
  jethani: {
    section: 'husband', chains: ['shriman.dai.shrimati'],
    speaker: 'f',
    relationLabel: 'Husband’s elder brother’s wife',
    search: 'sister-in-law',
    devanagari: 'जेठानी', roman: 'jethani',
    reason: 'Your husband’s elder brother’s wife is called jethani (the senior co-sister-in-law).',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'nepalansh']
  },
  dewar: {
    section: 'husband', chains: ['shriman.bhai'],
    speaker: 'f',
    relationLabel: 'Husband’s younger brother',
    search: 'brother-in-law',
    devanagari: 'देवर', roman: 'dewar',
    reason: 'A woman calls her husband’s younger brother dewar.',
    sources: ALL_SOURCES
  },
  deurani: {
    section: 'husband', chains: ['shriman.bhai.shrimati'],
    speaker: 'f',
    relationLabel: 'Husband’s younger brother’s wife',
    search: 'sister-in-law',
    devanagari: 'देउरानी', roman: 'deurani',
    variants: [{ devanagari: 'देवरानी', roman: 'dewarani', note: 'Omniglot' }],
    reason: 'Your husband’s younger brother’s wife is called deurani (the junior co-sister-in-law).',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'nepalansh']
  },
  amaju: {
    section: 'husband', chains: ['shriman.didi'],
    speaker: 'f',
    relationLabel: 'Husband’s elder sister',
    search: 'sister-in-law',
    devanagari: 'आमाजू', roman: 'amaju',
    reason: 'A woman calls her husband’s elder sister amaju, marking respect above a younger nanda.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog']
  },
  amaju_husband: {
    section: 'husband', chains: ['shriman.didi.shriman'],
    speaker: 'f',
    relationLabel: 'Husband’s elder sister’s husband',
    search: 'brother-in-law',
    devanagari: 'बुबा', roman: 'buba',
    variants: [{ devanagari: 'बुवा', roman: 'buwa', note: 'Nepalgo' }],
    reason: 'Omniglot and Nepalgo both list buba/buwa for a husband’s elder sister’s husband, though household usage should be checked with relatives.',
    sources: ['omniglot', 'nepalgo'],
    reviewStatus: 'disputed',
    reviewNote: 'Omniglot gives बुबा (buba) and Nepalgo gives बुवा (buwa), while Bamsawali, Naatri, and Nepalansh omit this relation; needs a Nepali speaker’s check.'
  },
  nanda: {
    section: 'husband', chains: ['shriman.bahini'],
    speaker: 'f',
    relationLabel: 'Husband’s younger sister',
    search: 'sister-in-law',
    devanagari: 'नन्द', roman: 'nanda',
    reason: 'A woman calls her husband’s younger sister nanda.',
    sources: ALL_SOURCES
  },
  nandebhai: {
    section: 'husband', chains: ['shriman.bahini.shriman'],
    speaker: 'f',
    relationLabel: 'Husband’s younger sister’s husband',
    search: 'brother-in-law',
    devanagari: 'नन्देभाइ', roman: 'nandebhai',
    variants: [
      { devanagari: 'नन्दे भाइ', roman: 'nande bhai', note: 'Omniglot' },
      { devanagari: 'नन्दभाइ', roman: 'nandabhai', note: 'Nepalgo' }
    ],
    reason: 'Omniglot and Nepalgo list nandebhai/nandabhai for a husband’s younger sister’s husband.',
    sources: ['omniglot', 'nepalgo'],
    reviewStatus: 'single-source',
    reviewNote: 'Omniglot gives नन्दे भाइ and Nepalgo gives नन्दभाइ; Bamsawali and Naatri omit this relation.'
  },
  spouse_brother_son_f: {
    section: 'husband', chains: ['shriman.Br.chhora'],
    speaker: 'f',
    relationLabel: 'Husband’s brother’s son',
    search: 'nephew',
    devanagari: 'भतिजा', roman: 'bhatija',
    variants: [{ devanagari: 'भतिजो', roman: 'bhatijo' }],
    reason: 'A woman shares her husband’s relation to his brother’s son, calling him bhatija.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; inferred from the thuliama/kaki reciprocal pair.'
  },
  spouse_brother_daughter_f: {
    section: 'husband', chains: ['shriman.Br.chhori'],
    speaker: 'f',
    relationLabel: 'Husband’s brother’s daughter',
    search: 'niece',
    devanagari: 'भतिजी', roman: 'bhatiji',
    reason: 'A woman shares her husband’s relation to his brother’s daughter, calling her bhatiji.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; inferred from the thuliama/kaki reciprocal pair.'
  },
  spouse_sister_son_f: {
    section: 'husband', chains: ['shriman.Si.chhora'],
    speaker: 'f',
    relationLabel: 'Husband’s sister’s son',
    search: 'nephew',
    devanagari: 'भान्जा', roman: 'bhanja',
    variants: [{ devanagari: 'भाञ्जा', roman: 'bhanja' }],
    reason: 'Because your husband is his mama, you are his maiju and call him bhanja.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'Inferred from the maiju reciprocal pair (Nepalgo exercise B.9 confirms the maiju direction).'
  },
  spouse_sister_daughter_f: {
    section: 'husband', chains: ['shriman.Si.chhori'],
    speaker: 'f',
    relationLabel: 'Husband’s sister’s daughter',
    search: 'niece',
    devanagari: 'भान्जी', roman: 'bhanji',
    variants: [{ devanagari: 'भाञ्जी', roman: 'bhanji' }],
    reason: 'Because your husband is her mama, you are her maiju and call her bhanji.',
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: 'Inferred from the maiju reciprocal pair (Nepalgo exercise B.9 confirms the maiju direction).'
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
