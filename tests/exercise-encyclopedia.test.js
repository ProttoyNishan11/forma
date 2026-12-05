'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../js/exercise-encyclopedia-core.js');

const catalog = [
  {
    id: 'push-up', name: 'Push-up', muscle: 'Chest', equipment: 'Bodyweight',
    location: 'Home', type: 'Strength', measurement: 'reps', custom: false
  },
  {
    id: 'incline-press', name: 'Incline Dumbbell Press', muscle: 'Chest',
    secondaryMuscles: ['Triceps', 'Shoulders'], aliases: ['Incline DB Press', 'Incline Press'],
    category: 'Strength & Resistance', equipment: 'Dumbbells, incline bench',
    location: 'Both', type: 'Strength', measurement: 'reps', movementType: 'Compound',
    favorite: true, status: 'active', custom: true
  },
  {
    id: 'run', name: 'Running', muscle: 'Cardio', aliases: ['Jogging'],
    equipment: 'Running shoes', location: 'Outdoor', type: 'Cardio',
    measurement: 'distance', custom: false
  },
  {
    id: 'old-stretch', name: 'Old Stretch', muscle: 'Stretching',
    equipment: 'Mat', location: 'Both', type: 'Stretching',
    measurement: 'seconds', status: 'archived', custom: false
  }
];

test('legacy exercises receive compatible categories and safe defaults', () => {
  const normalized = Core.normalizeExercise(catalog[0]);
  assert.equal(normalized.name, 'Push-up');
  assert.equal(normalized.category, 'Strength & Resistance');
  assert.deepEqual(normalized.secondaryMuscles, []);
  assert.deepEqual(normalized.aliases, []);
  assert.equal(normalized.status, 'active');
  assert.equal(normalized.favorite, false);
  assert.equal(normalized.measurement, 'reps');
  assert.equal(Core.normalizeExercise(catalog[3]).category, 'Mobility & Flexibility');
});

test('search matches alternative names without changing the original record', () => {
  const before = JSON.stringify(catalog[1]);
  const result = Core.filterExercises(catalog, { query: 'incline db', status: 'active' });
  assert.deepEqual(result.map(item => item.id), ['incline-press']);
  assert.equal(JSON.stringify(catalog[1]), before);
  assert.deepEqual(result[0].secondaryMuscles, ['Triceps', 'Shoulders']);
});

test('filters by category, primary or secondary muscle, equipment, and location', () => {
  const byMuscle = Core.filterExercises(catalog, { muscle: 'Triceps', status: 'active' });
  assert.deepEqual(byMuscle.map(item => item.id), ['incline-press']);

  const byEquipmentAndLocation = Core.filterExercises(catalog, {
    equipment: 'bench', location: 'Gym', category: 'Strength & Resistance', status: 'active'
  });
  assert.deepEqual(byEquipmentAndLocation.map(item => item.id), ['incline-press']);

  const bothLocation = Core.filterExercises(catalog, { location: 'Home', status: 'active' });
  assert.ok(bothLocation.some(item => item.id === 'incline-press'));
  assert.ok(bothLocation.some(item => item.id === 'push-up'));
  assert.ok(!bothLocation.some(item => item.id === 'run'));
});

test('favorites and archive status are independent filters', () => {
  const favorites = Core.filterExercises(catalog, { favoritesOnly: true, status: 'active' });
  assert.deepEqual(favorites.map(item => item.id), ['incline-press']);

  const archived = Core.filterExercises(catalog, { status: 'archived' });
  assert.deepEqual(archived.map(item => item.id), ['old-stretch']);

  const all = Core.filterExercises(catalog, { status: 'all' });
  assert.equal(all.length, 4);
});


test('broad legacy muscle labels remain discoverable through more specific muscle filters', () => {
  const abs = Core.filterExercises([{ id: 'abs', name: 'Crunch', muscle: 'Abs', type: 'Strength' }], {
    muscle: 'Abdominals', status: 'active'
  });
  assert.equal(abs.length, 1);
  const legs = Core.filterExercises([{ id: 'leg', name: 'Leg movement', muscle: 'Legs', type: 'Strength' }], {
    muscle: 'Quadriceps', status: 'active'
  });
  assert.equal(legs.length, 1);
});

test('category and alias mapping supports the current FORMA exercise types', () => {
  assert.equal(Core.categoryFromType('Cardio'), 'Cardio & Conditioning');
  assert.equal(Core.categoryFromType('Stretching'), 'Mobility & Flexibility');
  assert.equal(Core.categoryFromType('Strength'), 'Strength & Resistance');
  assert.equal(Core.categoryFromType('Sports'), 'Sports & Activities');
});

test('archiving and deletion safeguards preserve records used by workouts and routines', () => {
  const custom = {
    id: 'custom-1', name: 'Custom movement', muscle: 'Chest',
    location: 'Home', equipment: 'Bodyweight', type: 'Strength',
    custom: true, status: 'archived'
  };
  const emptyState = { sessions: [], draft: null, routines: [] };
  assert.equal(Core.canPermanentlyDelete(custom, emptyState), true);

  const workoutState = {
    sessions: [{ exercises: [{ exerciseId: 'custom-1', name: 'Custom movement' }] }],
    draft: null,
    routines: []
  };
  assert.equal(Core.hasReferences('custom-1', workoutState), true);
  assert.equal(Core.canPermanentlyDelete(custom, workoutState), false);

  const routineState = {
    sessions: [],
    draft: null,
    routines: [{ exercises: [{ exerciseId: 'custom-1' }] }]
  };
  assert.equal(Core.canPermanentlyDelete(custom, routineState), false);
});

