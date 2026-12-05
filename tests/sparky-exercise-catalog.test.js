'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const Sparky = require('../js/sparky-exercise-catalog.js');
const Core = require('../js/exercise-encyclopedia-core.js');
const data = JSON.parse(fs.readFileSync(path.join(__dirname, '../assets/sparky-exercises.json'), 'utf8'));

test('the static SparkyFitness catalog contains all canonical records with unique source IDs', () => {
  assert.equal(data.length, 1908);
  assert.equal(new Set(data.map(item => item.id)).size, 1908);
  assert.ok(data.every(item => item.sourceId === item.id));
  assert.ok(data.every(item => item.location === 'Both'));
});

test('SparkyFitness taxonomy maps into FORMA exercise fields without losing difficulty', () => {
  const source = data.find(item => item.name === 'Ab Wheel Rollout');
  assert.ok(source);
  assert.equal(source.muscle, 'Abs');
  assert.deepEqual(source.secondaryMuscles, ['Lower Back']);
  assert.equal(source.measurement, 'reps');
  assert.equal(source.movementType, 'Isolation');
  assert.equal(source.difficulty, 'Intermediate');
  assert.equal(source.equipment, 'Other');
  assert.match(source.instructions, /Kneel on the floor/);
  assert.match(source.coachingCues, /lower back/);
});

test('verified media references include video, preview, thumbnail, and Your Move credits', () => {
  const withVideo = data.filter(item => item.videoUrl);
  const withAnimation = data.filter(item => item.media && item.media.animationUrl);
  const withThumbnail = data.filter(item => item.media && item.media.thumbnailUrl);
  const yourMove = data.filter(item => item.media && item.media.licenseId === 'ymove-free-video');
  assert.equal(withVideo.length, 36);
  assert.equal(withAnimation.length, 35);
  assert.equal(withThumbnail.length, 36);
  assert.equal(yourMove.length, 22);
  assert.ok(yourMove.every(item => item.media.creditName === 'Exercise video by Your Move'));
  assert.ok(yourMove.every(item => item.media.creditUrl === 'https://ymove.app/exercise-api'));
});

test('catalog normalization accepts media and aliases without requiring browser APIs', () => {
  const item = Sparky.normalizeRecord({
    id: 'sf-test-1', name: 'Example Press', aliases: ['Test Press'],
    muscle: 'Chest', secondaryMuscles: ['Triceps'], equipment: 'Dumbbells',
    location: 'Both', type: 'Strength', measurement: 'reps',
    difficulty: 'Beginner', videoUrl: 'https://example.com/demo.mp4',
    media: { animationUrl: 'https://example.com/demo.webp' }
  });
  assert.equal(item.id, 'sf-test-1');
  assert.deepEqual(item.aliases, ['Test Press']);
  assert.equal(item.difficulty, 'Beginner');
  assert.equal(item.media.animationUrl, 'https://example.com/demo.webp');
  assert.equal(item.videoUrl, 'https://example.com/demo.mp4');
});

test('a matching SparkyFitness exercise enriches a FORMA record without changing its ID or notes', () => {
  const local = [
    { id: 'ex-face-pull', name: 'Face Pull', muscle: 'Shoulders', equipment: 'Cable machine',
      location: 'Gym', type: 'Strength', measurement: 'reps', instructions: 'My own saved note.' },
    { id: 'my-custom', name: 'My Custom Movement', custom: true, muscle: 'Chest' }
  ];
  const remote = [{
    id: 'sf-shld-cbl-0024', sourceId: 'sf-shld-cbl-0024', name: 'Face Pull',
    aliases: ['Cable Face Pull'], muscle: 'Shoulders', secondaryMuscles: ['Rear Deltoids'],
    equipment: 'Cable machine', location: 'Both', type: 'Strength', measurement: 'reps',
    difficulty: 'Intermediate', instructions: 'Source instructions.',
    videoUrl: 'https://example.com/face-pull.mp4', media: { videoUrl: 'https://example.com/face-pull.mp4' },
    catalogSource: 'SparkyFitness'
  }];
  const merged = Sparky.mergeWithLocal(remote, local);
  const facePull = merged.find(item => item.name === 'Face Pull');
  assert.equal(facePull.id, 'ex-face-pull');
  assert.equal(facePull.sourceId, 'sf-shld-cbl-0024');
  assert.equal(facePull.instructions, 'My own saved note.');
  assert.equal(facePull.videoUrl, 'https://example.com/face-pull.mp4');
  assert.ok(facePull.aliases.includes('Cable Face Pull'));
  assert.ok(merged.some(item => item.id === 'my-custom'));
  assert.equal(merged.length, 2);
});

test('imported exercise updates are stored as overrides rather than copying the full reference catalog', () => {
  const ui = fs.readFileSync(path.join(__dirname, '../js/exercise-encyclopedia.js'), 'utf8');
  const catalog = fs.readFileSync(path.join(__dirname, '../js/sparky-exercise-catalog.js'), 'utf8');
  assert.match(ui, /item.custom === true \\|\\| item.catalogOverride === true/);
  assert.match(ui, /catalogOverride: Boolean/);
  assert.match(catalog, /function mergeWithLocal/);
  assert.match(catalog, /getSourceRecords/);
});

test('video-only filtering and demonstration markup are wired into the Encyclopedia', () => {
  const ui = fs.readFileSync(path.join(__dirname, '../js/exercise-encyclopedia.js'), 'utf8');
  const core = fs.readFileSync(path.join(__dirname, '../js/exercise-encyclopedia-core.js'), 'utf8');
  assert.match(ui, /ee-video-only/);
  assert.match(ui, /ee-demo-video/);
  assert.match(ui, /ee-demo-animation/);
  assert.equal(data.filter(item => item.media && item.media.licenseId === 'ymove-free-video').length, 22);
  assert.match(core, /f.hasVideo/);
  const videoFiltered = Core.filterExercises(data, { hasVideo: true, status: 'active' });
  assert.equal(videoFiltered.length, 36);
  assert.ok(videoFiltered.every(item => item.videoUrl));
});

test('workout and routine selection use the combined catalog while preserving the existing IDs', () => {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  const app = fs.readFileSync(path.join(__dirname, '../js/app.js'), 'utf8');
  assert.ok(html.indexOf('js/sparky-exercise-catalog.js') < html.indexOf('js/app.js'));
  assert.ok(app.includes('function exerciseCatalog()'));
  assert.ok(app.includes('function availableExercises(loc){return exerciseCatalog().filter'));
  assert.ok(app.includes('function addExercise(id){const e=exerciseDefinition(id)'));
  assert.ok(app.includes("function addRoutineExercise(){const id=$('#routine-exercise-picker')?.value;const ex=exerciseDefinition(id)"));
  assert.ok(app.includes('let catalog=exerciseDefinition(e.exerciseId)'));
  assert.ok(app.includes("window.addEventListener('forma:sparky-catalog-ready'"));
  assert.ok(app.includes('exerciseCatalog().filter'));
});

test('SparkyFitness source and third-party notices are kept in the repository', () => {
  const notices = fs.readFileSync(path.join(__dirname, '../THIRD_PARTY_NOTICES.md'), 'utf8');
  assert.ok(notices.includes('Copyright (c) 2025–present codewithcj'));
  assert.ok(notices.includes('Copyright (c) 2026 Hasan Emir Yıldırım'));
  assert.match(notices, /Your Move/);
  assert.match(notices, /https:\/\/ymove\.app\/exercise-api/);
  assert.match(notices, /non-commercial purposes only/);
});
