/* Reports pedagogical review work that cannot be proven by schema validation. */
'use strict';

var fs = require('fs');
var path = require('path');
var vm = require('vm');

var root = path.resolve(__dirname, '..');
var context = { window: { AppData: {} } };
var findings = [];
var reviewed = [];

vm.createContext(context);
fs.readdirSync(path.join(root, 'js', 'data'))
  .filter(function (name) { return /-data\.js$/.test(name); })
  .sort()
  .forEach(function (name) {
    vm.runInContext(fs.readFileSync(path.join(root, 'js', 'data', name), 'utf8'), context, { filename: name });
  });

function note(level, location, message) {
  findings.push({ level: level, location: location, message: message });
}

Object.keys(context.window.AppData).forEach(function (subjectId) {
  var subject = context.window.AppData[subjectId];
  (subject.modules || []).forEach(function (module) {
    (module.lessons || []).forEach(function (lesson) {
      var location = subjectId + '/' + lesson.id;
      if (Array.isArray(lesson.standards) && lesson.standards.length && lesson.sourceBasis) {
        reviewed.push(location);
      }

      (lesson.checkQuestions || []).forEach(function (question, index) {
        var qLocation = location + '/question-' + (index + 1);
        var text = String(question.question || '');
        var options = question.options || [];
        var normalized = options.map(function (option) { return String(option).trim().toLowerCase(); });

        if (new Set(normalized).size !== normalized.length) note('BLOCK', qLocation, 'duplicate answer choices');
        if (options.some(function (option) { return !String(option).trim(); })) note('BLOCK', qLocation, 'blank answer choice');
        if (/\b(all|none) of the above\b/i.test(options.join(' '))) note('REVIEW', qLocation, 'uses all/none of the above');
        if (/\b(NOT|EXCEPT)\b/.test(text)) note('REVIEW', qLocation, 'uses negative or exception wording');
        if (text.length > 135) note('REVIEW', qLocation, 'prompt may be too long for an independent Grade 1 reader');
        if (options.length > 3) note('REVIEW', qLocation, 'legacy four-choice item; prefer three meaningful choices');
      });
    });
  });
});

var blockers = findings.filter(function (item) { return item.level === 'BLOCK'; });
var reviews = findings.filter(function (item) { return item.level === 'REVIEW'; });

console.log('Reviewed lesson metadata: ' + reviewed.length + ' lesson(s)');
console.log('Content audit: ' + blockers.length + ' blocker(s), ' + reviews.length + ' review item(s)');
reviews.slice(0, 12).forEach(function (item) {
  console.log('- ' + item.location + ': ' + item.message);
});
if (reviews.length > 12) console.log('- ...and ' + (reviews.length - 12) + ' more review items');

if (blockers.length) {
  blockers.forEach(function (item) { console.error('- ' + item.location + ': ' + item.message); });
  process.exit(1);
}
