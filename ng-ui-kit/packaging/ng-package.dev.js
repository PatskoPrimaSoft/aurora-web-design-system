// Изолируем выход dev-сервера от параллельной сборки пакета.
module.exports = {
  ...require('./ng-package.json'),
  dest: '../../.tmp/ng-package-dev',
};
