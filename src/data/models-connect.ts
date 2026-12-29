// The words of /models/connect/ in nine languages, and the buttons to press in each assistant. The names of those buttons
// stay in English, the way the settings of the assistants show them. They were read in the help pages of the makers on 28 December 2026.
import type { Lang } from '../lib/models-i18n';

export const MCP_URL = 'https://wojciech.io/mcp';
export const CLAUDE_CODE = `claude mcp add --transport http ai-models ${MCP_URL}`;

export type AssistantId = 'openai' | 'anthropic' | 'xai' | 'google';
/** `press`: the buttons in order, where PASTE is the moment to paste the address. Gemini takes a prompt instead of an address. */
export interface Assistant { id: AssistantId; name: string; href: string; press: string[] }
export const PASTE = '*';
/** In the order of the keys on the pad (scripts/render-connect-pad.py). */
export const ASSISTANTS: Assistant[] = [
  { id: 'openai', name: 'ChatGPT', href: 'https://chatgpt.com/plugins', press: ['+', 'Add custom MCP server', PASTE, 'No authentication', 'Create as a plugin'] },
  { id: 'anthropic', name: 'Claude', href: 'https://claude.ai/customize/connectors', press: ['+ Add', 'Add custom connector', 'Continue', PASTE, 'No sign-in', 'Add'] },
  { id: 'xai', name: 'Grok', href: 'https://grok.com/connectors', press: ['New Connector', 'Custom', PASTE] },
  { id: 'google', name: 'Gemini', href: 'https://gemini.google.com', press: [] },
];

export interface Words {
  title: string; description: string; h1: string; choose: string;
  copy: string; copied: string; select: string; open: string; press: string; paste: string;
  note: Record<AssistantId, string>; promptName: string; prompt: string;
  ask: string; photos: string; landing: string; cheaper: string; of100: string; checked: string;
}

