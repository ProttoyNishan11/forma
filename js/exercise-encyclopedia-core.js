(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.FORMAExerciseEncyclopediaCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var CATEGORIES = [
    'Strength & Resistance',
    'Cardio & Conditioning',
    'Mobility & Flexibility',
    'Sports & Activities'
  ];

  function text(value) {
    return value == null ? '' : String(value).trim();
  }

  function list(value) {
    if (Array.isArray(value)) return value.map(text).filter(Boolean);
    if (typeof value === 'string') return value.split(/[,;\n]/).map(text).filter(Boolean);
    return [];
  }

  function categoryFromType(type) {
    var value = text(type).toLowerCase();
    if (value === 'cardio' || value === 'conditioning') return 'Cardio & Conditioning';
    if (value === 'stretching' || value === 'mobility' || value === 'flexibility') return 'Mobility & Flexibility';
    if (value === 'sport' || value === 'sports' || value === 'activity') return 'Sports & Activities';
    return 'Strength & Resistance';
  }

  function normalizeExercise(exercise) {
    var source = exercise && typeof exercise === 'object' ? exercise : {};
    var category = text(source.category);
    if (CATEGORIES.indexOf(category) < 0) category = categoryFromType(source.type);
    var status = source.status === 'archived' ? 'archived' : 'active';
    return Object.assign({}, source, {
      id: text(source.id),
      name: text(source.name),
      muscle: text(source.muscle) || 'Full body',
      secondaryMuscles: list(source.secondaryMuscles),
      category: category,
      aliases: list(source.aliases),
      equipment: text(source.equipment) || 'Not specified',
      location: ['Home', 'Gym', 'Outdoor', 'Both'].indexOf(source.location) >= 0 ? source.location : 'Both',
      type: text(source.type) || (category === 'Cardio & Conditioning' ? 'Cardio' : category === 'Mobility & Flexibility' ? 'Stretching' : 'Strength'),
      measurement: ['reps', 'seconds', 'minutes', 'distance'].indexOf(source.measurement) >= 0 ? source.measurement : 'reps',
      movementType: text(source.movementType),
      instructions: text(source.instructions),
      coachingCues: text(source.coachingCues),
      difficulty: text(source.difficulty),
      commonMistakes: text(source.commonMistakes),
      regressions: text(source.regressions),
      progressions: text(source.progressions),
      videoUrl: text(source.videoUrl),
      favorite: source.favorite === true,
      status: status,
      custom: source.custom === true
    });
  }

  function matchesLocation(exerciseLocation, selectedLocation) {
    if (!selectedLocation || selectedLocation === 'All') return true;
    return exerciseLocation === 'Both' || exerciseLocation === selectedLocation;
  }

  function muscleMatches(target, selected) {
    var a = text(target).toLowerCase();
    var b = text(selected).toLowerCase();
    if (!a || !b) return false;
    if (a === b) return true;
    var related = {
      'lats': ['back'],
      'back': ['lats'],
      'quadriceps': ['legs'],
      'hamstrings': ['legs'],
      'glutes': ['legs'],
      'calves': ['legs'],
      'adductors': ['legs'],
      'abductors': ['legs'],
      'hip flexors': ['legs'],
      'abdominals': ['abs'],
      'abs': ['abdominals', 'obliques'],
      'obliques': ['abs']
    };
    return (related[b] || []).indexOf(a) >= 0 || (related[a] || []).indexOf(b) >= 0;
  }

  function filterExercises(exercises, filters) {
    var f = filters || {};
    var status = f.status || 'active';
    var query = text(f.query).toLowerCase();
    var equipment = text(f.equipment).toLowerCase();
    var muscles = list(f.muscles).map(function (item) { return item.toLowerCase(); });
    var muscle = text(f.muscle).toLowerCase();
    var category = text(f.category);
    return (Array.isArray(exercises) ? exercises : []).map(normalizeExercise).filter(function (exercise) {
      if (status !== 'all' && exercise.status !== status) return false;
      if (f.favoritesOnly && !exercise.favorite) return false;
      if (f.hasVideo && !(exercise.videoUrl || exercise.youtubeUrl || (exercise.media && (exercise.media.videoUrl || exercise.media.youtubeUrl)))) return false;
      if (category && category !== 'All' && exercise.category !== category) return false;
      if (!matchesLocation(exercise.location, f.location)) return false;
      if (equipment && !exercise.equipment.toLowerCase().includes(equipment)) return false;
      var targets = [exercise.muscle].concat(exercise.secondaryMuscles);
      if (muscle && muscle !== 'all' && !targets.some(function (target) { return muscleMatches(target, muscle); })) return false;
      if (muscles.length && !muscles.some(function (item) { return targets.some(function (target) { return muscleMatches(target, item); }); })) return false;
      if (query) {
        var searchable = [
          exercise.name, exercise.muscle, exercise.equipment, exercise.type,
          exercise.category, exercise.location, exercise.movementType, exercise.difficulty
        ].concat(exercise.aliases, exercise.secondaryMuscles).join(' ').toLowerCase();
        if (!searchable.includes(query)) return false;
      }
      return true;
    }).sort(function (a, b) {
      return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
    });
  }

  function hasReferences(exerciseId, state) {
    var id = text(exerciseId);
    if (!id || !state) return false;
    var references = function (items) {
      return (Array.isArray(items) ? items : []).some(function (item) {
        return item && (item.exerciseId === id || item.id === id);
      });
    };
    var sessionReference = (Array.isArray(state.sessions) ? state.sessions : []).some(function (session) {
      return references(session && session.exercises);
    });
    var draftReference = references(state.draft && state.draft.exercises);
    var routineReference = (Array.isArray(state.routines) ? state.routines : []).some(function (routine) {
      return references(routine && routine.exercises);
    });
    return sessionReference || draftReference || routineReference;
  }

  function canPermanentlyDelete(exercise, state) {
    var item = normalizeExercise(exercise);
    return item.custom && item.status === 'archived' && !hasReferences(item.id, state);
  }

  return {
    CATEGORIES: CATEGORIES.slice(),
    categoryFromType: categoryFromType,
    normalizeExercise: normalizeExercise,
    filterExercises: filterExercises,
    hasReferences: hasReferences,
    canPermanentlyDelete: canPermanentlyDelete,
    matchesLocation: matchesLocation
  };
});
