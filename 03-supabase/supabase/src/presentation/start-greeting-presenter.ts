export const startGreetingPresenter = {
  greeting(firstName: unknown) {
    const name = typeof firstName === 'string' ? firstName.trim() : '';
    const greeting = name ? `👋 Привет, ${name}!` : '👋 Привет!';

    return `${greeting} Я умею конвертировать валюты и показывать погоду.\n` +
      'Попробуй, например:\n/convert 100 USD EUR\n/weather Минск';
  },
};
