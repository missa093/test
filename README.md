# Онлайн тест по алгебре для 7 класса

Статический сайт для Netlify с серверной проверкой ответов через Netlify Function.
Ученик видит только итоговый балл, правильные ответы не показываются.

## Что уже есть

- 10 вопросов по алгебраическим дробям.
- Выбор класса и ученика перед стартом. Сейчас заполнен список 7Д класса.
- Мобильная версия: вопросы показываются по одному, с крупными вариантами ответа.
- Формулы отображаются через KaTeX.
- Автоматическое завершение теста при уходе из вкладки или окна браузера.
- Серверная проверка ответов в `netlify/functions/results.mjs`.
- Отправка результата в Google Таблицу через Google Apps Script webhook.

## Как обновить список учеников

Откройте `app.js` и замените данные:

```js
const CLASSES = ["7А", "7Б"];

const STUDENTS_BY_CLASS = {
  "7А": ["Фамилия Имя", "Фамилия Имя"],
  "7Б": ["Фамилия Имя"],
};
```

## Google Таблица

1. Создайте Google Таблицу.
2. Откройте `Расширения` -> `Apps Script`.
3. Вставьте код ниже и замените `SHEET_NAME`, если нужно.
4. Нажмите `Deploy` -> `New deployment` -> `Web app`.
5. В доступе выберите `Anyone`.
6. Скопируйте URL веб-приложения и добавьте его в Netlify Environment Variables как `GOOGLE_SCRIPT_URL`.
7. Добавьте секрет в Netlify как `RESULTS_SECRET` и тот же секрет в Apps Script.

```js
const SHEET_NAME = "Results";
const RESULTS_SECRET = "замените-на-свой-секрет";

function doPost(e) {
  const data = JSON.parse(e.postData.contents);

  if (data.secret !== RESULTS_SECRET) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME)
    || SpreadsheetApp.getActiveSpreadsheet().insertSheet(SHEET_NAME);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "Submitted at",
      "Class",
      "Student",
      "Score",
      "Total",
      "Started at",
      "Finished at",
      "Duration seconds",
      "Finish reason",
      "Answered count",
      "User agent"
    ]);
  }

  sheet.appendRow([
    data.submittedAt,
    data.className,
    data.studentName,
    data.score,
    data.total,
    data.startedAt,
    data.finishedAt,
    data.durationSeconds,
    data.finishReason,
    data.answeredCount,
    data.userAgent
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

## Настройки Netlify

- Build command: оставить пустым.
- Publish directory: `.`
- Functions directory уже задана в `netlify.toml`.
- Environment Variables:
  - `GOOGLE_SCRIPT_URL`
  - `RESULTS_SECRET`
