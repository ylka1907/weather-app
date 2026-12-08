# SkyCast — прогноз погоды

Веб-приложение для поиска городов и просмотра текущей погоды. Проект создан на Next.js с использованием TypeScript и Open-Meteo API.

## Возможности

- Поиск городов по названию.
- Получение текущей температуры.
- Отображение скорости ветра.
- Отображение описания погодных условий.
- Обработка ошибок при поиске города и получении данных.
- Валидация ответов API с помощью Zod.

## Технологии

- Next.js
- React
- TypeScript
- Zod
- Open-Meteo API
- CSS

## API

Для получения данных используются два сервиса Open-Meteo:

- [Geocoding API](https://open-meteo.com/en/docs/geocoding-api) — поиск координат города.
- [Weather Forecast API](https://open-meteo.com/en/docs) — получение погодных данных.

## Запуск проекта локально

Клонируйте репозиторий:

```bash
git clone https://github.com/ylka1907/weather-app.git
```

Перейдите в папку проекта:

```bash
cd weather-app
```

Установите зависимости:

```bash
npm install
```

Запустите приложение:

```bash
npm run dev
```

Откройте в браузере:

```text
http://localhost:3000/weather-app
```

## Проверка проекта

```bash
npm run lint
npm run build
```

---

**Автор:** [ylka1907](https://github.com/ylka1907)
