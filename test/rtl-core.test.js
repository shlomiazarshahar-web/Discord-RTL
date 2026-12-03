'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { detectDir, hasRtl } = require('../src/rtl-core.js');

test('pure English stays LTR', () => assert.strictEqual(detectDir('Hello world'), 'ltr'));
test('Hebrew is RTL', () => assert.strictEqual(detectDir('שלום לכולם'), 'rtl'));
test('Arabic is RTL', () => assert.strictEqual(detectDir('مرحبا بالجميع'), 'rtl'));
test('Hebrew starting with English word but mostly Hebrew is RTL', () =>
    assert.strictEqual(detectDir('Discord זה הכי טוב שיש בעולם'), 'rtl'));
test('English with one Hebrew word stays LTR', () =>
    assert.strictEqual(detectDir('I said שלום to everyone here'), 'ltr'));
test('no letters -> null', () => assert.strictEqual(detectDir('123 :) !!!'), null));
test('hasRtl', () => { assert.ok(hasRtl('abc א')); assert.ok(!hasRtl('abc')); });
