// ── MARKUP BUILDER ───────────────────────────────────────────────────────────────────────────────
/* The page's drawing code writes each equation, line and picture as markup text. mk() turns that text into DOM nodes itself
   (the page never hands markup text to the browser parser): only the tags and attributes listed here are accepted, text becomes text nodes, and
   anything else stops with an error, so nothing in the text can add a script, an event handler or a link. No text typed
   by the student ever reaches mk(): the answer boxes are only read, as numbers, and the choice lists as one of their listed options.
   C4b: the lists below also hold the choice lists of Your turn (select, option, value) and the clip paths of the pictures
   (clipPath, clip-path, which only point at a clip path inside the same picture). */
const SVG_NS = 'http://www.w3.org/2000/svg';
const HTML_TAGS = new Set(['b', 'br', 'button', 'div', 'h2', 'i', 'input', 'option', 'p', 'select', 'small', 'span', 'sub', 'sup']);
const SVG_TAGS = new Set(['svg', 'g', 'text', 'tspan', 'line', 'circle', 'path', 'rect', 'clipPath']);
const VOID_TAGS = new Set(['br', 'input']);
const ATTRS = new Set(['aria-hidden', 'aria-label', 'aria-live', 'aria-pressed', 'autocomplete', 'class', 'clip-path', 'cx', 'cy', 'd', 'data-a', 'data-k', 'data-n', 'data-w',
  'dy', 'fill', 'font-family', 'font-size', 'font-style', 'font-weight', 'height', 'hidden', 'id', 'inputmode', 'opacity', 'r',
  'role', 'rx', 'stroke', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'stroke-width', 'text-anchor', 'transform', 'value', 'viewBox',
  'width', 'x', 'x1', 'x2', 'xmlns', 'y', 'y1', 'y2']);
const ENTITIES = { ensp: '\u2002', gt: '>', lt: '<' };   // the only character references the page writes
const TOKEN_RE = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:\s+[a-zA-Z][-a-zA-Z0-9]*(?:="[^"]*")?)*)\s*(\/?)>|([^<]+)/g;
const ATTR_RE = /([a-zA-Z][-a-zA-Z0-9]*)(?:="([^"]*)")?/g;

/** Text with the few character references the page writes (&ensp; and friends) turned into characters. */
function unref(s) {
  return s.replace(/&(#?\w+);/g, function (m, e) {
    if (!(e in ENTITIES)) throw new Error('mk: unknown character reference ' + m);
    return ENTITIES[e];
  });
}

/** Replace el's children with the nodes the markup text html describes (whitelisted tags and attributes only). */
function mk(el, html) {
  const frag = document.createDocumentFragment(), stack = [frag];
  let pos = 0;
  TOKEN_RE.lastIndex = 0;
  for (let m = TOKEN_RE.exec(html); m; m = TOKEN_RE.exec(html)) {
    if (m.index !== pos) throw new Error('mk: unreadable markup near ' + html.slice(pos, pos + 40));
    pos = TOKEN_RE.lastIndex;
    const top = stack[stack.length - 1];
    if (m[5] !== undefined) { top.appendChild(document.createTextNode(unref(m[5]))); continue; }
    const tag = m[2];
    if (m[1]) {                                    // a closing tag must close the element that is open
      if (stack.length < 2 || top.localName !== tag) throw new Error('mk: </' + tag + '> does not match');
      stack.pop();
      continue;
    }
    const inSvg = tag === 'svg' || (top.namespaceURI === SVG_NS);
    if (inSvg ? !SVG_TAGS.has(tag) : !HTML_TAGS.has(tag)) throw new Error('mk: tag <' + tag + '> is not allowed');
    const node = inSvg ? document.createElementNS(SVG_NS, tag) : document.createElement(tag);
    ATTR_RE.lastIndex = 0;
    for (let a = ATTR_RE.exec(m[3]); a; a = ATTR_RE.exec(m[3])) {
      if (!ATTRS.has(a[1])) throw new Error('mk: attribute ' + a[1] + ' is not allowed');
      if (a[1] === 'clip-path' && !/^url\(#[\w-]+\)$/.test(a[2] || '')) throw new Error('mk: clip-path must name a clip path of the picture');
      node.setAttribute(a[1], a[2] === undefined ? '' : unref(a[2]));
    }
    top.appendChild(node);
    if (!m[4] && !VOID_TAGS.has(tag)) stack.push(node);
  }
  if (pos !== html.length || stack.length !== 1) throw new Error('mk: markup is not closed');
  el.replaceChildren(frag);
}
// ── END MARKUP BUILDER ───────────────────────────────────────────────────────────────────────────

// ── ONE VOICE ────────────────────────────────────────────────────────────────────────────────────
/* The Lecture speaks through this one audio element, one recorded clip per sentence, so only one sentence is ever heard. */
const VOICE = new Audio();
let voiceOwner = null;                             // the part whose clip is playing: { yield() } stops it

/** Play the clip src for owner: onStart when the sound begins, onEnd when it ends, onFail if it cannot play. */
function sayClip(src, owner, onStart, onEnd, onFail) {
  if (voiceOwner && voiceOwner !== owner) voiceOwner.yield();
  voiceOwner = owner;
  VOICE.pause();
  VOICE.onplaying = onStart;
  VOICE.onended = onEnd;
  VOICE.onerror = onFail;
  VOICE.src = src;
  const p = VOICE.play();
  if (p) p.catch(onFail);
}

/** Stop the clip if owner is the part speaking. */
function hushClip(owner) {
  if (voiceOwner !== owner) return;
  VOICE.onplaying = VOICE.onended = VOICE.onerror = null;
  VOICE.pause();
  voiceOwner = null;
}
// ── END ONE VOICE ────────────────────────────────────────────────────────────────────────────────

// ── THEME ────────────────────────────────────────────────────────────────────────────────────────
/* Light view first. The Dark view switch is the page's own; the choice is kept under the key every ECE 2003 lecture shares,
   so a student who chose the dark view in another lecture finds it here too. */
const THEME_KEY = 'ece2003-theme';                 // localStorage: "light" or "dark"
try { if (localStorage.getItem(THEME_KEY) === 'dark') document.documentElement.dataset.theme = 'dark'; } catch (e) { /* storage blocked: light view */ }

/** Keep the theme the student chose (the page calls this when the switch is pressed). */
function keepTheme(t) { try { localStorage.setItem(THEME_KEY, t); } catch (e) { /* storage blocked: the choice lasts for this visit */ } }
// ── END THEME ────────────────────────────────────────────────────────────────────────────────────
