'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../js/exercisedb-core.js');

test('builds cursor-based browse and search requests without storing API results', () => {
  const listUrl = new URL(Core.buildListUrl({ limit: 999, after: 'cursor-id' }));
  assert.equal(listUrl.pathname, '/api/v1/exercises');
  assert.equal(listUrl.searchParams.get('limit'), '20');
  assert.equal(listUrl.searchParams.get('after'), 'cursor-id');

  const searchUrl = new URL(Core.buildSearchUrl('bench press & row', { limit: 12 }));
  assert.equal(searchUrl.pathname, '/api/v1/exercises/search');
  assert.equal(searchUrl.searchParams.get('search'), 'bench press & row');
  assert.equal(searchUrl.searchParams.get('limit'), '12');
});

test('normalizes the documented ExerciseDB V1 response shape', () => {
  const result = Core.normalizeResponse({
    success: true,
    meta: { total: 1500, hasNextPage: true, nextCursor: 'EIeI8Vf' },
    data: [{
      exerciseId: 'EIeI8Vf',
      name: 'barbell bench press',
      gifUrl: 'https://static.exercisedb.dev/media/EIeI8Vf.gif',
      targetMuscles: ['pectorals'],
      bodyParts: ['chest'],
      equipments: ['barbell'],
      secondaryMuscles: ['triceps', 'deltoids'],
      instructions: ['Step:1 Settle onto a bench.']
    }]
  });

  assert.equal(result.success, true);
  assert.equal(result.meta.total, 1500);
  assert.equal(result.meta.nextCursor, 'EIeI8Vf');
  assert.equal(result.data.length, 1);
  assert.equal(result.data[0].id, 'EIeI8Vf');
  assert.deepEqual(result.data[0].targetMuscles, ['pectorals']);
  assert.deepEqual(result.data[0].secondaryMuscles, ['triceps', 'deltoids']);
});

test('rejects malformed records and non-HTTPS media URLs', () => {
  const result = Core.normalizeResponse({ data: [
    { exerciseId: 'bad', name: 'Unsafe', gifUrl: 'javascript:alert(1)' },
    { exerciseId: 'missing-name' },
    { id: 'valid', name: 'Safe exercise', gifUrl: 'http://example.com/demo.gif' }
  ] });
  assert.equal(result.data.length, 2);
  assert.equal(result.data[0].gifUrl, '');
  assert.equal(result.data[1].gifUrl, '');
});

test('maps the supplied RepDB sample animation names without mutating exercise data', () => {
  assert.match(Core.repDBAnimationForName('Biceps Curl'), /bicep-curl\.webp$/);
  assert.match(Core.repDBAnimationForName('Front Squat'), /front-squat\.webp$/);
  assert.match(Core.repDBAnimationForName('Mountain Climbers'), /mountain-climbers\.webp$/);
  assert.match(Core.repDBAnimationForName('Pull-ups'), /pull-up\.webp$/);
  assert.equal(Core.repDBAnimationForName('Unmapped movement'), '');
});
