/* The time zones offered in the Book a call dialog, by city. The visitor's own zone always comes first, also when it is not
   here. Names that match the English one are left out; Intl has no city names, so the rest are written by hand. */
type Lang = 'pl' | 'de' | 'es' | 'it' | 'dk' | 'no' | 'jp' | 'ar';
const LANGS: Lang[] = ['pl', 'de', 'es', 'it', 'dk', 'no', 'jp', 'ar'];
/** Zone: names in the order of LANGS; an empty one is the English name. */
const CITIES: Record<string, string> = {
  'Europe/Warsaw': 'Warszawa|Warschau|Varsovia|Varsavia|Warszawa|Warszawa|ワルシャワ|وارسو',
  'Europe/London': 'Londyn||Londres|Londra|||ロンドン|لندن',
  'Europe/Dublin': '||Dublín|Dublino|||ダブリン|دبلن',
  'Europe/Lisbon': 'Lizbona|Lissabon|Lisboa|Lisbona|Lissabon|Lisboa|リスボン|لشبونة',
  'Europe/Madrid': 'Madryt||||||マドリード|مدريد',
  'Europe/Paris': 'Paryż||París|Parigi|||パリ|باريس',
  'Europe/Brussels': 'Bruksela|Brüssel|Bruselas|Bruxelles|Bruxelles|Brussel|ブリュッセル|بروكسل',
  'Europe/Amsterdam': '||Ámsterdam||||アムステルダム|أمستردام',
  'Europe/Berlin': '||Berlín|Berlino|||ベルリン|برلين',
  'Europe/Zurich': 'Zurych|Zürich|Zúrich|Zurigo|Zürich|Zürich|チューリッヒ|زيورخ',
  'Europe/Vienna': 'Wiedeń|Wien|Viena||Wien|Wien|ウィーン|فيينا',
  'Europe/Rome': 'Rzym|Rom|Roma|Roma|Rom|Roma|ローマ|روما',
  'Europe/Prague': 'Praga|Prag|Praga|Praga|Prag|Praha|プラハ|براغ',
  'Europe/Copenhagen': 'Kopenhaga|Kopenhagen|Copenhague||København|København|コペンハーゲン|كوبنهاغن',
  'Europe/Oslo': '||||||オスロ|أوسلو',
  'Europe/Stockholm': 'Sztokholm||Estocolmo|Stoccolma|||ストックホルム|ستوكهولم',
  'Europe/Helsinki': '||||||ヘルシンキ|هلسنكي',
  'Europe/Athens': 'Ateny|Athen|Atenas|Atene|Athen|Athen|アテネ|أثينا',
  'Europe/Kyiv': 'Kijów|Kyjiw|Kiev|||Kyiv|キーウ|كييف',
  'Europe/Istanbul': 'Stambuł||Estambul||||イスタンブール|إسطنبول',
  'Asia/Dubai': 'Dubaj||Dubái||||ドバイ|دبي',
  'Asia/Riyadh': 'Rijad|Riad|Riad|Riad|Riyadh|Riyadh|リヤド|الرياض',
  'Asia/Kolkata': 'Kalkuta|Kalkutta|Calcuta|Calcutta|||コルカタ|كولكاتا',
  'Asia/Singapore': 'Singapur|Singapur|Singapur||||シンガポール|سنغافورة',
  'Asia/Tokyo': 'Tokio|Tokio|Tokio||||東京|طوكيو',
  'Australia/Sydney': '||Sídney||||シドニー|سيدني',
  'America/New_York': 'Nowy Jork||Nueva York||||ニューヨーク|نيويورك',
  'America/Chicago': '||||||シカゴ|شيكاغو',
  'America/Denver': '||||||デンバー|دنفر',
  'America/Los_Angeles': '||Los Ángeles||||ロサンゼルス|لوس أنجلوس',
  'America/Sao_Paulo': '|||San Paolo|||サンパウロ|ساو باولو',
};
/** What some browsers still call a zone of the list. */
const OLD: Record<string, string> = { 'Europe/Kiev': 'Europe/Kyiv', 'Asia/Calcutta': 'Asia/Kolkata' };

export function cityOf(zone: string, lang: string): string {
  const z = OLD[zone] ?? zone;
  const own = CITIES[z]?.split('|')[LANGS.indexOf(lang as Lang)];
  return own || (z === 'America/Sao_Paulo' ? 'São Paulo' : z.split('/').pop()!.replace(/_/g, ' '));
}
export const zoneList = (own: string): string[] => [own, ...Object.keys(CITIES).filter((z) => z !== own && z !== OLD[own])];
export { CITIES };
