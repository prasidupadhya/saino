/** Things people say that are not about a relative. */
export type Topic = 'hello' | 'how' | 'thanks' | 'bye' | 'who' | 'help' | 'maker' | 'praise' | 'fine';

/** Phrases for each topic, with | between them. The first one found wins, so longer talk goes first. */
const PHRASES: [Topic, string][] = [
  ['how', 'how are you doing|how are you|how r u|how are u|how do you do|how is it going|hows it going|how you doing|whats up|what is up|sup|wassup|' +
    'k cha khabar|ke cha khabar|k chha khabar|ke chha khabar|k cha|ke cha|k chha|ke chha|k xa|kasto cha|kasto chha|sanchai hunuhunchha|sanchai|' +
    'के छ खबर|के छ|कस्तो छ|सन्चै हुनुहुन्छ|सन्चै'],
  ['maker', 'who made you|who made this|who built you|who built this|who created you|who created this|who is your maker|who owns you|kasle banako|कसले बनाएको'],
  ['who', 'who are you|who r u|what are you|whats your name|what is your name|your name|are you ai|are you an ai|are you a bot|are you a robot|are you chatgpt|' +
    'are you real|are you human|how old are you|where are you from|what is saino|whats saino|what does saino mean|what is this|' +
    'timi ko ho|tapai ko ho|timro naam ke ho|timro nam k ho|तिमी को हौ|तपाईं को हो|तिम्रो नाम के हो|साइनो के हो'],
  ['help', 'what can you do|what do you do|what can i ask|what should i ask|what do you know|how does this work|how does it work|how do i use this|how to use|' +
    'can you help me|can you help|help me|help|do you speak nepali|do you speak english|do you know nepali|maddat|मद्दत'],
  ['thanks', 'thank you so much|thank you very much|thank you|thank u|thanks a lot|thanks|thankyou|thanku|thnx|thx|tysm|ty|dhanyabaad|dhanyabad|dhanyawad|dhanyavad|धन्यवाद'],
  ['bye', 'goodbye|good bye|bye bye|bye|see you later|see you|see ya|cya|good night|take care|pheri bhetaula|feri vetaula|subha ratri|फेरि भेटौँला|फेरि भेटौंला|शुभ रात्री|शुभ रात्रि|बाई'],
  ['praise', 'i love you|i love this|i love it|love you|love this|love it|you are the best|you are great|you are good|you are awesome|you are amazing|you are smart|you are cute|' +
    'good job|well done|very good|so good|so cool|awesome|amazing|excellent|perfect|great job|nice|cool|wow|ramro cha|ramro chha|ramro|dami|babal|राम्रो छ|राम्रो|दामी|great app'],
  ['hello', 'namaskaram|namaskar|namaskaar|namaste|namastey|namste|nameste|namasthe|good morning|good afternoon|good evening|subha prabhat|subhaprabhat|jay nepal|' +
    'hello there|hi there|hello|helo|hallo|hullo|hlo|hlw|hey|heya|hiya|hi|hy|yo|greetings|my name is|mero naam|' +
    'नमस्कार|नमस्ते|शुभ प्रभात|हेलो|हेल्लो|हाई|जय नेपाल'],
  ['fine', 'i am fine|i am good|im fine|im good|okay|ok|okey|k|yes|yeah|yep|no|nope|no thanks|sorry|my bad|lol|haha|hahaha|hehe|hunchha|huncha|hajur|la|ठीक छ|हुन्छ|हजुर']
];

/** Finds small talk in a message, and what else it says. */
export function readTopic(message: string): { topic: Topic; rest: string } | undefined {
  const words = message
    .toLowerCase()
    .normalize('NFC')
    .replace(/['‘’`´]/g, '')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    // "Hiiii" and "hellooo"
    .replace(/([a-z])\1{2,}/g, '$1');
  const text = ` ${words.trim()} `;
  for (const [topic, phrases] of PHRASES) {
    const said = phrases.split('|').find((phrase) => text.includes(` ${phrase} `));
    if (said) return { topic, rest: text.replace(` ${said} `, ' ').replace(/ (?:my )?(?:friend|sathi|saathi|everyone|साथी) /, ' ') };
  }
  return undefined;
}
