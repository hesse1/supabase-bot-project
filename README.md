# Telegram-бот

- `/start` — приветствие и примеры команд.
- `/weather Минск` — текущая погода в городе.
- `/time <город>` — текущие местные дата и время с часовым поясом, например `/time Токио`.
- `/convert 100 USD EUR` — конвертация между указанными валютами с курсом и датой.
- `/joke` — случайная шутка. `/joke programming` выбирает категорию, а `/joke punchline` запрашивает шутку из двух частей.
- `/joke help` — справка с форматом `/joke [категория] [punchline]`, списком категорий и примерами, включая `/joke programming punchline`.
- `/dog` — случайное фото собаки.
- `/population CN 2023` — население одной страны за указанный год. `/population JP KR 2023` сравнивает две страны, а `/population Китай` подсказывает код страны.

## Локальный запуск

1. Выполните `pnpm install --frozen-lockfile` в `week2/`. Для запуска нужны Node.js 22.9+ и pnpm, для вебхука — cloudflared.
2. Скопируйте `.env.example` в `.env` и заполните `API_TELEGRAM_TOKEN`, `WEBHOOK_SECRET` и `WEATHER_API_KEY`. Значения для своей машины можно переопределить в `.env.local`. Переменные окружения процесса имеют приоритет над обоими файлами.
3. Выполните `pnpm tunnel` и задайте `PUBLIC_URL` в `.env.local` равным HTTPS-адресу туннеля. Для локальной разработки используйте отдельный Telegram-бот, поскольку запуск меняет зарегистрированный вебхук.
4. Выполните `pnpm start` и проверьте `curl -i http://localhost:3002/health`. Ожидаемый ответ — `200` и `{"status":"ok"}`.

## Render

Создайте Blueprint для ветки `week2` с путём `week2/render.yaml`. Задайте `API_TELEGRAM_TOKEN`, `WEBHOOK_SECRET` и `WEATHER_API_KEY` в настройках сервиса. Бот использует `RENDER_EXTERNAL_URL` как публичный адрес и `PORT` как порт сервера. Для проверки откройте `https://<ваш-сервис>/health`.

Автодеплой запускается при изменениях исходников, файлов зависимостей или Blueprint. Изменения только в документации его не запускают.

## Ручная проверка

| Действие | Ожидаемый результат |
| --- | --- |
| Открыть `GET /health` по публичному адресу бэкенда | HTTP `200` и JSON `{"status":"ok"}` |
| Отправить `/start` | Приветствие и примеры команд, включая `/time`, `/joke`, `/dog` и `/population` |
| Отправить `/weather Минск` и `/convert 100 USD EUR` | Бот показывает погоду и результат конвертации соответственно |
| Отправить `/time Токио` | Местные дата и время в Токио с точностью до минуты и часовой пояс `Asia/Tokyo` |
| Отправить `/time New York` | Местные дата и время в Нью-Йорке и часовой пояс `America/New_York` |
| Отправить `/time` без аргумента | «🤔 Укажите город: /time Токио» |
| Запросить `/time` для города, которого нет в результатах поиска | «❌ Город не найден. Проверьте название и попробуйте ещё раз.» |
| Отправить `/time Токио` при недоступном Open-Meteo Geocoding | «⚠️ Не удалось получить время. Попробуйте ещё раз позже.» |
| Отправить `/joke` | Случайная шутка на английском в одном сообщении. Для шутки из двух частей завязка и развязка разделены пустой строкой |
| Отправить `/joke programming` | Шутка из категории Programming |
| Отправить `/joke punchline` | Завязка и развязка в одном сообщении, между ними пустая строка |
| Отправить `/joke help` | Формат команды, категории `misc`, `programming`, `dark`, `pun`, `spooky`, `christmas`, вариант `any` для любой категории и примеры запросов. Справка доступна при сбое JokeAPI |
| Отправить `/joke foo` | «Не нашёл шуток в категории „foo“» и подсказка с категориями и форматом |
| Отправить `/joke programming please` | «Не понял запрос» и подсказка по формату |
| Отправить `/dog` | В чате появляется фотография собаки |
| Отправить `/joke` при недоступном JokeAPI | «Сервис шуток сейчас недоступен, попробуй позже» |
| Отправить `/dog` при недоступном Dog CEO API | «Сервис с фото собак сейчас недоступен, попробуй позже» |
| Отправить `/population Китай` | Код `CN` и примеры запроса для одной страны и для сравнения |
| Отправить `/population Конго` | Два варианта с кодами `CG` и `CD` |
| Отправить `/population CN 2023` | Код `CN`, год и численность населения |
| Отправить `/population JP KR 2023` | Код и население каждой страны за 2023 год и разница между ними |
| Отправить `/population CN abc` | Подсказка по формату запроса |
| Запросить население страны за год, для которого Всемирный банк не вернул значение | Сообщение об отсутствии данных с годом и кодом страны |
| Отправить `/population CN 2023` при недоступном World Bank Indicators API | «Не удалось получить данные о населении. Попробуйте позже» |

Чтобы проверить сбои, на локальном экземпляре поочерёдно замените домен внешнего API в соответствующем адаптере на `example.invalid` и перезапустите бота. После каждого сбоя отправьте `/start`, чтобы проверить, что бот продолжает отвечать, и восстановите исходный адрес перед проверкой следующего сервиса. [Open-Meteo Geocoding](src/adapters/geocoding-api-client.mjs) · [JokeAPI](src/adapters/joke-api-client.mjs) · [Dog CEO API](src/adapters/dog-api-client.mjs) · [World Bank Indicators API](src/adapters/world-bank-api-client.mjs)

## Спецификации и сценарии

- `/time` — [спецификация](docs/spec/05-time.md) и [диаграмма сценария](docs/use-cases/user/uc-check-local-time.puml).
- `/joke` — [спецификация](docs/spec/03-joke.md) и [диаграмма сценария](docs/use-cases/user/uc-get-joke.puml).
- `/dog` — [спецификация](docs/spec/04-dog.md) и [диаграмма сценария](docs/use-cases/user/uc-get-dog-photo.puml).
- `/population` — [спецификация](docs/spec/06-population.md) и [диаграмма сценария](docs/use-cases/user/uc-population.puml).

## Диаграммы C4

- [Контекст](docs/c4/context.puml) и [контейнеры](docs/c4/container.puml)
- Компоненты сценариев [/start](docs/c4/component-start-message.puml), [/weather](docs/c4/component-weather.puml), [/time](docs/c4/component-time.puml), [/convert](docs/c4/component-convert-currency.puml), [/joke](docs/c4/component-joke.puml), [/dog](docs/c4/component-dog.puml), [/population](docs/c4/component-population.puml) и [обработки неизвестной команды или сообщения без текста](docs/c4/component-unknown-command.puml)
- Развёртывание [локально](docs/c4/deployment-local.puml) и [на Render](docs/c4/deployment-production.puml)
