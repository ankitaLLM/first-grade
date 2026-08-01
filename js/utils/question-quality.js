/* Shared presentation rules for child-facing question banks. */
window.QuestionQuality = (function () {
  'use strict';

  function prepare(question) {
    if (!question || !Array.isArray(question.options) || question.options.length <= 3) return question;

    var selectedIndexes = [question.correct];
    for (var i = 0; i < question.options.length && selectedIndexes.length < 3; i++) {
      if (i !== question.correct) selectedIndexes.push(i);
    }
    selectedIndexes.sort(function (a, b) { return a - b; });

    var prepared = {};
    Object.keys(question).forEach(function (key) { prepared[key] = question[key]; });
    prepared.options = selectedIndexes.map(function (index) { return question.options[index]; });
    prepared.correct = selectedIndexes.indexOf(question.correct);
    return prepared;
  }

  return {
    prepare: prepare,
    prepareAll: function (questions) { return (questions || []).map(prepare); }
  };
})();
