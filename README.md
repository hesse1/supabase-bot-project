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

Для локального запуска нужны Deno, Supabase CLI, запущенный Docker и `cloudflared`. Команды выполняйте из корня репозитория.

1. Скопируйте `supabase/functions/.env.example` в `supabase/functions/.env`. Задайте `API_TELEGRAM_TOKEN` отдельного dev-бота, `WEBHOOK_SECRET` и `WEATHER_API_KEY`. Файл с секретами храните локально.
2. Выполните `deno task dev:start`. Скрипт поднимает стек Supabase и туннель, записывает адрес туннеля в `PUBLIC_URL` и регистрирует вебхук при первом запуске или смене адреса.
3. Отправьте `/start` dev-боту. Для проверки HTTP выполните `curl -i http://127.0.0.1:54321/functions/v1/health`. Ожидаемый ответ — HTTP `200` и JSON `{"status":"ok"}`.

Локальный стек включает Postgres, Kong, PostgREST и Edge Runtime. Если стек уже запущен с конфигурацией week3, выполните `deno task dev:start --restart`, чтобы включить PostgREST.

Для запуска функций с hot reload используйте `deno task dev:fn`. Для остановки стека и туннеля выполните `deno task dev:down`. Список задач доступен через `deno task`.

### pgAdmin

