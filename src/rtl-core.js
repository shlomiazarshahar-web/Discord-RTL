// rtl-core.js -- pure, DOM-free direction detection.
// Loaded in Discord's renderer (concatenated before rtl-renderer.js) and
// required directly by test/rtl-core.test.js. Keep it DOM-free.
'use strict';

var RTL_RANGES = [
    [0x0590, 0x05FF], // Hebrew
    [0x0600, 0x06FF], // Arabic
    [0x0700, 0x074F], // Syriac
    [0x0750, 0x077F], // Arabic Supplement
    [0x0780, 0x07BF], // Thaana
    [0x07C0, 0x07FF], // NKo
    [0x0800, 0x08FF], // Samaritan, Mandaic, Syriac Sup., Arabic Ext-A/B
    [0x200F, 0x200F], // RLM
    [0x202B, 0x202B], // RLE
    [0x202E, 0x202E], // RLO
    [0x2067, 0x2067], // RLI
    [0xFB1D, 0xFB4F], // Hebrew presentation forms
    [0xFB50, 0xFDFF], // Arabic presentation forms-A
    [0xFE70, 0xFEFF], // Arabic presentation forms-B
    [0x10800, 0x10FFF], // historic RTL scripts
    [0x1E800, 0x1EEFF]  // Mende Kikakui, Adlam, Arabic math
];

function isRtlCp(cp) {
    for (var i = 0; i < RTL_RANGES.length; i++) {
        if (cp >= RTL_RANGES[i][0] && cp <= RTL_RANGES[i][1]) return true;
    }
    return false;
}

// Strong LTR: Latin letters (basic + Latin-1/Extended), Greek, Cyrillic.
function isLtrCp(cp) {
    return (cp >= 0x41 && cp <= 0x5A) || (cp >= 0x61 && cp <= 0x7A) ||
        (cp >= 0xC0 && cp <= 0x24F && cp !== 0xD7 && cp !== 0xF7) ||
        (cp >= 0x370 && cp <= 0x52F);
}

// Counts strong characters and records the first strong direction.
function analyze(text) {
    var res = { rtl: 0, ltr: 0, first: null };
    if (!text) return res;
    for (var i = 0; i < text.length;) {
        var cp = text.codePointAt(i);
        if (isRtlCp(cp)) { res.rtl++; if (!res.first) res.first = 'rtl'; }
        else if (isLtrCp(cp)) { res.ltr++; if (!res.first) res.first = 'ltr'; }
        i += cp > 0xFFFF ? 2 : 1;
    }
    return res;
}

// Direction for a block of text:
//   'rtl'  -> text starts with an RTL letter, or most letters are RTL
//             ("Hey, מה שלומך היום?" is RTL; "I said שלום to him" stays LTR)
//   'ltr'  -> text has letters but none (or a minority) are RTL
//   null   -> no strong letters at all (emoji, numbers, links-only)
function detectDir(text) {
    var a = analyze(text);
    if (!a.first) return null;
    if (a.rtl === 0) return 'ltr';
    if (a.first === 'rtl') return 'rtl';
    return a.rtl > a.ltr ? 'rtl' : 'ltr';
}

function hasRtl(text) { return analyze(text).rtl > 0; }

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { isRtlCp: isRtlCp, isLtrCp: isLtrCp, analyze: analyze, detectDir: detectDir, hasRtl: hasRtl };
}
