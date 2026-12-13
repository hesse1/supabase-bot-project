import type { CountryCode } from '../application/country-code-directory.ts';

export type CountryPopulation = { code: string; population: number };
type PopulationComparison = { difference: number; largerCode: string };

const populationFormatter = new Intl.NumberFormat('ru');

function formatPopulation(value: number) {
  return populationFormatter.format(value).replaceAll('\u00a0', ' ');
}

export const populationPresenter = {
  invalidRequest() {
    return '🤔 Укажите код страны и год, например /population CN 2023. ' +
      'Для сравнения укажите два разных кода, например /population JP KR 2023. ' +
      'Чтобы узнать код, напишите /population Китай.';
  },

  unknownCountry() {
    return '❌ Проверьте код страны. Например, /population Китай подскажет код Китая.';
  },

  missingData(year: string, codes: string[]) {
    return `❌ Нет данных о населении за ${year} для ${codes.join(', ')}. Укажите другой год или код страны.`;
  },

  unavailable() {
    return '⚠️ Не удалось получить данные о населении. Попробуйте позже.';
  },

  countryNotFound() {
    return '❌ Страна не найдена. Проверьте название. Например, /population Китай.';
  },

  countryCode({ code, name }: CountryCode) {
    const comparisonCode = code === 'JP' ? 'CN' : 'JP';
    const comparisonCountry = code === 'JP' ? 'Китаем' : 'Японией';
    const populationLabel = code === 'CN' ? 'Население Китая' : 'Население';
    return [
      `${name} — ${code}.`,
      `${populationLabel} за 2023 год — /population ${code} 2023`,
      `Сравнение с ${comparisonCountry} за тот же год — /population ${code} ${comparisonCode} 2023`,
    ].join('\n');
  },

  countryChoices(countries: CountryCode[]) {
    return [
      'Найдено несколько стран. Выберите нужный код:',
      ...countries.map(({ name, code }) => `${name} (${code})`),
    ].join('\n');
  },

  population(year: string, countries: CountryPopulation[], comparison?: PopulationComparison) {
    const lines = [
      `👥 Население за ${year} год`,
      ...countries.map(({ code, population }) => `${code} — ${formatPopulation(population)} чел.`),
    ];

    if (comparison) {
      lines.push(comparison.difference === 0
        ? 'Население одинаковое.'
        : `В ${comparison.largerCode} на ${formatPopulation(comparison.difference)} чел. больше.`);
    }
    return lines.join('\n');
  },
};
