(function () {
  'use strict';

  var Catalog = window.FORMARepDBAnimations;
  if (!Catalog || !Array.isArray(Catalog.exercises)) return;

  var state = {
    active: false,
    query: '',
    gender: 'male',
    selectedId: ''
  };
  var listenersReady = false;

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
    });
  }

  function label(value) {
    return String(value || '')
      .replace(/[_-]+/g, ' ')
      .replace(/\b[a-z]/g, function (letter) { return letter.toUpperCase(); });
  }

  function exerciseImageUrl(exercise, gender) {
    var characterPath = gender === 'female'
      ? 'female/images/animations/'
      : 'images/animations/';
    return 'https://repdb.co/preview/' + characterPath + exercise.id + '.webp';
  }

  function isLibraryPage() {
    var title = document.getElementById('page-title');
    return Boolean(title && title.textContent.trim() === 'Exercise library' &&
      document.querySelector('.ee-tabs'));
  }

  function workspace() {
    return document.getElementById('ee-workspace');
  }

  function tabMarkup() {
    return '<button type="button" class="ee-tab ee-repdb-tab" data-repdb-tab aria-controls="ee-workspace">' +
      '<span aria-hidden="true">✧</span>RepDB Animations</button>';
  }

  function attachTab() {
    if (!isLibraryPage()) return;
    var tabs = document.querySelector('.ee-tabs');
    if (tabs && !tabs.querySelector('[data-repdb-tab]')) {
      tabs.insertAdjacentHTML('beforeend', tabMarkup());
    }
  }

  function syncTab() {
    document.querySelectorAll('.ee-tabs .ee-tab[data-repdb-tab]').forEach(function (button) {
      button.classList.toggle('is-active', state.active);
    });
    if (state.active) {
      document.querySelectorAll('.ee-tabs .ee-tab:not([data-repdb-tab])').forEach(function (button) {
        button.classList.remove('is-active');
      });
    }
  }

  function getFiltered() {
    var query = state.query.trim().toLowerCase();
    if (!query) return Catalog.exercises.slice();
    return Catalog.exercises.filter(function (exercise) {
      var text = [
        exercise.name, exercise.bodyPart, exercise.equipment,
        exercise.difficulty, exercise.category
      ].concat(exercise.primaryMuscles).join(' ').replace(/[_-]+/g, ' ').toLowerCase();
      return text.indexOf(query) >= 0;
    });
  }

  function cardMarkup(exercise) {
    var selected = exercise.id === state.selectedId;
    return '<button type="button" class="ee-repdb-card' + (selected ? ' is-selected' : '') +
      '" data-repdb-action="select" data-id="' + esc(exercise.id) +
      '" aria-pressed="' + (selected ? 'true' : 'false') + '">' +
      '<span class="ee-repdb-card-top"><span class="ee-repdb-card-icon">↻</span>' +
      '<span class="ee-repdb-card-category">' + esc(label(exercise.category)) + '</span></span>' +
      '<strong>' + esc(exercise.name) + '</strong>' +
      '<span class="ee-repdb-card-sub">' + esc(label(exercise.bodyPart)) + '</span>' +
      '<span class="ee-repdb-card-muscles">' +
      exercise.primaryMuscles.slice(0, 3).map(function (muscle) {
        return '<span class="ee-tag">' + esc(label(muscle)) + '</span>';
      }).join('') + '</span>' +
      '<span class="ee-repdb-card-foot">' + esc(label(exercise.difficulty)) +
      (exercise.equipment ? ' · ' + esc(label(exercise.equipment)) : ' · No equipment') +
      '</span></button>';
  }

  function selectedExercise() {
    return Catalog.exercises.find(function (exercise) {
      return exercise.id === state.selectedId;
    }) || null;
  }

  function detailMarkup() {
    var exercise = selectedExercise();
    if (!exercise) {
      return '<div class="ee-repdb-empty"><span>↻</span><h4>Choose an exercise</h4>' +
        '<p>Select any of the 30 preview movements to load its looping transparent WebP animation.</p></div>';
    }

    var url = exerciseImageUrl(exercise, state.gender);
    return '<div class="ee-repdb-detail-head"><span class="ee-detail-kicker">REPDB PREVIEW</span>' +
      '<h3>' + esc(exercise.name) + '</h3><p>' + esc(label(exercise.bodyPart)) +
      ' · ' + esc(label(exercise.difficulty)) + '</p></div>' +
      '<div class="ee-repdb-character-switch" role="group" aria-label="Animation character">' +
      '<button type="button" data-repdb-action="gender" data-gender="male" aria-pressed="' +
      (state.gender === 'male' ? 'true' : 'false') + '">Male character</button>' +
      '<button type="button" data-repdb-action="gender" data-gender="female" aria-pressed="' +
      (state.gender === 'female' ? 'true' : 'false') + '">Female character</button></div>' +
      '<div class="ee-repdb-animation-stage"><img id="ee-repdb-animation" src="' + esc(url) +
      '" alt="' + esc(exercise.name) + ' looping exercise animation, ' + esc(state.gender) +
      ' character" loading="lazy" decoding="async" referrerpolicy="no-referrer">' +
      '<div class="ee-repdb-image-error" hidden>Could not load this preview. Check your connection or open the RepDB gallery.</div></div>' +
      '<section class="ee-repdb-detail-section"><h4>Primary muscles</h4><div class="ee-card-tags">' +
      exercise.primaryMuscles.map(function (muscle) {
        return '<span class="ee-tag primary">' + esc(label(muscle)) + '</span>';
      }).join('') + '</div></section>' +
      '<section class="ee-repdb-detail-section"><h4>Equipment</h4><p>' +
      esc(exercise.equipment ? label(exercise.equipment) : 'No equipment') + '</p></section>' +
      '<div class="ee-repdb-detail-actions"><a class="btn btn-secondary" href="' +
      esc(Catalog.sourceUrl) + '" target="_blank" rel="noopener noreferrer">RepDB gallery ↗</a></div>' +
      '<p class="ee-repdb-detail-credit">Animation by <a href="https://repdb.co/" target="_blank" rel="noopener noreferrer">RepDB</a>. ' +
      'Preview pack licensed under <a href="' + esc(Catalog.licenseUrl) +
      '" target="_blank" rel="noopener noreferrer">CC BY-NC 4.0</a>.</p>';
  }

  function render() {
    var host = workspace();
    if (!host) return;
    var found = getFiltered();
    var selected = selectedExercise();
    if (selected && !found.some(function (item) { return item.id === selected.id; })) {
      state.selectedId = '';
    }

    host.innerHTML = '<section class="ee-repdb-workspace">' +
      '<div class="ee-repdb-heading"><div><div class="ee-eyebrow">MOVEMENT PREVIEW COLLECTION</div>' +
      '<h3>RepDB Animations</h3><p>Browse the 30-exercise preview pack. Select a movement to load its animation, then switch between the male and female character.</p></div>' +
      '<span class="ee-repdb-count">30 exercises · 2 characters</span></div>' +
      '<div class="ee-repdb-toolbar"><label class="ee-repdb-search"><span aria-hidden="true">⌕</span>' +
      '<input id="ee-repdb-query" type="search" autocomplete="off" maxlength="80" ' +
      'placeholder="Search exercise, muscle, body part or equipment" value="' + esc(state.query) + '"></label>' +
      '<span class="ee-repdb-results-count">' + found.length + ' of 30 exercises</span></div>' +
      '<p class="ee-repdb-license">Preview media by RepDB · CC BY-NC 4.0 · for non-commercial projects only. The animations are loaded from RepDB when selected, not downloaded into your FORMA data or workout history.</p>' +
      '<div class="ee-repdb-layout"><section class="ee-repdb-list" aria-label="RepDB exercise animations">' +
      (found.length ? '<div class="ee-repdb-grid">' + found.map(cardMarkup).join('') + '</div>' :
        '<div class="ee-repdb-no-results">No matching preview exercises. Try another search.</div>') +
      '</section><aside class="ee-repdb-detail" aria-live="polite">' + detailMarkup() + '</aside></div>' +
      '<footer class="ee-repdb-attribution">Exercise animations and preview metadata by ' +
      '<a href="https://repdb.co/" target="_blank" rel="noopener noreferrer">RepDB</a>. ' +
      '<a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener noreferrer">CC BY-NC 4.0</a>. ' +
      'Commercial or monetized use requires a separate commercial licence from RepDB.</footer></section>';

    syncTab();
    var image = document.getElementById('ee-repdb-animation');
    if (image) {
      image.addEventListener('error', function () {
        var notice = image.parentElement.querySelector('.ee-repdb-image-error');
        if (notice) notice.hidden = false;
      });
    }
  }

  function openTab() {
    if (!isLibraryPage()) return;
    state.active = true;
    syncTab();
    render();
  }

  function deactivate() {
    if (!state.active) return;
    state.active = false;
    syncTab();
  }

  function handleClick(event) {
    var target = event.target;
    if (!target || typeof target.closest !== 'function') return;

    var tab = target.closest('[data-repdb-tab]');
    if (tab) {
      event.preventDefault();
      event.stopImmediatePropagation();
      openTab();
      return;
    }

    var nativeTab = target.closest('.ee-tabs .ee-tab:not([data-repdb-tab])');
    if (nativeTab) deactivate();

    var button = target.closest('[data-repdb-action]');
    if (!button || !state.active) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    if (button.dataset.repdbAction === 'select') {
      state.selectedId = button.dataset.id || '';
      render();
      Array.prototype.forEach.call(document.querySelectorAll('[data-repdb-action="select"]'), function (card) {
        if (card.dataset.id === state.selectedId) card.focus({ preventScroll: true });
      });
    } else if (button.dataset.repdbAction === 'gender') {
      state.gender = button.dataset.gender === 'female' ? 'female' : 'male';
      render();
      Array.prototype.forEach.call(document.querySelectorAll('[data-repdb-action="gender"]'), function (choice) {
        if (choice.dataset.gender === state.gender) choice.focus({ preventScroll: true });
      });
    }
  }

  function handleInput(event) {
    if (!state.active || !event.target || event.target.id !== 'ee-repdb-query') return;
    var start = event.target.selectionStart;
    var end = event.target.selectionEnd;
    state.query = event.target.value;
    var found = getFiltered();
    if (!found.some(function (exercise) { return exercise.id === state.selectedId; })) {
      state.selectedId = '';
    }
    render();
    var input = document.getElementById('ee-repdb-query');
    if (input) {
      input.focus({ preventScroll: true });
      try { input.setSelectionRange(start, end); } catch (error) {}
    }
  }

  function mount() {
    if (!isLibraryPage()) {
      state.active = false;
      return;
    }
    attachTab();
    syncTab();
    if (!listenersReady) {
      document.addEventListener('click', handleClick, true);
      document.addEventListener('input', handleInput, true);
      listenersReady = true;
    }
  }

  window.addEventListener('forma:rendered', mount);
  mount();
})();