1. Создайте `.env` в корне из `.env.example` и задайте `PGADMIN_EMAIL` и `PGADMIN_PASSWORD`. Если `.env` уже есть, добавьте в него эти переменные.
2. На запущенном Docker Desktop выполните `docker compose up -d pgadmin`. Откройте [http://127.0.0.1:5050](http://127.0.0.1:5050) или порт из `PGADMIN_PORT` и войдите с данными из `.env`.
3. В pgAdmin выберите **Register → Server**. Для работающего локального Supabase укажите хост `host.docker.internal` и порт `54322`. Имя базы, пользователя и пароль возьмите из строки подключения **DB URL** в выводе `supabase status`. [Подключение к хосту из Docker Desktop](https://docs.docker.com/desktop/features/networking/networking-how-tos/#i-want-to-connect-from-a-container-to-a-service-on-the-host)
4. Откройте `Schemas → public → Tables → message_log` после применения миграции. В pgAdmin можно просматривать схему и данные. Структуру меняйте SQL-миграциями в `supabase/migrations/`.

Остановите pgAdmin командой `docker compose stop pgadmin`. Настройки подключения сохраняются в томе Docker.

## Деплой на Supabase

1. Если репозиторий ещё не привязан к облачному проекту, выполните `supabase login` и `supabase link --project-ref <project-ref>`.
2. Из корня репозитория проверьте список миграций через `supabase db push --remote --dry-run`. Примените миграции командой `supabase db push --remote`.
3. Выполните `supabase functions deploy`. CLI опубликует `telegram-webhook`, `set-webhook`, `health`, `get-dialogs` и `get-messages`.
4. Проверьте публичный `GET https://<project-ref>.supabase.co/functions/v1/health`. Функция должна вернуть HTTP `200` и JSON `{"status":"ok"}`.
5. Перед переключением бота задайте в **Edge Function Secrets** проекта Supabase `API_TELEGRAM_TOKEN` основного бота, `WEBHOOK_SECRET`, `WEATHER_API_KEY` и `PUBLIC_URL=https://<project-ref>.supabase.co`.
6. Выполните `curl --fail-with-body -X POST "https://<project-ref>.supabase.co/functions/v1/set-webhook"`, подставив идентификатор проекта. Ожидаемый ответ — `{"ok":true}`. Затем отправьте `/start` основному боту.
7. Проверьте `GET https://<project-ref>.supabase.co/functions/v1/get-dialogs` и `GET https://<project-ref>.supabase.co/functions/v1/get-messages?page=1`. Оба запроса должны вернуть HTTP `200`. В списке диалогов должен появиться тестовый чат, а на первой странице сообщений — `/start` и ответ бота. Формат ответов описан в [контракте API](docs/api/admin-api.md).

## Ручная проверка

| Действие | Ожидаемый результат |
| --- | --- |
| Открыть `GET /functions/v1/health` по публичному адресу Supabase | HTTP `200` и JSON `{"status":"ok"}` |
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
| Отправить обычный текст, неизвестную команду или стикер | Бот отвечает списком доступных команд |
| Отправить `/convert 100 US EUR` | «🤔 Не понял запрос.» и подсказка по формату |
| Отправить `/joke` при недоступном JokeAPI | «Сервис шуток сейчас недоступен, попробуй позже» |
| Отправить `/dog` при недоступном Dog CEO API | «Сервис с фото собак сейчас недоступен, попробуй позже» |
| Отправить `/population Китай` | Код `CN` и примеры запроса для одной страны и для сравнения |
| Отправить `/population Конго` | Два варианта с кодами `CG` и `CD` |
| Отправить `/population CN 2023` | Код `CN`, год и численность населения |
| Отправить `/population JP KR 2023` | Код и население каждой страны за 2023 год и разница между ними |
| Отправить `/population CN abc` | Подсказка по формату запроса |
| Запросить население страны за год, для которого Всемирный банк не вернул значение | Сообщение об отсутствии данных с годом и кодом страны |
| Отправить `/population CN 2023` при недоступном World Bank Indicators API | «Не удалось получить данные о населении. Попробуйте позже» |

В week4 для каждого сценария `/time` и `/population` также проверьте историю выбранного диалога. В ней должны появиться исходный текст команды с ролью `user` и фактически отправленный ответ с ролью `assistant`. Это касается и ответов с подсказкой или сообщением о сбое внешнего сервиса.

Чтобы проверить сбои, на локальном экземпляре поочерёдно замените домен внешнего API в соответствующем адаптере на `example.invalid` и запустите функции через `deno task dev:fn`. После каждого сбоя отправьте `/start`, чтобы проверить, что бот продолжает отвечать, и восстановите исходный адрес перед проверкой следующего сервиса. [Open-Meteo Geocoding](supabase/src/adapters/geocoding-api-client.ts) · [JokeAPI](supabase/src/adapters/joke-api-client.ts) · [Dog CEO API](supabase/src/adapters/dog-api-client.ts) · [World Bank Indicators API](supabase/src/adapters/world-bank-api-client.ts)

## Спецификации и сценарии

- `/convert` — [спецификация](docs/specs/01-currency-exchange.md) и [диаграмма сценария](supabase/docs/use-cases/user/uc-convert-currency.puml).
- `/weather` — [спецификация](docs/specs/02-weather.md) и [диаграмма сценария](supabase/docs/use-cases/user/uc-check-weather.puml).
- `/joke` — [спецификация](docs/specs/03-joke.md) и [диаграмма сценария](supabase/docs/use-cases/user/uc-get-joke.puml).
- `/dog` — [спецификация](docs/specs/04-dog.md) и [диаграмма сценария](supabase/docs/use-cases/user/uc-get-dog-photo.puml).
- `/time` — [спецификация](docs/specs/05-time.md) и [диаграмма сценария](supabase/docs/use-cases/user/uc-check-local-time.puml).
- `/population` — [спецификация](docs/specs/06-population.md) и [диаграмма сценария](supabase/docs/use-cases/user/uc-population.puml).

## Документы week4

- [ТЗ журнала переписки](docs/specs/05-message-log.md) и [ТЗ истории в админке](docs/specs/06-admin-chat-history.md).
- [Контракт API админки](docs/api/admin-api.md).

## Диаграммы C4

- [Контекст](supabase/docs/c4/context.puml) и [контейнеры](supabase/docs/c4/container.puml)
- Компоненты функций [telegram-webhook](supabase/docs/c4/component-telegram-webhook.puml), [set-webhook](supabase/docs/c4/component-set-webhook.puml) и [health](supabase/docs/c4/component-health.puml)
- Компоненты сценариев [/start](supabase/docs/c4/component-start-message.puml), [/weather](supabase/docs/c4/component-weather.puml), [/time](supabase/docs/c4/component-time.puml), [/convert](supabase/docs/c4/component-convert-currency.puml), [/joke](supabase/docs/c4/component-joke.puml), [/dog](supabase/docs/c4/component-dog.puml), [/population](supabase/docs/c4/component-population.puml) и [обработки неизвестной команды или сообщения без текста](supabase/docs/c4/component-unknown-command.puml)
- Развёртывание [локально](supabase/docs/c4/deployment-local.puml) и [в облаке Supabase](supabase/docs/c4/deployment-production.puml)
