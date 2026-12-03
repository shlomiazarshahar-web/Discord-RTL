// Discord RTL Patch loader (DISCORD_RTL_PATCH). Installed as resources\app\index.js.
// Electron loads resources\app\ when resources\app.asar is absent, so this file
// runs first, loads the RTL patch from %APPDATA%\DiscordRTL, then hands off to
// Discord's real app, which was renamed to discord-rtl-original.asar.
// If anything about the patch fails, Discord still starts normally.
'use strict';
const path = require('path');
const electron = require('electron');

const ORIGINAL_ASAR = 'discord-rtl-original.asar';
const asarPath = path.join(__dirname, '..', ORIGINAL_ASAR);

try {
    const payloadDir = path.join(process.env.APPDATA || electron.app.getPath('appData'), 'DiscordRTL');
    require(path.join(payloadDir, 'rtl-main.js'))({
        asarPath: asarPath,
        originalAsarName: ORIGINAL_ASAR,
        loaderDir: __dirname,
        payloadDir: payloadDir
    });
} catch (err) {
    console.error('[Discord RTL] Failed to load; starting Discord without it.', err);
}

// Hand off to Discord's real entry point.
const pkg = require(path.join(asarPath, 'package.json'));
require.main.filename = path.join(asarPath, pkg.main);
try { electron.app.setAppPath(asarPath); } catch (e) { /* older Electron */ }
require(require.main.filename);
