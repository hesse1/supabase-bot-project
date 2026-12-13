export const unknownCommandPresenter = {
  availableCommands() {
    return [
      'Рад буду помочь, выбери команду:',
      '/start - приветствие',
      '/convert <сумма> <из валюты> <в валюту> - конвертация, например /convert 100 USD EUR',
      '/weather <город> - погода сейчас, например /weather Минск',
      '/time <город> - местное время, например /time Токио',
      '/joke [категория] [punchline] - шутка, /joke help - категории и примеры',
      '/dog - случайное фото собаки',
      '/population <код страны> <год> — население одной страны, например /population CN 2023',
      '/population <код страны 1> <код страны 2> <год> — сравнение населения, например /population JP KR 2023',
      '/population <название страны> — узнать код страны, например /population Китай',
    ].join('\n');
  },
};
