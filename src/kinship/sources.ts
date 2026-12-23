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
  academy: {
    title: 'प्रज्ञा नेपाली बृहत् शब्दकोश',
    by: 'Nepal Academy, read through शब्दसखा',
    url: 'https://sabdasakha.com/',
    use: 'The national dictionary. It settles most in-laws, nieces and nephews.'
  },
  'turner-1931': {
    title: 'A Comparative and Etymological Dictionary of the Nepali Language',
    by: 'Ralph Lilley Turner, 1931, hosted by the University of Chicago',
    url: 'https://dsal.uchicago.edu/dictionaries/turner/',
    use: 'Older meanings, such as what a man calls his wife’s brother’s children, and who a solti is.'
  },
  'van-driem-2019': {
    title: 'The dynamics of Nepali pronominal distinctions in familiar, casual and formal relationships',
    by: 'George van Driem, University of Bern, 2019',
    url: 'https://www.isw.unibe.ch/e41142/e41180/e523709/e847724/2019c_ger.pdf',
    use: 'A linguist’s account of nearly every relative, for a man and a woman speaking, and whether to say ta, timi or tapai.'
  },
  'peace-corps': {
    title: 'Basic Course in Spoken Nepali',
    by: 'Peace Corps Nepal',
    url: 'https://www.livelingua.com/peace-corps/Nepali/Basic-Course-in-Spoken-Nepali.pdf',
    use: 'A family word list on pages 219 and 220, based on everyday speech.'
  },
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
  },
  'prasain-2007': {
    title: 'A Comparative Study on the Terms of Address in the Assamese, Nepali and English Languages',
    by: 'Ganga Prasain, master’s thesis, Tribhuvan University, 2007',
    url: 'https://elibrary.tucl.edu.np/JQ99OgQIizUxyjI9nB0on9OyLkqsGIf4/api/core/bitstreams/82efbccb-6317-4c48-8adb-ba7cd4c68c4f/content',
    use: 'Nepali words for uncles, aunts and in-laws, next to Assamese and English.'
  },
  nepalayak: {
    title: 'Les liens familiaux au Népal',
    by: 'Lauren, NepalaYak, 2020',
    url: 'https://nepalayak.com/les-liens-familiaux-au-nepal/',
    use: 'A French guide that says Nepali makes no difference between siblings and cousins.'
  },
  ratopati: {
    title: 'माइतीको माया कि कर्मघरको मर्यादा ?',
    by: 'Ratopati blog',
    url: 'https://www.ratopati.com/story/611746/love-of-family-or-dignity-of-the-workplace',
    use: 'A family story whose writer calls their grandfather’s sister phupu hajurama.'
  }
};

