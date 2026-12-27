'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('RepDB animation library contains the full 30-exercise preview index', () => {
  const data = fs.readFileSync('js/repdb-animation-data.js', 'utf8');
  const ui = fs.readFileSync('js/repdb-animation-library.js', 'utf8');
  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.match(data, /ab-wheel-rollout/);
  assert.match(data, /thruster/);
  assert.equal((data.match(/\['[a-z0-9-]+','[^']+'/g) || []).length, 30);
  assert.match(data, /CC BY-NC 4\.0/);
  assert.match(ui, /https:\/\/repdb\.co\/preview\//);
  assert.match(ui, /female\/images\/animations/);
  assert.match(ui, /loading="lazy"/);
  assert.match(ui, /RepDB Animations/);
  assert.ok(html.indexOf('js/repdb-animation-data.js') < html.indexOf('js/repdb-animation-library.js'));
  assert.ok(html.indexOf('js/repdb-animation-library.js') < html.indexOf('js/exercisedb-integration.js'));
  assert.match(sw, /repdb-animation-data\.js/);
  assert.match(sw, /repdb-animation-library\.js/);
  assert.match(sw, /repdb-animation-library\.css/);
});

test('RepDB tab keeps only the selected exercise image active and supports both characters', () => {
  const ui = fs.readFileSync('js/repdb-animation-library.js', 'utf8');
  assert.match(ui, /function detailMarkup/);
  assert.match(ui, /data-repdb-action="gender"/);
  assert.match(ui, /state\.gender === 'female'/);
  assert.match(ui, /function getFiltered/);
  assert.match(ui, /data-repdb-action="select"/);
});
