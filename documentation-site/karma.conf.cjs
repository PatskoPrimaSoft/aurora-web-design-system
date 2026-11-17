// Karma config for site unit tests; `.cjs` because the repository root package.json is "type": "module".
// Port 9877 instead of the default 9876: IDEs (JetBrains test runner) occupy 127.0.0.1:9876,
// and the specific loopback binding silently receives browser captures meant for the Karma server.
// Mirrors the built-in @angular/build:karma config; browsers, reporters, singleRun and client
// settings are still applied by the builder from angular.json on top of this file.
const path = require('path');

module.exports = function (config) {
  config.set({
    basePath: '',
    port: 9877,
    frameworks: ['jasmine'],
    plugins: [
      require('karma-jasmine'),
      require('karma-chrome-launcher'),
      require('karma-jasmine-html-reporter'),
      require('karma-coverage'),
    ],
    jasmineHtmlReporter: {
      suppressAll: true,
    },
    coverageReporter: {
      dir: path.join(__dirname, 'coverage', 'documentation-site'),
      subdir: '.',
      reporters: [{ type: 'html' }, { type: 'text-summary' }],
    },
    browsers: ['Chrome'],
    customLaunchers: {
      ChromeHeadlessNoSandbox: {
        base: 'ChromeHeadless',
        flags: ['--no-sandbox', '--headless', '--disable-gpu', '--disable-dev-shm-usage'],
      },
    },
    restartOnFileChange: true,
  });
};
