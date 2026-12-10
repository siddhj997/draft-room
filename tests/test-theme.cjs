'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../docs/theme.js'), 'utf8');
const html = fs.readFileSync(require.resolve('../docs/index.html'), 'utf8');
const css = fs.readFileSync(require.resolve('../docs/theme.css'), 'utf8');

function load(initial, blocked = false) {
  const storage = new Map(initial == null ? [] : [['draft-room-theme', initial]]);
  const root = {dataset: {}};
  const meta = {content: '', setAttribute(k, v) { this[k] = v; }};
  const buttons = ['light', 'dark'].map(theme => ({
    dataset: {themeChoice: theme},
    setAttribute(k, v) { this[k] = v; },
    addEventListener(k, f) { this[k] = f; }
  }));
  const control = {hidden: true, querySelectorAll: () => buttons};
  let ready = false, start;
  const document = {
    documentElement: root,
    querySelector: () => meta,
    querySelectorAll: () => ready ? buttons : [],
    getElementById: () => control,
    addEventListener: (name, f) => { assert.equal(name, 'DOMContentLoaded'); start = f; }
  };
  const localStorage = {
    getItem: k => { if (blocked) throw Error('blocked'); return storage.get(k); },
    setItem: (k, v) => { if (blocked) throw Error('blocked'); storage.set(k, v); }
  };
  // Intentionally no game state, networking, or app rendering APIs in the context.
  vm.runInNewContext(source, {document, localStorage});
  const beforeReady = root.dataset.theme;
  ready = true;
  start();
  return {root, meta, buttons, control, storage, beforeReady};
}

for (const [pref, expected] of [[null,'light'],['light','light'],['dark','dark'],['invalid','light']]) {
  const ui = load(pref);
  assert.equal(ui.beforeReady, expected);
  assert.equal(ui.control.hidden, false);
  assert.equal(ui.buttons[0]['aria-pressed'], String(expected === 'light'));
  assert.equal(ui.buttons[1]['aria-pressed'], String(expected === 'dark'));
  ui.buttons[1].click();
  assert.equal(ui.root.dataset.theme, 'dark');
  assert.equal(ui.meta.content, '#1b201d');
  assert.equal(ui.buttons[0]['aria-pressed'], 'false');
  assert.equal(ui.buttons[1]['aria-pressed'], 'true');
  assert.equal(ui.storage.get('draft-room-theme'), 'dark');
  assert.equal(load(ui.storage.get('draft-room-theme')).beforeReady, 'dark');
  ui.buttons[0].click();
  assert.equal(ui.root.dataset.theme, 'light');
  assert.equal(ui.meta.content, '#f3efe5');
  assert.equal(ui.storage.get('draft-room-theme'), 'light');
}
const privateMode = load('dark', true);
assert.equal(privateMode.beforeReady, 'light');
privateMode.buttons[1].click();
assert.equal(privateMode.root.dataset.theme, 'dark');
privateMode.buttons[0].click();
assert.equal(privateMode.root.dataset.theme, 'light');

assert.match(html, /<script src="\.\/theme\.js\?v=\d+"><\/script><link rel="stylesheet" href="\.\/style\.css/);
assert.match(html, /expansion\.css\?v=\d+"><link rel="stylesheet" href="\.\/theme\.css\?v=\d+">/);
assert(html.indexOf('id="theme-control"') < html.indexOf('id="app"'));
assert.match(html, /data-theme-choice="light"/);
assert.match(html, /data-theme-choice="dark"/);
assert.match(css, /:root\[data-theme="dark"\]/);
assert.match(css, /color-scheme: dark/);
console.log('PASS: default light, pre-paint saved theme, independent local persistence, both toggle directions, storage failure, accessible pressed states and static header');
