import type { TermEntry } from './types.ts';

export const TERMS = {
  // --- Immediate family ---
  buba: {
    id: 'buba',
    relationLabel: 'Father',
    speakerScope: 'both',
    devanagari: 'बुबा',
    roman: 'buba',
    variants: [
      { devanagari: 'बुवा', roman: 'buwa' },
      { devanagari: 'बाबा', roman: 'baba' },
      { devanagari: 'बा', roman: 'ba' }
    ],
    reason: 'Your father is called buba in standard Nepali, and many families also say buwa, baba, or ba.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  ama: {
    id: 'ama',
    relationLabel: 'Mother',
    speakerScope: 'both',
    devanagari: 'आमा',
    roman: 'ama',
    variants: [{ devanagari: 'मुमा', roman: 'muma', note: 'Naatri' }],
    reason: 'Your mother is called ama across Nepali-speaking households.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  dai: {
    id: 'dai',
    relationLabel: 'Elder brother',
    speakerScope: 'both',
    devanagari: 'दाइ',
    roman: 'dai',
    variants: [{ devanagari: 'दाजु', roman: 'daju', note: 'formal' }],
    reason: 'Nepali splits brothers by age, so a brother older than you is called dai or daju.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  bhai: {
    id: 'bhai',
    relationLabel: 'Younger brother',
    speakerScope: 'both',
    devanagari: 'भाइ',
    roman: 'bhai',
    variants: [],
    reason: 'Nepali splits brothers by age, so a brother younger than you is called bhai.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  didi: {
    id: 'didi',
    relationLabel: 'Elder sister',
    speakerScope: 'both',
    devanagari: 'दिदी',
    roman: 'didi',
    variants: [],
    reason: 'Nepali splits sisters by age, so a sister older than you is called didi.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  bahini: {
    id: 'bahini',
    relationLabel: 'Younger sister',
    speakerScope: 'both',
    devanagari: 'बहिनी',
    roman: 'bahini',
    variants: [],
    reason: 'Nepali splits sisters by age, so a sister younger than you is called bahini.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  shriman: {
    id: 'shriman',
    relationLabel: 'Husband',
    speakerScope: 'f',
    devanagari: 'श्रीमान्',
    roman: 'shriman',
    variants: [
      { devanagari: 'पति', roman: 'pati', note: 'formal' },
      { devanagari: 'लोग्ने', roman: 'logne', note: 'colloquial, Omniglot' },
      { devanagari: 'बुढा', roman: 'budha', note: 'Nepalgo' }
    ],
    reason: 'Shriman is the standard polite Nepali word for your husband.',
    sources: ['bamsawali', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  shrimati: {
    id: 'shrimati',
    relationLabel: 'Wife',
    speakerScope: 'm',
    devanagari: 'श्रीमती',
    roman: 'shrimati',
    variants: [
      { devanagari: 'पत्नी', roman: 'patni', note: 'formal' },
      { devanagari: 'स्वास्नी', roman: 'swasni', note: 'colloquial, Omniglot' },
      { devanagari: 'बुढी', roman: 'budhi', note: 'Nepalgo' }
    ],
    reason: 'Shrimati is the standard polite Nepali word for your wife.',
    sources: ['bamsawali', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  chhora: {
    id: 'chhora',
    relationLabel: 'Son',
    speakerScope: 'both',
    devanagari: 'छोरा',
    roman: 'chhora',
    variants: [],
    reason: 'Your son is called chhora in Nepali.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  chhori: {
    id: 'chhori',
    relationLabel: 'Daughter',
    speakerScope: 'both',
    devanagari: 'छोरी',
    roman: 'chhori',
    variants: [],
    reason: 'Your daughter is called chhori in Nepali.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },

  // --- Grandparents and great-grandparents ---
  hajurbuba: {
    id: 'hajurbuba',
    relationLabel: 'Grandfather (either side)',
    speakerScope: 'both',
    devanagari: 'हजुरबुबा',
    roman: 'hajurbuba',
    variants: [
      { devanagari: 'हजुरबुवा', roman: 'hajurbuwa' },
      { devanagari: 'बाजे', roman: 'baje', note: 'everyday hill usage' }
    ],
    reason: 'Nepali uses the same word hajurbuba for both your paternal and maternal grandfather.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  hajurama: {
    id: 'hajurama',
    relationLabel: 'Grandmother (either side)',
    speakerScope: 'both',
    devanagari: 'हजुरआमा',
    roman: 'hajurama',
    variants: [
      { devanagari: 'बज्यै', roman: 'bajyai', note: 'everyday hill usage' },
      { devanagari: 'बजै', roman: 'bajai', note: 'Naatri' }
    ],
    reason: 'Nepali uses the same word hajurama for both your paternal and maternal grandmother.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  jijububa: {
    id: 'jijububa',
    relationLabel: 'Great-grandfather',
    speakerScope: 'both',
    devanagari: 'जिजुबुबा',
    roman: 'jijububa',
    variants: [],
    reason: 'A grandparent’s father on either side is called jijububa.',
    sources: ['bamsawali', 'naatri-blog'],
    approved: false,
    disputed: false
  },
  jijuama: {
    id: 'jijuama',
    relationLabel: 'Great-grandmother',
    speakerScope: 'both',
    devanagari: 'जिजुआमा',
    roman: 'jijuama',
    variants: [],
    reason: 'A grandparent’s mother on either side is called jijuama.',
    sources: ['bamsawali', 'naatri-blog'],
    approved: false,
    disputed: false
  },
  thulohajurbuba: {
    id: 'thulohajurbuba',
    relationLabel: 'Grandfather’s elder brother',
    speakerScope: 'both',
    devanagari: 'ठूलोहजुरबुबा',
    roman: 'thulohajurbuba',
    variants: [],
    reason: 'Your grandfather’s elder brother is called thulohajurbuba, literally “big grandfather”.',
    sources: ['bamsawali'],
    approved: false,
    disputed: false,
    reviewStatus: 'single-source',
    reviewNote: 'Only Bamsawali lists grandfather’s elder brother among our saved references.'
  },
  kanchhahajurbuba: {
    id: 'kanchhahajurbuba',
    relationLabel: 'Grandfather’s younger brother',
    speakerScope: 'both',
    devanagari: 'कान्छाहजुरबुबा',
    roman: 'kanchhahajurbuba',
    variants: [],
    reason: 'Your grandfather’s younger brother is called kanchhahajurbuba.',
    sources: ['bamsawali'],
    approved: false,
    disputed: false,
    reviewStatus: 'single-source',
    reviewNote: 'Only Bamsawali lists grandfather’s younger brother among our saved references.'
  },
  jethihajurama: {
    id: 'jethihajurama',
    relationLabel: 'Grandfather’s elder brother’s wife',
    speakerScope: 'both',
    devanagari: 'जेठीहजुरआमा',
    roman: 'jethihajurama',
    variants: [],
    reason: 'The wife of your grandfather’s elder brother is called jethihajurama.',
    sources: ['bamsawali'],
    approved: false,
    disputed: false,
    reviewStatus: 'single-source',
    reviewNote: 'Only Bamsawali lists grandfather’s elder brother’s wife among our saved references.'
  },
  kanchhihajurama: {
    id: 'kanchhihajurama',
    relationLabel: 'Grandfather’s younger brother’s wife',
    speakerScope: 'both',
    devanagari: 'कान्छीहजुरआमा',
    roman: 'kanchhihajurama',
    variants: [],
    reason: 'The wife of your grandfather’s younger brother is called kanchhihajurama.',
    sources: ['bamsawali'],
    approved: false,
    disputed: false,
    reviewStatus: 'single-source',
    reviewNote: 'Only Bamsawali lists grandfather’s younger brother’s wife among our saved references.'
  },

  // --- Father's side ---
  thulobuba_paternal: {
    id: 'thulobuba_paternal',
    relationLabel: 'Father’s elder brother',
    speakerScope: 'both',
    devanagari: 'ठूलोबुबा',
    roman: 'thulobuba',
    variants: [
      { devanagari: 'ठूलोबुवा', roman: 'thulobuwa' },
      { devanagari: 'ठुलाबा', roman: 'thulaba', note: 'Omniglot' },
      { devanagari: 'बडाबुबा', roman: 'badabuba', note: 'Eastern Nepal' },
      { devanagari: 'जेठाबुबा', roman: 'jethabuba', note: 'by birth order' }
    ],
    reason: 'Your father’s elder brother holds a senior father role, so Nepali calls him thulobuba (“big father”).',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  thuliama_paternal: {
    id: 'thuliama_paternal',
    relationLabel: 'Father’s elder brother’s wife',
    speakerScope: 'both',
    devanagari: 'ठूलीआमा',
    roman: 'thuliama',
    variants: [
      { devanagari: 'ठुलीमा', roman: 'thulima', note: 'Omniglot' },
      { devanagari: 'बडीआमा', roman: 'badiama', note: 'Eastern Nepal' },
      { devanagari: 'जेठीआमा', roman: 'jethiama', note: 'by birth order' }
    ],
    reason: 'Because she is married to your father’s elder brother (thulobuba), she is called thuliama (“big mother”).',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  kaka: {
    id: 'kaka',
    relationLabel: 'Father’s younger brother',
    speakerScope: 'both',
    devanagari: 'काका',
    roman: 'kaka',
    variants: [{ devanagari: 'कान्छाबुबा', roman: 'kanchhabuba', note: 'by birth order' }],
    reason: 'Your father’s younger brother is called kaka to distinguish him from your father’s elder brother.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  kaki: {
    id: 'kaki',
    relationLabel: 'Father’s younger brother’s wife',
    speakerScope: 'both',
    devanagari: 'काकी',
    roman: 'kaki',
    variants: [{ devanagari: 'कान्छीआमा', roman: 'kanchhiama', note: 'by birth order' }],
    reason: 'Your kaka’s wife takes the matching feminine word kaki.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  phupu: {
    id: 'phupu',
    relationLabel: 'Father’s sister',
    speakerScope: 'both',
    devanagari: 'फुपू',
    roman: 'phupu',
    variants: [],
    reason: 'Your father’s sister is always called phupu, whether she is older or younger than your father.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  phupaju: {
    id: 'phupaju',
    relationLabel: 'Father’s sister’s husband',
    speakerScope: 'both',
    devanagari: 'फुपाजु',
    roman: 'phupaju',
    variants: [{ devanagari: 'फुपा', roman: 'phupa', note: 'Nepalgo' }],
    reason: 'Your phupu’s husband is called phupaju, adding the respectful -ju ending.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },

  // --- Mother's side ---
  mama: {
    id: 'mama',
    relationLabel: 'Mother’s brother',
    speakerScope: 'both',
    devanagari: 'मामा',
    roman: 'mama',
    variants: [],
    reason: 'Your mother’s brother is always called mama, whether he is older or younger than your mother.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  maiju: {
    id: 'maiju',
    relationLabel: 'Mother’s brother’s wife',
    speakerScope: 'both',
    devanagari: 'माइजू',
    roman: 'maiju',
    variants: [{ devanagari: 'मामी', roman: 'mami', note: 'Bamsawali' }],
    reason: 'Your mama’s wife is called maiju on the maternal side.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  thuliama_maternal: {
    id: 'thuliama_maternal',
    relationLabel: 'Mother’s elder sister',
    speakerScope: 'both',
    devanagari: 'ठूलीआमा',
    roman: 'thuliama',
    variants: [
      { devanagari: 'ठूलीमा', roman: 'thulima' },
      { devanagari: 'बडीआमा', roman: 'badiama', note: 'Eastern Nepal' }
    ],
    reason: 'Nepali treats your mother’s elder sister like a senior mother, so she is called thuliama (“big mother”).',
    sources: ['bamsawali', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: true,
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali, Nepalgo, Naatri, and Nepalansh split mother’s elder sister as ठूलीआमा (thuliama), while Omniglot gives सानीमा (sanima) for any mother’s sister.'
  },
  thulobuba_maternal: {
    id: 'thulobuba_maternal',
    relationLabel: 'Mother’s elder sister’s husband',
    speakerScope: 'both',
    devanagari: 'ठूलोबुबा',
    roman: 'thulobuba',
    variants: [
      { devanagari: 'ठूलोबुवा', roman: 'thulobuwa' },
      { devanagari: 'बडाबुबा', roman: 'badabuba', note: 'Eastern Nepal' }
    ],
    reason: 'Because your mother’s elder sister is called thuliama (“big mother”), her husband steps into the matching role of thulobuba (“big father”).',
    sources: ['bamsawali', 'nepalgo', 'naatri-blog'],
    approved: false,
    disputed: true,
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali, Nepalgo, and Naatri give ठूलोबुबा/ठुलो बुवा for mother’s elder sister’s husband, while Omniglot gives सानाबा (sanaba) without splitting by age.'
  },
  saniama: {
    id: 'saniama',
    relationLabel: 'Mother’s younger sister',
    speakerScope: 'both',
    devanagari: 'सानीआमा',
    roman: 'saniama',
    variants: [
      { devanagari: 'सानीमा', roman: 'sanima', note: 'Omniglot, Nepalansh' },
      { devanagari: 'छ्यामा', roman: 'chhyama', note: 'Nepalgo' }
    ],
    reason: 'Nepali treats your mother’s younger sister like a younger mother, so she is called saniama, sanima, or chhyama.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  sanobuba: {
    id: 'sanobuba',
    relationLabel: 'Mother’s younger sister’s husband',
    speakerScope: 'both',
    devanagari: 'सानोबुबा',
    roman: 'sanobuba',
    variants: [
      { devanagari: 'सानाबा', roman: 'sanaba', note: 'Omniglot' },
      { devanagari: 'बुवा', roman: 'buwa', note: 'Nepalgo' }
    ],
    reason: 'Because your mother’s younger sister is called saniama (“little mother”), her husband is called sanobuba (“little father”).',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog'],
    approved: false,
    disputed: true,
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali and Naatri give सानोबुबा (sanobuba), Omniglot gives सानाबा (sanaba), and Nepalgo gives बुवा (buwa).'
  },

  // --- Siblings' spouses ---
  bhauju: {
    id: 'bhauju',
    relationLabel: 'Elder brother’s wife',
    speakerScope: 'both',
    devanagari: 'भाउजू',
    roman: 'bhauju',
    variants: [],
    reason: 'An elder brother’s wife receives the respectful sister-in-law title bhauju.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  bhaibuhari: {
    id: 'bhaibuhari',
    relationLabel: 'Younger brother’s wife',
    speakerScope: 'both',
    devanagari: 'बुहारी',
    roman: 'buhari',
    variants: [{ devanagari: 'भाइबुहारी', roman: 'bhaibuhari', note: 'Bamsawali' }],
    reason: 'Nepali places a younger brother’s wife in the same junior in-law role as a son’s wife, so she is called buhari or bhaibuhari.',
    sources: ['bamsawali', 'omniglot', 'naatri-blog'],
    approved: false,
    disputed: true,
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali, Omniglot, and Naatri split younger brother’s wife as बुहारी/भाइबुहारी, while Nepalgo lists भाउजू (bhauju) for any brother’s wife.'
  },
  bhinaju: {
    id: 'bhinaju',
    relationLabel: 'Elder sister’s husband',
    speakerScope: 'both',
    devanagari: 'भिनाजु',
    roman: 'bhinaju',
    variants: [],
    reason: 'An elder sister’s husband receives the respectful brother-in-law title bhinaju.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  bahinijwain: {
    id: 'bahinijwain',
    relationLabel: 'Younger sister’s husband',
    speakerScope: 'both',
    devanagari: 'ज्वाइँ',
    roman: 'jwain',
    variants: [
      { devanagari: 'बहिनीज्वाइँ', roman: 'bahinijwain', note: 'Bamsawali' },
      { devanagari: 'जुवाइँ', roman: 'juwain', note: 'Omniglot' }
    ],
    reason: 'Nepali places a younger sister’s husband in the same junior in-law role as a daughter’s husband, so he is called jwain or bahinijwain.',
    sources: ['bamsawali', 'omniglot', 'naatri-blog'],
    approved: false,
    disputed: true,
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali, Omniglot, and Naatri split younger sister’s husband as ज्वाइँ/बहिनीज्वाइँ, while Nepalgo and Nepalansh list भिनाजु (bhinaju) for any sister’s husband.'
  },

  // --- Nephews and nieces (speaker-dependent!) ---
  bhatija: {
    id: 'bhatija',
    relationLabel: 'Brother’s son (man speaking)',
    speakerScope: 'm',
    devanagari: 'भतिजा',
    roman: 'bhatija',
    variants: [{ devanagari: 'भतिजो', roman: 'bhatijo', note: 'Omniglot, Nepalgo, Nepalansh' }],
    reason: 'When a man speaks, his brother’s son is his bhatija (while a woman uses bhada).',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  bhatiji: {
    id: 'bhatiji',
    relationLabel: 'Brother’s daughter (man speaking)',
    speakerScope: 'm',
    devanagari: 'भतिजी',
    roman: 'bhatiji',
    variants: [],
    reason: 'When a man speaks, his brother’s daughter is his bhatiji (while a woman uses bhadai).',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  bhada: {
    id: 'bhada',
    relationLabel: 'Brother’s son (woman speaking)',
    speakerScope: 'f',
    devanagari: 'भदा',
    roman: 'bhada',
    variants: [{ devanagari: 'भदाहा', roman: 'bhadaha', note: 'Nepalgo' }],
    reason: 'When a woman speaks, her brother’s son is called bhada (or bhadaha), distinct from a man’s bhatija.',
    sources: ['bamsawali', 'nepalgo'],
    approved: false,
    disputed: true,
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali gives भदा (bhada) and Nepalgo gives भदाहा (bhadaha), while Omniglot, Naatri, and Nepalansh list only भतिजा/भतिजो without a speaker split.'
  },
  bhadai: {
    id: 'bhadai',
    relationLabel: 'Brother’s daughter (woman speaking)',
    speakerScope: 'f',
    devanagari: 'भदै',
    roman: 'bhadai',
    variants: [{ devanagari: 'भदैनी', roman: 'bhadaini', note: 'Nepalgo' }],
    reason: 'When a woman speaks, her brother’s daughter is called bhadai (or bhadaini), distinct from a man’s bhatiji.',
    sources: ['bamsawali', 'nepalgo'],
    approved: false,
    disputed: true,
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali gives भदै (bhadai) and Nepalgo gives भदै(नी) (bhadai/bhadaini), while Omniglot, Naatri, and Nepalansh list only भतिजी without a speaker split.'
  },
  bhanja: {
    id: 'bhanja',
    relationLabel: 'Sister’s son (man speaking)',
    speakerScope: 'm',
    devanagari: 'भान्जा',
    roman: 'bhanja',
    variants: [
      { devanagari: 'भान्जो', roman: 'bhanjo', note: 'Omniglot' },
      { devanagari: 'भाञ्जा', roman: 'bhanja', note: 'Naatri, Nepalansh' }
    ],
    reason: 'When a man speaks, his sister’s son is his bhanja, the mirror image of mama.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  bhanji: {
    id: 'bhanji',
    relationLabel: 'Sister’s daughter (man speaking)',
    speakerScope: 'm',
    devanagari: 'भान्जी',
    roman: 'bhanji',
    variants: [{ devanagari: 'भाञ्जी', roman: 'bhanji', note: 'Naatri, Nepalansh' }],
    reason: 'When a man speaks, his sister’s daughter is his bhanji, the mirror image of mama.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  sister_chhora_f: {
    id: 'sister_chhora_f',
    relationLabel: 'Sister’s son (woman speaking)',
    speakerScope: 'f',
    devanagari: 'छोरा',
    roman: 'chhora',
    variants: [],
    reason: 'A woman calls her sister’s son chhora, just like her own son, matching why he calls her thuliama or saniama.',
    sources: ['bamsawali', 'nepalgo'],
    approved: false,
    disputed: true,
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali and Nepalgo specify छोरा (chhora) for a woman’s sister’s son, while Omniglot, Naatri, and Nepalansh list भान्जा without a speaker split.'
  },
  sister_chhori_f: {
    id: 'sister_chhori_f',
    relationLabel: 'Sister’s daughter (woman speaking)',
    speakerScope: 'f',
    devanagari: 'छोरी',
    roman: 'chhori',
    variants: [],
    reason: 'A woman calls her sister’s daughter chhori, just like her own daughter, matching why she calls her thuliama or saniama.',
    sources: ['bamsawali', 'nepalgo'],
    approved: false,
    disputed: true,
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali and Nepalgo specify छोरी (chhori) for a woman’s sister’s daughter, while Omniglot, Naatri, and Nepalansh list भान्जी without a speaker split.'
  },

  // --- Spouse-inherited nephews and nieces (inferred for reciprocal completeness) ---
  spouse_brother_son_f: {
    id: 'spouse_brother_son_f',
    relationLabel: 'Husband’s brother’s son',
    speakerScope: 'f',
    devanagari: 'भतिजा',
    roman: 'bhatija',
    variants: [{ devanagari: 'भतिजो', roman: 'bhatijo' }],
    reason: 'A woman shares her husband’s relation to his brother’s son, calling him bhatija.',
    sources: [],
    approved: false,
    disputed: false,
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; inferred from the thuliama/kaki reciprocal pair.'
  },
  spouse_brother_daughter_f: {
    id: 'spouse_brother_daughter_f',
    relationLabel: 'Husband’s brother’s daughter',
    speakerScope: 'f',
    devanagari: 'भतिजी',
    roman: 'bhatiji',
    variants: [],
    reason: 'A woman shares her husband’s relation to his brother’s daughter, calling her bhatiji.',
    sources: [],
    approved: false,
    disputed: false,
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; inferred from the thuliama/kaki reciprocal pair.'
  },
  spouse_sister_son_f: {
    id: 'spouse_sister_son_f',
    relationLabel: 'Husband’s sister’s son',
    speakerScope: 'f',
    devanagari: 'भान्जा',
    roman: 'bhanja',
    variants: [{ devanagari: 'भाञ्जा', roman: 'bhanja' }],
    reason: 'Because your husband is his mama, you are his maiju and call him bhanja.',
    sources: [],
    approved: false,
    disputed: false,
    reviewStatus: 'inferred',
    reviewNote: 'Inferred from the maiju reciprocal pair (Nepalgo exercise B.9 confirms the maiju direction).'
  },
  spouse_sister_daughter_f: {
    id: 'spouse_sister_daughter_f',
    relationLabel: 'Husband’s sister’s daughter',
    speakerScope: 'f',
    devanagari: 'भान्जी',
    roman: 'bhanji',
    variants: [{ devanagari: 'भाञ्जी', roman: 'bhanji' }],
    reason: 'Because your husband is her mama, you are her maiju and call her bhanji.',
    sources: [],
    approved: false,
    disputed: false,
    reviewStatus: 'inferred',
    reviewNote: 'Inferred from the maiju reciprocal pair (Nepalgo exercise B.9 confirms the maiju direction).'
  },
  spouse_brother_son_m: {
    id: 'spouse_brother_son_m',
    relationLabel: 'Wife’s brother’s son',
    speakerScope: 'm',
    devanagari: 'भदा',
    roman: 'bhada',
    variants: [{ devanagari: 'भदाहा', roman: 'bhadaha' }],
    reason: 'Because your wife is his phupu and calls him bhada, you are his phupaju and use the same term.',
    sources: [],
    approved: false,
    disputed: false,
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; check whether phupaju says भदा (bhada) or भतिजा (bhatija) in your family.'
  },
  spouse_brother_daughter_m: {
    id: 'spouse_brother_daughter_m',
    relationLabel: 'Wife’s brother’s daughter',
    speakerScope: 'm',
    devanagari: 'भदै',
    roman: 'bhadai',
    variants: [{ devanagari: 'भदैनी', roman: 'bhadaini' }],
    reason: 'Because your wife is her phupu and calls her bhadai, you are her phupaju and use the same term.',
    sources: [],
    approved: false,
    disputed: false,
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; check whether phupaju says भदै (bhadai) or भतिजी (bhatiji) in your family.'
  },
  spouse_sister_son_m: {
    id: 'spouse_sister_son_m',
    relationLabel: 'Wife’s sister’s son',
    speakerScope: 'm',
    devanagari: 'छोरा',
    roman: 'chhora',
    variants: [],
    reason: 'Because your wife calls her sister’s son chhora and he calls you thulobuba or sanobuba, he is treated like your own son.',
    sources: [],
    approved: false,
    disputed: false,
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; inferred from maternal thulobuba/sanobuba and needs a Nepali speaker’s check.'
  },
  spouse_sister_daughter_m: {
    id: 'spouse_sister_daughter_m',
    relationLabel: 'Wife’s sister’s daughter',
    speakerScope: 'm',
    devanagari: 'छोरी',
    roman: 'chhori',
    variants: [],
    reason: 'Because your wife calls her sister’s daughter chhori and she calls you thulobuba or sanobuba, she is treated like your own daughter.',
    sources: [],
    approved: false,
    disputed: false,
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; inferred from maternal thulobuba/sanobuba and needs a Nepali speaker’s check.'
  },

  // --- Descendants and their in-laws ---
  buhari: {
    id: 'buhari',
    relationLabel: 'Son’s wife',
    speakerScope: 'both',
    devanagari: 'बुहारी',
    roman: 'buhari',
    variants: [],
    reason: 'Your son’s wife is called buhari in Nepali.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  jwain: {
    id: 'jwain',
    relationLabel: 'Daughter’s husband',
    speakerScope: 'both',
    devanagari: 'ज्वाइँ',
    roman: 'jwain',
    variants: [{ devanagari: 'जुवाइँ', roman: 'juwain', note: 'Omniglot' }],
    reason: 'Your daughter’s husband is called jwain in Nepali.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  nati: {
    id: 'nati',
    relationLabel: 'Grandson',
    speakerScope: 'both',
    devanagari: 'नाति',
    roman: 'nati',
    variants: [],
    reason: 'Nepali uses nati for a grandson through either a son or a daughter.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  natini: {
    id: 'natini',
    relationLabel: 'Granddaughter',
    speakerScope: 'both',
    devanagari: 'नातिनी',
    roman: 'natini',
    variants: [],
    reason: 'Nepali uses natini for a granddaughter through either a son or a daughter.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  natibuhari: {
    id: 'natibuhari',
    relationLabel: 'Grandson’s wife',
    speakerScope: 'both',
    devanagari: 'नातिबुहारी',
    roman: 'natibuhari',
    variants: [],
    reason: 'Your grandson’s wife combines nati (grandson) and buhari (daughter-in-law).',
    sources: ['bamsawali'],
    approved: false,
    disputed: false,
    reviewStatus: 'single-source',
    reviewNote: 'Only Bamsawali lists natibuhari among our saved references.'
  },
  natijwain: {
    id: 'natijwain',
    relationLabel: 'Granddaughter’s husband',
    speakerScope: 'both',
    devanagari: 'नातिज्वाइँ',
    roman: 'natijwain',
    variants: [],
    reason: 'Your granddaughter’s husband combines nati (grandchild) and jwain (son-in-law).',
    sources: ['bamsawali'],
    approved: false,
    disputed: false,
    reviewStatus: 'single-source',
    reviewNote: 'Only Bamsawali lists natijwain among our saved references.'
  },
  panati: {
    id: 'panati',
    relationLabel: 'Great-grandson',
    speakerScope: 'both',
    devanagari: 'पनाति',
    roman: 'panati',
    variants: [{ devanagari: 'जिजुनाति', roman: 'jijunati', note: 'Naatri' }],
    reason: 'A grandchild’s son is called panati in Bamsawali’s generation order.',
    sources: ['bamsawali', 'naatri-blog'],
    approved: false,
    disputed: true,
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali lists पनाति (panati) for great-grandson, while Naatri lists जिजुनाति (jijunati) and places पनाति one generation lower.'
  },
  panatini: {
    id: 'panatini',
    relationLabel: 'Great-granddaughter',
    speakerScope: 'both',
    devanagari: 'पनातिनी',
    roman: 'panatini',
    variants: [{ devanagari: 'जिजुनातिनी', roman: 'jijunatini', note: 'Naatri' }],
    reason: 'A grandchild’s daughter is called panatini, the feminine form of panati.',
    sources: ['bamsawali', 'naatri-blog'],
    approved: false,
    disputed: true,
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali lists पनातिनी (panatini) for great-granddaughter, while Naatri lists जिजुनातिनी (jijunatini) and places पनातिनी one generation lower.'
  },
  samdhi: {
    id: 'samdhi',
    relationLabel: 'Child’s father-in-law',
    speakerScope: 'both',
    devanagari: 'सम्धी',
    roman: 'samdhi',
    variants: [],
    reason: 'The father of your son’s wife or daughter’s husband is your samdhi.',
    sources: ['bamsawali', 'nepalansh'],
    approved: false,
    disputed: false
  },
  samdhini: {
    id: 'samdhini',
    relationLabel: 'Child’s mother-in-law',
    speakerScope: 'both',
    devanagari: 'सम्धिनी',
    roman: 'samdhini',
    variants: [],
    reason: 'The mother of your son’s wife or daughter’s husband is your samdhini.',
    sources: ['bamsawali', 'nepalansh'],
    approved: false,
    disputed: false
  },

  // --- Spouse's parents & grandparents ---
  sasura: {
    id: 'sasura',
    relationLabel: 'Father-in-law',
    speakerScope: 'both',
    devanagari: 'ससुरा',
    roman: 'sasura',
    variants: [{ devanagari: 'ससुरो', roman: 'sasuro', note: 'Omniglot' }],
    reason: 'Your spouse’s father is your sasura whether you are a man or a woman.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  sasu: {
    id: 'sasu',
    relationLabel: 'Mother-in-law',
    speakerScope: 'both',
    devanagari: 'सासू',
    roman: 'sasu',
    variants: [],
    reason: 'Your spouse’s mother is your sasu whether you are a man or a woman.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  spouse_hajurbuba: {
    id: 'spouse_hajurbuba',
    relationLabel: 'Spouse’s grandfather',
    speakerScope: 'both',
    devanagari: 'हजुरबुबा',
    roman: 'hajurbuba',
    variants: [{ devanagari: 'बाजे', roman: 'baje' }],
    reason: 'You call your spouse’s grandfather hajurbuba, matching how they call you natibuhari or natijwain.',
    sources: [],
    approved: false,
    disputed: false,
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; inferred as the reciprocal of natibuhari/natijwain.'
  },
  spouse_hajurama: {
    id: 'spouse_hajurama',
    relationLabel: 'Spouse’s grandmother',
    speakerScope: 'both',
    devanagari: 'हजुरआमा',
    roman: 'hajurama',
    variants: [{ devanagari: 'बज्यै', roman: 'bajyai' }],
    reason: 'You call your spouse’s grandmother hajurama, matching how they call you natibuhari or natijwain.',
    sources: [],
    approved: false,
    disputed: false,
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; inferred as the reciprocal of natibuhari/natijwain.'
  },

  // --- Wife's side (man speaking) ---
  jethan: {
    id: 'jethan',
    relationLabel: 'Wife’s elder brother',
    speakerScope: 'm',
    devanagari: 'जेठान',
    roman: 'jethan',
    variants: [],
    reason: 'A man calls his wife’s elder brother jethan to show seniority over sala.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog'],
    approved: false,
    disputed: false
  },
  sala: {
    id: 'sala',
    relationLabel: 'Wife’s younger brother',
    speakerScope: 'm',
    devanagari: 'साला',
    roman: 'sala',
    variants: [{ devanagari: 'सालो', roman: 'salo', note: 'Omniglot, Nepalgo' }],
    reason: 'A man calls his wife’s younger brother sala (or salo).',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  jethisasu: {
    id: 'jethisasu',
    relationLabel: 'Wife’s elder sister',
    speakerScope: 'm',
    devanagari: 'जेठीसासू',
    roman: 'jethisasu',
    variants: [
      { devanagari: 'दिदी', roman: 'didi', note: 'Nepalgo' },
      { devanagari: 'ठूली साली', roman: 'thuli sali', note: 'Naatri' }
    ],
    reason: 'Because she is older than your wife, Bamsawali and Omniglot give her the senior title jethisasu, while Nepalgo uses didi.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog'],
    approved: false,
    disputed: true,
    reviewStatus: 'disputed',
    reviewNote: 'Bamsawali and Omniglot give जेठीसासू (jethisasu), Nepalgo gives दिदी (didi), and Naatri gives ठूली साली (thuli sali).'
  },
  sali: {
    id: 'sali',
    relationLabel: 'Wife’s younger sister',
    speakerScope: 'm',
    devanagari: 'साली',
    roman: 'sali',
    variants: [],
    reason: 'A man calls his wife’s younger sister sali.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  jethan_didi: {
    id: 'jethan_didi',
    relationLabel: 'Wife’s elder brother’s wife',
    speakerScope: 'm',
    devanagari: 'जेठान दिदी',
    roman: 'jethan didi',
    variants: [],
    reason: 'Your wife’s elder brother’s wife is listed as jethan didi in Omniglot and Nepalgo.',
    sources: ['omniglot', 'nepalgo'],
    approved: false,
    disputed: false,
    reviewStatus: 'single-source',
    reviewNote: 'Listed in Omniglot and Nepalgo, omitted by Bamsawali and Naatri; confirm with a Nepali speaker.'
  },
  sala_wife: {
    id: 'sala_wife',
    relationLabel: 'Wife’s younger brother’s wife',
    speakerScope: 'm',
    devanagari: 'बहिनी',
    roman: 'bahini',
    variants: [],
    reason: 'Omniglot and Nepalgo both list bahini for a wife’s younger brother’s wife.',
    sources: ['omniglot', 'nepalgo'],
    approved: false,
    disputed: false,
    reviewStatus: 'single-source',
    reviewNote: 'Omniglot and Nepalgo list बहिनी (bahini), while Bamsawali and Naatri omit this relation; ask a Nepali speaker.'
  },
  sadhu_dai: {
    id: 'sadhu_dai',
    relationLabel: 'Wife’s elder sister’s husband',
    speakerScope: 'm',
    devanagari: 'साढुदाइ',
    roman: 'sadhu-dai',
    variants: [
      { devanagari: 'साढु', roman: 'sadhu', note: 'Bamsawali' },
      { devanagari: 'दाइ', roman: 'dai', note: 'Nepalgo' }
    ],
    reason: 'Husbands of two sisters are sadhu to each other, with -dai for the elder sister’s husband.',
    sources: ['bamsawali', 'omniglot', 'nepalgo'],
    approved: false,
    disputed: true,
    reviewStatus: 'disputed',
    reviewNote: 'Omniglot and Bamsawali give साढु दाइ (sadhu-dai), while Nepalgo lists दाइ (dai).'
  },
  sadhu_bhai: {
    id: 'sadhu_bhai',
    relationLabel: 'Wife’s younger sister’s husband',
    speakerScope: 'm',
    devanagari: 'साढुभाइ',
    roman: 'sadhu-bhai',
    variants: [{ devanagari: 'साढु', roman: 'sadhu', note: 'Bamsawali' }],
    reason: 'Husbands of two sisters are sadhu to each other, with -bhai for the younger sister’s husband.',
    sources: ['bamsawali', 'omniglot', 'nepalgo'],
    approved: false,
    disputed: false
  },

  // --- Husband's side (woman speaking) ---
  jethaju: {
    id: 'jethaju',
    relationLabel: 'Husband’s elder brother',
    speakerScope: 'f',
    devanagari: 'जेठाजु',
    roman: 'jethaju',
    variants: [],
    reason: 'A woman calls her husband’s elder brother jethaju, marking seniority over dewar.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  jethani: {
    id: 'jethani',
    relationLabel: 'Husband’s elder brother’s wife',
    speakerScope: 'f',
    devanagari: 'जेठानी',
    roman: 'jethani',
    variants: [],
    reason: 'Your husband’s elder brother’s wife is called jethani (the senior co-sister-in-law).',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'nepalansh'],
    approved: false,
    disputed: false
  },
  dewar: {
    id: 'dewar',
    relationLabel: 'Husband’s younger brother',
    speakerScope: 'f',
    devanagari: 'देवर',
    roman: 'dewar',
    variants: [],
    reason: 'A woman calls her husband’s younger brother dewar.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  deurani: {
    id: 'deurani',
    relationLabel: 'Husband’s younger brother’s wife',
    speakerScope: 'f',
    devanagari: 'देउरानी',
    roman: 'deurani',
    variants: [{ devanagari: 'देवरानी', roman: 'dewarani', note: 'Omniglot' }],
    reason: 'Your husband’s younger brother’s wife is called deurani (the junior co-sister-in-law).',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'nepalansh'],
    approved: false,
    disputed: false
  },
  amaju: {
    id: 'amaju',
    relationLabel: 'Husband’s elder sister',
    speakerScope: 'f',
    devanagari: 'आमाजू',
    roman: 'amaju',
    variants: [],
    reason: 'A woman calls her husband’s elder sister amaju, marking respect above a younger nanda.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog'],
    approved: false,
    disputed: false
  },
  nanda: {
    id: 'nanda',
    relationLabel: 'Husband’s younger sister',
    speakerScope: 'f',
    devanagari: 'नन्द',
    roman: 'nanda',
    variants: [],
    reason: 'A woman calls her husband’s younger sister nanda.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  amaju_husband: {
    id: 'amaju_husband',
    relationLabel: 'Husband’s elder sister’s husband',
    speakerScope: 'f',
    devanagari: 'बुबा',
    roman: 'buba',
    variants: [{ devanagari: 'बुवा', roman: 'buwa', note: 'Nepalgo' }],
    reason: 'Omniglot and Nepalgo both list buba/buwa for a husband’s elder sister’s husband, though household usage should be checked with relatives.',
    sources: ['omniglot', 'nepalgo'],
    approved: false,
    disputed: true,
    reviewStatus: 'disputed',
    reviewNote: 'Omniglot gives बुबा (buba) and Nepalgo gives बुवा (buwa), while Bamsawali, Naatri, and Nepalansh omit this relation; needs a Nepali speaker’s check.'
  },
  nandebhai: {
    id: 'nandebhai',
    relationLabel: 'Husband’s younger sister’s husband',
    speakerScope: 'f',
    devanagari: 'नन्देभाइ',
    roman: 'nandebhai',
    variants: [
      { devanagari: 'नन्दे भाइ', roman: 'nande bhai', note: 'Omniglot' },
      { devanagari: 'नन्दभाइ', roman: 'nandabhai', note: 'Nepalgo' }
    ],
    reason: 'Omniglot and Nepalgo list nandebhai/nandabhai for a husband’s younger sister’s husband.',
    sources: ['omniglot', 'nepalgo'],
    approved: false,
    disputed: false,
    reviewStatus: 'single-source',
    reviewNote: 'Omniglot gives नन्दे भाइ and Nepalgo gives नन्दभाइ; Bamsawali and Naatri omit this relation.'
  },

  // --- Sibling's spouse's siblings (Solti / Soltini) ---
  solti: {
    id: 'solti',
    relationLabel: 'Sibling’s spouse’s brother',
    speakerScope: 'both',
    devanagari: 'सोल्टी',
    roman: 'solti',
    variants: [{ devanagari: 'सोल्टा', roman: 'solta', note: 'Nepalgo' }],
    reason: 'Nepalgo lists solti as a two-way in-law peer term for a sibling’s spouse’s brother.',
    sources: ['nepalgo'],
    approved: false,
    disputed: false,
    reviewStatus: 'single-source',
    reviewNote: 'Only Nepalgo documents सोल्टी (solti) among our saved references; originally brother’s wife’s brother, often used broadly for any sibling’s spouse’s brother.'
  },
  soltini: {
    id: 'soltini',
    relationLabel: 'Sibling’s spouse’s sister',
    speakerScope: 'both',
    devanagari: 'सोल्टिनी',
    roman: 'soltini',
    variants: [{ devanagari: 'सोल्टिना', roman: 'soltina', note: 'Nepalgo' }],
    reason: 'Nepalgo lists soltini as a two-way in-law peer term for a sibling’s spouse’s sister.',
    sources: ['nepalgo'],
    approved: false,
    disputed: false,
    reviewStatus: 'single-source',
    reviewNote: 'Only Nepalgo documents सोल्टिनी (soltini) among our saved references; check whether your family uses it on both sides.'
  },

  // --- Brother's and husband's brother's grandchildren (reciprocals for grandfather's brother & wife) ---
  sibling_grandson: {
    id: 'sibling_grandson',
    relationLabel: 'Brother’s grandson (man speaking)',
    speakerScope: 'm',
    devanagari: 'नाति',
    roman: 'nati',
    variants: [],
    reason: 'Your brother’s grandson is called nati, matching why he calls you thulohajurbuba or kanchhahajurbuba.',
    sources: [],
    approved: false,
    disputed: false,
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; inferred as the reciprocal of grandfather’s brother.'
  },
  sibling_granddaughter: {
    id: 'sibling_granddaughter',
    relationLabel: 'Brother’s granddaughter (man speaking)',
    speakerScope: 'm',
    devanagari: 'नातिनी',
    roman: 'natini',
    variants: [],
    reason: 'Your brother’s granddaughter is called natini, matching why she calls you thulohajurbuba or kanchhahajurbuba.',
    sources: [],
    approved: false,
    disputed: false,
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; inferred as the reciprocal of grandfather’s brother.'
  },
  husband_brother_grandson: {
    id: 'husband_brother_grandson',
    relationLabel: 'Husband’s brother’s grandson',
    speakerScope: 'f',
    devanagari: 'नाति',
    roman: 'nati',
    variants: [],
    reason: 'Your husband’s brother’s grandson is called nati, matching why he calls you jethihajurama or kanchhihajurama.',
    sources: [],
    approved: false,
    disputed: false,
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; inferred as the reciprocal of grandfather’s brother’s wife.'
  },
  husband_brother_granddaughter: {
    id: 'husband_brother_granddaughter',
    relationLabel: 'Husband’s brother’s granddaughter',
    speakerScope: 'f',
    devanagari: 'नातिनी',
    roman: 'natini',
    variants: [],
    reason: 'Your husband’s brother’s granddaughter is called natini, matching why she calls you jethihajurama or kanchhihajurama.',
    sources: [],
    approved: false,
    disputed: false,
    reviewStatus: 'inferred',
    reviewNote: 'Not listed directly in saved references; inferred as the reciprocal of grandfather’s brother’s wife.'
  }
} as const satisfies Record<string, TermEntry>;

export type StaticTermId = keyof typeof TERMS;

interface CousinBranchMeta {
  key: string;
  label: string;
  maleDescDevanagari: string;
  maleDescRoman: string;
  femaleDescDevanagari: string;
  femaleDescRoman: string;
  extraVariantByRole?: {
    m_older: { devanagari: string; roman: string; note: string };
    m_younger: { devanagari: string; roman: string; note: string };
    f_older: { devanagari: string; roman: string; note: string };
    f_younger: { devanagari: string; roman: string; note: string };
  };
  disputed?: boolean;
  reviewNote?: string;
}

const COUSIN_BRANCHES: Record<string, CousinBranchMeta> = {
  thulobuba: {
    key: 'thulobuba',
    label: 'Father’s elder brother’s',
    maleDescDevanagari: 'ठूलोबुबाको छोरा',
    maleDescRoman: 'thulobubako chhora',
    femaleDescDevanagari: 'ठूलोबुबाकी छोरी',
    femaleDescRoman: 'thulobubaki chhori'
  },
  kaka: {
    key: 'kaka',
    label: 'Father’s younger brother’s',
    maleDescDevanagari: 'काकाको छोरा',
    maleDescRoman: 'kakako chhora',
    femaleDescDevanagari: 'काकाकी छोरी',
    femaleDescRoman: 'kakaki chhori'
  },
  phupu: {
    key: 'phupu',
    label: 'Father’s sister’s',
    maleDescDevanagari: 'फुपूको छोरा',
    maleDescRoman: 'phupuko chhora',
    femaleDescDevanagari: 'फुपूकी छोरी',
    femaleDescRoman: 'phupuki chhori',
    extraVariantByRole: {
      m_older: { devanagari: 'भानिज दाइ', roman: 'bhanij dai', note: 'Omniglot' },
      m_younger: { devanagari: 'भानिज भाइ', roman: 'bhanij bhai', note: 'Omniglot' },
      f_older: { devanagari: 'भान्जी दिदी', roman: 'bhanji didi', note: 'Omniglot' },
      f_younger: { devanagari: 'भान्जी बहिनी', roman: 'bhanji bahini', note: 'Omniglot' }
    },
    disputed: true,
    reviewNote: 'Bamsawali, Nepalgo, Naatri, and Nepalansh use sibling address (दाइ/भाइ/दिदी/बहिनी) with फुपूको छोरा/छोरी, while Omniglot lists भानिज दाइ/भाइ and भान्जी दिदी/बहिनी.'
  },
  mama: {
    key: 'mama',
    label: 'Mother’s brother’s',
    maleDescDevanagari: 'मामाको छोरा',
    maleDescRoman: 'mamako chhora',
    femaleDescDevanagari: 'मामाकी छोरी',
    femaleDescRoman: 'mamaki chhori'
  },
  thuliama: {
    key: 'thuliama',
    label: 'Mother’s elder sister’s',
    maleDescDevanagari: 'ठूलीआमाको छोरा',
    maleDescRoman: 'thuliamako chhora',
    femaleDescDevanagari: 'ठूलीआमाकी छोरी',
    femaleDescRoman: 'thuliamaki chhori'
  },
  saniama: {
    key: 'saniama',
    label: 'Mother’s younger sister’s',
    maleDescDevanagari: 'सानीआमाको छोरा',
    maleDescRoman: 'saniamako chhora',
    femaleDescDevanagari: 'सानीआमाकी छोरी',
    femaleDescRoman: 'saniamaki chhori'
  }
};

export type CousinBranchKey = keyof typeof COUSIN_BRANCHES;

export function buildCousinTerm(
  branchKey: CousinBranchKey,
  cousinGender: 'm' | 'f',
  relativeAge: 'older' | 'younger'
): TermEntry {
  const meta = COUSIN_BRANCHES[branchKey];
  const isMale = cousinGender === 'm';
  const isOlder = relativeAge === 'older';

  const devanagari = isMale ? (isOlder ? 'दाइ' : 'भाइ') : isOlder ? 'दिदी' : 'बहिनी';
  const roman = isMale ? (isOlder ? 'dai' : 'bhai') : isOlder ? 'didi' : 'bahini';
  const descDevanagari = isMale ? meta.maleDescDevanagari : meta.femaleDescDevanagari;
  const descRoman = isMale ? meta.maleDescRoman : meta.femaleDescRoman;
  const ageWord = isOlder ? 'older' : 'younger';
  const childWord = isMale ? 'son' : 'daughter';

  const roleKey = `${cousinGender}_${relativeAge}` as const;
  const extraVariant = meta.extraVariantByRole?.[roleKey];

  return {
    id: `cousin_${branchKey}_${cousinGender}_${relativeAge}`,
    relationLabel: `${meta.label} ${childWord} (${ageWord} than you)`,
    speakerScope: 'both',
    devanagari,
    roman,
    variants: [
      ...(isMale && isOlder ? [{ devanagari: 'दाजु', roman: 'daju', note: 'formal' }] : []),
      ...(extraVariant ? [extraVariant] : [])
    ],
    descriptionDevanagari: descDevanagari,
    descriptionRoman: descRoman,
    reason: `Nepali has no separate word for cousin, so you call ${isOlder ? 'an older' : 'a younger'} cousin ${roman} like a sibling and describe the relation as ${descRoman}.`,
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: Boolean(meta.disputed),
    reviewStatus: meta.disputed ? 'disputed' : undefined,
    reviewNote: meta.reviewNote
  };
}

export function getAllReviewableTerms(): TermEntry[] {
  const staticList = Object.values(TERMS);
  const sampleCousins: TermEntry[] = [
    buildCousinTerm('thulobuba', 'm', 'older'),
    buildCousinTerm('kaka', 'f', 'younger'),
    buildCousinTerm('phupu', 'm', 'older'),
    buildCousinTerm('mama', 'm', 'older'),
    buildCousinTerm('mama', 'f', 'younger'),
    buildCousinTerm('thuliama', 'f', 'older'),
    buildCousinTerm('saniama', 'm', 'younger')
  ];
  return [...staticList, ...sampleCousins];
}
