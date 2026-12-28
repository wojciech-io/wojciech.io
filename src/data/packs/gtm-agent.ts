// What the page of the gtm-agent folder shows from inside the folder: the finished example result and five of its
// files, copied from the folder as they are. Everything in it is invented: the companies, the addresses (.example)
// and the numbers. Only this much of the folder is public; the folder itself is in the private bucket (src/lib/packs.ts).
// The sheet, the mail and the files stay in English in every language, because that is what the folder holds. The
// reasons on the chart are explanations, so they are marked for translation.
import { _ } from '../../lib/models-i18n';

export interface SheetRow { company: string; score: number; signal: string; source: string }
export const SHEET: SheetRow[] = [
  { company: "Vintermark Supply", score: 9, signal: "Three open jobs in accounts payable", source: "vintermark.example/jobs" },
  { company: "Ostrelle Wholesale", score: 8, signal: "Two open jobs in purchasing", source: "ostrelle.example/careers" },
  { company: "Dravic Foods", score: 8, signal: "New CFO since October", source: "dravicfoods.example/news/cfo" },
  { company: "Pellham Parts", score: 7, signal: "Two open jobs in finance", source: "pellham.example/jobs" },
  { company: "Haverlund Paper", score: 7, signal: "New Head of Finance since September", source: "haverlund.example/om-oss/nyheter" },
  { company: "Lumeko Tools", score: 6, signal: "Two open jobs in purchasing", source: "lumeko.example/careers" },
  { company: "Quillstone Trade", score: 5, signal: "New warehouse", source: "quillstone.example/aktuelles/lager" },
  { company: "Zorvane Fixings", score: 4, signal: "Raised money, long ago", source: "zorvane.example/press/funding" },
  { company: "Mirrenbeck Dairy", score: 1, signal: "Nothing new", source: "" },
  { company: "Oakmere Holding", score: 1, signal: "Nothing new", source: "" },
];
/** The row of the sheet the mail is drawn from, and the words of the mail they become. */
export const HIT = { company: "Vintermark Supply", signal: "Three open jobs in accounts payable" };
export const MAIL = {
  to: "Head of Finance, Vintermark Supply",
  subject: "Three open jobs in accounts payable",
  body: ["Hi,", "You have three open jobs in accounts payable, and your second warehouse has been running since October.", "More deliveries usually mean more invoices that do not match the order. Until the team is staffed, someone compares them by hand and wrong prices get paid.", "A food wholesaler with 140 people now closes the month in 4 days instead of 9, because Tallybrook makes that comparison for them.", "Can we take 15 minutes to go through last month’s invoices?"],
  mark: "You have three open jobs in accounts payable",
};

/** Ten companies on three steps: 1 found, 2 look like your customers, 3 still true after a second look and get a mail. */
export interface Lane { company: string; stage: 1 | 2 | 3; why: string }
export const LANES: Lane[] = [
  { company: "Vintermark Supply", stage: 3, why: _("You have three open jobs in accounts payable, and your second warehouse has been running since October.") },
  { company: "Ostrelle Wholesale", stage: 3, why: _("In your November interview you said month-end takes too long. Since September it includes Germany as well.") },
  { company: "Dravic Foods", stage: 3, why: _("You are hiring two people for accounts payable.") },
  { company: "Pellham Parts", stage: 2, why: _("New accounting system since September") },
  { company: "Haverlund Paper", stage: 2, why: _("Their problem is paper prices rather than invoices") },
  { company: "Lumeko Tools", stage: 1, why: _("Only one reason to write") },
  { company: "Quillstone Trade", stage: 1, why: _("No sign from finance") },
  { company: "Zorvane Fixings", stage: 1, why: _("Nothing new in six months") },
  { company: "Mirrenbeck Dairy", stage: 1, why: _("Already a customer") },
  { company: "Oakmere Holding", stage: 1, why: _("Holding company, too small") },
];

/** Five files of the folder: what each is for, its name, and its text. The skill is cut after its first 30 lines. */
export interface PackFile { label: string; name: string; text: string }
export const FILES: PackFile[] = [
  { label: _("Who you look for"), name: "profile.md", text: "# Who we look for (invented example)\n\n**Industry:** wholesale and distribution of physical goods\n**Employees:** 50 to 300\n**Where:** Nordics, Germany, Netherlands\n**Tools they use:** any accounting system\n\n## Points\nEvery company starts at 4.\n- +2: a new head of finance in the last 90 days\n- +2: two or more open jobs in finance or purchasing\n- +1: a new warehouse, country or product line in the last six months\n- +1: says in public that month-end or supplier prices are a problem\n- -2: fewer than 20 suppliers" },
  { label: _("Deals you won"), name: "past-wins.md", text: "# Deals we won (invented example)\n\n## Food wholesaler, 140 people\n- **What happened before they talked to us:** a new Head of Finance and two open jobs in accounts payable\n- **Who replied:** Head of Finance, five weeks after starting\n- **The real problem:** \"I cannot see what we overpaid until the quarter is over\"\n- **What worked in the email:** the number of open jobs in accounts payable\n- **What did not:** an email about saving time in general" },
  { label: _("Who to leave out"), name: "disqualifiers.md", text: "# Leave these out (invented example)\n\n- Agencies, consulting firms and holding companies\n- Fewer than 50 or more than 300 employees\n- Outside the Nordics, Germany and the Netherlands\n- Competitors named in `what-we-sell.md`\n- Already a customer: Mirrenbeck Dairy (fictional)\n- Being sold or merged, or large layoffs in the last 90 days" },
  { label: _("How you write"), name: "how-we-write.md", text: "# How we write (invented example)\n\n## The one thing we ask for\n**First email:** a 15-minute call about last month's invoices\n**Softer version for follow-ups:** a one-page example from a wholesaler of the same size\n\n## Voice\n- Short sentences, one idea in each.\n- A fact about their company in the first line, never praise.\n- Plain words. Write as a colleague would.\n\n## Never write\nOne phrase per line. The check reads this list.\n- I hope this email finds you well\n- I wanted to reach out\n- leading provider\n- synergies\n- quick question\n- just checking in\n\n## Sequence\n- At most three emails.\n- At least four days between them." },
  { label: _("What Claude is told"), name: "write-emails/SKILL.md", text: "Read first: `clients/$0/profile.md`, `signals.md`, `disqualifiers.md` and `past-wins.md`, then `what-we-sell.md` and `how-we-write.md`. The last two are in `clients/$0/` when that client has its own, otherwise in `context/`.\n\nIf no name was given, or `clients/$0` does not exist, list the folders in `clients` and ask which one. If a file still has blanks in square brackets, name them and ask for the missing facts. Do not make them up.\n\n## Work\nTake the newest `*-checked.csv` in `outputs/$0` and write only to companies marked PASS. If there is no such file, run `/check-accounts $0` first.\n\nEach email has four parts and fewer than 100 words:\n1. **What you saw.** One fact from their signal, with no praise.\n2. **Why it matters.** The problem that fact usually brings, in their words.\n3. **Proof.** One result from `what-we-sell.md`, exactly as written there.\n4. **One ask.** The one in `how-we-write.md`. Only one question in the whole email.\n\nThe subject has at most 8 words and says what the email is about. Two emails in one file never share the same first line.\n\nWrite to a job title. Do not look for names or addresses.\n\n## Result\nWrite `outputs/$0/<today as YYYY-MM-DD>-emails.csv` with the columns `company, recipient_title, subject, body, source`. `source` is the link behind the first line.\n\nRun `python3 scripts/check.py $0` and fix what it lists. Show the two strongest and the weakest, and say why. These are drafts: do not send anything." },
];
