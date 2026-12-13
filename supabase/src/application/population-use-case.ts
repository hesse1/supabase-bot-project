import { telegramApiClient } from '../adapters/telegram-bot-client.ts';
import { UNKNOWN_COUNTRY, worldBankApiClient } from '../adapters/world-bank-api-client.ts';
import { type CountryPopulation, populationPresenter } from '../presentation/population-presenter.ts';
import { countryCodeDirectory } from './country-code-directory.ts';

type PopulationInput = { chatId: number } & (
  | { name: string; codes?: never; year?: never }
  | { name?: never; codes: string[]; year: string | undefined }
);

export const populationUseCase = {
  async execute({ chatId, name, codes, year }: PopulationInput) {
    const text = name ? countryCodeHint(name) : await getPopulationReply(codes!, year);
    await telegramApiClient.sendMessage(chatId, text);
  },
};

function countryCodeHint(name: string) {
  const matches = countryCodeDirectory.find(name);
  if (matches.length === 0) {
    return populationPresenter.countryNotFound();
  }
  if (matches.length === 1) {
    return populationPresenter.countryCode(matches[0]);
  }
  return populationPresenter.countryChoices(matches);
}

async function getPopulationReply(codes: string[], year: string | undefined) {
  if ((codes.length !== 1 && codes.length !== 2) || !codes.every((code) => /^[a-z]{2}$/i.test(code)) ||
      typeof year !== 'string' || !/^\d{4}$/.test(year) || Number(year) < 1 || Number(year) > new Date().getFullYear()) {
    return populationPresenter.invalidRequest();
  }

  const normalizedCodes = codes.map((code) => code.toUpperCase());
  if (normalizedCodes[0] === normalizedCodes[1]) {
    return populationPresenter.invalidRequest();
  }

  let records;
  try {
    records = await worldBankApiClient.getPopulation(normalizedCodes, year);
  } catch (error) {
    return (error as { code?: unknown }).code === UNKNOWN_COUNTRY
      ? populationPresenter.unknownCountry()
      : populationPresenter.unavailable();
  }

  // The provider also accepts regional aggregates, whose codes are outside ISO 3166-1.
  if (normalizedCodes.some((code) => !countryCodeDirectory.hasCode(code))) {
    return populationPresenter.unknownCountry();
  }

  const countries = normalizedCodes.map((code) => ({
    code,
    population: records.find((record) => record.code === code && record.year === year)?.value ?? null,
  }));
  const missingCodes = countries.filter(({ population }) => population === null).map(({ code }) => code);
  if (missingCodes.length > 0) {
    return populationPresenter.missingData(year, missingCodes);
  }

  let comparison;
  if (countries.length === 2) {
    const [first, second] = countries;
    const difference = first.population! - second.population!;
    comparison = {
      difference: Math.abs(difference),
      largerCode: (difference >= 0 ? first : second).code,
    };
  }

  return populationPresenter.population(year, countries as CountryPopulation[], comparison);
}
