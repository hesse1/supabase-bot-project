// ISO 3166-1 alpha-2 codes, including territories. Russian names come from ICU.
const countryCodes = `
  AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ
  BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ
  CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ
  DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR
  GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY
  HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP
  KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY
  MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ
  NA NC NE NF NG NI NL NO NP NR NU NZ OM
  PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW
  SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ
  TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ
  UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW
`.trim().split(/\s+/);

const russianNames = new Intl.DisplayNames('ru', { type: 'region' });
const preferredNames = new Map([
  ['CG', 'Республика Конго'],
  ['CD', 'Демократическая Республика Конго'],
  ['KR', 'Южная Корея'],
  ['KP', 'Северная Корея'],
]);
const aliases = new Map([
  ['BY', ['Белоруссия']],
  ['CD', ['Конго', 'ДР Конго', 'ДРК']],
  ['CG', ['Конго']],
  ['CN', ['КНР', 'Китайская Народная Республика']],
  ['GB', ['Соединённое Королевство']],
  ['KP', ['Корея', 'Корейская Народно-Демократическая Республика']],
  ['KR', ['Корея']],
  ['RU', ['Российская Федерация', 'РФ']],
  ['US', ['США', 'Соединённые Штаты Америки']],
]);

function normalize(name: string) {
  return name.normalize('NFC').toLowerCase()
    .replaceAll('ё', 'е')
    .replace(/\s*\p{Pd}\s*/gu, '-')
    .replaceAll('’', "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export type CountryCode = { code: string; name: string };

const countriesByName = new Map<string, CountryCode[]>();
for (const code of countryCodes) {
  const localizedName = russianNames.of(code)!;
  const name = preferredNames.get(code) ?? localizedName;
  const country = { code, name };
  const names = new Set([name, localizedName, ...(aliases.get(code) ?? [])].map(normalize));
  for (const key of names) {
    const matches = countriesByName.get(key) ?? [];
    matches.push(country);
    countriesByName.set(key, matches);
  }
}

export const countryCodeDirectory = {
  hasCode(code: string) {
    return countryCodes.includes(code);
  },

  find(name: string) {
    return countriesByName.get(normalize(name)) ?? [];
  },
};
