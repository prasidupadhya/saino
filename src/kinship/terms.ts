import type { TermEntry } from './types';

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
    variants: [
      { devanagari: 'आमा', roman: 'aama' },
      { devanagari: 'मुमा', roman: 'muma', note: 'everyday urban usage' }
    ],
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
    variants: [{ devanagari: 'दाजु', roman: 'daju', note: 'more formal' }],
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
      { devanagari: 'लोग्ने', roman: 'logne', note: 'colloquial' },
      { devanagari: 'बुढा', roman: 'budha', note: 'informal' }
    ],
    reason: 'Shriman is the standard polite Nepali word for your husband.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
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
      { devanagari: 'स्वास्नी', roman: 'swasni', note: 'colloquial' },
      { devanagari: 'बुढी', roman: 'budhi', note: 'informal' }
    ],
    reason: 'Shrimati is the standard polite Nepali word for your wife.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: false
  },
  chhora: {
    id: 'chhora',
    relationLabel: 'Son',
    speakerScope: 'both',
    devanagari: 'छोरा',
    roman: 'chhora',
    variants: [{ devanagari: 'छोरो', roman: 'chhoro' }],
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
      { devanagari: 'बजै', roman: 'bajai' }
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
    variants: [{ devanagari: 'जिजुबुवा', roman: 'jijubuwa' }],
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
    variants: [{ devanagari: 'जिजुआमा', roman: 'jijuaama' }],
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
    variants: [{ devanagari: 'जेठाहजुरबुबा', roman: 'jethahajurbuba' }],
    reason: 'Your grandfather’s elder brother is called thulohajurbuba, literally big grandfather.',
    sources: ['bamsawali'],
    approved: false,
    disputed: false,
    reviewNote: 'Only bamsawali lists grandfather’s elder brother among our saved sources.'
  },
  kanchhahajurbuba: {
    id: 'kanchhahajurbuba',
    relationLabel: 'Grandfather’s younger brother',
    speakerScope: 'both',
    devanagari: 'कान्छाहजुरबुबा',
    roman: 'kanchhahajurbuba',
    variants: [{ devanagari: 'सानोहजुरबुबा', roman: 'sanohajurbuba' }],
    reason: 'Your grandfather’s younger brother is called kanchhahajurbuba.',
    sources: ['bamsawali'],
    approved: false,
    disputed: false,
    reviewNote: 'Only bamsawali lists grandfather’s younger brother among our saved sources.'
  },
  jethihajurama: {
    id: 'jethihajurama',
    relationLabel: 'Grandfather’s elder brother’s wife',
    speakerScope: 'both',
    devanagari: 'जेठीहजुरआमा',
    roman: 'jethihajurama',
    variants: [{ devanagari: 'ठूलीहजुरआमा', roman: 'thulihajurama' }],
    reason: 'The wife of your grandfather’s elder brother is called jethihajurama or thulihajurama.',
    sources: ['bamsawali'],
    approved: false,
    disputed: false,
    reviewNote: 'Only bamsawali lists grandfather’s elder brother’s wife among our saved sources.'
  },
  kanchhihajurama: {
    id: 'kanchhihajurama',
    relationLabel: 'Grandfather’s younger brother’s wife',
    speakerScope: 'both',
    devanagari: 'कान्छीहजुरआमा',
    roman: 'kanchhihajurama',
    variants: [{ devanagari: 'सानीहजुरआमा', roman: 'sanihajurama' }],
    reason: 'The wife of your grandfather’s younger brother is called kanchhihajurama.',
    sources: ['bamsawali'],
    approved: false,
    disputed: false,
    reviewNote: 'Only bamsawali lists grandfather’s younger brother’s wife among our saved sources.'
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
      { devanagari: 'ठुलाबा', roman: 'thulaba' },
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
      { devanagari: 'ठूलीमा', roman: 'thulima' },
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
    variants: [
      { devanagari: 'कान्छाबुबा', roman: 'kanchhabuba', note: 'by birth order' },
      { devanagari: 'सानोबुबा', roman: 'sanobuba', note: 'some families' }
    ],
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
    variants: [{ devanagari: 'फुपु', roman: 'fupu' }],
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
    variants: [
      { devanagari: 'फुपा', roman: 'phupa', note: 'short form in nepalgo' },
      { devanagari: 'फुपाज्यू', roman: 'phupajyu' }
    ],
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
    variants: [
      { devanagari: 'माइजु', roman: 'maizu' },
      { devanagari: 'मामी', roman: 'mami', note: 'some families' }
    ],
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
    disputed: false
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
    disputed: false
  },
  saniama: {
    id: 'saniama',
    relationLabel: 'Mother’s younger sister',
    speakerScope: 'both',
    devanagari: 'सानीआमा',
    roman: 'saniama',
    variants: [
      { devanagari: 'सानिमा', roman: 'sanima' },
      { devanagari: 'छ्यामा', roman: 'chhyama', note: 'very common in speech' }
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
      { devanagari: 'सानोबुवा', roman: 'sanobuwa' },
      { devanagari: 'सानाबा', roman: 'sanaba', note: 'omniglot' },
      { devanagari: 'बुवा', roman: 'buwa', note: 'nepalgo' }
    ],
    reason: 'Because your mother’s younger sister is called saniama (“little mother”), her husband is called sanobuba (“little father”).',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog'],
    approved: false,
    disputed: true,
    disputeNote: 'bamsawali and naatri-blog give सानोबुबा (sanobuba), omniglot gives सानाबा (sanaba), and nepalgo gives बुवा (buwa).'
  },

  // --- Siblings' spouses ---
  bhauju: {
    id: 'bhauju',
    relationLabel: 'Elder brother’s wife',
    speakerScope: 'both',
    devanagari: 'भाउजू',
    roman: 'bhauju',
    variants: [{ devanagari: 'भाउजु', roman: 'bhauju' }],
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
    variants: [{ devanagari: 'भाइबुहारी', roman: 'bhaibuhari', note: 'specific form' }],
    reason: 'Nepali places a younger brother’s wife in the same junior in-law role as a son’s wife, so she is called buhari or bhaibuhari.',
    sources: ['bamsawali', 'omniglot', 'naatri-blog'],
    approved: false,
    disputed: false
  },
  bhinaju: {
    id: 'bhinaju',
    relationLabel: 'Elder sister’s husband',
    speakerScope: 'both',
    devanagari: 'भिनाजु',
    roman: 'bhinaju',
    variants: [{ devanagari: 'भिनाज्यू', roman: 'bhinajyu' }],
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
      { devanagari: 'बहिनीज्वाइँ', roman: 'bahinijwain', note: 'specific form' },
      { devanagari: 'जुवाइँ', roman: 'juwain' }
    ],
    reason: 'Nepali places a younger sister’s husband in the same junior in-law role as a daughter’s husband, so he is called jwain or bahinijwain.',
    sources: ['bamsawali', 'omniglot', 'naatri-blog'],
    approved: false,
    disputed: false
  },

  // --- Nephews and nieces (speaker-dependent!) ---
  bhatija: {
    id: 'bhatija',
    relationLabel: 'Brother’s son (man speaking)',
    speakerScope: 'm',
    devanagari: 'भतिजा',
    roman: 'bhatija',
    variants: [{ devanagari: 'भतिजो', roman: 'bhatijo' }],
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
    variants: [{ devanagari: 'भदाहा', roman: 'bhadaha', note: 'nepalgo' }],
    reason: 'When a woman speaks, her brother’s son is called bhada (or bhadaha), distinct from a man’s bhatija.',
    sources: ['bamsawali', 'nepalgo'],
    approved: false,
    disputed: true,
    disputeNote: 'bamsawali gives भदा (bhada) while nepalgo gives भदाहा (bhadaha); omniglot, naatri-blog, and nepalansh omit the female-speaker split.'
  },
  bhadai: {
    id: 'bhadai',
    relationLabel: 'Brother’s daughter (woman speaking)',
    speakerScope: 'f',
    devanagari: 'भदै',
    roman: 'bhadai',
    variants: [{ devanagari: 'भदैनी', roman: 'bhadaini', note: 'nepalgo' }],
    reason: 'When a woman speaks, her brother’s daughter is called bhadai (or bhadaini), distinct from a man’s bhatiji.',
    sources: ['bamsawali', 'nepalgo'],
    approved: false,
    disputed: true,
    disputeNote: 'bamsawali gives भदै (bhadai) while nepalgo gives भदै(नी) (bhadai/bhadaini); omniglot, naatri-blog, and nepalansh omit the female-speaker split.'
  },
  bhanja: {
    id: 'bhanja',
    relationLabel: 'Sister’s son (man speaking)',
    speakerScope: 'm',
    devanagari: 'भान्जा',
    roman: 'bhanja',
    variants: [
      { devanagari: 'भान्जो', roman: 'bhanjo' },
      { devanagari: 'भाञ्जा', roman: 'bhanja', note: 'traditional spelling' }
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
    variants: [{ devanagari: 'भाञ्जी', roman: 'bhanji', note: 'traditional spelling' }],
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
    variants: [{ devanagari: 'छोरो', roman: 'chhoro' }],
    reason: 'A woman calls her sister’s son chhora, just like her own son, matching why he calls her thuliama or saniama.',
    sources: ['bamsawali', 'nepalgo'],
    approved: false,
    disputed: false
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
    disputed: false
  },

  // --- Spouse-inherited nephews and nieces (for reciprocal completeness) ---
  spouse_brother_son_f: {
    id: 'spouse_brother_son_f',
    relationLabel: 'Husband’s brother’s son',
    speakerScope: 'f',
    devanagari: 'भतिजा',
    roman: 'bhatija',
    variants: [{ devanagari: 'भतिजो', roman: 'bhatijo' }],
    reason: 'A woman shares her husband’s relation to his brother’s son, calling him bhatija.',
    sources: ['bamsawali', 'nepalgo'],
    approved: false,
    disputed: false,
    reviewNote: 'Inferred from the thuliama/kaki reciprocal pair; confirm with a Nepali speaker.'
  },
  spouse_brother_daughter_f: {
    id: 'spouse_brother_daughter_f',
    relationLabel: 'Husband’s brother’s daughter',
    speakerScope: 'f',
    devanagari: 'भतिजी',
    roman: 'bhatiji',
    variants: [],
    reason: 'A woman shares her husband’s relation to his brother’s daughter, calling her bhatiji.',
    sources: ['bamsawali', 'nepalgo'],
    approved: false,
    disputed: false,
    reviewNote: 'Inferred from the thuliama/kaki reciprocal pair; confirm with a Nepali speaker.'
  },
  spouse_sister_son_f: {
    id: 'spouse_sister_son_f',
    relationLabel: 'Husband’s sister’s son',
    speakerScope: 'f',
    devanagari: 'भान्जा',
    roman: 'bhanja',
    variants: [{ devanagari: 'भाञ्जा', roman: 'bhanja' }],
    reason: 'Because your husband is his mama, you are his maiju and call him bhanja.',
    sources: ['nepalgo'],
    approved: false,
    disputed: false,
    reviewNote: 'Matches nepalgo exercise B.9 (maiju reciprocal); confirm bhanja usage with a Nepali speaker.'
  },
  spouse_sister_daughter_f: {
    id: 'spouse_sister_daughter_f',
    relationLabel: 'Husband’s sister’s daughter',
    speakerScope: 'f',
    devanagari: 'भान्जी',
    roman: 'bhanji',
    variants: [{ devanagari: 'भाञ्जी', roman: 'bhanji' }],
    reason: 'Because your husband is her mama, you are her maiju and call her bhanji.',
    sources: ['nepalgo'],
    approved: false,
    disputed: false,
    reviewNote: 'Matches nepalgo exercise B.9 (maiju reciprocal); confirm bhanji usage with a Nepali speaker.'
  },
  spouse_brother_son_m: {
    id: 'spouse_brother_son_m',
    relationLabel: 'Wife’s brother’s son',
    speakerScope: 'm',
    devanagari: 'भदा',
    roman: 'bhada',
    variants: [
      { devanagari: 'भदाहा', roman: 'bhadaha' },
      { devanagari: 'भतिजा', roman: 'bhatija', note: 'some families' }
    ],
    reason: 'Because your wife is his phupu and calls him bhada, you are his phupaju and use the same term.',
    sources: ['bamsawali', 'nepalgo'],
    approved: false,
    disputed: true,
    disputeNote: 'Not tabulated directly in saved sources; check whether phupaju says भदा (bhada) or भतिजा (bhatija) in your family.'
  },
  spouse_brother_daughter_m: {
    id: 'spouse_brother_daughter_m',
    relationLabel: 'Wife’s brother’s daughter',
    speakerScope: 'm',
    devanagari: 'भदै',
    roman: 'bhadai',
    variants: [
      { devanagari: 'भदैनी', roman: 'bhadaini' },
      { devanagari: 'भतिजी', roman: 'bhatiji', note: 'some families' }
    ],
    reason: 'Because your wife is her phupu and calls her bhadai, you are her phupaju and use the same term.',
    sources: ['bamsawali', 'nepalgo'],
    approved: false,
    disputed: true,
    disputeNote: 'Not tabulated directly in saved sources; check whether phupaju says भदै (bhadai) or भतिजी (bhatiji) in your family.'
  },
  spouse_sister_son_m: {
    id: 'spouse_sister_son_m',
    relationLabel: 'Wife’s sister’s son',
    speakerScope: 'm',
    devanagari: 'छोरा',
    roman: 'chhora',
    variants: [{ devanagari: 'बाबु', roman: 'babu', note: 'affectionate address' }],
    reason: 'Because your wife calls her sister’s son chhora and he calls you thulobuba or sanobuba, he is treated like your own son.',
    sources: ['bamsawali', 'nepalgo'],
    approved: false,
    disputed: false,
    reviewNote: 'Inferred from maternal thulobuba/sanobuba reciprocal; confirm whether families say छोरा or भतिजा.'
  },
  spouse_sister_daughter_m: {
    id: 'spouse_sister_daughter_m',
    relationLabel: 'Wife’s sister’s daughter',
    speakerScope: 'm',
    devanagari: 'छोरी',
    roman: 'chhori',
    variants: [{ devanagari: 'नानी', roman: 'nani', note: 'affectionate address' }],
    reason: 'Because your wife calls her sister’s daughter chhori and she calls you thulobuba or sanobuba, she is treated like your own daughter.',
    sources: ['bamsawali', 'nepalgo'],
    approved: false,
    disputed: false,
    reviewNote: 'Inferred from maternal thulobuba/sanobuba reciprocal; confirm whether families say छोरी or भतिजी.'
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
    variants: [{ devanagari: 'जुवाइँ', roman: 'juwain' }],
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
    reviewNote: 'Only bamsawali lists natibuhari among our saved sources.'
  },
  natijwain: {
    id: 'natijwain',
    relationLabel: 'Granddaughter’s husband',
    speakerScope: 'both',
    devanagari: 'नातिज्वाइँ',
    roman: 'natijwain',
    variants: [{ devanagari: 'नातिजुवाइँ', roman: 'natijuwain' }],
    reason: 'Your granddaughter’s husband combines nati (grandchild) and jwain (son-in-law).',
    sources: ['bamsawali'],
    approved: false,
    disputed: false,
    reviewNote: 'Only bamsawali lists natijwain among our saved sources.'
  },
  panati: {
    id: 'panati',
    relationLabel: 'Great-grandson',
    speakerScope: 'both',
    devanagari: 'पनाति',
    roman: 'panati',
    variants: [{ devanagari: 'जिजुनाति', roman: 'jijunati', note: 'naatri-blog' }],
    reason: 'A grandchild’s son is called panati in traditional Nepali generation order.',
    sources: ['bamsawali', 'naatri-blog'],
    approved: false,
    disputed: true,
    disputeNote: 'bamsawali lists पनाति (panati) for great-grandson, while naatri-blog lists जिजुनाति (jijunati) and places पनाति one generation lower.'
  },
  panatini: {
    id: 'panatini',
    relationLabel: 'Great-granddaughter',
    speakerScope: 'both',
    devanagari: 'पनातिनी',
    roman: 'panatini',
    variants: [{ devanagari: 'जिजुनातिनी', roman: 'jijunatini', note: 'naatri-blog' }],
    reason: 'A grandchild’s daughter is called panatini, the feminine form of panati.',
    sources: ['bamsawali', 'naatri-blog'],
    approved: false,
    disputed: true,
    disputeNote: 'bamsawali lists पनातिनी (panatini) for great-granddaughter, while naatri-blog lists जिजुनातिनी (jijunatini) and places पनातिनी one generation lower.'
  },
  samdhi: {
    id: 'samdhi',
    relationLabel: 'Child’s father-in-law',
    speakerScope: 'both',
    devanagari: 'सम्धी',
    roman: 'samdhi',
    variants: [{ devanagari: 'सम्धि', roman: 'samdhi' }],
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
    variants: [
      { devanagari: 'ससुरो', roman: 'sasuro' },
      { devanagari: 'बुबा', roman: 'buba', note: 'common when speaking to his face' }
    ],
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
    variants: [
      { devanagari: 'सासु', roman: 'sasu' },
      { devanagari: 'आमा', roman: 'ama', note: 'common when speaking to her face' }
    ],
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
    variants: [
      { devanagari: 'हजुरससुरा', roman: 'hajursasura', note: 'specific in-law form' },
      { devanagari: 'बाजे', roman: 'baje' }
    ],
    reason: 'You address your spouse’s grandfather as hajurbuba (or hajursasura), matching how they call you natibuhari or natijwain.',
    sources: ['bamsawali'],
    approved: false,
    disputed: false,
    reviewNote: 'Inferred reciprocal of natibuhari/natijwain; confirm whether हजुरबुबा or हजुरससुरा is preferred.'
  },
  spouse_hajurama: {
    id: 'spouse_hajurama',
    relationLabel: 'Spouse’s grandmother',
    speakerScope: 'both',
    devanagari: 'हजुरआमा',
    roman: 'hajurama',
    variants: [
      { devanagari: 'हजुरसासू', roman: 'hajursasu', note: 'specific in-law form' },
      { devanagari: 'बज्यै', roman: 'bajyai' }
    ],
    reason: 'You address your spouse’s grandmother as hajurama (or hajursasu), matching how they call you natibuhari or natijwain.',
    sources: ['bamsawali'],
    approved: false,
    disputed: false,
    reviewNote: 'Inferred reciprocal of natibuhari/natijwain; confirm whether हजुरआमा or हजुरसासू is preferred.'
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
    variants: [{ devanagari: 'सालो', roman: 'salo' }],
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
      { devanagari: 'दिदी', roman: 'didi', note: 'nepalgo, common in address' },
      { devanagari: 'ठूली साली', roman: 'thuli sali', note: 'naatri-blog' }
    ],
    reason: 'Because she is older than your wife, many families give her a senior in-law title (jethisasu), though others simply call her didi.',
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog'],
    approved: false,
    disputed: true,
    disputeNote: 'bamsawali and omniglot give जेठीसासू (jethisasu), nepalgo gives दिदी (didi), and naatri-blog gives ठूली साली (thuli sali).'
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
    variants: [{ devanagari: 'दिदी', roman: 'didi', note: 'short address' }],
    reason: 'Your wife’s elder brother’s wife is called jethan didi, combining jethan with elder sister.',
    sources: ['omniglot', 'nepalgo'],
    approved: false,
    disputed: false,
    reviewNote: 'Listed in omniglot and nepalgo; confirm with a Nepali speaker.'
  },
  sala_wife: {
    id: 'sala_wife',
    relationLabel: 'Wife’s younger brother’s wife',
    speakerScope: 'm',
    devanagari: 'बहिनी',
    roman: 'bahini',
    variants: [{ devanagari: 'साली बुहारी', roman: 'sali buhari', note: 'descriptive' }],
    reason: 'Your wife’s younger brother’s wife is addressed as bahini in standard usage.',
    sources: ['omniglot', 'nepalgo'],
    approved: false,
    disputed: true,
    disputeNote: 'omniglot and nepalgo both give बहिनी (bahini), while bamsawali and naatri-blog do not list this relation.'
  },
  sadhu_dai: {
    id: 'sadhu_dai',
    relationLabel: 'Wife’s elder sister’s husband',
    speakerScope: 'm',
    devanagari: 'साढुदाइ',
    roman: 'sadhu-dai',
    variants: [
      { devanagari: 'साढु', roman: 'sadhu' },
      { devanagari: 'दाइ', roman: 'dai', note: 'nepalgo' }
    ],
    reason: 'Husbands of two sisters are sadhu to each other, with -dai for the elder sister’s husband.',
    sources: ['bamsawali', 'omniglot', 'nepalgo'],
    approved: false,
    disputed: true,
    disputeNote: 'omniglot and bamsawali give साढु दाइ (sadhu-dai), while nepalgo lists दाइ (dai).'
  },
  sadhu_bhai: {
    id: 'sadhu_bhai',
    relationLabel: 'Wife’s younger sister’s husband',
    speakerScope: 'm',
    devanagari: 'साढुभाइ',
    roman: 'sadhu-bhai',
    variants: [{ devanagari: 'साढु', roman: 'sadhu' }],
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
    variants: [{ devanagari: 'जेठाज्यू', roman: 'jethajyu' }],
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
    variants: [{ devanagari: 'दिदी', roman: 'didi', note: 'common in address' }],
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
    variants: [{ devanagari: 'देबर', roman: 'debar' }],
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
    variants: [{ devanagari: 'देवरानी', roman: 'dewarani', note: 'omniglot' }],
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
    variants: [{ devanagari: 'आमाजु', roman: 'aamaju' }],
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
    variants: [
      { devanagari: 'बुवा', roman: 'buwa', note: 'nepalgo' },
      { devanagari: 'भिनाजु', roman: 'bhinaju', note: 'used in some families' }
    ],
    reason: 'Traditional Nepali sources give buba or buwa for your husband’s elder sister’s husband, matching the senior title amaju, though some families say bhinaju or dai.',
    sources: ['omniglot', 'nepalgo'],
    approved: false,
    disputed: true,
    disputeNote: 'omniglot gives बुबा (buba) and nepalgo gives बुवा (buwa), while bamsawali, naatri-blog, and nepalansh omit it; needs a Nepali speaker’s check.'
  },
  nandebhai: {
    id: 'nandebhai',
    relationLabel: 'Husband’s younger sister’s husband',
    speakerScope: 'f',
    devanagari: 'नन्देभाइ',
    roman: 'nandebhai',
    variants: [
      { devanagari: 'नन्दे भाइ', roman: 'nande bhai', note: 'omniglot' },
      { devanagari: 'नन्दभाइ', roman: 'nandabhai', note: 'nepalgo' }
    ],
    reason: 'Your husband’s younger sister’s husband is called nandebhai, linking him to nanda.',
    sources: ['omniglot', 'nepalgo'],
    approved: false,
    disputed: true,
    disputeNote: 'omniglot gives नन्दे भाइ and nepalgo gives नन्दभाइ; bamsawali and naatri-blog do not list this relation.'
  },

  // --- Sibling's spouse's siblings (Solti / Soltini) ---
  solti: {
    id: 'solti',
    relationLabel: 'Sibling’s spouse’s brother',
    speakerScope: 'both',
    devanagari: 'सोल्टी',
    roman: 'solti',
    variants: [{ devanagari: 'सोल्टा', roman: 'solta' }],
    reason: 'Your sibling’s spouse’s brother is your solti, a two-way in-law peer term.',
    sources: ['nepalgo'],
    approved: false,
    disputed: true,
    disputeNote: 'Only nepalgo documents सोल्टी (solti) among our saved sources; originally brother’s wife’s brother, often used broadly for any sibling’s spouse’s brother.'
  },
  soltini: {
    id: 'soltini',
    relationLabel: 'Sibling’s spouse’s sister',
    speakerScope: 'both',
    devanagari: 'सोल्टिनी',
    roman: 'soltini',
    variants: [{ devanagari: 'सोल्टिना', roman: 'soltina' }],
    reason: 'Your sibling’s spouse’s sister is your soltini, a two-way in-law peer term.',
    sources: ['nepalgo'],
    approved: false,
    disputed: true,
    disputeNote: 'Only nepalgo documents सोल्टिनी (soltini) among our saved sources; check whether your family uses it for both brother’s and sister’s in-laws.'
  },

  // --- Sibling's grandchildren (reciprocal for grandfather's brother & his wife) ---
  sibling_grandson: {
    id: 'sibling_grandson',
    relationLabel: 'Brother’s grandson',
    speakerScope: 'both',
    devanagari: 'नाति',
    roman: 'nati',
    variants: [],
    reason: 'Your brother’s grandson is called nati, just like your own grandson, matching why he calls you thulohajurbuba or kanchhahajurbuba.',
    sources: ['bamsawali'],
    approved: false,
    disputed: false,
    reviewNote: 'Inferred reciprocal of grandfather’s brother; confirm with a Nepali speaker.'
  },
  sibling_granddaughter: {
    id: 'sibling_granddaughter',
    relationLabel: 'Brother’s granddaughter',
    speakerScope: 'both',
    devanagari: 'नातिनी',
    roman: 'natini',
    variants: [],
    reason: 'Your brother’s granddaughter is called natini, just like your own granddaughter.',
    sources: ['bamsawali'],
    approved: false,
    disputed: false,
    reviewNote: 'Inferred reciprocal of grandfather’s brother; confirm with a Nepali speaker.'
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
  extraVariantsMale?: { devanagari: string; roman: string; note?: string }[];
  extraVariantsFemale?: { devanagari: string; roman: string; note?: string }[];
  disputed?: boolean;
  disputeNote?: string;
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
    extraVariantsMale: [
      { devanagari: 'भानिज दाइ / भानिज भाइ', roman: 'bhanij dai / bhai', note: 'omniglot' }
    ],
    extraVariantsFemale: [
      { devanagari: 'भान्जी दिदी / भान्जी बहिनी', roman: 'bhanji didi / bahini', note: 'omniglot' }
    ],
    disputed: true,
    disputeNote: 'bamsawali, nepalgo, naatri-blog, and nepalansh use sibling address (दाइ/भाइ/दिदी/बहिनी) with फुपूको छोरा/छोरी, while omniglot lists भानिज दाइ/भाइ and भान्जी दिदी/बहिनी.'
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

  return {
    id: `cousin_${branchKey}_${cousinGender}_${relativeAge}`,
    relationLabel: `${meta.label} ${childWord} (${ageWord} than you)`,
    speakerScope: 'both',
    devanagari,
    roman,
    variants: [
      ...(isMale && isOlder ? [{ devanagari: 'दाजु', roman: 'daju', note: 'formal' }] : []),
      ...(isMale ? (meta.extraVariantsMale ?? []) : (meta.extraVariantsFemale ?? []))
    ],
    descriptionDevanagari: descDevanagari,
    descriptionRoman: descRoman,
    reason: `Nepali has no separate word for cousin, so you call an ${ageWord} cousin ${roman} like a sibling and describe the relation as ${descRoman}.`,
    sources: ['bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh'],
    approved: false,
    disputed: Boolean(meta.disputed),
    disputeNote: meta.disputeNote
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
