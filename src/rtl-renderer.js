// rtl-renderer.js -- DOM layer, injected into Discord's main window.
// rtl-main.js concatenates rtl-core.js + this file into one IIFE, so
// detectDir()/hasRtl() from rtl-core.js are in scope here.
//
// What it does:
//   * Every message (and reply preview, embed, etc.) that contains Hebrew/Arabic
//     gets dir="rtl" (or dir="ltr" when it is mostly English with a Hebrew word).
//     Messages with no RTL letters are never touched, so English stays as-is.
//   * The composer (message box) is handled purely in CSS (rtl.css): each line
//     picks its own direction from its first letter as you type.

if (window.__discordRtlPatch) return;
window.__discordRtlPatch = { version: '__VERSION__' };

var MARK = 'data-discord-rtl';

// Blocks whose direction we decide. Class names in Discord are hashed
// (e.g. "markup__75297"), so match on the stable prefix.
var TARGETS = [
    '[id^="message-content-"]',
    '[class*="markup"]',
    '[class*="repliedTextContent"]',
    '[class*="embedTitle"]',
    '[class*="embedDescription"]',
    '[class*="embedFieldValue"]',
    '[class*="embedAuthorName"]',
    '[class*="threadMessageAccessoryContent"]'
].join(',');

// Never touch the composer (it is also a "markup" element) or code.
var SKIP_ROOT = '[data-slate-editor], [contenteditable="true"], pre, code';

// Inline parts ignored when deciding direction: code, mentions, timestamps,
// the "(edited)" tag, and bare URLs (a Hebrew message with a link stays RTL).
var IGNORE_INLINE = 'pre, code, time, [class*="mention"], [class*="timestamp"], [class*="edited"], [class*="codeBlock"]';

function isUrlLink(el) {
    return el.tagName === 'A' && /^\s*(https?:\/\/|www\.)/i.test(el.textContent || '');
}

function textForDetection(root) {
    var out = '';
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
        acceptNode: function (n) {
            if (n.nodeType === 1) {
                if (n !== root && ((n.matches && n.matches(IGNORE_INLINE)) || isUrlLink(n))) {
                    return NodeFilter.FILTER_REJECT;
                }
                return NodeFilter.FILTER_SKIP;
            }
            return NodeFilter.FILTER_ACCEPT;
        }
    });
    var node;
    while ((node = walker.nextNode())) {
        out += node.nodeValue;
        if (out.length > 4000) break;
    }
    return out;
}

function apply(el) {
    if (!el || el.nodeType !== 1 || !el.isConnected) return;
    if (el.closest(SKIP_ROOT)) return;
    var text = textForDetection(el);
    var dir = hasRtl(text) ? detectDir(text) : null;
    if (dir) {
        if (el.getAttribute('dir') !== dir) el.setAttribute('dir', dir);
        if (el.getAttribute(MARK) !== dir) el.setAttribute(MARK, dir);
    } else if (el.hasAttribute(MARK)) {
        // Text was edited and no longer contains RTL letters: undo our change.
        el.removeAttribute(MARK);
        el.removeAttribute('dir');
    }
}

// ---- batching -------------------------------------------------------------
var pending = new Set();
var scheduled = false;

function flush() {
    scheduled = false;
    var list = Array.from(pending);
    pending.clear();
    for (var i = 0; i < list.length; i++) {
        try { apply(list[i]); } catch (e) { /* never break Discord */ }
    }
}

function queue(el) {
    pending.add(el);
    if (!scheduled) { scheduled = true; requestAnimationFrame(flush); }
}

function scan(node) {
    if (!node || node.nodeType !== 1) return;
    if (node.matches(TARGETS)) queue(node);
    var found = node.querySelectorAll(TARGETS);
    for (var i = 0; i < found.length; i++) queue(found[i]);
    // A change deep inside a message (edit, streamed embed) -> re-check its block.
    var host = node.parentElement && node.parentElement.closest(TARGETS);
    if (host) queue(host);
}

var observer = new MutationObserver(function (mutations) {
    for (var i = 0; i < mutations.length; i++) {
        var m = mutations[i];
        if (m.type === 'characterData') {
            var p = m.target.parentElement;
            var host = p && p.closest(TARGETS);
            if (host) queue(host);
            continue;
        }
        for (var j = 0; j < m.addedNodes.length; j++) {
            var n = m.addedNodes[j];
            if (n.nodeType === 1) scan(n);
            else if (n.nodeType === 3 && n.parentElement) {
                var h = n.parentElement.closest(TARGETS);
                if (h) queue(h);
            }
        }
    }
});

function start() {
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    scan(document.body);
    console.log('[Discord RTL] active, version ' + window.__discordRtlPatch.version);
}

if (document.body) start();
else document.addEventListener('DOMContentLoaded', start, { once: true });
