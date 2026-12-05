(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (!root || !root.document) return;

  var records = [];
  var service = {
    ready: null,
    getAll: function (localExercises) { return api.mergeWithLocal(records, localExercises || []); },
    find: function (id, localExercises) {
      return service.getAll(localExercises).find(function (item) {
        return item.id === id || item.sourceId === id;
      }) || null;
    },
    getSourceRecords: function () { return records.slice(); },
    isReady: function () { return records.length > 0; }
  };

  service.ready = root.fetch('assets/sparky-exercises.json', { cache: 'force-cache' })
    .then(function (response) {
      if (!response.ok) throw new Error('Exercise catalog could not be loaded (' + response.status + ').');
      return response.json();
    })
    .then(function (data) {
      if (!Array.isArray(data) || data.length !== 1908) {
        throw new Error('The SparkyFitness catalog did not pass its record-count check.');
      }
      records = data.map(api.normalizeRecord);
      root.FORMAExerciseCatalogReady = true;
      root.dispatchEvent(new Event('forma:sparky-catalog-ready'));
      return records.length;
    })
    .catch(function (error) {
      root.FORMAExerciseCatalogReady = false;
      console.error('FORMA SparkyFitness catalog:', error);
      root.dispatchEvent(new CustomEvent('forma:sparky-catalog-error', { detail: { message: error.message } }));
      return 0;
    });

  root.FORMASparkyCatalog = service;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function text(value) { return value == null ? '' : String(value).trim(); }
  function values(value) {
    var input = Array.isArray(value) ? value : typeof value === 'string' ? value.split(/[,;\\n]/) : [];
    var seen = Object.create(null);
    return input.map(text).filter(function (item) {
      var key = item.toLowerCase();
      if (!key || seen[key]) return false;
      seen[key] = true;
      return true;
    });
  }
  function normalizeRecord(record) {
    var source = record && typeof record === 'object' ? record : {};
    var media = source.media && typeof source.media === 'object' ? source.media : null;
    return Object.assign({}, source, {
      id: text(source.id),
      sourceId: text(source.sourceId || source.id),
      name: text(source.name),
      aliases: values(source.aliases),
      muscle: text(source.muscle) || 'Full body',
      secondaryMuscles: values(source.secondaryMuscles),
      equipment: text(source.equipment) || 'Not specified',
      location: ['Home', 'Gym', 'Outdoor', 'Both'].indexOf(source.location) >= 0 ? source.location : 'Both',
      type: ['Strength', 'Cardio', 'Stretching'].indexOf(source.type) >= 0 ? source.type : 'Strength',
      measurement: ['reps', 'seconds', 'minutes', 'distance'].indexOf(source.measurement) >= 0 ? source.measurement : 'reps',
      difficulty: text(source.difficulty),
      movementType: text(source.movementType),
      instructions: text(source.instructions),
      coachingCues: text(source.coachingCues),
      videoUrl: text(source.videoUrl || (media && media.videoUrl)),
      media: media,
      custom: false,
      status: source.status === 'archived' ? 'archived' : 'active',
      catalogSource: 'SparkyFitness'
    });
  }
  function nameTerms(item) {
    return [item && item.name].concat(item && Array.isArray(item.aliases) ? item.aliases : [])
      .map(function (value) { return text(value).toLowerCase(); }).filter(Boolean);
  }
  function overlaps(left, right) {
    var names = Object.create(null);
    nameTerms(left).forEach(function (name) { names[name] = true; });
    return nameTerms(right).some(function (name) { return names[name] === true; });
  }
  function mergeWithLocal(catalog, localExercises) {
    var local = Array.isArray(localExercises) ? localExercises : [];
    var used = Object.create(null);
    var result = (Array.isArray(catalog) ? catalog : []).map(function (record) {
      var source = normalizeRecord(record);
      var existing = local.find(function (item) { return item && item.id === source.id; }) ||
        local.find(function (item) { return item && overlaps(source, item); });
      if (!existing) return source;
      used[String(existing.id)] = true;
      var merged = Object.assign({}, source, existing, {
        id: text(existing.id) || source.id,
        sourceId: source.sourceId || source.id,
        catalogSource: 'SparkyFitness',
        media: source.media || existing.media || null,
        videoUrl: text(existing.videoUrl) || source.videoUrl,
        instructions: text(existing.instructions) || source.instructions,
        coachingCues: text(existing.coachingCues) || source.coachingCues,
        difficulty: text(existing.difficulty) || source.difficulty,
        aliases: values((source.aliases || []).concat(existing.aliases || [])),
        secondaryMuscles: values((source.secondaryMuscles || []).concat(existing.secondaryMuscles || [])),
        status: existing.status === 'archived' ? 'archived' : 'active',
        favorite: existing.favorite === true,
        custom: existing.custom === true
      });
      return merged;
    });
    local.forEach(function (item) {
      if (item && !used[String(item.id)]) result.push(item);
    });
    return result.sort(function (a, b) {
      return text(a.name).localeCompare(text(b.name), undefined, { sensitivity: 'base' });
    });
  }

  return {
    normalizeRecord: normalizeRecord,
    mergeWithLocal: mergeWithLocal,
    overlaps: overlaps
  };
});
