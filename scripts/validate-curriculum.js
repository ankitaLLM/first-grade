/* Lightweight, dependency-free curriculum integrity checks. */
'use strict';

var fs = require('fs');
var path = require('path');
var vm = require('vm');

var root = path.resolve(__dirname, '..');
var dataDir = path.join(root, 'js', 'data');
var context = { window: { AppData: {} } };
var errors = [];

vm.createContext(context);
fs.readdirSync(dataDir)
  .filter(function (name) { return /-data\.js$/.test(name); })
  .sort()
  .forEach(function (name) {
    var source = fs.readFileSync(path.join(dataDir, name), 'utf8');
    vm.runInContext(source, context, { filename: name });
  });

function fail(location, message) {
  errors.push(location + ': ' + message);
}

function validateQuestion(question, location) {
  if (!question || !question.question) fail(location, 'question text is missing');
  if (!Array.isArray(question.options) || question.options.length < 2) {
    fail(location, 'must include at least two options');
    return;
  }
  if (!Number.isInteger(question.correct) || question.correct < 0 || question.correct >= question.options.length) {
    fail(location, 'correct answer index is outside the options');
  }
}

function validateSorting(activity, location) {
  if (!activity || activity.type !== 'sorting') return;
  var available = new Set((activity.items || []).map(function (item) {
    return String(item.value || item.text || item);
  }));

  (activity.categories || []).forEach(function (category, categoryIndex) {
    (category.items || []).forEach(function (item, itemIndex) {
      var value = String(item.value || item.text || item);
      if (!available.has(value)) {
        fail(location + '.categories[' + categoryIndex + '].items[' + itemIndex + ']',
          'value "' + value + '" does not exist in activity.items');
      }
    });
  });
}

function validateTapColor(activity, location) {
  if (!activity || activity.type !== 'tap-color') return;
  var categoryNames = (activity.categories || []).map(function (category) { return category.name; });
  if (categoryNames.length < 2) fail(location, 'must include at least two categories');
  if (new Set(categoryNames).size !== categoryNames.length) fail(location, 'category names must be unique');
  (activity.items || []).forEach(function (item, itemIndex) {
    if (categoryNames.indexOf(item.category) === -1) {
      fail(location + '.items[' + itemIndex + ']', 'references unknown category "' + item.category + '"');
    }
  });
}

var moduleIds = new Set();
var lessonIds = new Set();
var moduleCount = 0;
var lessonCount = 0;
var questionCount = 0;

Object.keys(context.window.AppData).forEach(function (subjectId) {
  var subject = context.window.AppData[subjectId];
  if (!Array.isArray(subject.modules) || subject.modules.length === 0) {
    fail(subjectId, 'has no modules');
    return;
  }

  subject.modules.forEach(function (module, moduleIndex) {
    var moduleLocation = subjectId + '.modules[' + moduleIndex + ']';
    moduleCount++;
    if (!module.id) fail(moduleLocation, 'module id is missing');
    if (moduleIds.has(module.id)) fail(moduleLocation, 'duplicate module id "' + module.id + '"');
    moduleIds.add(module.id);
    if (!module.title) fail(moduleLocation, 'module title is missing');

    (module.quizQuestions || []).forEach(function (question, index) {
      questionCount++;
      validateQuestion(question, moduleLocation + '.quizQuestions[' + index + ']');
    });

    (module.lessons || []).forEach(function (lesson, lessonIndex) {
      var lessonLocation = moduleLocation + '.lessons[' + lessonIndex + ']';
      lessonCount++;
      if (!lesson.id) fail(lessonLocation, 'lesson id is missing');
      if (lessonIds.has(lesson.id)) fail(lessonLocation, 'duplicate lesson id "' + lesson.id + '"');
      lessonIds.add(lesson.id);
      if (!lesson.title) fail(lessonLocation, 'lesson title is missing');
      if (!lesson.learnContent) fail(lessonLocation, 'learnContent is missing');
      if (!lesson.activity) fail(lessonLocation, 'practice activity is missing');
      validateSorting(lesson.activity, lessonLocation + '.activity');
      validateTapColor(lesson.activity, lessonLocation + '.activity');

      (lesson.checkQuestions || []).forEach(function (question, index) {
        questionCount++;
        validateQuestion(question, lessonLocation + '.checkQuestions[' + index + ']');
      });
    });
  });
});

var sessionSource = fs.readFileSync(path.join(root, 'js', 'services', 'session.js'), 'utf8');
var pathPattern = /moduleId:\s*'([^']+)',\s*lessonId:\s*'([^']+)'/g;
var pathMatch;
while ((pathMatch = pathPattern.exec(sessionSource)) !== null) {
  if (!moduleIds.has(pathMatch[1])) fail('SessionService.CORE_PATH', 'unknown module "' + pathMatch[1] + '"');
  if (!lessonIds.has(pathMatch[2])) fail('SessionService.CORE_PATH', 'unknown lesson "' + pathMatch[2] + '"');
}

if (errors.length) {
  console.error('Curriculum validation failed with ' + errors.length + ' error(s):');
  errors.forEach(function (error) { console.error('- ' + error); });
  process.exit(1);
}

console.log('Curriculum valid: ' + moduleCount + ' modules, ' + lessonCount +
  ' lessons, and ' + questionCount + ' questions checked.');
