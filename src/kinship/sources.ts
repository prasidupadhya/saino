import type { SourceKey } from './types.ts';

interface Source {
  title: string;
  by: string;
  url: string;
  /** What it gave us, or why no word rests on it. */
  use: string;
}

/** Pages that words are checked against. A term's `sources` point here. */
export const SOURCES: Record<SourceKey, Source> = {
  bamsawali: {
    title: 'Relations and address',
    by: 'Bamsawali',
    url: 'https://www.bamsawali.com/nata',
    use: 'A long word list, including grandparents’ brothers and great-grandchildren.'
  },
  omniglot: {
    title: 'Family words in Nepali',
    by: 'Omniglot, with details from Arnav Darnal',
    url: 'https://omniglot.com/language/kinship/nepali.htm',
    use: 'Every side of the family, with separate words for a phupu’s children.'
  },
  nepalgo: {
    title: 'Vocabulary: Family and Kinship',
    by: 'Nissim, Nepalgo, 2013, updated 2023',
    url: 'https://nepalgo.de/vocabulary/vocabulary-family-and-kinship/',
    use: 'Which words change between a man and a woman, and who a solti is.'
  },
  'naatri-blog': {
    title: 'Family Relationship Names in Nepali: What to Call Every Relative',
    by: 'Naatri, 2026',
    url: 'https://naatri.com/blog/en/family-relationship-names-in-nepali',
    use: 'Aunts, uncles, cousins, in-laws and later generations.'
  },
  nepalansh: {
    title: 'Family Relationship Names in Nepali: A Complete Guide with Meanings',
    by: 'Karun Devkota, Nepalansh, 2026',
    url: 'https://nepalansh.com/family-relationship-names-in-nepali/',
    use: 'Everyday words, and how people describe cousins.'
  },
  'rana-2005': {
    title: 'A Comparative Study of English, Nepali and Magar Kinship Terms',
    by: 'Karna Bahadur Maski Rana, master’s thesis, Tribhuvan University, 2005',
    url: 'https://elibrary.tucl.edu.np/JQ99OgQIizUxyjI9nB0on9OyLkqsGIf4/api/core/bitstreams/f173c0f9-5d16-4481-a55f-122d0bfd42d9/content',
    use: 'Interviews with more than 60 Brahmin and Kshetri adults from Kathmandu, Gorkha and Palpa. Cousins and in-laws.'
  },
  'sinha-2012': {
    title: 'Kinship Terms in Nepali Language and its Morphology',
    by: 'Prajadhip Sinha, Bairab Sarma and Bipul Shyam Purkayastha, International Journal of Computer Applications 58(9), 2012',
    url: 'https://research.ijcaonline.org/volume58/number9/pxc3883546.pdf',
    use: 'Tables for a man and a woman speaking, cousins and in-laws, from researchers in northeast India.'
  },
  'gautam-2026': {
    title: 'A Guide to Nepali Kinship Titles',
    by: 'Khem Gautam, Bhutanese Literature, 2026',
    url: 'https://bhutaneseliterature.com/a-guide-to-nepali-kinship-titles/',
    use: 'The Nepali-speaking Bhutanese tradition, with a word in front of each cousin to show which side they are from.'
  }
};

/** Read and compared, but no word in Saino depends on these alone. */
export const ALSO_READ: readonly Source[] = [
  {
    title: 'Uncle and auntie',
    by: 'The Kathmandu Post, 2014',
    url: 'https://kathmandupost.com/opinion/2014/08/26/uncle-and-auntie',
    use: 'Cousins are called dai, bhai, didi and bahini, but Tamang and some other languages separate them.'
  },
  {
    title: 'Relatives',
    by: 'Learn Nepali',
    url: 'https://learnnp.com/relatives/',
    use: 'Gives daju, bhai, didi and bahini for cousins.'
  },
  {
    title: 'Family Vocab',
    by: 'Coco’s Nepal, 2017',
    url: 'http://coconepal.blogspot.com/2017/12/family-vocab.html',
    use: 'Says the same, and that people add “cousin” in front to be exact.'
  },
  {
    title: 'Family relationship names in Nepali and English',
    by: 'Barala Kids, 2022',
    url: 'https://kidz.barala.com.np/2022/11/relationship-names-in-nepali-and-english.html',
    use: 'Lists phupu bhai and phupu bahini for a phupu’s children.'
  },
  {
    title: 'What Does “Cousin Brother” Mean?',
    by: 'Naatri',
    url: 'https://naatri.com/blog/en/what-does-cousin-brother-mean',
    use: 'How Nepali splits cousins by parent.'
  },
  {
    title: 'नाता–सम्बन्ध',
    by: 'Sirjana',
    url: 'https://sirjana.wordpress.com/tag/%E0%A4%A8%E0%A4%BE%E0%A4%A4%E0%A4%BE-%E0%A4%B8%E0%A4%AE%E0%A5%8D%E0%A4%AC%E0%A4%A8%E0%A5%8D%E0%A4%A7/',
    use: 'Why some communities call a phupu’s or mama’s children solti and soltini.'
  },
  {
    title: 'सोल्टी (Solti)',
    by: 'NepaliSabda',
    url: 'https://nepalisabda.com/words/solti',
    use: 'The same cousin meaning of solti in Tamang, Gurung, Rai, Limbu and Magar families.'
  },
  {
    title: 'भानिज (Bhanij)',
    by: 'NepaliSabda',
    url: 'https://nepalisabda.com/words/bhanij',
    use: 'Confirms that bhanij means a sister’s son.'
  },
  {
    title: '85 Family Relation Names in English and Nepali Language',
    by: 'ImNepal',
    url: 'https://www.imnepal.com/name-family-relations-english-nepali/',
    use: 'Describes cousins by parent, such as phupuko chhora.'
  },
  {
    title: '34 Blood Relationships and Other Relationships Names',
    by: 'Nepali Names',
    url: 'https://www.nepalinames.com/blog/30-nepali-names-defining-relationships',
    use: 'Agrees that a phupu says bhada and bhadaini.'
  },
  {
    title: '35+ Important Vocabulary For Family In Nepali',
    by: 'Ling',
    url: 'https://ling-app.com/blog/vocabulary-for-family-in-nepali/',
    use: 'A short beginner’s list, used only for comparison.'
  },
  {
    title: 'Kinship Terms in Bantawa, Yakkha, Koyee and Lohorung',
    by: 'Tara Mani Rai, Nepalese Linguistics, 2025',
    url: 'https://www.nepjol.info/index.php/lsnj/article/download/86188/65565/247376',
    use: 'Not about Nepali itself: how four Kirati languages name cousins.'
  }
];
