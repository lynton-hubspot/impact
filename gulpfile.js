/* jshint esversion: 9 */

// Basic plugins
const gulp = require('gulp');
const concat = require('gulp-concat');
const rename = require('gulp-rename');
const plumber = require('gulp-plumber');
const livereload = require('gulp-livereload');

// Image-related plugins
const imagemin = require('gulp-imagemin');
const imageminPngquant = require('imagemin-pngquant');
const imageminGiflossy = require('imagemin-giflossy');
const newer = require('gulp-newer');

// JS-related plugins
const jshint = require('gulp-jshint');
const babel = require('gulp-babel');
const uglify = require('gulp-uglify');
const vueComponent = require('gulp-vue-single-file-component');
const babelConfig = {
  presets: ['@babel/env'],
  plugins: [
    '@babel/plugin-transform-object-assign',
    '@babel/plugin-transform-async-to-generator',
    '@babel/plugin-transform-modules-umd'
  ]
};

// CSS-related plugins
const postcss = require('gulp-postcss');
const autoprefixer = require('autoprefixer');
const sass = require('gulp-dart-sass');
const sassGlob = require('gulp-sass-glob');
const cleanCss = require('gulp-clean-css');
const stylelint = require('gulp-stylelint');
const postcssPlugins = [
  autoprefixer({ grid: 'autoplace' })
];

// HubSpot CLI tools stuff
const hs = require('@hubspot/cli-lib');
const path = require('path');
const { getCwd } = require('@hubspot/cli-lib/path');
const { downloadFileOrFolder } = require('@hubspot/cli-lib/fileMapper');
const Logger = require('@hubspot/cli-lib/logger');

// Misc plugins
const gap = require('gulp-append-prepend');
const headerComment = require('gulp-header-comment');
const jsonFormat = require('gulp-json-format');
const cache = require('gulp-cached');
const order = require('gulp-order');
const debug = require('gulp-debug');

// Import theme settings
const package = require('./package.json');

// Save the current time so only files saved *after* running Gulp get processed
let start = new Date().valueOf();

/**
 * Global Sass importer function to enable linking to files
 * in node_modules with ~.
 */
const sassImporter = (url, prev, done) => {
  if (url.startsWith('~')) {
    url = path.resolve('node_modules', url.substr(1));
  } else if (url.startsWith('src/scss/')) {
    url = path.resolve('src/scss', url.replace('src/scss/', ''));
  }

  return { file: url };
}

// Check to make sure everything is set in package.json.
Logger.setLogLevel(Logger.LOG_LEVEL.LOG);
let configErrors = [];
if (package.contributors.length < 1 || package.contributors[0].name === "Your Name") {
  configErrors.push('There needs to be at least one contributor!');
}
if (!package.theme) {
  configErrors.push('Add a theme name, unique to this project!');
}
if (package.ignoreConfigErrors !== true && configErrors.length > 0) {
  configErrors = configErrors.join('\n');
  Logger.logger.error(configErrors);
  process.exit(1);
}

/**
 * Print errors to the console instead of crashing.
 */
function onError(err) {
  Logger.logger.error(err.toString());
  this.emit('end');
}

/**
 * Compile the main SCSS file to theme-style.css.
 * - Run Stylelint to check code style (pay attention to the console!).
 * - Use Sass to compile from SCSS.
 * - Run clean-css to minify.
 * - Run PostCSS to run Autoprefixer.
 * - Add a comment and wrap the whole thing in {% raw %} HubL tags.
 * Runs on watch.
 */
