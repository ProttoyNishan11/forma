(function () {
  'use strict';

  var Core = window.FORMAExerciseDBCore;
  if (!Core) return;

  var state = {
    active: false,
    query: '',
    mode: 'browse',
    items: [],
    selectedId: '',
    nextCursor: '',
    total: null,
    hasNextPage: false,
    loading: false,
    error: '',
    controller: null
  };

  var observer = null;
  var listenersReady = false;

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
    });
  }

  function listMarkup(values) {
    return (values || []).map(function (value) { return '<li>' + esc(value) + '</li>'; }).join('');
  }

  function getWorkspace() {
    return document.getElementById('ee-workspace');
  }

  function isLibraryPage() {
    var title = document.getElementById('page-title');
    return Boolean(title && title.textContent.trim() === 'Exercise library' && document.querySelector('.ee-tabs'));
  }

  function tabMarkup() {
    return '<button type="button" class="ee-tab ee-api-tab" data-edb-tab aria-controls="ee-workspace">' +
      '<span aria-hidden="true">↗</span>ExerciseDB Online</button>';
  }

  function attachTab() {
    if (!isLibraryPage()) return;
    var tabs = document.querySelector('.ee-tabs');
    if (!tabs || tabs.querySelector('[data-edb-tab]')) return;
    tabs.insertAdjacentHTML('beforeend', tabMarkup());
  }

  function setActiveTab(active) {
    state.active = active;
    document.querySelectorAll('.ee-tabs .ee-tab').forEach(function (button) {
      button.classList.toggle('is-active', active
        ? button.hasAttribute('data-edb-tab')
        : !button.hasAttribute('data-edb-tab') && button.classList.contains('is-active'));
    });
  }

  function workspaceMarkup() {
    return '<section class="ee-edb-workspace" aria-labelledby="ee-edb-title">' +
      '<div class="ee-edb-heading"><div><div class="ee-eyebrow">ONLINE EXERCISE DATABASE</div>' +
      '<h3 id="ee-edb-title">ExerciseDB V1</h3><p>Explore the hosted catalog, review muscle targets, and view an exercise GIF before choosing a movement for your own reference.</p></div>' +
      '<span class="ee-edb-count">1,500 exercises</span></div>' +
      '<form class="ee-edb-search" id="forma-edb-search" role="search">' +
      '<label for="forma-edb-query"><span aria-hidden="true">⌕</span><input id="forma-edb-query" type="search" autocomplete="off" maxlength="80" value="' + esc(state.query) + '" placeholder="Search exercises, muscles, or equipment"></label>' +
      '<button type="submit" class="btn btn-primary"' + (state.loading ? ' disabled' : '') + '>Search</button>' +
      '<button type="button" class="btn btn-secondary" data-edb-action="browse"' + (state.loading ? ' disabled' : '') + '>Browse</button>' +
      '</form>' +
      '<p class="ee-edb-policy">Free hosted tier: non-commercial projects only · 180p GIF demonstrations · strict rate limits · AscendAPI attribution required. Search results are not saved to FORMA or copied into workout history.</p>' +
      '<div class="ee-edb-status" id="forma-edb-status" role="status" aria-live="polite"></div>' +
      '<div class="ee-edb-results-layout"><div class="ee-edb-results" id="forma-edb-results"></div>' +
      '<aside class="ee-edb-detail" id="forma-edb-detail"><div class="ee-edb-empty"><span>✳</span><h4>Select an exercise</h4><p>Its GIF, muscles, equipment, and instructions will appear here.</p></div></aside></div>' +
      '<div class="ee-edb-pagination" id="forma-edb-pagination"></div>' +
      '<footer class="ee-edb-attribution">Exercise data and demonstrations by <a href="https://ascendapi.com/" target="_blank" rel="noopener noreferrer">AscendAPI</a>. <a href="https://oss.exercisedb.dev/docs" target="_blank" rel="noopener noreferrer">ExerciseDB V1 documentation</a>.</footer>' +
      '</section>';
  }

  function statusMarkup() {
    var host = document.getElementById('forma-edb-status');
    if (!host) return;
    if (state.loading) host.textContent = 'Contacting ExerciseDB…';
    else if (state.error) host.textContent = state.error;
    else if (state.items.length) host.textContent = state.total == null
      ? state.items.length + ' exercises loaded.'
      : state.total.toLocaleString() + ' matching exercises in the catalog.';
    else host.textContent = 'Search for an exercise or browse the latest available results.';
    host.classList.toggle('is-error', Boolean(state.error));
  }

  function resultMarkup() {
    var host = document.getElementById('forma-edb-results');
    if (!host) return;
    if (!state.items.length) {
      host.innerHTML = state.loading || state.error ? '' :
        '<div class="ee-edb-empty-list"><span>⌕</span><strong>No results yet</strong><p>Search by movement name, target muscle, or equipment.</p></div>';
      return;
    }
    host.innerHTML = '<div class="ee-edb-results-grid">' + state.items.map(function (item) {
      var selected = item.id === state.selectedId;
      var muscles = item.targetMuscles.slice(0, 2).map(function (value) { return '<span class="ee-tag primary">' + esc(value) + '</span>'; }).join('');
      return '<article class="ee-edb-card' + (selected ? ' is-selected' : '') + '">' +
        '<button type="button" class="ee-edb-card-select" data-edb-action="select" data-id="' + esc(item.id) + '" aria-pressed="' + (selected ? 'true' : 'false') + '">' +
        '<strong>' + esc(item.name) + '</strong><span>' + esc(item.bodyParts.join(', ') || 'Body part not specified') + '</span>' +
        '<span class="ee-card-tags">' + muscles + '</span><small>' + esc(item.equipments.join(', ') || 'Equipment not specified') + '</small></button></article>';
    }).join('') + '</div>';
  }

  function detailMarkup() {
    var host = document.getElementById('forma-edb-detail');
    if (!host) return;
    var item = state.items.find(function (candidate) { return candidate.id === state.selectedId; });
    if (!item) {
      host.innerHTML = '<div class="ee-edb-empty"><span>✳</span><h4>Select an exercise</h4><p>Its GIF, muscles, equipment, and instructions will appear here.</p></div>';
      return;
    }
    host.innerHTML = '<div class="ee-edb-detail-head"><span class="ee-detail-kicker">EXERCISEDB V1</span><h4>' + esc(item.name) + '</h4></div>' +
      (item.gifUrl ? '<img class="ee-edb-gif" src="' + esc(item.gifUrl) + '" alt="' + esc(item.name) + ' exercise demonstration" loading="lazy" decoding="async" referrerpolicy="no-referrer">' : '<div class="ee-edb-no-gif">No GIF is available for this exercise.</div>') +
      (item.overview ? '<section class="ee-edb-detail-section"><h5>Overview</h5><p>' + esc(item.overview) + '</p></section>' : '') +
      '<section class="ee-edb-detail-section"><h5>Target muscles</h5><div class="ee-card-tags">' + (item.targetMuscles.map(function (value) { return '<span class="ee-tag primary">' + esc(value) + '</span>'; }).join('') || '<span class="ee-muted">Not specified</span>') + '</div></section>' +
      (item.secondaryMuscles.length ? '<section class="ee-edb-detail-section"><h5>Secondary muscles</h5><p>' + esc(item.secondaryMuscles.join(', ')) + '</p></section>' : '') +
      '<section class="ee-edb-detail-section"><h5>Body parts</h5><p>' + esc(item.bodyParts.join(', ') || 'Not specified') + '</p></section>' +
      '<section class="ee-edb-detail-section"><h5>Equipment</h5><p>' + esc(item.equipments.join(', ') || 'Not specified') + '</p></section>' +
      (item.instructions.length ? '<section class="ee-edb-detail-section"><h5>Instructions</h5><ol>' + listMarkup(item.instructions) + '</ol></section>' : '') +
      '<p class="ee-edb-detail-note">Reference only. This online record is not added to your saved exercises, routines, or workout history.</p>';
  }

  function paginationMarkup() {
    var host = document.getElementById('forma-edb-pagination');
    if (!host) return;
    host.innerHTML = state.hasNextPage && state.nextCursor
      ? '<button type="button" class="btn btn-secondary" data-edb-action="more"' + (state.loading ? ' disabled' : '') + '>Load more exercises</button>' : '';
  }

  function renderWorkspace() {
    var host = getWorkspace();
    if (!host) return;
    host.innerHTML = workspaceMarkup();
    statusMarkup();
    resultMarkup();
    detailMarkup();
    paginationMarkup();
  }

  async function requestExercises(append) {
    if (state.loading) return;
    var workspace = getWorkspace();
    if (!workspace) return;
    if (state.controller) state.controller.abort();
    state.controller = typeof AbortController === 'function' ? new AbortController() : null;
    state.loading = true;
    state.error = '';
    if (!append) {
      state.items = [];
      state.selectedId = '';
      state.nextCursor = '';
      state.total = null;
      state.hasNextPage = false;
    }
    renderWorkspace();

    var options = { limit: 12, after: append ? state.nextCursor : '' };
    var url = state.mode === 'search' && state.query
      ? Core.buildSearchUrl(state.query, options)
      : Core.buildListUrl(options);

    try {
      var response = await fetch(url, {
        method: 'GET',
        mode: 'cors',
        credentials: 'omit',
        cache: 'no-store',
        headers: { 'Accept': 'application/json' },
        signal: state.controller ? state.controller.signal : undefined
      });
      if (response.status === 429) throw new Error('ExerciseDB rate limit reached. Please wait before making another request.');
      if (!response.ok) throw new Error('ExerciseDB returned HTTP ' + response.status + '. Please try again later.');
      var payload = await response.json();
      var normalized = Core.normalizeResponse(payload);
      if (!normalized.success) throw new Error('ExerciseDB could not complete this request.');
      state.items = append ? state.items.concat(normalized.data) : normalized.data;
      state.total = normalized.meta.total;
      state.nextCursor = normalized.meta.nextCursor;
      state.hasNextPage = normalized.meta.hasNextPage && Boolean(normalized.meta.nextCursor);
    } catch (error) {
      if (error && error.name === 'AbortError') return;
      state.error = error && error.message ? error.message : 'Could not connect to ExerciseDB. Check your connection and try again.';
    } finally {
      state.loading = false;
      state.controller = null;
      if (state.active && getWorkspace()) renderWorkspace();
    }
  }

  function openTab() {
    if (!isLibraryPage()) return;
    setActiveTab(true);
    renderWorkspace();
  }

  function handleClick(event) {
    var tab = event.target.closest && event.target.closest('[data-edb-tab]');
    if (tab) {
      event.preventDefault();
      event.stopImmediatePropagation();
      openTab();
      return;
    }

    var nativeTab = event.target.closest && event.target.closest('.ee-tabs .ee-tab:not([data-edb-tab])');
    if (nativeTab && state.active) {
      state.active = false;
      if (state.controller) state.controller.abort();
    }

    var actionButton = event.target.closest && event.target.closest('[data-edb-action]');
    if (!actionButton || !state.active) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    var action = actionButton.dataset.edbAction;
    if (action === 'browse') {
      state.query = '';
      state.mode = 'browse';
      requestExercises(false);
    } else if (action === 'more') {
      requestExercises(true);
    } else if (action === 'select') {
      state.selectedId = actionButton.dataset.id || '';
      resultMarkup();
      detailMarkup();
    }
  }

  function handleSubmit(event) {
    if (!state.active || !event.target || event.target.id !== 'forma-edb-search') return;
    event.preventDefault();
    var input = document.getElementById('forma-edb-query');
    state.query = input ? input.value.trim() : '';
    state.mode = state.query ? 'search' : 'browse';
    requestExercises(false);
  }

  function mountRepDBAnimation() {
    var detail = document.getElementById('ee-detail');
    if (!detail) return;
    var panel = detail.querySelector('.ee-detail-panel');
    if (!panel || panel.querySelector('.ee-repdb-animation')) return;
    var heading = panel.querySelector('h3');
    if (!heading) return;
    var src = Core.repDBAnimationForName(heading.textContent || '');
    if (!src) return;

    var section = document.createElement('section');
    section.className = 'ee-detail-section ee-repdb-animation';
    section.innerHTML = '<h4>Animated movement preview</h4>' +
      '<img class="ee-demo-animation ee-repdb-gif" src="' + esc(src) + '" alt="RepDB animated preview of ' + esc(heading.textContent) + '" loading="lazy" decoding="async">' +
      '<p class="ee-media-credit">RepDB Preview animation, adapted (resized and re-encoded) · <a href="https://repdb.co/" target="_blank" rel="noopener noreferrer">RepDB</a> · <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener noreferrer">CC BY-NC 4.0</a> · non-commercial use only</p>';
    var facts = panel.querySelector('.ee-detail-facts');
    if (facts && facts.nextSibling) panel.insertBefore(section, facts.nextSibling);
    else if (facts) facts.insertAdjacentElement('afterend', section);
    else heading.insertAdjacentElement('afterend', section);
  }

  function observeDetailPanel() {
    var detail = document.getElementById('ee-detail');
    if (!detail || typeof MutationObserver !== 'function') return;
    if (observer) observer.disconnect();
    observer = new MutationObserver(function () { mountRepDBAnimation(); });
    observer.observe(detail, { childList: true, subtree: true });
    mountRepDBAnimation();
  }

  function mount() {
    state.active = false;
    if (state.controller) state.controller.abort();
    state.controller = null;
    state.loading = false;
    if (!isLibraryPage()) return;
    attachTab();
    observeDetailPanel();
    if (!listenersReady) {
      document.addEventListener('click', handleClick, true);
      document.addEventListener('submit', handleSubmit, true);
      listenersReady = true;
    }
  }

  window.addEventListener('forma:rendered', mount);
  mount();
})();
