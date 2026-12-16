/**
 * The photos on the Cases cards, one per role (key in `roles`, about.ts). Files: public/revolution/h/foto/cases/<key>-{720,1200}.webp,
 * cut to 4:3 and turned black and white. All but Moliera2 are free Unsplash photos (Unsplash License: commercial use allowed,
 * no credit line needed), downloaded 2026-12-16. They show the kind of work, not the company's own people or places,
 * except Łódź, which is Piotrkowska Street, and Moliera2, which is its own store in Warsaw: the store's photo, from its
 * site, with a credit on the company page. It is not a free licence.
 */
export const CASE_PHOTOS: Record<string, { by: string; page: string }> = {
  codilime: { by: '@scottrodgerson', page: 'https://unsplash.com/photos/PSpf_XgOM5w' },
  webwave: { by: '@unsplashbydan', page: 'https://unsplash.com/photos/BtJADzmTDXs' },
  tekhuset: { by: '@redaquamedia', page: 'https://unsplash.com/photos/YiLArpymKoA' },
  sentione: { by: '@schluditsch', page: 'https://unsplash.com/photos/x9PmhEkG8fc' },
  gigroup: { by: '@sulyok_imaging', page: 'https://unsplash.com/photos/c_4eaGRDSVU' },
  getresponse: { by: '@freestocks', page: 'https://unsplash.com/photos/mw6Onwg4frY' },
  marquard: { by: '@moraisr', page: 'https://unsplash.com/photos/7vfHH_YbNwQ' },
  lilla: { by: '@tobiasw', page: 'https://unsplash.com/photos/4453DIQWtsQ' },
  moliera2: { by: 'moliera2.com', page: 'https://www.moliera2.com/static/2/salon-moliera2-warszawa.html' },
  lodz: { by: '@pan_snig', page: 'https://unsplash.com/photos/va2rLFXKZWY' },
  mbank: { by: '@sumup', page: 'https://unsplash.com/photos/ieqmC1QlHG0' },
  lcdnikp: { by: '@antoie', page: 'https://unsplash.com/photos/-JUlfa5fAIg' },
};

export const casePhoto = (key: string, w: 720 | 1200) => `/revolution/h/foto/cases/${key}-${w}.webp`;
