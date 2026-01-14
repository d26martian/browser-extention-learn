const fs = require('fs');
const path = require('path');

// Копируем файлы из React сборки
const reactBuildPath = path.join(__dirname, '../extension-ui/build');
const distPath = path.join(__dirname, '../dist');

// Создаем HTML файлы для popup и options
const createHtmlFile = (title, jsFile) => `
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title}</title>
</head>
<body>
  <div id="root"></div>
  <script src="${jsFile}"></script>
</body>
</html>
`;

// Создаем dist директорию если не существует
if (!fs.existsSync(distPath)) {
  fs.mkdirSync(distPath, { recursive: true });
}

// Создаем HTML файлы
fs.writeFileSync(
  path.join(distPath, 'popup.html'),
  createHtmlFile('Popup', './static/js/main.js')
);

fs.writeFileSync(
  path.join(distPath, 'options.html'),
  createHtmlFile('Настройки', './static/js/main.js')
);

console.log('Extension built successfully!');