/* {name} is an assistant, {url} the address of the encyclopedia in the language of the page, {date} the day of the data, {price} the price of one answer. */
export const CONNECT: Record<Lang, Words> = {
  en: {
    title: 'Connect your AI assistant to the model encyclopedia',
    description: 'Ask ChatGPT, Claude, Grok or Gemini which AI model to use and get the price, the score and the source. Free, no sign-in.',
    h1: 'Connect your assistant', choose: 'Choose your assistant', copy: 'Copy', copied: 'Copied', select: 'Select and copy', open: 'Open {name}', press: 'Then press, in this order', paste: 'Paste',
    note: { openai: 'In the browser only. Install the plugin, then start a chat with @.', anthropic: 'The free plan takes one custom connector. On a business plan an admin adds it.', xai: 'On a business plan an admin adds it.', google: 'Nothing to connect. Paste the prompt as your first message.' },
    promptName: 'Prompt for Gemini',
    prompt: 'Open {url} and help me choose an AI model. First ask what I need it for, and whether the result or the price matters more. Take numbers only from that page, with the date and a link. If you cannot open it, tell me.',
    ask: 'Now ask', photos: 'A cheap model for photos?', landing: 'Which AI model should write the copy for my landing page?', cheaper: 'And cheaper?', of100: 'of 100, {price}', checked: 'Checked on {date}. We do not store your questions.',
  },
  pl: {
    title: 'Podłącz asystenta AI do encyklopedii modeli',
    description: 'Zapytaj ChatGPT, Claude, Groka albo Gemini, który model AI wybrać. Dostaniesz cenę, wynik i źródło. Za darmo, bez logowania.',
    h1: 'Podłącz swojego asystenta', choose: 'Wybierz asystenta', copy: 'Kopiuj', copied: 'Skopiowano', select: 'Zaznacz i skopiuj', open: 'Otwórz {name}', press: 'Potem naciśnij po kolei', paste: 'Wklej',
    note: { openai: 'Tylko w przeglądarce. Zainstaluj wtyczkę, a rozmowę zacznij od @.', anthropic: 'Darmowy plan przyjmuje jeden własny konektor. W planie firmowym dodaje go administrator.', xai: 'W planie firmowym dodaje go administrator.', google: 'Niczego nie podłączasz. Wklej polecenie jako pierwszą wiadomość.' },
    promptName: 'Polecenie dla Gemini',
    prompt: 'Otwórz {url} i pomóż mi wybrać model AI. Najpierw zapytaj, do czego go potrzebuję i czy ważniejszy jest wynik, czy cena. Podawaj liczby tylko z tej strony, z datą i linkiem. Jeśli nie możesz jej otworzyć, powiedz mi to.',
    ask: 'Teraz pytaj', photos: 'Tani model do zdjęć?', landing: 'Jaki model AI napisze tekst na mój landing page?', cheaper: 'A taniej?', of100: 'na 100, {price}', checked: 'Sprawdzono: {date}. Nie zapisujemy Twoich pytań.',
  },
  de: {
    title: 'KI-Assistenten mit der Modell-Enzyklopädie verbinden',
    description: 'Fragen Sie ChatGPT, Claude, Grok oder Gemini, welches KI-Modell passt. Sie bekommen Preis, Ergebnis und Quelle. Kostenlos, ohne Anmeldung.',
    h1: 'Verbinden Sie Ihren Assistenten', choose: 'Assistenten auswählen', copy: 'Kopieren', copied: 'Kopiert', select: 'Markieren und kopieren', open: '{name} öffnen', press: 'Dann der Reihe nach drücken', paste: 'Einfügen',
    note: { openai: 'Nur im Browser. Installieren Sie das Plugin und beginnen Sie den Chat mit @.', anthropic: 'Der kostenlose Plan erlaubt einen eigenen Connector. Im Firmenplan fügt ihn ein Administrator hinzu.', xai: 'Im Firmenplan fügt ihn ein Administrator hinzu.', google: 'Sie müssen nichts verbinden. Fügen Sie den Prompt als erste Nachricht ein.' },
    promptName: 'Prompt für Gemini',
    prompt: 'Öffne {url} und hilf mir, ein KI-Modell auszuwählen. Frag zuerst, wofür ich es brauche und ob das Ergebnis oder der Preis wichtiger ist. Nimm Zahlen nur von dieser Seite, mit Datum und Link. Wenn du sie nicht öffnen kannst, sag es mir.',
    ask: 'Jetzt fragen', photos: 'Ein günstiges Modell für Fotos?', landing: 'Welches KI-Modell soll den Text für meine Landingpage schreiben?', cheaper: 'Und günstiger?', of100: 'von 100, {price}', checked: 'Geprüft am {date}. Wir speichern Ihre Fragen nicht.',
  },
  es: {
    title: 'Conecta tu asistente de IA a la enciclopedia de modelos',
    description: 'Pregunta a ChatGPT, Claude, Grok o Gemini qué modelo de IA usar. Recibes el precio, el resultado y la fuente. Gratis y sin registro.',
    h1: 'Conecta tu asistente', choose: 'Elige tu asistente', copy: 'Copiar', copied: 'Copiado', select: 'Selecciona y copia', open: 'Abrir {name}', press: 'Después pulsa en este orden', paste: 'Pegar',
    note: { openai: 'Solo en el navegador. Instala el plugin y empieza el chat con @.', anthropic: 'El plan gratuito admite un conector propio. En un plan de empresa lo añade un administrador.', xai: 'En un plan de empresa lo añade un administrador.', google: 'No hay nada que conectar. Pega el prompt como primer mensaje.' },
    promptName: 'Prompt para Gemini',
    prompt: 'Abre {url} y ayúdame a elegir un modelo de IA. Primero pregunta para qué lo necesito y si importa más el resultado o el precio. Usa solo cifras de esa página, con la fecha y un enlace. Si no puedes abrirla, dímelo.',
    ask: 'Ahora pregunta', photos: '¿Un modelo barato para fotos?', landing: '¿Qué modelo de IA debería escribir el texto de mi landing page?', cheaper: '¿Y más barato?', of100: 'de 100, {price}', checked: 'Comprobado el {date}. No guardamos tus preguntas.',
  },
  it: {
    title: 'Collega il tuo assistente IA all’enciclopedia dei modelli',
    description: 'Chiedi a ChatGPT, Claude, Grok o Gemini quale modello IA usare. Ricevi prezzo, risultato e fonte. Gratis, senza registrazione.',
    h1: 'Collega il tuo assistente', choose: 'Scegli il tuo assistente', copy: 'Copia', copied: 'Copiato', select: 'Seleziona e copia', open: 'Apri {name}', press: 'Poi premi in questo ordine', paste: 'Incolla',
    note: { openai: 'Solo nel browser. Installa il plugin e inizia la chat con @.', anthropic: 'Il piano gratuito accetta un connettore personale. Nei piani aziendali lo aggiunge un amministratore.', xai: 'Nei piani aziendali lo aggiunge un amministratore.', google: 'Non devi collegare nulla. Incolla il prompt come primo messaggio.' },
    promptName: 'Prompt per Gemini',
    prompt: 'Apri {url} e aiutami a scegliere un modello IA. Prima chiedi a cosa mi serve e se conta di più il risultato o il prezzo. Prendi i numeri solo da quella pagina, con la data e un link. Se non riesci ad aprirla, dimmelo.',
    ask: 'Ora chiedi', photos: 'Un modello economico per le foto?', landing: 'Quale modello IA dovrebbe scrivere i testi della mia landing page?', cheaper: 'E spendendo meno?', of100: 'su 100, {price}', checked: 'Verificato il {date}. Non salviamo le tue domande.',
  },
  dk: {
    title: 'Forbind din AI-assistent med modelencyklopædien',
    description: 'Spørg ChatGPT, Claude, Grok eller Gemini, hvilken AI-model du skal bruge. Du får pris, resultat og kilde. Gratis og uden login.',
    h1: 'Forbind din assistent', choose: 'Vælg din assistent', copy: 'Kopiér', copied: 'Kopieret', select: 'Markér og kopiér', open: 'Åbn {name}', press: 'Tryk derefter i denne rækkefølge', paste: 'Indsæt',
    note: { openai: 'Kun i browseren. Installér pluginet, og start chatten med @.', anthropic: 'Den gratis plan giver plads til én egen connector. I en firmaplan tilføjer en administrator den.', xai: 'I en firmaplan tilføjer en administrator den.', google: 'Du skal ikke forbinde noget. Indsæt prompten som din første besked.' },
    promptName: 'Prompt til Gemini',
    prompt: 'Åbn {url}, og hjælp mig med at vælge en AI-model. Spørg først, hvad jeg skal bruge den til, og om resultatet eller prisen betyder mest. Brug kun tal fra den side, med dato og link. Sig til, hvis du ikke kan åbne den.',
    ask: 'Spørg nu', photos: 'En billig model til fotos?', landing: 'Hvilken AI-model skal skrive teksten til min landing page?', cheaper: 'Og billigere?', of100: 'af 100, {price}', checked: 'Tjekket den {date}. Vi gemmer ikke dine spørgsmål.',
  },
  no: {
    title: 'Koble AI-assistenten din til modelleksikonet',
    description: 'Spør ChatGPT, Claude, Grok eller Gemini hvilken AI-modell du bør bruke. Du får pris, resultat og kilde. Gratis og uten innlogging.',
    h1: 'Koble til assistenten din', choose: 'Velg assistenten din', copy: 'Kopier', copied: 'Kopiert', select: 'Merk og kopier', open: 'Åpne {name}', press: 'Trykk så i denne rekkefølgen', paste: 'Lim inn',
    note: { openai: 'Bare i nettleseren. Installer pluginen, og start chatten med @.', anthropic: 'Gratisplanen har plass til én egen connector. I en bedriftsplan legger en administrator den til.', xai: 'I en bedriftsplan legger en administrator den til.', google: 'Du trenger ikke koble til noe. Lim inn prompten som første melding.' },
    promptName: 'Prompt til Gemini',
    prompt: 'Åpne {url} og hjelp meg å velge en AI-modell. Spør først hva jeg skal bruke den til, og om resultatet eller prisen betyr mest. Bruk bare tall fra den siden, med dato og lenke. Si fra hvis du ikke kan åpne den.',
    ask: 'Spør nå', photos: 'En billig modell til bilder?', landing: 'Hvilken AI-modell bør skrive teksten til landingssiden min?', cheaper: 'Og billigere?', of100: 'av 100, {price}', checked: 'Sjekket {date}. Vi lagrer ikke spørsmålene dine.',
  },
  jp: {
    title: 'AIアシスタントをモデル百科につなぐ',
    description: 'どのAIモデルを使うべきか、ChatGPT、Claude、Grok、Geminiに聞けます。価格、スコア、出典がわかります。無料、ログイン不要です。',
    h1: 'アシスタントをつなぐ', choose: 'アシスタントを選ぶ', copy: 'コピー', copied: 'コピーしました', select: '選択してコピー', open: '{name}を開く', press: '次に、この順番で押します', paste: '貼り付け',
    note: { openai: 'ブラウザ版のみ対応。プラグインをインストールし、チャットを@で始めます。', anthropic: '無料プランで追加できるカスタムコネクタは1つです。法人プランでは管理者が追加します。', xai: '法人プランでは管理者が追加します。', google: '接続は不要です。最初のメッセージとしてプロンプトを貼り付けます。' },
    promptName: 'Gemini用プロンプト',
    prompt: '{url} を開いて、AIモデル選びを手伝ってください。まず用途と、結果と価格のどちらを重視するかを聞いてください。数字はこのページのものだけを使い、日付とリンクを付けてください。開けない場合は、そう伝えてください。',
    ask: 'さあ、聞いてみよう', photos: '写真向けの安いモデルは？', landing: 'ランディングページの文章を書くなら、どのAIモデル？', cheaper: 'もっと安いのは？', of100: '100点満点、{price}', checked: '確認日：{date}。質問は保存しません。',
  },
  ar: {
    title: 'اربط مساعد الذكاء الاصطناعي بموسوعة النماذج',
    description: 'اسأل ChatGPT أو Claude أو Grok أو Gemini عن نموذج الذكاء الاصطناعي المناسب لك، واحصل على السعر والنتيجة والمصدر. مجانًا ودون تسجيل دخول.',
    h1: 'اربط مساعدك', choose: 'اختر مساعدك', copy: 'نسخ', copied: 'تم النسخ', select: 'حدّد وانسخ', open: 'افتح {name}', press: 'ثم اضغط بهذا الترتيب', paste: 'لصق',
    note: { openai: 'في المتصفح فقط. ثبّت الإضافة ثم ابدأ المحادثة بالرمز @.', anthropic: 'تتيح الخطة المجانية موصلًا مخصصًا واحدًا. في خطط الشركات يضيفه المسؤول.', xai: 'في خطط الشركات يضيفه المسؤول.', google: 'لا حاجة إلى الربط. الصق الطلب كأول رسالة.' },
    promptName: 'طلب جاهز لـ Gemini',
    prompt: 'افتح {url} وساعدني في اختيار نموذج ذكاء اصطناعي. اسألني أولًا عمّا أحتاجه، وهل الأهم النتيجة أم السعر. خذ الأرقام من هذه الصفحة فقط، مع التاريخ ورابط. إذا لم تتمكن من فتحها فأخبرني.',
    ask: 'اسأل الآن', photos: 'نموذج رخيص للصور؟', landing: 'أي نموذج ذكاء اصطناعي يكتب نص صفحة الهبوط؟', cheaper: 'وبسعر أقل؟', of100: 'من 100، {price}', checked: 'تاريخ التحقق: {date}. لا نحفظ أسئلتك.',
  },
};
