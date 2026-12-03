'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/analytics.js');

const { analyze } = globalThis.FORMAAnalytics;

const sessions = [
  {
    id: 'gym-1', date: '2026-12-02', location: 'Gym', durationMinutes: 60,
    exercises: [
      { name: 'Bench Press', muscle: 'Chest', measurement: 'reps', sets: [
        { weight: 40, reps: 10 }, { weight: 40, reps: 8 }, { weight: '', reps: '' }
      ] },
      { name: 'Running', muscle: 'Cardio', measurement: 'distance', sets: [
        { value: 3.2 }, { value: '' }
      ] },
      { name: 'Skipped movement', muscle: 'Legs', measurement: 'reps', status: 'skipped', sets: [
        { weight: 100, reps: 10 }
      ] }
    ]
  },
  {
    id: 'home-1', date: '2026-11-28', location: 'Home', durationMinutes: 30,
    exercises: [
      { name: 'Push-up', muscle: 'Chest', measurement: 'reps', sets: [{ weight: '', reps: 15 }] }
    ]
  },
  {
    id: 'old-1', date: '2026-08-01', location: 'Outdoor', durationMinutes: 25,
    exercises: [{ name: 'Cycling', muscle: 'Cardio', measurement: 'minutes', sets: [{ value: 20 }] }]
  }
];

test('aggregates saved sessions and completed work without counting skipped or blank sets', () => {
  const result = analyze(sessions, {
    range: 'custom', startDate: '2026-11-01', endDate: '2026-12-04',
    location: 'All', today: '2026-12-04'
  });

  assert.equal(result.workouts, 2);
  assert.equal(result.minutes, 90);
  assert.equal(result.sets, 4);
  assert.equal(result.reps, 33);
  assert.equal(result.volumeKg, 720);
  assert.equal(result.uniqueExercises, 3);
  assert.equal(result.activeDays, 2);
  assert.equal(result.distanceKm, 3.2);
  assert.equal(result.byLocation.find(item => item.location === 'Gym').workouts, 1);
  assert.equal(result.byLocation.find(item => item.location === 'Home').workouts, 1);
  assert.equal(result.byLocation.find(item => item.location === 'Home').sets, 1);
  assert.equal(result.byLocation.find(item => item.location === 'Home').volumeKg, 0);
});

test('filters sessions by location and date range', () => {
  const result = analyze(sessions, {
    range: 'custom', startDate: '2026-11-20', endDate: '2026-12-04',
    location: 'Gym', today: '2026-12-04'
  });

  assert.equal(result.workouts, 1);
  assert.equal(result.sets, 3);
  assert.equal(result.reps, 18);
  assert.equal(result.volumeKg, 720);
});

test('returns an invalid range instead of silently changing reversed custom dates', () => {
  const result = analyze(sessions, {
    range: 'custom', startDate: '2026-12-04', endDate: '2026-11-01',
    today: '2026-12-04'
  });

  assert.equal(result.validRange, false);
  assert.equal(result.workouts, 0);
});

test('supports overnight sessions when durationMinutes is absent', () => {
  const result = analyze([{
    date: '2026-12-01', startTime: '23:30', endTime: '00:15', location: 'Outdoor',
    exercises: []
  }], {
    range: 'custom', startDate: '2026-12-01', endDate: '2026-12-01',
    location: 'All', today: '2026-12-04'
  });

  assert.equal(result.minutes, 45);
});
