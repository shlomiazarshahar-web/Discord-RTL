'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { _test } = require('../src/rtl-main.js');

test('version compare', () => {
    assert.ok(_test.isNewer('app-1.0.9219', 'app-1.0.9218'));
    assert.ok(_test.isNewer('app-1.1.0', 'app-1.0.9999'));
    assert.ok(!_test.isNewer('app-1.0.9218', 'app-1.0.9218'));
});
test('only Discord pages get injected', () => {
    assert.ok(_test.isDiscordPage('https://discord.com/app'));
    assert.ok(_test.isDiscordPage('https://ptb.discord.com/channels/@me'));
    assert.ok(!_test.isDiscordPage('file:///C:/splash/index.html'));
    assert.ok(!_test.isDiscordPage('https://evil.com/discord.com/'));
});
