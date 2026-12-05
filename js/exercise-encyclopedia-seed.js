(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.FORMAExerciseSeed = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var sampleExercises = [
    {
      id: 'ex-16',
      name: 'Face Pull',
      aliases: ['Facepulls', 'Facepull', 'Face Pulls'],
      muscle: 'Shoulders',
      secondaryMuscles: ['Forearms'],
      category: 'Strength & Resistance',
      movementType: 'Isolation',
      equipment: 'Cable machine, rope',
      location: 'Gym',
      type: 'Strength',
      measurement: 'reps',
      instructions: 'Attach a rope to a low-pulley cable machine. Stand facing the machine and hold the rope with an overhand grip. Step back to create cable tension, with your feet about shoulder-width apart. Keep your back straight and lean slightly forward with your knees softly bent. Pull the rope toward your chest while bringing your shoulder blades together. Pause briefly, then return your arms under control.',
      videoUrl: 'https://www.youtube.com/embed/3ZViIERC1QQ',
      custom: false,
      status: 'active',
      source: 'Workout.cool sample-exercises.csv'
    },
    {
      id: 'wc-157',
      name: 'Barbell Alternating Reverse Lunges',
      aliases: [],
      muscle: 'Quadriceps',
      secondaryMuscles: ['Glutes', 'Hamstrings'],
      category: 'Strength & Resistance',
      movementType: 'Compound',
      equipment: 'Barbell',
      location: 'Both',
      type: 'Strength',
      measurement: 'reps',
      instructions: 'Stand upright with a barbell resting across the back of your shoulders. Step backward with one foot and lower your body. Keep the front knee bent and lower the back knee toward the floor. Push through the front foot to return to the starting position, then repeat with the other leg.',
      videoUrl: 'https://www.youtube.com/embed/NmfQzqGktgs',
      custom: false,
      status: 'active',
      source: 'Workout.cool sample-exercises.csv'
    },
    {
      id: 'wc-164',
      name: 'Bench Hops',
      aliases: [],
      muscle: 'Full body',
      secondaryMuscles: [],
      category: 'Cardio & Conditioning',
      movementType: 'Compound',
      equipment: 'Bench',
      location: 'Both',
      type: 'Cardio',
      measurement: 'reps',
      instructions: 'Stand with a box or bench in front of you and your feet about shoulder-width apart. Perform a short squat to prepare for the jump. Move over the bench and land with your knees bent, absorbing the impact through your legs.',
      videoUrl: 'https://www.youtube.com/embed/R3TCOHRwCl8',
      custom: false,
      status: 'active',
      source: 'Workout.cool sample-exercises.csv'
    }
  ];

  function normalize(value) {
    return String(value == null ? '' : value).trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function unique(values) {
    var seen = Object.create(null);
    return (Array.isArray(values) ? values : []).map(function (value) {
      return String(value == null ? '' : value).trim();
    }).filter(function (value) {
      var key = normalize(value);
      if (!key || seen[key]) return false;
      seen[key] = true;
      return true;
    });
  }

  function merge(exercises) {
    var result = (Array.isArray(exercises) ? exercises : []).map(function (exercise) {
      return Object.assign({}, exercise);
    });

    sampleExercises.forEach(function (seed) {
      var aliases = [seed.name].concat(seed.aliases || []);
      var index = result.findIndex(function (existing) {
        if (!existing || typeof existing !== 'object') return false;
        if (existing.id === seed.id) return true;
        var existingNames = [existing.name].concat(existing.aliases || []);
        return aliases.some(function (name) {
          return existingNames.some(function (candidate) {
            return normalize(name) === normalize(candidate);
          });
        });
      });

      if (index < 0) {
        result.push(Object.assign({}, seed, {
          aliases: unique(seed.aliases),
          secondaryMuscles: unique(seed.secondaryMuscles)
        }));
        return;
      }

      var existing = result[index];
      var merged = Object.assign({}, seed, existing);
      merged.aliases = unique((seed.aliases || []).concat(existing.aliases || []));
      merged.secondaryMuscles = unique((seed.secondaryMuscles || []).concat(existing.secondaryMuscles || []));
      merged.instructions = existing.instructions || seed.instructions;
      merged.videoUrl = existing.videoUrl || seed.videoUrl;
      merged.category = existing.category || seed.category;
      merged.movementType = existing.movementType || seed.movementType;
      merged.source = existing.source || seed.source;

      // Enrich the original built-in Face Pull entry with the sample's rope detail,
      // but do not replace a user's different/custom equipment description.
      if (seed.id === 'ex-16' &&
          normalize(existing.equipment) === 'cable machine') {
        merged.equipment = seed.equipment;
      }

      result[index] = merged;
    });

    return result;
  }

  return {
    sampleExercises: sampleExercises.map(function (exercise) {
      return Object.assign({}, exercise, {
        aliases: unique(exercise.aliases),
        secondaryMuscles: unique(exercise.secondaryMuscles)
      });
    }),
    merge: merge
  };
});