function mainStyle() {
  return gulp.src('src/scss/main.scss')
    .pipe(plumber({
      errorHandler: onError
    }))
    .pipe(sassGlob())
    .pipe(stylelint({
      reporters: [
        {
          formatter: 'string',
          console: true
        }
      ]
    }))
    .pipe(sass({
      importer: sassImporter,
      includePaths: [
        'src/scss',
        'node_modules'
      ]
    }))
    .pipe(rename(package.branch ? `${package.theme}-style-${package.branch}.css` : `${package.theme}-style.css`))
    .pipe(postcss(postcssPlugins))
    .pipe(headerComment(`
      HEADS UP!

      This file was automatically generated.
      We don't recommend you edit this file directly, or future updates might overwrite your changes.
      Any customizations should be kept in a separate CSS file.
    `))
    .pipe(gap.prependText('{% raw %}'))
    .pipe(gap.appendText('{% endraw %}'))
    .pipe(gulp.dest('theme/assets/css'));
}

/**
 * Compile the main JS file to theme-script.js.
 * - Pull in all JS files linked from jsPaths in package.json.
 * - Run Bublé to transpile ES6 syntax into ES5 syntax for old-browser compatibility.
 * - Run Uglify to minify.
 * - Add a comment and wraps the whole thing in {% raw %} HubL tags.
 * Runs on watch.
 * */
function mainScript() {
  return gulp.src('src/js/main.js')
    .pipe(plumber({
      errorHandler: onError
    }))
    .pipe(jshint(package.jshintConfig))
    .pipe(jshint.reporter('jshint-stylish'))
    .pipe(babel(babelConfig))
    .pipe(uglify())
    .pipe(gulp.src(package.jsPaths))
    .pipe(order([
      ...package.jsPaths,
      'src/js/main.js'
    ], { base: './' }))
    .pipe(concat(package.branch ? `${package.theme}-script-${package.branch}.js` : `${package.theme}-script.js`))
    .pipe(headerComment(`
      HEADS UP!

      This file was automatically generated.
      We don't recommend you edit this file directly, or future updates might overwrite your changes.
      Any customizations can be kept in a separate JS file.
    `))
    .pipe(gap.prependText('{% raw %}'))
    .pipe(gap.appendText('{% endraw %}'))
    .pipe(gulp.dest('theme/assets/js'));
}

/**
 * Compile js files other than main.js and move them to theme/assets/js.
 * - Run Bublé to transpile ES6 syntax into ES5 syntax for old-browser compatibility.
 * - Run Uglify to minify.
 * - Add a comment and wraps the whole thing in {% raw %} HubL tags.
 * Runs on watch.
 * */
function otherScripts() {
  return gulp.src(['src/js/**/*.js', '!src/js/main.js'], { since: gulp.lastRun(otherScripts) || start })
    .pipe(cache('otherScripts'))
    .pipe(plumber({
      errorHandler: onError
    }))
    .pipe(jshint(package.jshintConfig))
    .pipe(jshint.reporter('jshint-stylish'))
    .pipe(babel(babelConfig))
    .pipe(uglify())
    .pipe(headerComment(`
      HEADS UP!

      This file was automatically generated.
      We don't recommend you edit this file directly, or future updates might overwrite your changes.
      Any customizations can be kept in a separate JS file.
    `))
    .pipe(gap.prependText('{% raw %}'))
    .pipe(gap.appendText('{% endraw %}'))
    .pipe(gulp.dest('theme/assets/js'));
}

/**
 * Go through all HS modules and turn any module.src.js files into
 * processed module.js files in the same folder.
 */
function moduleScripts() {
  return gulp.src('theme/pages/modules/**/module.src.js', { since: gulp.lastRun(moduleScripts) || start })
    .pipe(cache('moduleScripts'))
    .pipe(plumber({
      errorHandler: onError
    }))
    .pipe(jshint(package.jshintConfig))
    .pipe(jshint.reporter('jshint-stylish'))
    .pipe(gap.prependText('(function () {'))
    .pipe(gap.appendText('})();'))
    .pipe(babel(babelConfig))
    .pipe(uglify())
    .pipe(headerComment(`
      This JavaScript was automatically generated from a source file.
      Editing this file directly isn't recommended; if you want to modify the functionality of this module,
      make a clone, contact the original developer for support, or make an external js file and attach it to the
      page or module.
    `))
    .pipe(rename(path => {
      path.basename = 'module';
    }))
    .pipe(gulp.dest('theme/pages/modules'))
}

