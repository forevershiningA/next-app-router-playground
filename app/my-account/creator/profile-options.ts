import languages from '#/src/languages.json';

const regionCodes = `AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW`;

const english = new Intl.Collator('en');
const regionNames = new Intl.DisplayNames('en', { type: 'region' });
const languageNames = new Intl.DisplayNames('en', { type: 'language' });

const countryCodesByName = new Map(
  regionCodes.split(' ').map((code) => [regionNames.of(code) ?? code, code]),
);

export const countryOptions = [...countryCodesByName.keys()].sort(
  english.compare,
);

export const inscriptionLanguageOptions = languages
  .map(({ code, name }) => languageNames.of(code) ?? name)
  .filter((name, index, all) => all.indexOf(name) === index)
  .sort(english.compare);

export function suggestInscriptionLanguage(country: string) {
  const region = countryCodesByName.get(country);
  if (!region || region === 'AQ') return '';

  const { language } = new Intl.Locale(`und-${region}`).maximize();
  const name = languageNames.of(language);
  return name && inscriptionLanguageOptions.includes(name) ? name : '';
}

export const styleOptions = [
  'Art Deco',
  'Botanical',
  'Contemporary',
  'Cultural and regional traditions',
  'Family memorials',
  'Geometric',
  'Heritage and historical',
  'Minimalist',
  'Nature inspired',
  'Religious and spiritual',
  'Traditional engraved',
  'Typography and calligraphy',
];
