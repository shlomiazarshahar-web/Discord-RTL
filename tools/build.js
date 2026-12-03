// Builds DiscordRTL.ps1 (single self-contained file) from src/.
//   node tools/build.js
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const src = (f) => path.join(root, 'src', f);
const version = require(path.join(root, 'package.json')).version;

const files = {
    'rtl-main.js': fs.readFileSync(src('rtl-main.js')),
    'rtl-core.js': fs.readFileSync(src('rtl-core.js')),
    'rtl-renderer.js': fs.readFileSync(src('rtl-renderer.js')),
    'rtl.css': fs.readFileSync(src('rtl.css')),
    'loader-index.js': fs.readFileSync(src('loader-index.js')),
    'loader-package.json': Buffer.from(JSON.stringify({ name: 'discord', main: './index.js' }) + '\n')
};

const embedded = Object.entries(files)
    .map(([name, buf]) => `    '${name}' = '${buf.toString('base64')}'`)
    .join('\n');

let out = fs.readFileSync(src('DiscordRTL.template.ps1'), 'utf8')
    .replace('__VERSION__', version)
    .replace('__EMBEDDED__', embedded);

if (/[^\x00-\x7F]/.test(out)) throw new Error('DiscordRTL.ps1 must stay ASCII-only (PowerShell 5.1)');
out = out.replace(/\r?\n/g, '\r\n'); // CRLF for Windows
fs.writeFileSync(path.join(root, 'DiscordRTL.ps1'), out);
console.log('Built DiscordRTL.ps1 v' + version + ' (' + out.length + ' bytes)');