test('built-in exercises cannot be permanently deleted even when archived', () => {
  const builtIn = { ...catalog[0], status: 'archived' };
  assert.equal(Core.canPermanentlyDelete(builtIn, { sessions: [], routines: [], draft: null }), false);
});

test('the app loads the encyclopedia in dependency order and keeps archived items out of new selections', () => {
  const fs = require('node:fs');
  const html = fs.readFileSync('index.html', 'utf8');
  const app = fs.readFileSync('js/app.js', 'utf8');
  const ui = fs.readFileSync('js/exercise-encyclopedia.js', 'utf8');
  const css = fs.readFileSync('css/styles.css', 'utf8');
  assert.ok(html.indexOf('js/app.js') < html.indexOf('js/exercise-encyclopedia-core.js'));
  assert.ok(html.indexOf('js/exercise-encyclopedia-core.js') < html.indexOf('js/exercise-encyclopedia.js'));
  assert.ok(html.indexOf('js/exercise-encyclopedia.js') < html.indexOf('js/feature-suite.js'));
  assert.match(app, /status\|\|'active'\)!=='archived'/);
  assert.match(ui, /Training glossary/);
  assert.match(ui, /Library legend/);
  assert.match(ui, /Movement guides/);
  assert.match(ui, /Alternative names/);
  assert.match(ui, /Exercise demonstration/);
  assert.match(css, /\.ee-catalog-layout/);
  assert.match(css, /@media\(max-width:760px\)/);
});


test('Workout.cool sample seed merges once and enriches the existing Face Pull entry', () => {
  const Seed = require('../js/exercise-encyclopedia-seed.js');
  const existing = [{
    id: 'ex-16', name: 'Face Pull', muscle: 'Shoulders', equipment: 'Cable machine',
    location: 'Gym', type: 'Strength', measurement: 'reps', custom: false,
    instructions: 'My own note should remain.'
  }];
  const merged = Seed.merge(existing);
  assert.equal(merged.length, 3);
  const facePull = merged.find(item => item.id === 'ex-16');
  assert.equal(facePull.instructions, 'My own note should remain.');
  assert.ok(facePull.aliases.includes('Facepulls'));
  assert.ok(facePull.secondaryMuscles.includes('Forearms'));
  assert.equal(facePull.movementType, 'Isolation');
  assert.equal(facePull.equipment, 'Cable machine, rope');
  assert.ok(merged.some(item => item.id === 'wc-157' && item.name === 'Barbell Alternating Reverse Lunges'));
  assert.ok(merged.some(item => item.id === 'wc-164' && item.name === 'Bench Hops'));
  assert.equal(Seed.merge(merged).length, 3);
});

test('Workout.cool sample seed preserves custom library records and is idempotent', () => {
  const Seed = require('../js/exercise-encyclopedia-seed.js');
  const custom = { id: 'my-custom', name: 'My Custom Press', muscle: 'Chest', custom: true };
  const first = Seed.merge([custom]);
  const second = Seed.merge(first);
  assert.equal(first.length, 4);
  assert.equal(second.length, 4);
  assert.ok(second.some(item => item.id === custom.id && item.custom === true));
});

test('the original selectable Workout.cool anatomy map and MIT notice are included', () => {
  const fs = require('node:fs');
  const html = fs.readFileSync('index.html', 'utf8');
  const app = fs.readFileSync('js/app.js', 'utf8');
  const ui = fs.readFileSync('js/exercise-encyclopedia.js', 'utf8');
  const svg = fs.readFileSync('assets/exercise-muscle-map.svg', 'utf8');
  const notice = fs.readFileSync('THIRD_PARTY_NOTICES.md', 'utf8');
  assert.ok(html.indexOf('js/exercise-encyclopedia-seed.js') < html.indexOf('js/app.js'));
  assert.match(app, /mergeBuiltInExercises\(migrated\.exercises\)/);
  assert.match(app, /mergeBuiltInExercises\(obj\.exercises\)/);
  assert.match(app, /mergeBuiltInExercises\(Array\.isArray\(next\.exercises\)/);
  assert.match(ui, /assets\/exercise-muscle-map\.svg/);
  assert.match(ui, /document\.importNode\(template, true\)/);
  assert.match(ui, /event\.key !== 'Enter'/);
  assert.equal((svg.match(/data-muscle="/g) || []).length, 13);
  for (const muscle of ['Chest', 'Back', 'Biceps', 'Triceps', 'Shoulders', 'Quadriceps', 'Hamstrings', 'Glutes', 'Calves']) {
    assert.ok(svg.includes('data-muscle="' + muscle + '"'));
  }
  assert.match(notice, /Copyright \(c\) 2023 Mathias Bradiceanu/);
  assert.match(notice, /MIT License/);
});
