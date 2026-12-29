// What people type in the other languages of the site, for the prompt on /models/: beginnings of words that point to a
// job, written without accents (the prompt compares them after the same folding, see plain() in src/lib/ask.ts).
// "=" in front means the whole word. A word in Japanese or Arabic script is found anywhere in what was typed, because
// those languages do not put a space between the words or join "the" and "and" to them.
// English and Polish are in WORDS in model-takes.ts. Every list holds one line per language, in the order of MORE_LANGS.
export const MORE_LANGS = ['de', 'es', 'it', 'dk', 'no', 'jp', 'ar'] as const;
export const MORE_WORDS: Record<string, string[]> = {
  images: [
    'bild foto grafik illustration zeichnung portrat titelbild', // de
    'imagen =foto =fotos fotograf ilustrac grafic dibujo retrato portada icono', // es
    'immagin =foto fotograf illustraz disegn ritratt copertin icona', // it
    'billede =foto =fotos =fotoet fotograf illustrat tegning portraet ikon', // dk
    'bilde =foto =fotos =fotoet fotograf illustrasjon grafikk tegning portrett ikon', // no
    '画像 写真 イラスト 絵 ロゴ グラフィック アイコン 表紙', // jp
    'صورة صور رسم شعار ايقونة غلاف', // ar
  ],
  ads: [
    '=anzeige anzeigen werb plakat flyer verpackung',
    'anuncio publicidad cartel folleto envase',
    'annunc pubblicit manifest volantin confezion',
    'annonce reklame plakat emballage',
    'annonse reklame plakat emballasje',
    '広告 ポスター バナー チラシ パッケージ',
    'اعلان ملصق لافتة منشور تغليف',
  ],
  video: [
    '=clip clips =filme animation',
    'pelicul animac',
    'filmato animaz',
    '=klip animat',
    'klipp animasjon',
    '動画 ビデオ クリップ 映像 アニメ',
    'فيديو مقطع فيلم متحركة',
  ],
  voice: [
    'stimme sprecher vorlese sprachausgabe',
    '=voz voces locuc narrac',
    '=voce voci narraz doppiag',
    'stemme oplaes speak',
    'stemme opplesning podkast',
    '音声 声 ナレーション ポッドキャスト 読み上げ',
    'صوت تعليق بودكاست',
  ],
  copy: [
    '=text texte werbetext schlagzeil uberschrift =e-mail slogan',
    'texto textos titular =correo eslogan',
    'testo testi titol',
    'tekst tekster overskrift nyhedsbrev',
    'tekst tekster overskrift =epost nyhetsbrev slagord',
    'コピー 見出し メール ニュースレター キャッチ スローガン 文案',
    'نص نصوص عناوين بريد ايميل نشرة',
  ],
  articles: [
    'artikel blogbeitrag beitrag',
    'articulo ensayo =entrada',
    'articol saggio',
    'artikel blogindlaeg indlaeg',
    'artikkel =blogg blogginnlegg innlegg',
    '記事 ブログ エッセイ',
    'مقال مدونة',
  ],
  stories: [
    '=buch roman geschichte erzahl drehbuch gedicht kapitel',
    'libro novela cuento historia guion poema capitulo',
    'libro libri romanzo raccont sceneggiat poesia capitol',
    '=bog boger roman historie fortaelling manuskript digt kapitel',
    '=bok boker roman historie fortelling manus dikt kapittel',
    '小説 物語 脚本 書籍 詩',
    'كتاب رواية قصة سيناريو قصيدة',
  ],
  research: [
    'fakt recherche quelle medizin',
    '=dato =datos =hecho =hechos fuente investigac',
    '=fatti =fatto fonte fonti ricerc',
    'fakta kilde kilder',
    'fakta kilde kilder',
    '事実 出典 調査 リサーチ 根拠 ファクト',
    'حقائق حقيقة مصدر مصادر بحث',
  ],
  slides: [
    'folie prasentation',
    'diapositiva presentac',
    'diapositiv presentaz',
    'dias praesentation',
    'lysbilde presentasjon',
    'スライド プレゼン 資料 デッキ ピッチ',
    'شرائح شريحة تقديمي',
  ],
  finance: [
    'finanz prognose tabelle kalkulation bewertung umsatz kosten buchhalt',
    'financ prevision presupuesto =hoja valorac ingreso costes contab',
    'finanz prevision =foglio valutaz ricav =costi contabil',
    'finans prognose budget regneark omsaetning omkostning regnskab',
    'finans prognose budsjett regneark omsetning kostnad regnskap',
    '財務 予測 予算 スプレッドシート エクセル 収益 コスト 会計 キャッシュ',
    'مالي مالية توقعات ميزانية جدول تقييم ايرادات تكاليف محاسبة',
  ],
  reports: [
    'bericht dokument angebot',
    'informe documento propuesta',
    'rapporto relazion documento propost',
    'rapport =notat dokument tilbud',
    'rapport =notat dokument tilbud',
    'レポート 報告 メモ 文書 提案 ドキュメント',
    'تقرير مذكرة مستند وثيقة',
  ],
  automation: [
    'automat ablauf prozess',
    'automat flujo agente proceso',
    'automa flusso agente processo',
    'automat proces',
    'automat arbeidsflyt prosess',
    '自動 ワークフロー エージェント プロセス',
    'اتمتة تلقائي وكيل',
  ],
  frontend: [
    'webseite landingpage =seite oberflach',
    'sitio =pagina interfaz tienda',
    '=sito =pagina interfacc negozio',
    'hjemmeside =side graenseflade butik',
    'nettside landingsside =side grensesnitt butikk',
    'サイト ウェブ ランディング アプリ 画面 ダッシュボード ショップ',
    'موقع صفحة تطبيق واجهة متجر',
  ],
  backend: [
    'programm datenbank fehler endpunkt',
    'codigo servidor =error programa',
    'codice errore',
    '=kode fejl',
    '=kode feil',
    'コード サーバー データベース バグ プログラム',
    'كود برمجة خادم بيانات',
  ],
};
/** Counted only when nothing above was said, like WEAK in model-takes.ts. */
export const MORE_WEAK: Record<string, string[]> = {
  quick: ['schnell klein zusammenfass ubersetz =liste sortier', 'rapid pequen resum tradu =lista orden', 'rapid veloce piccol riassun tradu =lista', 'hurtig lille opsumm oversaet =liste', 'rask liten oppsumm oversett =liste', '要約 翻訳 リスト 整理 すぐ 簡単', 'سريع ملخص ترجمة قائمة'],
};
/** Asking for the cheap one, the value one or the best one. */
export const MORE_CHEAP = 'billig gunstig kostenlos =gratis barat econom economic gratuit 安 無料 رخيص مجاني ارخص';
export const MORE_VALUE = 'preiswert alltag =diario =quotidiano hverdag 普段 يومي';
export const MORE_BEST = '=beste =bester =bestes =mejor miglior =bedst =bedste =best 最高 最良 一番 افضل';
/** Writing: next to a landing page it asks for the words of the page, not for the page. */
export const MORE_WRITE = 'schreib verfass escrib redact scriv skriv 書く 書い 書き 書け يكتب اكتب كتابة';
/** A whole launch in one word. */
export const MORE_BUNDLES: Record<string, string[]> = { produktstart: ['copy', 'ads', 'video', 'frontend'], lanzamiento: ['copy', 'ads', 'video', 'frontend'], lancio: ['copy', 'ads', 'video', 'frontend'], lancering: ['copy', 'ads', 'video', 'frontend'], lansering: ['copy', 'ads', 'video', 'frontend'], kampagne: ['copy', 'ads', 'video'], campana: ['copy', 'ads', 'video'], campagna: ['copy', 'ads', 'video'], kampanje: ['copy', 'ads', 'video'] };
