/**
 * Role panel backgrounds, downloaded 5.12 with Wojciech's "Tak, pobierz 12".
 * Files live in public/foto/{file}-{w}.webp, black and white, each < 200 KB.
 * Sources and licences: FOTO-LICENCJE.md. CC BY / BY-SA photos need the
 * visible credit line, which the panel prints under the CV bullets.
 */
export interface LocalPhoto {
  file: string;
  widths: number[];
  title: string;
  author: string;
  license: string;
  page: string;
  /** true for anything other than CC0, public domain and the Pexels License */
  credit: boolean;
  /** CSS object-position */
  pos?: string;
  /** object-position under 760px, where the panel is portrait */
  posM?: string;
  /** what is in the photo, printed on the panel so the picture explains itself */
  cap: string;
  /** extra darkening for very light frames (0–1) */
  dark?: number;
  /** scale-in crop for the framed photo: [scale, transform-origin], e.g. to keep a face out */
  zoom?: [number, string];
}

const commons = (f: string) => `https://commons.wikimedia.org/wiki/File:${f}`;

export const localPhotos: Record<string, LocalPhoto> = {
  codilime: { file: 'codilime-2', cap: 'Network engineering, what CodiLime sells', widths: [720, 1200, 1600], title: 'Engineer fixing cables on a server', author: 'Field Engineer', license: 'Pexels License', page: 'https://www.pexels.com/photo/electronics-engineer-fixing-cables-on-server-442150/', credit: false, pos: '60% 50%', zoom: [1.4, '100% 100%'] },
  webwave: { file: 'webwave-1', cap: 'A Warsaw bakery, the kind of business that builds its site on WebWave', widths: [720, 1200, 1600], title: 'Bread in a bakery window, Warsaw', author: 'Kasia Palitava', license: 'Pexels License', page: 'https://www.pexels.com/photo/bread-in-bakery-window-10391653/', credit: false },
  symfonia: { file: 'symfonia-1', cap: 'Symfonia’s office, Warsaw', widths: [720, 1200], title: 'Eurocentrum, Al. Jerozolimskie 132–134 (Symfonia HQ)', author: 'Panek', license: 'CC BY-SA 4.0', page: commons('Ci%C4%85g_biurowc%C3%B3w_aleje_jerozolimskie_132_134.jpg'), credit: true },
  tekhuset: { file: 'tekhuset-1', cap: 'A Neatsvor robot vacuum', widths: [720, 1200], title: 'Neatsvor robot vacuum in front of its charger', author: 'Anastasiya Lvova', license: 'CC BY-SA 4.0', page: commons('Vacuum_cleaner_in_front_of_charger.jpg'), credit: true, pos: '70% 50%' },
  sentione: { file: 'sentione-1', cap: 'SentiOne’s address in Gdańsk', widths: [720, 1200], title: 'STARTER incubator, Lęborska 3b, Gdańsk', author: 'Artur Andrzej', license: 'CC0', page: commons('Gda%C5%84sk_%E2%80%93_Gda%C5%84ski_Inkubator_Przedsi%C4%99biorczo%C5%9Bci_STARTER.JPG'), credit: false, pos: '40% 50%' },
  gigroup: { file: 'gigroup-1', cap: 'A Gi Group branch', widths: [720], title: 'Gi Group branch office, Andover (UK)', author: 'Chris Talbot', license: 'CC BY-SA 2.0', page: commons('Andover_-_Gi_Group_-_geograph.org.uk_-_3330746.jpg'), credit: true, pos: '50% 40%' },
  getresponse: { file: 'getresponse-1', cap: 'GetResponse HQ, Gdańsk', widths: [720, 1200], title: 'Arkońska Business Park A3–A5, Gdańsk (GetResponse HQ)', author: 'Artur Andrzej', license: 'CC0', page: commons('Gda%C5%84sk_Arko%C5%84ska_Business_Park_A3,_A4_i_A5.JPG'), credit: false, pos: '65% 40%', dark: 0.25 },
  marquard: { file: 'marquard-1', cap: 'Marquard Media’s office, Warsaw', widths: [720, 1200], title: 'West Station I and II, Warsaw (Marquard Media Polska HQ)', author: 'Panek', license: 'CC BY-SA 4.0', page: commons('West_station_warszawa_czerwiec_2020.jpg'), credit: true, pos: '55% 45%', dark: 0.2 },
  lilla: { file: 'lilla-1', cap: 'Keys to a new flat', widths: [720, 1200, 1600], title: 'Hand holding new home keys', author: 'Jakub Zerdzicki', license: 'Pexels License', page: 'https://www.pexels.com/photo/real-estate-agent-holding-new-home-keys-31015267/', credit: false, pos: '20% 30%', dark: 0.45 },
  lodz: { file: 'lodz-1', cap: 'Łódź City Hall, Piotrkowska 104', widths: [720, 1200], title: 'Łódź City Hall, Piotrkowska 104', author: 'Brücke-Osteuropa', license: 'Public domain', page: commons('Lodz_administration.JPG'), credit: false, pos: '50% 35%', dark: 0.2 },
  mbank: { file: 'mbank-3', cap: 'mBank at EC1, Łódź', widths: [720, 1200], title: 'mBank at EC1, Łódź (aerial)', author: 'Stevenlodz', license: 'CC BY-SA 4.0', page: commons('MBank_-_EC1_-Nowe_Centrum_%C5%81odzi.jpg'), credit: true, pos: '60% 50%' },
  lcdnikp: { file: 'lcdnikp-2', cap: 'An LCDNiKP classroom, 2009', widths: [720, 1200], title: 'LCDNiKP lecture room (2009)', author: 'Polimerek', license: 'CC BY-SA 3.0', page: commons('Wikiwarsztat_LD_2009_przed_wykladem.jpg'), credit: true, pos: '50% 30%', posM: '6.5% 30%' },
};

/** Colour by default; ?ton=bw shows the black-and-white set. */
export const tone: 'kolor' | 'bw' = new URLSearchParams(location.search).get('ton') === 'bw' ? 'bw' : 'kolor';
const dir = tone === 'bw' ? '/revolution/h/foto' : '/revolution/h/foto/kolor';
export const srcSet = (p: LocalPhoto) => p.widths.map((w) => `${dir}/${p.file}-${w}.webp ${w}w`).join(', ');
export const src = (p: LocalPhoto) => `${dir}/${p.file}-${p.widths[p.widths.length - 1]}.webp`;
