// Two models against each other, one landing page per pair: /models/compare/<slug>/.
// Only the words live here. Every number on the page comes from models.json, and pairs.test.ts fails when a new
// score makes one of these sentences untrue.
export interface PairSide { model: string; when: string; jobs: { id: string; why: string }[] }
export interface Pair { slug: string; a: PairSide; b: PairSide; description: string }

export const PAIRS: Pair[] = [
  {
    slug: 'gpt-6-3-astra-vs-gemini-4-neon',
    description: 'GPT-6.3 Astra or Gemini 4 Neon? Eleven jobs scored side by side, with the price of a finished task and a race at real writing speed.',
    a: {
      model: 'GPT-6.3 Astra',
      when: 'when a customer will see it',
      jobs: [
        { id: 'frontend', why: 'Pages, forms and calculators people click. The widest gap of all.' },
        { id: 'copy', why: 'Headlines, ads and landing pages.' },
        { id: 'finance', why: 'Margins, forecasts and pricing sheets.' },
      ],
    },
    b: {
      model: 'Gemini 4 Neon',
      when: 'when it runs without you',
      jobs: [
        { id: 'research', why: 'Answers you will quote to somebody else.' },
        { id: 'automation', why: 'Steps across mail, sheets and the CRM.' },
        { id: 'articles', why: 'Long drafts. Close to a tie, and the words come faster.' },
      ],
    },
  },
];
/** What both models write in the race. */
export const RACE_TEXT = 'Your pipeline review starts with the wrong question. You ask how much is in it. Ask what moved since last Monday. A deal that sits in one stage for six weeks is not a deal, it is a name in a list. Take the ten largest ones and write down the next step for each, with a date and a person on the other side. No date means it leaves the forecast today. You will lose a third of the number and none of the revenue. Then look at what is left. Two or three deals will need you this week, and now you know which. Call those people first. The rest of the meeting can be an email. Do this four Mondays in a row and the forecast stops being a mood. It becomes a list of things somebody promised to do, and you can check whether they did.';