/** Read and compared, but no word in Saino depends on these alone. */
export const ALSO_READ: readonly Source[] = [
  {
    title: 'श्रीमान् (Shriman)',
    by: 'NepaliSabda',
    url: 'https://nepalisabda.com/words/shriman',
    use: 'Says a wife never calls her husband this to his face, and says hajur instead.'
  },
  {
    title: 'श्रीमती (Shrimati)',
    by: 'NepaliSabda',
    url: 'https://nepalisabda.com/words/shrimati',
    use: 'Says a husband may use his wife’s name at home.'
  },
  {
    title: 'बुढी (Budhi)',
    by: 'NepaliSabda',
    url: 'https://nepalisabda.com/words/budhi',
    use: 'Lists budhi as an informal word a husband says to his wife.'
  },
  {
    title: 'छोरा (Chhora)',
    by: 'NepaliSabda',
    url: 'https://nepalisabda.com/words/chhora',
    use: 'Says parents call a son babu at home.'
  },
  {
    title: 'छोरी (Chhori)',
    by: 'NepaliSabda',
    url: 'https://nepalisabda.com/words/chhori',
    use: 'Says parents call a daughter nani at home.'
  },
  {
    title: 'भतिजी (Bhatiji)',
    by: 'NepaliSabda',
    url: 'https://nepalisabda.com/words/bhatiji',
    use: 'Says many people simply call a brother’s daughter chhori.'
  },
  {
    title: 'सासू (Sasu)',
    by: 'NepaliSabda',
    url: 'https://nepalisabda.com/words/sasu',
    use: 'Says you rarely call her sasu to her face.'
  },
  {
    title: 'सम्धिनी (Samdhini)',
    by: 'NepaliSabda',
    url: 'https://nepalisabda.com/words/samdhini',
    use: 'Gives samdhini-jyu as the way to speak to her.'
  },
  {
    title: 'बुहारी पनि मान्छे हुन्, मेसिन होइनन्',
    by: 'Renuka Solu, Nepal Lekh',
    url: 'https://nepallekh.com/1356/',
    use: 'A mother-in-law’s column: they call their buhari nani, and she calls them ama and baba.'
  },
  {
    title: 'जेठाजु (Jethaju)',
    by: 'NepaliSabda',
    url: 'https://nepalisabda.com/words/jethaju',
    use: 'Says a woman calls him dai or jethaju to his face, never by name.'
  },
  {
    title: 'देवर (Devar)',
    by: 'NepaliSabda',
    url: 'https://nepalisabda.com/words/devar',
    use: 'Says to call him bhai or use his name.'
  },
  {
    title: 'भिनाजु (Bhinaju)',
    by: 'NepaliSabda',
    url: 'https://nepalisabda.com/words/bhinaju',
    use: 'Confirms bhinaju is also what you say to his face.'
  },
  {
    title: 'नन्द (Nanda)',
    by: 'NepaliSabda',
    url: 'https://nepalisabda.com/words/nanda',
    use: 'Says to use nanda or her name.'
  },
  {
    title: 'बुहारी (Buhari)',
    by: 'NepaliSabda',
    url: 'https://nepalisabda.com/words/buhari',
    use: 'Elders often use her name, nani or chhori instead.'
  },
  {
    title: 'What Do You Call Your Husband’s Brother?',
    by: 'Naatri',
    url: 'https://naatri.com/blog/en/what-do-you-call-your-husbands-brother',
    use: 'In-laws in Nepali, next to Hindi and English.'
  },
  {
    title: 'A Course in Nepali',
    by: 'David Matthews, School of Oriental and African Studies, 1984',
    url: 'https://openlibrary.org/works/OL5205544W',
    use: 'Its list of relatives says cousins are simply brothers and sisters, with no special words in common use.'
  },
  {
    title: 'Nepali/Relations',
    by: 'Wikibooks',
    url: 'https://en.wikibooks.org/wiki/Nepali/Relations',
    use: 'Different nephew and niece words for a man and a woman, and when to say dai or didi to in-laws.'
  },
  {
    title: 'नाता',
    by: 'Nepali Wikipedia',
    url: 'https://ne.wikipedia.org/wiki/नाता',
    use: 'A list of relatives by birth and by marriage.'
  },
  {
    title: 'Nepali family members',
    by: 'Wiktionary',
    url: 'https://en.wiktionary.org/wiki/Category:ne:Family_members',
    use: 'Single entries for kaka, jethan, jwain, panati and others, many citing the Nepal Academy dictionary.'
  },
  {
    title: 'Brahman and Chhetri of Nepal',
    by: 'Encyclopedia.com',
    url: 'https://www.encyclopedia.com/humanities/encyclopedias-almanacs-transcripts-and-maps/brahman-and-chhetri-nepal',
    use: 'Says all first cousins are addressed by sibling words.'
  },
  {
    title: 'नाता–सम्बन्धको शक्ति',
    by: 'Himal Khabarpatrika',
    url: 'https://archive.himalkhabar.com/83615',
    use: 'Why Nepali has so many relation words, and which come by birth or marriage.'
  },
  {
    title: 'नाता सामाजिक सम्बन्धको कडी',
    by: 'Gorkhapatra',
    url: 'https://gorkhapatraonline.com/news/199904',
    use: 'How close each relation is, and customs around jethaju and jethi sasu.'
  },
  {
    title: 'नेपाली सम्बोधन व्यवस्था',
    by: 'Khagen Sharma',
    url: 'http://nepali.50webs.com/Culture/sambodhan.htm',
    use: 'How people are addressed by age, including dai and daju in Assam, Sikkim and Darjeeling.'
  },
  {
    title: 'Kinship Terms of Sinjali, Nepali and English',
    by: 'Jang Bahadur Budha, thesis, Tribhuvan University, 2010',
    url: 'https://elibrary.tucl.edu.np/items/c18bb221-f458-44a2-b26d-c18798059c78',
    use: 'We read the summary only. Sinjali, from Sinja, has even more relation words than Nepali.'
  },
  {
    title: 'Book review: Kinship Studies in Nepali Anthropology',
    by: 'Tribhuvan University Journal, 2017',
    url: 'https://nepjol.info/index.php/TUJ/article/view/25362/21231',
    use: 'Background on how family relations in Nepal have been studied.'
  },
  {
    title: 'Nepali Familial Relationships (Immediate Family)',
    by: 'University of Wisconsin',
    url: 'https://wisc.pb.unizin.org/lctlresources/chapter/nepali-familial-relationships-immediate-family/',
    use: 'Parents, siblings and grandparents, and how birth order is used.'
  },
  {
    title: 'Nepali Family and Relationship Vocabulary',
    by: 'Speak Fluently, 2026',
    url: 'https://speakfluentli.com/nepali/blog/nepali-family-relationship-vocabulary',
    use: 'A short list checked against Turner’s dictionary.'
  },
  {
    title: 'What are the complex kinship terms for in-laws in Nepali?',
    by: 'Talkpal',
    url: 'https://talkpal.ai/culture/what-are-the-complex-kinship-terms-for-in-laws-in-nepali/',
    use: 'A short list of in-laws, used only for comparison.'
  },
  {
    title: 'Relationships In Nepali',
    by: 'Ling',
    url: 'https://ling-app.com/blog/relationships-in-nepali/',
    use: 'Another beginner’s list, used only for comparison.'
  },
  {
    title: 'जेठानी (Jethani)',
    by: 'NepaliSabda',
    url: 'https://nepalisabda.com/words/jethani',
    use: 'Confirms jethani, and jethaju as its male pair.'
  },
  {
    title: 'फुपू (Phupu)',
    by: 'NepaliSabda',
    url: 'https://nepalisabda.com/words/phupu',
    use: 'Confirms phupu, with a note on cousin marriage in Gurung and Magar communities.'
  },
  {
    title: 'सम्धी (Samdhi)',
    by: 'NepaliSabda',
    url: 'https://nepalisabda.com/words/samdhi',
    use: 'Confirms samdhi and samdhini.'
  },
  {
    title: 'नेपाली शब्दसमूह',
    by: 'Nepali Wiktionary',
    url: 'https://ne.wiktionary.org/wiki/नेपाली_शब्दसमूह_२२_ज',
    use: 'Full dictionary pages. They confirm janati is a grandson’s grandson, and khanati is his son.'
  },
  {
    title: 'What Do You Call Your Grandson?',
    by: 'Naatri',
    url: 'https://naatri.com/blog/en/what-do-you-call-your-grandson',
    use: 'Counts six generations down in a different order: nati, jijunati, panati, khanati, janati.'
  },
  {
    title: 'खनाति',
    by: 'Wiktionary',
    url: 'https://en.wiktionary.org/wiki/खनाति',
    use: 'Lists the word with its other spelling, khanati with a long i.'
  },
  {
    title: 'Baraju',
    by: 'Wisdom Library',
    url: 'https://www.wisdomlib.org/definition/baraju',
    use: 'Barajyu, another word for a great-grandfather.'
  },
  {
    title: 'Great grandfather meaning in Nepali',
    by: 'Nepali to English Dictionary',
    url: 'https://dictionary.nepaliexpert.com/english-to-nepali/search/term/great%20grandfather',
    use: 'Also gives barajyu.'
  },
  {
    title: '30 Relationship Names in Newari Language',
    by: 'Nepali Names',
    url: 'https://www.nepalinames.com/blog/35-relationship-names-in-newari-language',
    use: 'Not about Nepali: in Newari, mama means an uncle’s wife.'
  },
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