/**
 * Go through all HS modules and turn any module.scss files into
 * processed module.css files in the same folder.
 * Runs on watch.
 */
function moduleStyles() {
  return gulp.src('theme/pages/modules/**/module.scss', { since: gulp.lastRun(moduleStyles) || start })
    .pipe(cache('moduleStyles'))
    .pipe(plumber({
      errorHandler: onError
    }))
    .pipe(sassGlob())
    .pipe(stylelint({
      reporters: [
        {
          formatter: 'string',
          console: true
        }
      ]
    }))
    .pipe(sass({
      importer: sassImporter,
      includePaths: [
        'src/scss',
        'node_modules'
      ]
    }))
    .pipe(cleanCss())
    .pipe(postcss(postcssPlugins))
    .pipe(headerComment(`
      This CSS was automatically generated from a source file.
      Editing this file directly isn't recommended. Modifying the styles of this module can be done
      with an external stylesheet attached to the page or module.
    `))
    .pipe(gulp.dest('theme/pages/modules'));
}

/**
 * Run Autoprefixer on all module.css files.
 */
function prefixModules() {
  return gulp.src('theme/pages/modules/**/module.css')
    .pipe(postcss(postcssPlugins))
    .pipe(gulp.dest('./theme/pages/modules/'))
}

/**
 * Run JSHint on all module.js files for code style.
 */
function jshintModules() {
  return gulp.src('theme/pages/modules/**/module.js')
    .pipe(jshint())
    .pipe(jshint.reporter('jshint-stylish'));
}

function optimizeImages(src, dest) {
  return gulp.src(src, { since: gulp.lastRun(optimizeImages) || start })
    .pipe(newer(dest))
    .pipe(imagemin([
      imageminPngquant({
        speed: 1,
        strip: true
      }),
      imageminGiflossy({
        optimizationLevel: 3,
        optimize: 3,
        lossy: 2
      }),
      imagemin.svgo({
        plugins: [{
            removeViewBox: false
        }]
      }),
      imagemin.mozjpeg({
        progressive: true
      })
    ]))
    .pipe(gulp.dest(dest));
}

/**
 * Optimize all images in /src/images and move them to /theme/assets/images.
 * Runs on watch.
 */
function themeImages() {
  return optimizeImages('src/images/**/*.{jpg,gif,png,svg}', 'theme/assets/images');
}

function screenshotImages() {
  return optimizeImages('src/screenshots/**/*.{jpg,gif,png,svg}', 'theme/assets/screenshots');
}

/**
 * Optimize all images in /file-manager/original and move them to /file-manager/optimized.
 * Runs on watch.
 */
 function fileManagerImages() {
  return optimizeImages('file-manager/original/**/*.{jpg,gif,png,svg}', 'file-manager/optimized');
}

/**
 * Compile all Vue SFCs in src/vue-components and move them to theme/assets/vue-components.
 * Runs on watch.
 */
function vueComponents() {
  return gulp.src('src/vue-components/**/*.vue', { since: gulp.lastRun(vueComponents) || start })
    .pipe(cache('vueComponents'))
    .pipe(vueComponent())
    .pipe(babel(babelConfig))
    .pipe(uglify())
    .pipe(rename({ extname: '.js' }))
    .pipe(gap.prependText('{% raw %}'))
    .pipe(gap.appendText('{% endraw %}'))
    .pipe(gulp.dest(`theme/assets/vue-components`));
}

/**
 * Upload the theme folder to the portal specified in package.json.
 * @param {function} cb The Gulp callback.
 */
function upload(cb) {
  hs.uploadFolder(parseInt(package.portal), path.resolve(getCwd(), 'theme'), "asset-marketplace/" + package.theme, {
    mode: hs.DEFAULT_MODE,
    cwd: getCwd()
  }).then(() => cb());
}

/**
 * Format the JSON files that come from HubSpot to improve readability
 * and not mess up commits.
 */
