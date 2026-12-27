(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.FORMAExerciseDBCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var API_BASE = 'https://oss.exercisedb.dev/api/v1';

  function cleanText(value) {
    return value == null ? '' : String(value).trim();
  }

  function list(value) {
    if (Array.isArray(value)) return value.map(cleanText).filter(Boolean);
    if (typeof value === 'string' && value.trim()) return [value.trim()];
    return [];
  }

  function safeHttpUrl(value) {
    try {
      var parsed = new URL(String(value || ''));
      return parsed.protocol === 'https:' ? parsed.href : '';
    } catch (error) {
      return '';
    }
  }

  function boundedLimit(value) {
    var number = Number(value);
    if (!Number.isFinite(number)) return 12;
    return Math.max(1, Math.min(20, Math.floor(number)));
  }

  function buildUrl(path, options) {
    var opts = options || {};
    var params = new URLSearchParams();
    params.set('limit', String(boundedLimit(opts.limit)));
    if (opts.after) params.set('after', cleanText(opts.after));
    if (opts.before) params.set('before', cleanText(opts.before));
    if (opts.search) params.set('search', cleanText(opts.search));
    return API_BASE + path + '?' + params.toString();
  }

  function buildListUrl(options) {
    return buildUrl('/exercises', options);
  }

  function buildSearchUrl(query, options) {
    var opts = Object.assign({}, options || {}, { search: cleanText(query) });
    return buildUrl('/exercises/search', opts);
  }

  function normalizeExercise(value) {
    var source = value && typeof value === 'object' ? value : {};
    var id = cleanText(source.exerciseId || source.id);
    var name = cleanText(source.name || source.name_en);
    if (!id || !name) return null;
    return {
      id: id,
      name: name,
      gifUrl: safeHttpUrl(source.gifUrl || source.gif_url),
      bodyParts: list(source.bodyParts || source.body_parts),
      targetMuscles: list(source.targetMuscles || source.target_muscles || source.target),
      secondaryMuscles: list(source.secondaryMuscles || source.secondary_muscles),
      equipments: list(source.equipments || source.equipment),
      instructions: list(source.instructions),
      overview: cleanText(source.overview || source.description)
    };
  }

  function normalizeResponse(payload) {
    var root = payload && typeof payload === 'object' ? payload : {};
    var body = root.data && !Array.isArray(root.data) && typeof root.data === 'object'
      ? root.data : root;
    var rows = Array.isArray(body.data) ? body.data
      : Array.isArray(body.exercises) ? body.exercises
      : Array.isArray(root.data) ? root.data
      : Array.isArray(root.exercises) ? root.exercises : [];
    var meta = body.meta && typeof body.meta === 'object' ? body.meta
      : root.meta && typeof root.meta === 'object' ? root.meta : {};
    return {
      success: root.success !== false && body.success !== false,
      data: rows.map(normalizeExercise).filter(Boolean),
      meta: {
        total: Number.isFinite(Number(meta.total)) ? Number(meta.total) : null,
        hasNextPage: meta.hasNextPage === true,
        hasPreviousPage: meta.hasPreviousPage === true,
        nextCursor: cleanText(meta.nextCursor),
        previousCursor: cleanText(meta.previousCursor)
      }
    };
  }

  function normalizeName(value) {
    return cleanText(value).toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .replace(/\s+/g, ' ');
  }

  var REPDB_ANIMATIONS = {
    'bicep curl': 'bicep-curl.webp',
    'biceps curl': 'bicep-curl.webp',
    'front squat': 'front-squat.webp',
    'barbell front squat': 'front-squat.webp',
    'ab wheel rollout': 'ab-wheel-rollout.webp',
    'ab wheel roll out': 'ab-wheel-rollout.webp',
    'pull up': 'pull-up.webp',
    'pull ups': 'pull-up.webp',
    'mountain climber': 'mountain-climbers.webp',
    'mountain climbers': 'mountain-climbers.webp'
  };

  function repDBAnimationForName(value) {
    var filename = REPDB_ANIMATIONS[normalizeName(value)];
    return filename ? './assets/exercise-media/repdb/' + filename : '';
  }

  return {
    API_BASE: API_BASE,
    cleanText: cleanText,
    safeHttpUrl: safeHttpUrl,
    buildListUrl: buildListUrl,
    buildSearchUrl: buildSearchUrl,
    normalizeExercise: normalizeExercise,
    normalizeResponse: normalizeResponse,
    normalizeName: normalizeName,
    repDBAnimationForName: repDBAnimationForName
  };
});
