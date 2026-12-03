// rtl-main.js -- runs in Discord's main (Electron) process, loaded by the loader.
// Lives in %APPDATA%\DiscordRTL, so it survives Discord updates.
//
// 1. Injects rtl.css + the RTL script into every Discord window on load.
// 2. Re-applies the loader to a freshly downloaded Discord version, the moment
//    Discord's updater finishes (so the patch is already there after restart).
'use strict';
const path = require('path');
const fs = require('fs');

const MARKER = 'DISCORD_RTL_PATCH';

function readPayload(dir) {
    const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
    let version = 'dev';
    try { version = read('version.txt').trim(); } catch (e) { }
    const js = '(function(){\n' + read('rtl-core.js') + '\n' + read('rtl-renderer.js') + '\n})();';
    return { css: read('rtl.css'), js: js.replace('__VERSION__', version) };
}

function isDiscordPage(url) {
    return /^https:\/\/([a-z]+\.)?discord(app)?\.com\//i.test(url || '');
}

function hookWindow(win, ctx) {
    const wc = win && win.webContents;
    if (!wc) return;
    wc.on('dom-ready', () => {
        if (!isDiscordPage(wc.getURL())) return; // skip splash / non-Discord pages
        try {
            const p = readPayload(ctx.payloadDir);
            wc.insertCSS(p.css).catch(() => { });
            wc.executeJavaScript(p.js).catch((e) => console.error('[Discord RTL] inject failed', e));
        } catch (e) {
            console.error('[Discord RTL] could not read payload', e);
        }
    });
}

// ---- keep the patch across Discord host updates ---------------------------
function parseVer(name) {
    return name.replace(/^app-/, '').split('.').map((n) => parseInt(n, 10) || 0);
}
function isNewer(a, b) {
    const x = parseVer(a), y = parseVer(b);
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
        if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
    }
    return false;
}

function repatchLatest(ctx) {
    try {
        const ofs = require('original-fs'); // plain fs: treats .asar as a file
        const currentDir = path.dirname(process.execPath);
        const current = path.basename(currentDir);
        const root = path.dirname(currentDir);
        let latest = current;
        for (const name of ofs.readdirSync(root)) {
            if (/^app-[\d.]+$/.test(name) && isNewer(name, latest)) latest = name;
        }
        if (latest === current) return;

        const res = path.join(root, latest, 'resources');
        const appAsar = path.join(res, 'app.asar');
        const original = path.join(res, ctx.originalAsarName);
        const appDir = path.join(res, 'app');
        if (!ofs.existsSync(appAsar)) return;            // not ready / already patched
        if (ofs.existsSync(appDir)) return;               // another mod owns app\ -- don't fight it
        if (ofs.existsSync(original)) ofs.unlinkSync(original);

        ofs.renameSync(appAsar, original);
        ofs.mkdirSync(appDir);
        for (const f of ['index.js', 'package.json']) {
            ofs.copyFileSync(path.join(ctx.loaderDir, f), path.join(appDir, f));
        }
        console.log('[Discord RTL] Re-applied patch to ' + latest);
    } catch (e) {
        console.error('[Discord RTL] Could not re-apply after update', e);
    }
}

module.exports = function init(ctx) {
    const { app } = require('electron');
    app.on('browser-window-created', (_e, win) => hookWindow(win, ctx));

    if (process.platform === 'win32') {
        // Discord's updater emits "host-updated" after downloading a new version.
        const EventEmitter = require('events');
        const origEmit = EventEmitter.prototype.emit;
        EventEmitter.prototype.emit = function (name) {
            if (name === 'host-updated') repatchLatest(ctx);
            return origEmit.apply(this, arguments);
        };
        // The updater restarts Discord via app.quit(); patch the new version first.
        app.on('before-quit', () => repatchLatest(ctx));
    }
};
module.exports.MARKER = MARKER;
module.exports._test = { isNewer, isDiscordPage };