function formatModuleJson() {
  return gulp.src('theme/pages/modules/**/*.json')
    .pipe(jsonFormat(2))
    .pipe(gulp.dest('./theme/pages/modules/'))
}

/**
 * Fetch the current version of the theme folder from HubSpot, then
 * format all the JSON.
 * @param {function} cb The Gulp callback.
 */
function fetch(cb) {
  downloadFileOrFolder({
    accountId: parseInt(package.portal),
    src: package.theme,
    dest: path.resolve(getCwd(), 'theme'),
    mode: hs.DEFAULT_MODE,
    options: {
      overwrite: true
    }
  }).then(() => {
    formatModuleJson();
    cb();
  });
}

/**
 * Init gulp/HS watch and Livereload at the same time.
 * - Watch and compile SCSS and JS files in the src folder and move them to the theme folder.
 * - Optimize imges in the src/images folder and move them to the theme/assets/images folder.
 * - Watch and compile module.src.js and module.scss files in the theme/pages/modules folder.
 * - Start HS watch and upload changes in the theme folder to the design manager.
 * This runs as the default gulp function.
 * @param {function} cb The Gulp callback.
 */
function watchFiles(cb) {
  livereload.listen();

  gulp.watch('src/scss/**/*.scss', mainStyle);
  gulp.watch('src/js/main.js', mainScript);
  gulp.watch(['src/js/**/*.js', '!src/js/main.js'], otherScripts);
  gulp.watch('theme/pages/modules/**/module.src.js', moduleScripts);
  gulp.watch('theme/pages/modules/**/module.scss', moduleStyles);
  gulp.watch('src/vue-components/**/*.vue', vueComponents);
  gulp.watch('src/images/**/*.{jpg,gif,png,svg}', themeImages);
  gulp.watch('src/screenshots/**/*.{jpg,gif,png,svg}', screenshotImages);
  gulp.watch('file-manager/original/**/*.{jpg,gif,png,svg}', fileManagerImages);

  let reload = null;
  const setReload = () => {
    clearTimeout(reload);
    // I can't find a way to detect when the upload is done from here, so
    // hopefully a 1.5-second delay is long enough. Adjust this number if you
    // find it's too short or too long.
    reload = setTimeout(livereload.reload, 1500);
  };
  hs.watch(parseInt(package.portal), path.resolve(getCwd(), 'theme'), 'asset-marketplace/' + package.theme, {
    mode: hs.DEFAULT_MODE,
    cwd: getCwd(),
    remove: true,
    disableInitial: true
  }).on('change', setReload);

  cb();

  console.log(`\n\x1b[35mDesign Tools:\x1b[0m \x1b[4mhttps://app.hubspot.com/design-manager/${package.portal}/\x1b[0m\n`);
}

// Start Gulp exports! Function summaries are below, see the function definitions
// for more detailed notes.

// Build and upload all theme assets
exports.build = gulp.series(
  (cb) => {
    // Unsetting start for this run so that all images get processed
    start = false;
    cb();
  },
  gulp.parallel(
    themeImages,
    fileManagerImages,
    mainScript,
    otherScripts,
    mainStyle,
    moduleScripts,
    moduleStyles,
    vueComponents
  ),
  upload
);

// Build all styles/scripts (without upload).
exports.styles = gulp.parallel(mainStyle, moduleStyles);
exports.scripts = gulp.parallel(mainScript, otherScripts, moduleScripts, vueComponents);

// Run Autoprefixer on module CSS.
exports.prefix = prefixModules;

// Run JShint on module JS.
exports.jshintModules = jshintModules;

// Compile all Vue single-file components.
exports.vue = vueComponents;

// Format all module JSON files.
exports.json = formatModuleJson;

// Optimize images in src/images (without upload).
exports.images = gulp.parallel(themeImages, fileManagerImages);

// Fetch current files from HubSpot.
exports.fetch = fetch;

// Watch and build files.
exports.watch = watchFiles;
exports.default = watchFiles;
