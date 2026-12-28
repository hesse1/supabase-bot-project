export type Weather = {
  name: string;
  country: string;
  localTime: string;
  condition: string;
  temperature: number;
  feelsLike: number;
  wind: number;
  humidity: number;
};

export type Joke =
  | { type: 'single'; joke: string; setup?: never; delivery?: never }
  | { type: 'twopart'; joke?: never; setup: string; delivery: string };

export type CityLocation = {
  name: string;
  admin1?: string;
  country?: string;
  timezone?: string;
};
