// Browser check of the injected payload against a mock Discord DOM.
//   node test/renderer.check.js   (needs Playwright + Chromium)
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const src = (f) => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');

const html = `<!doctype html><html><head><meta charset="utf-8"></head><body style="width:800px">
<ol>
 <li><div id="message-content-1" class="markup__75297 messageContent__21e69">Hello everyone</div></li>
 <li><div id="message-content-2" class="markup__75297 messageContent__21e69">שלום לכולם, מה נשמע?</div></li>
 <li><div id="message-content-3" class="markup__75297 messageContent__21e69"><span class="mention_abc">@JohnSmithTheGreat</span> מה קורה איתך היום</div></li>
 <li><div id="message-content-4" class="markup__75297 messageContent__21e69">I said שלום to everybody</div></li>
 <li><div id="message-content-5" class="markup__75297 messageContent__21e69">תסתכל: <a href="#">https://example.com/a/very/long/english/url</a></div></li>
 <li><div id="message-content-6" class="markup__75297 messageContent__21e69">קוד: <pre><code>const x = 1;</code></pre></div></li>
</ol>
<div role="textbox" contenteditable="true" data-slate-editor="true" class="markup__75297 editor__1b31f" style="width:600px">
  <div data-slate-node="element" id="line-he"><span data-slate-string="true">שלום מה נשמע</span></div>
  <div data-slate-node="element" id="line-en"><span data-slate-string="true">hello there</span></div>
</div>
</body></html>`;

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage();
    await page.setContent(html);
    await page.addStyleTag({ content: src('rtl.css') });
    const js = '(function(){\n' + src('rtl-core.js') + '\n' + src('rtl-renderer.js') + '\n})();';
    await page.evaluate(js.replace('__VERSION__', 'test'));
    await page.waitForTimeout(100);

    // dynamic: a new message arrives, and an edit removes the Hebrew
    await page.evaluate(() => {
        const li = document.createElement('li');
        li.innerHTML = '<div id="message-content-7" class="markup__75297">הודעה חדשה שהגיעה</div>';
        document.querySelector('ol').appendChild(li);
        document.getElementById('message-content-2').firstChild.nodeValue = 'edited to english';
    });
    await page.waitForTimeout(100);

    const r = await page.evaluate(() => {
        const d = (id) => document.getElementById(id).getAttribute('dir');
        const align = (id) => {
            const el = document.getElementById(id);
            const range = document.createRange(); range.selectNodeContents(el);
            const t = range.getBoundingClientRect(), b = el.getBoundingClientRect();
            return (t.right > b.right - 2) ? 'right' : (t.left < b.left + 2 ? 'left' : 'middle');
        };
        return {
            m1: d('message-content-1'), m2: d('message-content-2'), m3: d('message-content-3'),
            m4: d('message-content-4'), m5: d('message-content-5'), m6: d('message-content-6'),
            m7: d('message-content-7'),
            preDir: getComputedStyle(document.querySelector('#message-content-6 pre')).direction,
            composerTouched: document.querySelector('[data-slate-editor]').hasAttribute('dir'),
            lineHe: align('line-he'), lineEn: align('line-en'),
        };
    });
    const expected = { m1: null, m2: null, m3: 'rtl', m4: 'ltr', m5: 'rtl', m6: 'rtl', m7: 'rtl',
        preDir: 'ltr', composerTouched: false, lineHe: 'right', lineEn: 'left' };
    let fail = 0;
    for (const k of Object.keys(expected)) {
        const ok = r[k] === expected[k];
        if (!ok) fail++;
        console.log((ok ? 'ok   ' : 'FAIL ') + k + ' = ' + r[k] + (ok ? '' : ' (expected ' + expected[k] + ')'));
    }
    await page.screenshot({ path: process.env.SHOT || '/tmp/rtl-check.png' });
    await browser.close();
    process.exit(fail ? 1 : 0);
})();
