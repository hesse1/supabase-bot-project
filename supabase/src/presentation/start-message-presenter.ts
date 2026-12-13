export const startMessagePresenter = {
  greeting(firstName: unknown) {
    const name = typeof firstName === 'string' ? firstName.trim() : '';
    const greeting = name ? `👋 Привет, ${name}!` : '👋 Привет!';

    return `${greeting} Я умею конвертировать валюты, показывать погоду и время, шутить, присылать фото собак, показывать и сравнивать население стран.\n` +
      'Попробуй, например:\n/convert 100 USD EUR\n/weather Минск\n/time Токио\n/joke programming\n/dog\n/population JP KR 2023';
  },
};
