/* ============================================================
   CHAMPION ACADEMY - Structured Session Service
   Chooses one clear next lesson and stores the child's theme.
   ============================================================ */

window.SessionService = (function () {
  'use strict';

  var THEMES = {
    basketball: {
      id: 'basketball',
      icon: '🏀',
      name: 'Basketball',
      message: 'Take one good shot at a time.'
    },
    dogs: {
      id: 'dogs',
      icon: '🐶',
      name: 'Dog Team',
      message: 'Your learning buddy is ready.'
    },
    friends: {
      id: 'friends',
      icon: '👋',
      name: 'Friendly Faces',
      message: 'Learn, share, and meet someone new.'
    },
    numbers: {
      id: 'numbers',
      icon: '🔢',
      name: 'Number Towers',
      message: 'Build your answer one block at a time.'
    }
  };

  var AREA_ORDER = ['math', 'ela', 'science', 'social', 'art'];
  var AREAS = {
    math: {
      id: 'math', name: 'Math', icon: '🔢', character: '🟣', color: '#6c63ff',
      softColor: '#eeecff', tagline: 'Numbers, adding, shapes, and problem solving'
    },
    ela: {
      id: 'ela', name: 'Reading', icon: '📚', character: '🦊', color: '#ef6674',
      softColor: '#fff0f2', tagline: 'Sounds, words, stories, and writing'
    },
    science: {
      id: 'science', name: 'Science', icon: '🔬', character: '🐢', color: '#27a96f',
      softColor: '#e8f8f0', tagline: 'Animals, plants, weather, light, and sound'
    },
    social: {
      id: 'social', name: 'My World', icon: '🌎', character: '🦁', color: '#ed9138',
      softColor: '#fff3e5', tagline: 'People, communities, maps, and being a helper'
    },
    art: {
      id: 'art', name: 'Art & Music', icon: '🎨', character: '🐙', color: '#d45ca6',
      softColor: '#fcecf7', tagline: 'Colors, patterns, rhythm, and creativity'
    }
  };

  // A small, alternating Grade 1 starting path. Partial lessons always win,
  // so a child returns to exactly where they stopped.
  var CORE_PATH = [
    { moduleId: 'module-6', lessonId: 'lesson-6-1' },
    { moduleId: 'module-1', lessonId: 'lesson-1-1' },
    { moduleId: 'module-6', lessonId: 'lesson-6-2' },
    { moduleId: 'module-1', lessonId: 'lesson-1-2' },
    { moduleId: 'module-7', lessonId: 'lesson-7-1' },
    { moduleId: 'module-2', lessonId: 'lesson-2-1' },
    { moduleId: 'module-7', lessonId: 'lesson-7-2' },
    { moduleId: 'module-3', lessonId: 'lesson-3-1' },
    { moduleId: 'module-8', lessonId: 'lesson-8-1' },
    { moduleId: 'module-4', lessonId: 'lesson-4-2' },
    { moduleId: 'module-9', lessonId: 'lesson-9-1' },
    { moduleId: 'module-5', lessonId: 'lesson-5-1' }
  ];

  function resolve(item) {
    var mod = Progress.findModule(item.moduleId);
    var lesson = Progress.findLesson(item.moduleId, item.lessonId);
    if (!mod || !lesson) return null;
    return {
      moduleId: mod.id,
      moduleTitle: mod.title,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      subject: mod.subject,
      href: '#lesson/' + mod.id + '/' + lesson.id,
      status: Storage.getLessonStatus(lesson.id) || {}
    };
  }

  function getTodayLesson() {
    var i;
    var candidate;

    for (i = 0; i < CORE_PATH.length; i++) {
      candidate = resolve(CORE_PATH[i]);
      if (candidate && candidate.status.learnDone && !candidate.status.completed) {
        return candidate;
      }
    }

    for (i = 0; i < CORE_PATH.length; i++) {
      candidate = resolve(CORE_PATH[i]);
      if (candidate && !candidate.status.completed) return candidate;
    }

    var allModules = Progress.getAllModules();
    for (i = 0; i < allModules.length; i++) {
      var next = Progress.getNextLesson(allModules[i].id);
      if (next) return resolve({ moduleId: allModules[i].id, lessonId: next.id });
    }

    return resolve(CORE_PATH[0]);
  }

  function getAreaState(areaId) {
    var area = AREAS[areaId];
    if (!area) return null;

    var modules = Progress.getSubjectModules(areaId);
    var lessons = [];
    modules.forEach(function (mod) {
      (mod.lessons || []).forEach(function (lesson) {
        lessons.push({ module: mod, lesson: lesson, status: Storage.getLessonStatus(lesson.id) || {} });
      });
    });

    var partial = lessons.find(function (item) {
      return item.status.learnDone && !item.status.completed;
    });
    var next = partial || lessons.find(function (item) { return !item.status.completed; }) || lessons[0] || null;
    var completed = lessons.filter(function (item) { return item.status.completed; });
    completed.sort(function (a, b) {
      return new Date(b.status.date || 0) - new Date(a.status.date || 0);
    });

    var progress = Progress.getSubjectProgress(areaId);
    return {
      area: area,
      modules: modules,
      progress: progress,
      lastCompleted: completed[0] || null,
      nextLesson: next,
      isResuming: !!partial
    };
  }

  function lessonHref(item, review) {
    if (!item) return '#home';
    return '#lesson/' + item.module.id + '/' + item.lesson.id + (review ? '/review' : '');
  }

  function getSelectedArea() {
    var areaId = Storage.getSelectedArea ? Storage.getSelectedArea() : 'math';
    return AREAS[areaId] ? areaId : 'math';
  }

  function setSelectedArea(areaId) {
    if (!AREAS[areaId]) return false;
    if (Storage.setSelectedArea) Storage.setSelectedArea(areaId);
    return true;
  }

  function getNextArea(areaId) {
    var index = AREA_ORDER.indexOf(areaId);
    return AREAS[AREA_ORDER[(index + 1 + AREA_ORDER.length) % AREA_ORDER.length]];
  }

  function getTheme() {
    var id = Storage.getPreferredTheme ? Storage.getPreferredTheme() : 'basketball';
    return THEMES[id] || THEMES.basketball;
  }

  function setTheme(id) {
    if (!THEMES[id]) return false;
    if (Storage.setPreferredTheme) Storage.setPreferredTheme(id);
    return true;
  }

  function getSteps(status) {
    status = status || {};
    return [
      { id: 'warmup', label: 'Warm-up', icon: '👋', done: !!status.learnDone },
      { id: 'learn', label: 'Learn Together', icon: '📘', done: !!status.practiceDone },
      { id: 'practice', label: 'Your Turn', icon: '✏️', done: !!status.checkDone },
      { id: 'finish', label: 'Finish', icon: '⭐', done: !!status.completed }
    ];
  }

  return {
    getTodayLesson: getTodayLesson,
    getTheme: getTheme,
    getThemes: function () { return THEMES; },
    setTheme: setTheme,
    getSteps: getSteps,
    getAreas: function () { return AREA_ORDER.map(function (id) { return AREAS[id]; }); },
    getArea: function (areaId) { return AREAS[areaId] || null; },
    getAreaState: getAreaState,
    getSelectedArea: getSelectedArea,
    setSelectedArea: setSelectedArea,
    getNextArea: getNextArea,
    lessonHref: lessonHref
  };
})();
