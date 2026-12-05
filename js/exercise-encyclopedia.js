(function () {
  'use strict';

  var Core = window.FORMAExerciseEncyclopediaCore;
  if (!Core) return;

  var state = {
    tab: 'exercises',
    filters: { query: '', category: 'All', muscle: 'All', equipment: '', location: 'All', status: 'active', favoritesOnly: false, hasVideo: false, muscles: [] },
    selectedId: '',
    muscleBrowserOpen: false,
    visibleCount: 60
  };

  var glossary = [
    ['Compound exercise', 'A movement that uses more than one joint and several muscle groups, such as a squat or press.'],
    ['Isolation exercise', 'A movement that places most of its emphasis on one muscle group or joint action.'],
    ['Repetition (rep)', 'One complete performance of an exercise movement.'],
    ['Set', 'A group of repetitions or a timed effort performed before resting.'],
    ['Range of motion (ROM)', 'The movement distance used during an exercise. Use a comfortable, controlled range.'],
    ['Tempo', 'The pace used for the lifting, lowering, and pause portions of a repetition.'],
    ['Unilateral', 'An exercise performed one side at a time, such as a single-arm row.'],
    ['Bilateral', 'An exercise performed using both sides together.'],
    ['Progressive overload', 'A gradual change in training demand over time, such as adding a small amount of work when appropriate.'],
    ['Regression', 'A simpler variation that makes a movement more accessible.'],
    ['Progression', 'A more challenging variation that builds on a movement pattern.'],
    ['RPE', 'Rate of perceived exertion: a personal rating of how challenging a set felt.']
  ];

  var guides = [
    ['Before a movement', 'Read the instructions, check the equipment and space, and choose a variation that feels manageable. A general warm-up can help you prepare.'],
    ['Use controlled repetitions', 'Keep the movement steady and repeatable. Avoid rushing through the movement just to complete a target number.'],
    ['Choose a useful variation', 'Regressions make a movement simpler. Progressions make it more challenging. Change one thing at a time and keep the technique consistent.'],
    ['Record what happened', 'Log the work you actually completed. Planned sets, repetitions, and loads are references, not requirements.'],
    ['Review your exercise notes', 'Use the instructions and coaching cues as reminders. Stop an exercise if it causes pain or feels unsafe, and seek qualified guidance when needed.']
  ];

  var frontMuscles = ['Chest', 'Shoulders', 'Biceps', 'Forearms', 'Abs', 'Obliques', 'Legs', 'Quadriceps', 'Adductors', 'Abductors', 'Hip Flexors', 'Calves'];
  var backMuscles = ['Back', 'Lats', 'Traps', 'Shoulders', 'Triceps', 'Forearms', 'Glutes', 'Hamstrings', 'Calves'];
  var allMuscles = ['Chest', 'Back', 'Upper Back', 'Middle Back', 'Lower Back', 'Lats', 'Traps', 'Shoulders', 'Biceps', 'Triceps', 'Forearms', 'Neck', 'Legs', 'Quadriceps', 'Hamstrings', 'Glutes', 'Calves', 'Abs', 'Abdominals', 'Obliques', 'Adductors', 'Abductors', 'Hip Flexors', 'Full body', 'Cardio', 'Stretching'];
  var categories = Core.CATEGORIES;
  var measurements = [
    ['reps', 'Reps + load (kg)'],
    ['seconds', 'Seconds'],
    ['minutes', 'Minutes'],
    ['distance', 'Distance (km)']
  ];

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
    });
  }

  function bridge() {
    return window.FORMACloudBridge && typeof window.FORMACloudBridge.getState === 'function'
      ? window.FORMACloudBridge : null;
  }

  function currentState() {
    var api = bridge();
    if (!api) return { sessions: [], exercises: [], routines: [], draft: null };
    try { return api.getState() || { sessions: [], exercises: [], routines: [], draft: null }; }
    catch (error) { return { sessions: [], exercises: [], routines: [], draft: null }; }
  }

  function exercises() {
    var snapshot = currentState();
    var stored = Array.isArray(snapshot.exercises) ? snapshot.exercises : [];
    var catalog = window.FORMASparkyCatalog;
    return catalog && typeof catalog.getAll === 'function' ? catalog.getAll(stored) : stored;
  }

  function notify(message) {
    var api = bridge();
    if (api && typeof api.notify === 'function') api.notify(message);
    else window.alert(message);
  }

  function saveExercises(items, message) {
    var api = bridge();
    if (!api || typeof api.applyCloudState !== 'function') {
      notify('FORMA could not access its data store. Reload the page and try again.');
      return false;
    }
    var snapshot = currentState();
    var storedIds = Object.create(null);
    (Array.isArray(snapshot.exercises) ? snapshot.exercises : []).forEach(function (item) { if (item && item.id != null) storedIds[String(item.id)] = true; });
    snapshot.exercises = (Array.isArray(items) ? items : []).filter(function (item) {
      return item && (storedIds[String(item.id)] || item.custom === true || item.catalogOverride === true);
    });
    api.applyCloudState(snapshot);
    if (message) notify(message);
    return true;
  }

  function normalizedItems() {
    return exercises().map(Core.normalizeExercise);
  }

  function measurementLabel(value) {
    var found = measurements.find(function (item) { return item[0] === value; });
    return found ? found[1] : 'Reps + load (kg)';
  }

  function listMarkup(items) {
    return (items || []).map(function (item) { return '<li>' + esc(item) + '</li>'; }).join('');
  }

  function safeVideoUrl(value) {
    try {
      var parsed = new URL(String(value || ''));
      return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : '';
    } catch (error) { return ''; }
  }

  function muscleOptions(selected) {
    var values = allMuscles.slice();
    if (selected && values.indexOf(selected) < 0) values.unshift(selected);
    return values.map(function (muscle) {
      return '<option value="' + esc(muscle) + '"' + (selected === muscle ? ' selected' : '') + '>' + esc(muscle) + '</option>';
    }).join('');
  }

  function selectOptions(items, selected, valueOf) {
    return items.map(function (item) {
      var value = valueOf ? valueOf(item) : item;
      var label = value;
      return '<option value="' + esc(value) + '"' + (selected === value ? ' selected' : '') + '>' + esc(label) + '</option>';
    }).join('');
  }

  function tabButton(value, label, icon) {
    return '<button type="button" class="ee-tab' + (state.tab === value ? ' is-active' : '') +
      '" data-ee-action="tab" data-tab="' + value + '"><span aria-hidden="true">' + icon + '</span>' + label + '</button>';
  }

  function shell() {
    return '<section class="view ee-view" id="exercise-encyclopedia-root">' +
      '<div class="ee-hero">' +
        '<div><div class="ee-eyebrow">FORMA EXERCISE HUB</div><h2>Exercise Encyclopedia</h2>' +
        '<p>Explore movements, understand the details, and build a library that works with your training.</p></div>' +
        '<button type="button" class="btn btn-primary" data-ee-action="new">＋ Add exercise</button>' +
      '</div>' +
      '<div class="ee-summary" id="ee-summary"></div>' +
      '<nav class="ee-tabs" aria-label="Exercise encyclopedia sections">' +
        tabButton('exercises', 'Exercises', '✳') +
        tabButton('muscles', 'Muscle browser', '◉') +
        tabButton('glossary', 'Glossary', '▤') +
        tabButton('legend', 'Legend', '⌗') +
        tabButton('guides', 'Guides', '◇') +
      '</nav>' +
      '<div id="ee-workspace"></div>' +
    '</section>';
  }

  function summaryMarkup() {
    var all = normalizedItems();
    var active = all.filter(function (item) { return item.status === 'active'; }).length;
    var archived = all.length - active;
    var favorites = all.filter(function (item) { return item.favorite; }).length;
    return '<div class="ee-stat"><span>EXERCISES</span><strong>' + all.length + '</strong></div>' +
      '<div class="ee-stat"><span>ACTIVE</span><strong>' + active + '</strong></div>' +
      '<div class="ee-stat"><span>FAVORITES</span><strong>' + favorites + '</strong></div>' +
      '<div class="ee-stat"><span>ARCHIVED</span><strong>' + archived + '</strong></div>';
  }

  function muscleChip(muscle) {
    var active = state.filters.muscles.indexOf(muscle) >= 0 || state.filters.muscle === muscle;
    return '<button type="button" class="ee-muscle-chip' + (active ? ' is-selected' : '') +
      '" aria-pressed="' + (active ? 'true' : 'false') + '" data-ee-action="muscle" data-muscle="' + esc(muscle) + '">' +
      esc(muscle) + '</button>';
  }

  function muscleBrowserMarkup() {
    return '<section class="ee-muscle-browser">' +
      '<div class="ee-panel-heading"><div><h3>Choose your training focus</h3><p>Click a muscle on the anatomy map or use the accessible muscle labels below. You can select more than one.</p></div>' +
      '<button type="button" class="btn btn-ghost btn-small" data-ee-action="clear-muscles">Clear selection</button></div>' +
      '<div class="ee-anatomy-card"><div class="ee-body-title"><strong>Interactive muscle map</strong><span>Front and back · Select a highlighted region</span></div>' +
        '<div id="ee-anatomy-map" class="ee-anatomy-map" aria-live="polite"><div class="ee-map-loading"><span class="ee-map-pulse"></span>Loading anatomy illustration…</div></div>' +
        '<div class="ee-map-caption">Select a muscle region to filter the exercise catalog. Use Tab and Enter or Space to operate the map with a keyboard.</div></div>' +
      '<div class="ee-muscle-index">' +
        '<section class="ee-muscle-index-group"><h4>Front view</h4><div class="ee-muscle-chips">' + frontMuscles.map(muscleChip).join('') + '</div></section>' +
        '<section class="ee-muscle-index-group"><h4>Back view</h4><div class="ee-muscle-chips">' + backMuscles.map(muscleChip).join('') + '</div></section>' +
      '</div>' +
      '<div class="ee-selection-note">' + (state.filters.muscles.length
        ? '<strong>' + state.filters.muscles.length + ' selected:</strong> ' + esc(state.filters.muscles.join(', '))
        : 'No muscle groups selected yet. The full catalog is available below.') + '</div>' +
    '</section>';
  }


  function filtersMarkup() {
    var f = state.filters;
    return '<section class="ee-filters">' +
      '<label class="ee-search"><span aria-hidden="true">⌕</span><input id="ee-query" type="search" autocomplete="off" placeholder="Search names, alternative names, muscles or equipment…" value="' + esc(f.query) + '"></label>' +
      '<div class="ee-filter-grid">' +
        '<label><span>Training category</span><select id="ee-category">' + selectOptions(['All'].concat(categories), f.category) + '</select></label>' +
        '<label><span>Muscle group</span><select id="ee-muscle">' + selectOptions(['All'].concat(allMuscles), f.muscle) + '</select></label>' +
        '<label><span>Equipment</span><input id="ee-equipment" type="search" placeholder="Any equipment" value="' + esc(f.equipment) + '"></label>' +
        '<label><span>Workout location</span><select id="ee-location">' + selectOptions(['All', 'Gym', 'Home', 'Outdoor'], f.location) + '</select></label>' +
        '<label><span>Library status</span><select id="ee-status">' + selectOptions(['active', 'archived', 'all'], f.status) + '</select></label>' +
      '</div>' +
      '<div class="ee-filter-footer"><label class="ee-check"><input id="ee-favorites" type="checkbox"' + (f.favoritesOnly ? ' checked' : '') + '><span>☆ Favorites only</span></label><label class="ee-check"><input id="ee-video-only" type="checkbox"' + (f.hasVideo ? ' checked' : '') + '><span>▶ Video demonstrations only</span></label>' +
        '<button type="button" class="ee-text-button" data-ee-action="clear-filters">Clear all filters</button></div>' +
    '</section>';
  }

  function exerciseCard(exercise) {
    var selected = state.selectedId === exercise.id;
    var muscles = [exercise.muscle].concat(exercise.secondaryMuscles).filter(Boolean);
    var tags = muscles.slice(0, 3).map(function (muscle, index) {
      return '<span class="ee-tag' + (index === 0 ? ' primary' : '') + '">' + esc(muscle) + '</span>';
    }).join('');
    return '<article class="ee-exercise-card' + (selected ? ' is-selected' : '') + '" data-ee-card="' + esc(exercise.id) + '">' +
      '<div class="ee-card-top"><span class="ee-category-mark">' + (exercise.category === 'Cardio & Conditioning' ? '↗' : exercise.category === 'Mobility & Flexibility' ? '⌁' : exercise.category === 'Sports & Activities' ? '◎' : '✳') + '</span>' +
        '<button type="button" class="ee-favorite" aria-label="' + (exercise.favorite ? 'Remove from favorites' : 'Add to favorites') + '" aria-pressed="' + (exercise.favorite ? 'true' : 'false') + '" data-ee-action="favorite" data-id="' + esc(exercise.id) + '">' + (exercise.favorite ? '★' : '☆') + '</button></div>' +
      '<button type="button" class="ee-card-title" data-ee-action="select" data-id="' + esc(exercise.id) + '">' + esc(exercise.name) + '</button>' +
      '<div class="ee-card-subtitle">' + esc(exercise.category) + (exercise.movementType ? ' · ' + esc(exercise.movementType) : '') + (exercise.difficulty ? ' · ' + esc(exercise.difficulty) : '') + '</div>' +
      '<div class="ee-card-tags">' + tags + '</div>' +
      '<div class="ee-card-meta"><span>⌑ ' + esc(exercise.equipment) + '</span><span>⌖ ' + esc(exercise.location) + '</span>' + (exercise.videoUrl || (exercise.media && exercise.media.videoUrl) ? '<span class="ee-video-available">▶ Video</span>' : '') + '</div>' +
      '<div class="ee-card-foot"><span>' + (exercise.status === 'archived' ? '<em class="ee-status archived">Archived</em>' : '<em class="ee-status">Active</em>') + '</span>' +
      '<button type="button" class="ee-text-button" data-ee-action="select" data-id="' + esc(exercise.id) + '">Details ↗</button></div>' +
    '</article>';
  }

  function detailMarkup(exercise) {
    if (!exercise) {
      return '<aside class="ee-detail-panel ee-detail-empty"><div class="ee-empty-icon">✳</div><h3>Explore an exercise</h3><p>Select a movement from the catalog to see its muscles, equipment, tracking method, notes, and available actions.</p></aside>';
    }
    var media = exercise.media && typeof exercise.media === 'object' ? exercise.media : {};
    var video = safeVideoUrl(exercise.videoUrl || media.videoUrl);
    var animation = safeVideoUrl(media.animationUrl);
    var thumbnail = safeVideoUrl(media.thumbnailUrl);
    var youtube = safeVideoUrl(exercise.youtubeUrl || media.youtubeUrl);
    var landscapeVideo = safeVideoUrl(media.videoHorizontalUrl);
    var archived = exercise.status === 'archived';
    var primary = '<span class="ee-muscle-pill primary">' + esc(exercise.muscle) + '</span>';
    var secondary = exercise.secondaryMuscles.length
      ? exercise.secondaryMuscles.map(function (muscle) { return '<span class="ee-muscle-pill">' + esc(muscle) + '</span>'; }).join('')
      : '<span class="ee-muted">Not specified</span>';
    function detailBlock(title, value) {
      return value ? '<section class="ee-detail-section"><h4>' + title + '</h4><p class="ee-preserve">' + esc(value) + '</p></section>' : '';
    }
    return '<aside class="ee-detail-panel">' +
      '<div class="ee-detail-top"><span class="ee-detail-kicker">EXERCISE DETAILS</span>' +
        '<button type="button" class="ee-favorite detail-favorite" data-ee-action="favorite" data-id="' + esc(exercise.id) + '" aria-label="' + (exercise.favorite ? 'Remove from favorites' : 'Add to favorites') + '" aria-pressed="' + (exercise.favorite ? 'true' : 'false') + '">' + (exercise.favorite ? '★' : '☆') + '</button></div>' +
      '<h3>' + esc(exercise.name) + '</h3>' +
      '<div class="ee-detail-tags"><span class="ee-tag primary">' + esc(exercise.category) + '</span>' + (exercise.movementType ? '<span class="ee-tag">' + esc(exercise.movementType) + '</span>' : '') + (exercise.difficulty ? '<span class="ee-tag">' + esc(exercise.difficulty) + '</span>' : '') +
        '<span class="ee-status' + (archived ? ' archived' : '') + '">' + (archived ? 'Archived' : 'Active') + '</span></div>' +
      '<div class="ee-detail-section"><h4>Muscles</h4><div class="ee-muscle-list"><div><span class="ee-muted">Primary</span>' + primary + '</div><div><span class="ee-muted">Secondary</span><div class="ee-muscle-pills">' + secondary + '</div></div></div></div>' +
      '<div class="ee-detail-facts"><div><span>Equipment</span><strong>' + esc(exercise.equipment) + '</strong></div><div><span>Workout location</span><strong>' + esc(exercise.location) + '</strong></div><div><span>Tracking method</span><strong>' + esc(measurementLabel(exercise.measurement)) + '</strong></div><div><span>Movement type</span><strong>' + esc(exercise.movementType || 'Not specified') + '</strong></div><div><span>Difficulty</span><strong>' + esc(exercise.difficulty || 'Not specified') + '</strong></div></div>' +
      detailBlock('Instructions', exercise.instructions) +
      detailBlock('Coaching cues', exercise.coachingCues) +
      detailBlock('Common mistakes', exercise.commonMistakes) +
      detailBlock('Easier variation', exercise.regressions) +
      detailBlock('Progression / harder variation', exercise.progressions) +
      (video || animation || thumbnail || youtube ? '<section class="ee-detail-section ee-demo-section"><h4>Exercise demonstration</h4>' + (video ? '<video class="ee-demo-video" controls playsinline preload="none"' + (thumbnail ? ' poster="' + esc(thumbnail) + '"' : '') + '><source src="' + esc(video) + '" type="video/mp4">Your browser does not support embedded video. <a href="' + esc(video) + '">Open the video</a>.</video>' : thumbnail ? '<img class="ee-demo-image" src="' + esc(thumbnail) + '" alt="' + esc(exercise.name) + ' demonstration thumbnail" loading="lazy">' : '') + (animation ? '<details class="ee-animation-details"><summary>Show animated preview</summary><img class="ee-demo-animation" src="' + esc(animation) + '" alt="Animated preview of ' + esc(exercise.name) + '" loading="lazy"></details>' : '') + (landscapeVideo ? '<a class="ee-video-link" href="' + esc(landscapeVideo) + '" target="_blank" rel="noopener noreferrer">Open landscape video ↗</a>' : '') + (youtube ? '<a class="ee-video-link" href="' + esc(youtube) + '" target="_blank" rel="noopener noreferrer">Open credited YouTube demonstration ↗</a>' : '') + (media.creditName ? '<p class="ee-media-credit">' + (media.creditUrl ? '<a href="' + esc(safeVideoUrl(media.creditUrl)) + '" target="_blank" rel="noopener noreferrer">' + esc(media.creditName) + '</a>' : esc(media.creditName)) + '</p>' : '') + '</section>' : '') +
      '<div class="ee-detail-actions">' +
        (archived ? '<button type="button" class="btn btn-primary" data-ee-action="restore" data-id="' + esc(exercise.id) + '">Restore exercise</button>' :
          '<button type="button" class="btn btn-primary" data-ee-action="add-workout" data-id="' + esc(exercise.id) + '">＋ Add to workout</button>') +
        '<button type="button" class="btn btn-secondary" data-ee-action="edit" data-id="' + esc(exercise.id) + '">Edit</button>' +
        (archived ? (exercise.custom ? '<button type="button" class="btn btn-ghost" data-ee-action="delete" data-id="' + esc(exercise.id) + '">Delete</button>' : '') :
          '<button type="button" class="btn btn-ghost" data-ee-action="archive" data-id="' + esc(exercise.id) + '">Archive</button>') +
      '</div>' +
      '<p class="ee-detail-footnote">' + (exercise.catalogSource === 'SparkyFitness' ? 'SparkyFitness Exercise Library reference' : exercise.custom ? 'Custom exercise' : 'Built-in exercise') + ' · Archiving keeps previous workout records intact.</p>' +
    '</aside>';
  }

  function resultsMarkup() {
    var f = state.filters;
    var found = Core.filterExercises(exercises(), f);
    var grid = document.getElementById('ee-results');
    var count = document.getElementById('ee-result-count');
    var detail = document.getElementById('ee-detail');
    if (!grid || !count || !detail) return;
    count.textContent = found.length + (found.length === 1 ? ' exercise' : ' exercises');
    if (state.selectedId && !found.some(function (item) { return item.id === state.selectedId; })) state.selectedId = '';
    var visible = found.slice(0, state.visibleCount);
    grid.innerHTML = found.length
      ? visible.map(exerciseCard).join('') + (found.length > visible.length ? '<div class="ee-load-more-wrap"><button type="button" class="btn btn-secondary" data-ee-action="load-more">Show more exercises (' + (found.length - visible.length) + ' remaining)</button></div>' : '')
      : '<div class="ee-empty-state"><span>⌕</span><h3>No exercises found</h3><p>Try another search or clear one or more filters.</p><button type="button" class="btn btn-secondary" data-ee-action="clear-filters">Clear filters</button></div>';
    var selected = found.find(function (item) { return item.id === state.selectedId; });
    detail.innerHTML = detailMarkup(selected || null);
  }

  function exercisesWorkspace() {
    var active = state.filters.status === 'active' ? 'active' : state.filters.status;
    return '<div class="ee-workspace-heading"><div><h3>Complete exercise catalog</h3><p>Browse every available exercise without selecting a muscle group first.</p></div>' +
      '<span class="ee-count" id="ee-result-count"></span></div>' +
      filtersMarkup() +
      '<div class="ee-catalog-layout"><div class="ee-results-grid" id="ee-results"></div><div id="ee-detail"></div></div>';
  }

  function musclesWorkspace() {
    return '<div class="ee-workspace-heading"><div><h3>Muscle browser</h3><p>Choose a muscle group to find exercises that list it as a primary or secondary target.</p></div>' +
      '<span class="ee-count" id="ee-result-count"></span></div>' +
      muscleBrowserMarkup() + filtersMarkup() +
      '<div class="ee-catalog-layout"><div class="ee-results-grid" id="ee-results"></div><div id="ee-detail"></div></div>';
  }

  function glossaryWorkspace() {
    return '<div class="ee-resource-intro"><span class="ee-resource-icon">▤</span><div><h3>Training glossary</h3><p>Understand common coaching and exercise terms used throughout your library.</p></div></div>' +
      '<div class="ee-resource-grid">' + glossary.map(function (item) {
        return '<article class="ee-resource-card"><h3>' + esc(item[0]) + '</h3><p>' + esc(item[1]) + '</p></article>';
      }).join('') + '</div>';
  }

  function legendWorkspace() {
    var items = [
      ['Training categories', 'Strength & Resistance, Cardio & Conditioning, Mobility & Flexibility, and Sports & Activities.'],
      ['Primary muscle', 'The main muscle group an exercise is intended to emphasize.'],
      ['Secondary muscles', 'Other muscle groups that contribute to the movement.'],
      ['Equipment', 'The equipment needed or commonly used for the exercise.'],
      ['Workout location', 'Gym, Home, Outdoor, or Both. Both means the exercise can be selected in any workout location.'],
      ['Tracking method', 'Reps + load, seconds, minutes, or distance. This controls the fields available in workout logging.'],
      ['Compound / isolation', 'Optional movement labels that describe whether several muscle groups or one main muscle group are emphasized.'],
      ['Active / archived', 'Active exercises appear in new workout and routine selection. Archived exercises stay in the library but are hidden from normal selection.'],
      ['Favorites', 'A personal marker for exercises you want to find quickly.']
    ];
    return '<div class="ee-resource-intro"><span class="ee-resource-icon">⌗</span><div><h3>Library legend</h3><p>A quick guide to the categories, labels, and statuses used in FORMA.</p></div></div>' +
      '<div class="ee-legend-list">' + items.map(function (item) {
        return '<div class="ee-legend-row"><strong>' + esc(item[0]) + '</strong><p>' + esc(item[1]) + '</p></div>';
      }).join('') + '</div>';
  }

  function guidesWorkspace() {
    return '<div class="ee-resource-intro"><span class="ee-resource-icon">◇</span><div><h3>Movement guides</h3><p>Simple reminders for choosing, performing, and recording exercises.</p></div></div>' +
      '<div class="ee-resource-grid">' + guides.map(function (item, index) {
        return '<article class="ee-resource-card ee-guide-card"><span>GUIDE ' + String(index + 1).padStart(2, '0') + '</span><h3>' + esc(item[0]) + '</h3><p>' + esc(item[1]) + '</p></article>';
      }).join('') + '</div>';
  }

  var muscleMapPromise = null;

  function syncMuscleMap() {
    var host = document.getElementById('ee-anatomy-map');
    if (!host) return;
    host.querySelectorAll('.muscle-group[data-muscle]').forEach(function (group) {
      var muscle = group.getAttribute('data-muscle');
      var selected = state.filters.muscles.indexOf(muscle) >= 0 || state.filters.muscle === muscle;
      group.classList.toggle('is-selected', selected);
      group.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
  }

  function loadMuscleMap() {
    var host = document.getElementById('ee-anatomy-map');
    if (!host || host.dataset.loaded === 'true' || host.dataset.loading === 'true') {
      syncMuscleMap();
      return;
    }
    host.dataset.loading = 'true';
    if (!muscleMapPromise) {
      var assetUrl = new URL('assets/exercise-muscle-map.svg', document.baseURI).toString();
      muscleMapPromise = fetch(assetUrl).then(function (response) {
        if (!response.ok) throw new Error('Anatomy illustration could not be loaded.');
        return response.text();
      }).then(function (markup) {
        var parsed = new DOMParser().parseFromString(markup, 'image/svg+xml');
        if (parsed.querySelector('parsererror') || !parsed.documentElement || parsed.documentElement.localName !== 'svg') {
          throw new Error('Anatomy illustration is not valid SVG.');
        }
        return parsed.documentElement;
      });
    }
    muscleMapPromise.then(function (template) {
      var currentHost = document.getElementById('ee-anatomy-map');
      if (!currentHost) return;
      var svg = document.importNode(template, true);
      svg.setAttribute('class', 'ee-anatomy-svg');
      svg.querySelectorAll('.muscle-group[data-muscle]').forEach(function (group) {
        group.setAttribute('tabindex', '0');
        group.setAttribute('role', 'button');
        group.setAttribute('aria-label', 'Select ' + group.getAttribute('data-muscle'));
      });
      currentHost.innerHTML = '';
      currentHost.appendChild(svg);
      currentHost.dataset.loaded = 'true';
      currentHost.dataset.loading = 'false';
      syncMuscleMap();
    }).catch(function () {
      var currentHost = document.getElementById('ee-anatomy-map');
      if (!currentHost) return;
      currentHost.dataset.loading = 'false';
      currentHost.innerHTML = '<div class="ee-map-fallback">The anatomy illustration could not be loaded. Use the muscle labels below to browse the catalog.</div>';
    });
  }

  function toggleMuscle(muscle) {
    if (!muscle) return;
    var index = state.filters.muscles.indexOf(muscle);
    if (index >= 0) state.filters.muscles.splice(index, 1);
    else state.filters.muscles.push(muscle);
    state.filters.muscle = 'All';
    paintWorkspace();
  }

  function paintWorkspace() {
    var host = document.getElementById('ee-workspace');
    if (!host) return;
    if (state.tab === 'exercises') host.innerHTML = exercisesWorkspace();
    else if (state.tab === 'muscles') host.innerHTML = musclesWorkspace();
    else if (state.tab === 'glossary') host.innerHTML = glossaryWorkspace();
    else if (state.tab === 'legend') host.innerHTML = legendWorkspace();
    else host.innerHTML = guidesWorkspace();
    if (state.tab === 'exercises' || state.tab === 'muscles') {
      var query = document.getElementById('ee-query');
      var category = document.getElementById('ee-category');
      var muscle = document.getElementById('ee-muscle');
      var equipment = document.getElementById('ee-equipment');
      var location = document.getElementById('ee-location');
      var status = document.getElementById('ee-status');
      var favorites = document.getElementById('ee-favorites');
      var videoOnly = document.getElementById('ee-video-only');
      if (query) query.value = state.filters.query;
      if (category) category.value = state.filters.category;
      if (muscle) muscle.value = state.filters.muscle;
      if (equipment) equipment.value = state.filters.equipment;
      if (location) location.value = state.filters.location;
      if (status) status.value = state.filters.status;
      if (favorites) favorites.checked = state.filters.favoritesOnly;
      if (videoOnly) videoOnly.checked = state.filters.hasVideo;
      resultsMarkup();
      if (state.tab === 'muscles') loadMuscleMap();
    }
  }

  function paint() {
    var host = document.getElementById('main-content');
    if (!host) return;
    host.innerHTML = shell();
    document.getElementById('ee-summary').innerHTML = summaryMarkup();
    paintWorkspace();
  }

  function refreshSummary() {
    var summary = document.getElementById('ee-summary');
    if (summary) summary.innerHTML = summaryMarkup();
  }

  function refreshResults() {
    resultsMarkup();
    refreshSummary();
    syncMuscleMap();
  }

  function setFilterFromControl(id, value) {
    if (id === 'ee-query') state.filters.query = value;
    else if (id === 'ee-category') state.filters.category = value;
    else if (id === 'ee-muscle') {
      state.filters.muscle = value;
      state.filters.muscles = [];
    } else if (id === 'ee-equipment') state.filters.equipment = value;
    else if (id === 'ee-location') state.filters.location = value;
    else if (id === 'ee-status') state.filters.status = value;
    else if (id === 'ee-favorites') state.filters.favoritesOnly = Boolean(value);
    else if (id === 'ee-video-only') state.filters.hasVideo = Boolean(value);
  }

  function openEditor(id) {
    var all = normalizedItems();
    var existing = all.find(function (item) { return item.id === id; });
    var item = existing || Core.normalizeExercise({
      id: '',
      name: '',
      muscle: 'Chest',
      equipment: 'Bodyweight',
      location: 'Both',
      type: 'Strength',
      measurement: 'reps',
      category: 'Strength & Resistance',
      custom: true,
      status: 'active'
    });
    var video = safeVideoUrl(item.videoUrl);
    var modal = document.getElementById('modal-root');
    if (!modal) return;
    modal.innerHTML = '<div class="modal-backdrop ee-modal-backdrop"><section class="modal ee-editor-modal" role="dialog" aria-modal="true" aria-labelledby="ee-editor-title">' +
      '<div class="modal-head"><div><div class="ee-eyebrow">' + (existing ? 'UPDATE LIBRARY ENTRY' : 'NEW LIBRARY ENTRY') + '</div><h2 id="ee-editor-title">' + (existing ? 'Edit exercise' : 'Add an exercise') + '</h2></div>' +
        '<button type="button" class="modal-close" data-ee-action="close-editor" aria-label="Close">×</button></div>' +
      '<form id="ee-exercise-form" data-edit-id="' + esc(item.id) + '">' +
        '<div class="ee-editor-section"><h3>Exercise identity</h3><div class="form-grid">' +
          '<div class="field span-all"><label for="ee-name">Exercise name *</label><input id="ee-name" name="name" maxlength="80" required value="' + esc(item.name) + '" placeholder="e.g. Resistance band pull-apart"></div>' +
          '<div class="field span-all"><label for="ee-aliases">Alternative names</label><input id="ee-aliases" name="aliases" value="' + esc(item.aliases.join(', ')) + '" placeholder="Separate names with commas"></div>' +
          '<div class="field"><label for="ee-category-edit">Training category</label><select id="ee-category-edit" name="category">' + selectOptions(categories, item.category) + '</select></div>' +
          '<div class="field"><label for="ee-movement-type">Movement label</label><select id="ee-movement-type" name="movementType">' + selectOptions(['', 'Compound', 'Isolation', 'Unilateral', 'Isometric'], item.movementType) + '</select></div>' +
        '</div></div>' +
        '<div class="ee-editor-section"><h3>Muscles and equipment</h3><div class="form-grid">' +
          '<div class="field"><label for="ee-primary">Primary muscle</label><select id="ee-primary" name="muscle">' + muscleOptions(item.muscle) + '</select></div>' +
          '<div class="field"><label for="ee-secondary">Secondary muscles</label><input id="ee-secondary" name="secondaryMuscles" value="' + esc(item.secondaryMuscles.join(', ')) + '" placeholder="Triceps, front deltoids"></div>' +
          '<div class="field"><label for="ee-equipment-edit">Equipment</label><input id="ee-equipment-edit" name="equipment" maxlength="200" value="' + esc(item.equipment) + '" placeholder="Dumbbells, bench"></div>' +
          '<div class="field"><label for="ee-location-edit">Workout location</label><select id="ee-location-edit" name="location">' + selectOptions(['Both', 'Gym', 'Home', 'Outdoor'], item.location) + '</select></div>' +
          '<div class="field"><label for="ee-measurement">Tracking method</label><select id="ee-measurement" name="measurement">' + measurements.map(function (m) { return '<option value="' + m[0] + '"' + (item.measurement === m[0] ? ' selected' : '') + '>' + m[1] + '</option>'; }).join('') + '</select></div>' +
        '</div></div>' +
        '<div class="ee-editor-section"><h3>Encyclopedia notes <span>Optional</span></h3><div class="form-grid">' +
          '<div class="field span-all"><label for="ee-instructions">Instructions</label><textarea id="ee-instructions" name="instructions" rows="3" maxlength="2500" placeholder="Write the movement steps...">' + esc(item.instructions) + '</textarea></div>' +
          '<div class="field"><label for="ee-coaching">Coaching cues</label><textarea id="ee-coaching" name="coachingCues" rows="3" maxlength="1500" placeholder="Short technique reminders...">' + esc(item.coachingCues) + '</textarea></div>' +
          '<div class="field"><label for="ee-mistakes">Common mistakes</label><textarea id="ee-mistakes" name="commonMistakes" rows="3" maxlength="1500" placeholder="Things to watch for...">' + esc(item.commonMistakes) + '</textarea></div>' +
          '<div class="field"><label for="ee-regressions">Easier variations</label><textarea id="ee-regressions" name="regressions" rows="2" maxlength="1000" placeholder="Beginner-friendly alternatives...">' + esc(item.regressions) + '</textarea></div>' +
          '<div class="field"><label for="ee-progressions">Progressions</label><textarea id="ee-progressions" name="progressions" rows="2" maxlength="1000" placeholder="More challenging variations...">' + esc(item.progressions) + '</textarea></div>' +
          '<div class="field span-all"><label for="ee-video">Video URL</label><input id="ee-video" name="videoUrl" type="url" maxlength="500" value="' + esc(video) + '" placeholder="https://..."></div>' +
        '</div></div>' +
        '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-ee-action="close-editor">Cancel</button><button type="submit" class="btn btn-primary">' + (existing ? 'Save changes' : 'Add to catalog') + '</button></div>' +
      '</form></section></div>';
    var nameInput = document.getElementById('ee-name');
    if (nameInput) nameInput.focus();
  }

  function categoryType(category) {
    if (category === 'Cardio & Conditioning' || category === 'Sports & Activities') return 'Cardio';
    if (category === 'Mobility & Flexibility') return 'Stretching';
    return 'Strength';
  }

  function splitValues(value) {
    return String(value || '').split(/[,;\n]/).map(function (item) { return item.trim(); }).filter(Boolean).filter(function (item, index, all) {
      return all.findIndex(function (other) { return other.toLowerCase() === item.toLowerCase(); }) === index;
    });
  }

  function submitEditor(form) {
    var data = new FormData(form);
    var id = form.dataset.editId || '';
    var name = String(data.get('name') || '').trim();
    if (!name) { notify('Enter an exercise name.'); return; }
    var all = exercises();
    var incomingNames = [name].concat(splitValues(data.get('aliases'))).map(function (term) { return term.toLowerCase(); });
    var duplicate = all.some(function (item) {
      if (item.id === id) return false;
      var candidate = Core.normalizeExercise(item);
      var terms = [candidate.name].concat(candidate.aliases).map(function (term) { return term.toLowerCase(); });
      return incomingNames.some(function (term) { return terms.indexOf(term) >= 0; });
    });
    if (duplicate) { notify('That name already exists as an exercise name or alternative name. Edit the existing entry instead.'); return; }
    var category = String(data.get('category') || 'Strength & Resistance');
    var videoUrl = String(data.get('videoUrl') || '').trim();
    if (videoUrl && !safeVideoUrl(videoUrl)) { notify('Use a valid http or https video URL.'); return; }
    var previous = all.find(function (item) { return item.id === id; });
    var item = Object.assign({}, previous || {}, {
      catalogOverride: Boolean((previous && previous.catalogOverride) || (previous && previous.catalogSource === 'SparkyFitness') || (!previous && id.indexOf('sf-') === 0)),
      id: id || ('ex-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8)),
      name: name,
      muscle: String(data.get('muscle') || 'Full body'),
      secondaryMuscles: splitValues(data.get('secondaryMuscles')),
      category: category,
      aliases: splitValues(data.get('aliases')),
      type: categoryType(category),
      movementType: String(data.get('movementType') || ''),
      equipment: String(data.get('equipment') || '').trim() || 'Not specified',
      location: String(data.get('location') || 'Both'),
      measurement: String(data.get('measurement') || 'reps'),
      instructions: String(data.get('instructions') || '').trim(),
      coachingCues: String(data.get('coachingCues') || '').trim(),
      commonMistakes: String(data.get('commonMistakes') || '').trim(),
      regressions: String(data.get('regressions') || '').trim(),
      progressions: String(data.get('progressions') || '').trim(),
      videoUrl: videoUrl,
      custom: previous ? previous.custom === true : true,
      status: previous && previous.status === 'archived' ? 'archived' : 'active',
      favorite: previous && previous.favorite === true
    });
    var next = all.slice();
    var index = next.findIndex(function (entry) { return entry.id === item.id; });
    if (index >= 0) next[index] = item;
    else next.push(item);
    state.selectedId = item.id;
    document.getElementById('modal-root').innerHTML = '';
    saveExercises(next, previous ? 'Exercise updated.' : 'Exercise added to your catalog.');
  }

  function referencesDescription(item, snapshot) {
    if (Core.hasReferences(item.id, snapshot)) return 'This exercise is used in a saved workout, draft, or routine. Archive it to keep those records safe.';
    return '';
  }

  function findExercise(id) {
    return normalizedItems().find(function (item) { return item.id === id; });
  }

  function updateExercise(id, updater, message) {
    var all = exercises();
    var next = all.map(function (item) {
      if (item.id !== id) return item;
      var updated = updater(Core.normalizeExercise(item));
      if (updated.catalogSource === 'SparkyFitness' && !updated.custom) updated.catalogOverride = true;
      return updated;
    });
    saveExercises(next, message);
  }

  function addToWorkout(id) {
    var item = findExercise(id);
    if (!item || item.status === 'archived') return;
    var trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.dataset.action = 'library-add';
    trigger.dataset.id = item.id;
    trigger.style.display = 'none';
    document.body.appendChild(trigger);
    trigger.click();
    trigger.remove();
  }

  function performAction(action, id) {
    var item = findExercise(id);
    if (action === 'load-more') { state.visibleCount += 60; resultsMarkup(); return; }
    if (action === 'new') { openEditor(''); return; }
    if (action === 'close-editor') { document.getElementById('modal-root').innerHTML = ''; return; }
    if (action === 'clear-filters') {
      state.filters = { query: '', category: 'All', muscle: 'All', equipment: '', location: 'All', status: 'active', favoritesOnly: false, hasVideo: false, muscles: [] };
      state.visibleCount = 60;
      paintWorkspace();
      return;
    }
    if (action === 'clear-muscles') {
      state.filters.muscles = [];
      refreshResults();
      paintWorkspace();
      return;
    }
    if (action === 'tab') {
      state.tab = eventTargetTab;
      paintWorkspace();
      document.querySelectorAll('.ee-tab').forEach(function (button) {
        button.classList.toggle('is-active', button.dataset.tab === state.tab);
      });
      return;
    }
    if (action === 'select') {
      state.selectedId = id;
      resultsMarkup();
      var detail = document.getElementById('ee-detail');
      if (detail && detail.scrollIntoView && window.matchMedia('(max-width: 900px)').matches) detail.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }
    if (!item) return;
    if (action === 'favorite') {
      updateExercise(id, function (exercise) { exercise.favorite = !exercise.favorite; return exercise; }, item.favorite ? 'Removed from favorites.' : 'Added to favorites.');
    } else if (action === 'edit') {
      openEditor(id);
    } else if (action === 'add-workout') {
      if (item.status === 'active') addToWorkout(id);
    } else if (action === 'archive') {
      if (window.confirm('Archive ' + item.name + '? It will be hidden from new workout and routine selection. Previous records will remain available.')) {
        updateExercise(id, function (exercise) { exercise.status = 'archived'; return exercise; }, 'Exercise archived. Previous workout records were kept.');
      }
    } else if (action === 'restore') {
      updateExercise(id, function (exercise) { exercise.status = 'active'; return exercise; }, 'Exercise restored to the active catalog.');
    } else if (action === 'delete') {
      var snapshot = currentState();
      if (!Core.canPermanentlyDelete(item, snapshot)) {
        notify('This exercise cannot be permanently deleted. Built-in exercises and exercises referenced by workouts, drafts, or routines must be archived instead.');
        return;
      }
      if (window.confirm('Permanently delete this archived custom exercise? This cannot be undone.')) {
        saveExercises(exercises().filter(function (exercise) { return exercise.id !== id; }), 'Archived custom exercise deleted.');
        state.selectedId = '';
      }
    }
  }

  var eventTargetTab = 'exercises';

  function handleClick(event) {
    var muscleGroup = event.target.closest('.muscle-group[data-muscle]');
    if (muscleGroup) {
      event.preventDefault();
      toggleMuscle(muscleGroup.getAttribute('data-muscle'));
      return;
    }
    var button = event.target.closest('[data-ee-action]');
    if (!button) return;
    event.preventDefault();
    var action = button.dataset.eeAction;
    var id = button.dataset.id || '';
    if (action === 'tab') {
      eventTargetTab = button.dataset.tab || 'exercises';
      performAction('tab', '');
      return;
    }
    if (action === 'muscle') {
      toggleMuscle(button.dataset.muscle);
      return;
    }
    performAction(action, id);
  }

  document.addEventListener('keydown', function (event) {
    var group = event.target.closest && event.target.closest('.muscle-group[data-muscle]');
    if (!group || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    toggleMuscle(group.getAttribute('data-muscle'));
  });

  function handleInput(event) {
    var target = event.target;
    if (!target || !target.id) return;
    if (['ee-query', 'ee-equipment'].indexOf(target.id) >= 0) {
      setFilterFromControl(target.id, target.value);
      state.visibleCount = 60;
      refreshResults();
    }
  }

  function handleChange(event) {
    var target = event.target;
    if (!target || !target.id) return;
    if (['ee-category', 'ee-muscle', 'ee-location', 'ee-status', 'ee-favorites', 'ee-video-only'].indexOf(target.id) >= 0) {
      setFilterFromControl(target.id, target.type === 'checkbox' ? target.checked : target.value);
      state.visibleCount = 60;
      refreshResults();
    }
  }

  function handleSubmit(event) {
    if (event.target && event.target.id === 'ee-exercise-form') {
      event.preventDefault();
      submitEditor(event.target);
    }
  }

  function mount() {
    var pageTitle = document.getElementById('page-title');
    var main = document.getElementById('main-content');
    if (!pageTitle || !main || pageTitle.textContent.trim() !== 'Exercise library') return;
    if (document.getElementById('exercise-encyclopedia-root')) {
      refreshSummary();
      resultsMarkup();
      return;
    }
    paint();
  }

  document.addEventListener('click', handleClick);
  document.addEventListener('input', handleInput);
  document.addEventListener('change', handleChange);
  document.addEventListener('submit', handleSubmit);
  window.addEventListener('forma:rendered', mount);
  mount();

  window.FORMAExerciseEncyclopedia = {
    refresh: mount,
    getFilters: function () { return JSON.parse(JSON.stringify(state.filters)); },
    getExercises: normalizedItems
  };
})();
