/* Lists every color, size, space, corner, shadow, and duration an app types itself instead of reading from tokens.css,
   and says when the company header, the logo, or an up-to-date copy of our styles is missing. It reads files and
   changes none.

     node check-design.js <app folder or file> [more folders or files]

   It exits with 1 when it finds something, so a build can stop on it. A value that has to be typed, such as a color the
   person picks, is left out when its line, or the line before it, has a comment with "design-ok:" and the reason.
   A stylesheet built from another, such as app.css from app.scss, is skipped and named at the end. */
'use strict';

const fs = require('fs');
const path = require('path');

const SKIPPED_FOLDERS = ['node_modules', 'dist', 'build', 'out', 'coverage', 'vendor', 'venv', '__pycache__', 'target', 'bin', 'obj'];
const OUR_FILES = ['tokens.css', 'components.css', 'check-design.js'];
const STYLE_FILES = ['.css', '.scss', '.sass', '.less', '.styl', '.pcss'];
// Pages, templates, and code from any stack. Each is read the same way.
const MARKUP_FILES = [
  '.html', '.htm', '.xhtml', '.vue', '.svelte', '.astro', '.mdx', '.jsx', '.tsx', '.js', '.mjs', '.cjs', '.ts', '.mts',
  '.php', '.twig', '.erb', '.haml', '.slim', '.rb', '.py', '.jinja', '.jinja2', '.j2', '.hbs', '.handlebars',
  '.mustache', '.ejs', '.pug', '.liquid', '.njk', '.cshtml', '.razor', '.jsp', '.ftl', '.heex', '.templ', '.go',
];

const COLOR = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\((?!\s*(?:from\s|,))[^)]*\)?/i;
const NAMED_COLOR = /(?:^|[\s,(])(?:white|black|red|green|blue|gray|grey|silver|navy|teal|purple|orange|yellow|pink|brown|maroon|olive|lime|aqua|cyan|magenta|indigo|violet|gold|coral|salmon|tomato|crimson|whitesmoke|lightgr[ae]y|darkgr[ae]y|slategr[ae]y)(?=$|[\s,)])/i;
const LENGTH = /(?:^|[\s(,*/+-])(\d*\.?\d+)(?:px|rem|em)\b/g;
const DURATION = /(?:^|[\s(,])\d*\.?\d+m?s\b/;
const EASING = /cubic-bezier\(|(?:^|[\s,])ease(?:-in|-out|-in-out)?(?=$|[\s,])/;

// What each property has to read, by kind. A line of 1px or 2px is a measurement, not a step.
const KINDS = [
  { kind: 'type size', properties: /^font-size$/, isTyped: (value) => hasLength(value, 0) },
  { kind: 'type weight', properties: /^font-weight$/, isTyped: (value) => /\b(?:\d{3}|bold|bolder|lighter)\b/.test(value) },
  { kind: 'font', properties: /^font-family$/, isTyped: (value) => !/var\(|^[$@]|^(?:inherit|initial|unset)$/.test(value) },
  { kind: 'type size', properties: /^font$/, isTyped: (value) => hasLength(value, 0) },
  { kind: 'space', properties: /^(?:padding|margin|gap|row-gap|column-gap)(?:-(?:top|right|bottom|left|inline|block)(?:-(?:start|end))?)?$/, isTyped: (value) => hasLength(value, 2) },
  { kind: 'corner', properties: /^border(?:-(?:top|bottom|start|end)-(?:left|right|start|end))?-radius$/, isTyped: (value) => hasLength(value, 0) || /\d%/.test(value) },
  { kind: 'shadow', properties: /^(?:box-shadow|text-shadow)$/, isTyped: (value) => hasLength(value, 3) },
  { kind: 'motion', properties: /^(?:transition|animation)(?:-duration|-delay|-timing-function)?$/, isTyped: (value) => (DURATION.test(value) && !/(?:^|\s)0m?s$/.test(value)) || EASING.test(value) },
];

// Utility classes that carry a color of their own, and ones with a value in brackets.
const UTILITY_COLOR = /(?<![\w-])(?:bg|text|border|ring|from|via|to|fill|stroke|divide|outline|shadow|accent|placeholder|decoration)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/g;
const UTILITY_VALUE = /(?<![\w-])(?:bg|text|border|p[xytrbl]?|m[xytrbl]?|gap|rounded|shadow|duration|leading|tracking)-\[(?!var\(|--)[^\]]+\]/g;

function hasLength(value, largestAllowed) {
  return [...value.matchAll(LENGTH)].some((match) => Number(match[1]) > largestAllowed);
}

function withoutReads(value) {
  let result = value;
  let before;

  // Take out var(...) from the inside out, so only typed values are left.
  do {
    before = result;
    result = result.replace(/var\([^()]*\)/g, ' ');
  } while (result !== before);

  return result;
}

// Blank a comment but keep its lines, so line numbers hold.
function blank(text) {
  return text.replace(/[^\n]/g, ' ');
}

function withoutComments(text, extension) {
  const plain = text.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/<!--[\s\S]*?-->/g, blank);

  if (extension === '.css') {
    return plain;
  }

  return plain.replace(/(^|[^:'"\\])\/\/[^\n]*/g, (match, start) => start + blank(match.slice(start.length)));
}

function checkDeclaration(property, value) {
  const found = [];
  const typed = withoutReads(value).replace(/url\((?:"[^"]*"|'[^']*'|[^)]*)\)/g, ' ').replace(/!\w+/g, ' ').trim();
  const isColorName = /color|background|border|shadow|fill|stroke|outline|^--|^\$/.test(property) && NAMED_COLOR.test(typed);

  if (COLOR.test(typed) || isColorName) {
    found.push('color');
  }

  KINDS.forEach(({ kind, properties, isTyped }) => {
    if (properties.test(property) && isTyped(kind === 'font' ? value.trim() : typed)) {
      found.push(kind);
    }
  });

  return found;
}

function checkStyles(text, firstLine) {
  const found = [];
  const declaration = /([$\w-]+)\s*:\s*([^;{}]+)(?=[;}]|$)/g;

  [...text.matchAll(declaration)].forEach((match) => {
    const line = firstLine + text.slice(0, match.index).split('\n').length - 1;

    checkDeclaration(match[1].toLowerCase(), match[2]).forEach((kind) => {
      found.push({ line, kind, words: `${match[1]}: ${match[2].replace(/\s+/g, ' ').trim()}` });
    });
  });

  return found;
}

function checkMarkup(text) {
  const found = [];
  const lineAt = (index) => text.slice(0, index).split('\n').length;

  [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].forEach((match) => {
    const start = match.index + match[0].indexOf('>') + 1;

    found.push(...checkStyles(match[1], lineAt(start)));
  });

  [...text.matchAll(/\sstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)].forEach((match) => {
    found.push(...checkStyles(match[1] || match[2] || '', lineAt(match.index + 1)));
  });

  // CSS written in a tagged template: css`...`, styled.button`...`, styled(Button)`...`.
  [...text.matchAll(/\b(?:css|keyframes|createGlobalStyle|injectGlobal|styled(?:\.\w+|\([^)]*\))(?:\.attrs\([^`]*\))?)(?:<[^`>]*>)?`([^`]*)`/g)].forEach((match) => {
    const css = match[1].replace(/\$\{[^}]*\}/g, (part) => blank(part));

    found.push(...checkStyles(css, lineAt(match.index + match[0].indexOf('`') + 1)));
  });

  // Styles written as an object: style={{ fontSize: 14 }}, sx={{ ... }}, :style="{ ... }".
  [...text.matchAll(/(?:\b(?:style|sx|css)=\{\{([\s\S]*?)\}\}|:style="\{([^"]*)\}")/g)].forEach((match) => {
    [...(match[1] || match[2] || '').matchAll(/(\w+)\s*:\s*(?:'([^']*)'|"([^"]*)"|(\d*\.?\d+))/g)].forEach((entry) => {
      const property = entry[1].replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
      const isPlainNumber = entry[4] !== undefined && !/weight|opacity|index|flex|line/.test(property);
      const value = entry[2] || entry[3] || (isPlainNumber ? `${entry[4]}px` : entry[4]) || '';

      checkDeclaration(property, value).forEach((kind) => {
        found.push({ line: lineAt(match.index + match[0].indexOf(entry[0])), kind, words: entry[0].trim() });
      });
    });
  });

  [[UTILITY_COLOR, 'color'], [UTILITY_VALUE, 'typed utility value']].forEach(([pattern, kind]) => {
    [...text.matchAll(pattern)].forEach((match) => {
      found.push({ line: lineAt(match.index), kind, words: match[0] });
    });
  });

  // A color on its own in quotes, as a theme file or a chart's settings has it.
  const colored = new Set(found.filter(({ kind }) => kind === 'color').map(({ line }) => line));

  [...text.matchAll(/(["'])(#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})|(?:rgb|hsl)a?\([\d\s.,%/]+\))\1/gi)].forEach((match) => {
    const line = lineAt(match.index);

    if (!colored.has(line)) {
      found.push({ line, kind: 'color', words: match[2] });
    }
  });

  return found;
}

// The line before counts only when it is a comment by itself, so one excuse never covers two values.
function isExcused(line, before = '') {
  const reason = /design-ok:\s*\S/;

  return reason.test(line) || (reason.test(before) && /^\s*(?:\/[/*]|<!--|\{\/\*|#|\{#|\{\{!|\{\{--|<%--|<%#|@\*|-#|\/)/.test(before));
}

function checkFile(file) {
  const extension = path.extname(file);
  const original = fs.readFileSync(file, 'utf8');
  const lines = original.split('\n');
  const text = withoutComments(original, extension);
  const found = STYLE_FILES.includes(extension) ? checkStyles(text, 1) : checkMarkup(text);

  return found.filter(({ line }) => !isExcused(lines[line - 1], lines[line - 2]));
}

// What every app has to show, and copies of our files that no longer match.
function checkBrand(targets) {
  const files = targets.flatMap((target) => listFiles(target, true));
  const markup = files
    .filter((file) => MARKUP_FILES.includes(path.extname(file)) && !OUR_FILES.includes(path.basename(file)))
    .map((file) => fs.readFileSync(file, 'utf8'))
    .join('\n');
  const found = [
    [/ds-header(?![\w-])/, 'No company header. Copy it from example.html.'],
    [/logo-white\b/, 'No logo in the header. Use logo-white.png.'],
    [/Everforth GlideFast/, 'The logo has no words for screen readers. Its alt is "Everforth GlideFast".'],
    [/Internal use only/i, 'The header does not say "Internal use only".'],
  ].filter(([pattern]) => !pattern.test(markup)).map(([, words]) => words);
  const read = (file) => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').trim();

  ['tokens.css', 'components.css'].forEach((name) => {
    const ours = path.join(__dirname, name);
    const copies = files.filter((file) => path.basename(file) === name);

    if (!copies.length) {
      found.push(`No ${name}. Copy it into the app.`);
    } else if (fs.existsSync(ours) && copies.some((copy) => read(copy) !== read(ours))) {
      found.push(`${name} is changed or out of date. Copy it again.`);
    }
  });

  return found;
}

function listFiles(target, withOurs = false) {
  if (fs.statSync(target).isFile()) {
    return [target];
  }

  return fs.readdirSync(target, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(target, entry.name);

    if (entry.isDirectory()) {
      return entry.name.startsWith('.') || SKIPPED_FOLDERS.includes(entry.name) ? [] : listFiles(full, withOurs);
    }

    const isChecked = [...STYLE_FILES, ...MARKUP_FILES].includes(path.extname(entry.name));
    const isOurs = (!withOurs && OUR_FILES.includes(entry.name)) || /\.min\./.test(entry.name);

    return entry.isFile() && isChecked && !isOurs ? [full] : [];
  });
}

// A stylesheet a build makes, such as app.css from app.scss, or one that names its source map. Its source is checked.
function isBuilt(file, files) {
  const name = path.basename(file, '.css');
  const sources = files.filter((other) => STYLE_FILES.includes(path.extname(other)) && path.extname(other) !== '.css');
  const isSource = (other) => path.basename(other, path.extname(other)) === name;

  if (path.extname(file) !== '.css' || !sources.length) {
    return false;
  }

  return sources.some(isSource) || /\/\*# sourceMappingURL=/.test(fs.readFileSync(file, 'utf8'));
}

function run(targets) {
  if (!targets.length) {
    console.error('Say which folder to check: node check-design.js <app folder>');

    return 2;
  }

  const missing = targets.filter((target) => !fs.existsSync(target));

  if (missing.length) {
    console.error(`Not found: ${missing.join(', ')}`);

    return 2;
  }

  const listed = targets.flatMap((target) => listFiles(target));
  const built = listed.filter((file) => !targets.includes(file) && isBuilt(file, listed));
  const files = listed.filter((file) => !built.includes(file));
  const counts = {};
  let total = 0;

  files.forEach((file) => {
    const found = checkFile(file);

    if (!found.length) {
      return;
    }

    console.log(`\n${path.relative(process.cwd(), file)}`);
    found.sort((a, b) => a.line - b.line).forEach(({ line, kind, words }) => {
      const short = words.length > 100 ? `${words.slice(0, 97)}...` : words;

      console.log(`  ${line}  ${kind}: ${short}`);
      counts[kind] = (counts[kind] || 0) + 1;
      total += 1;
    });
  });

  if (built.length) {
    console.log(`\nSkipped, built from another file: ${built.map((file) => path.relative(process.cwd(), file)).join(', ')}`);
  }

  // A single file can't show whether the whole app has the brand.
  const brand = checkBrand(targets.filter((target) => fs.statSync(target).isDirectory()));
  const isWholeApp = targets.some((target) => fs.statSync(target).isDirectory());

  if (isWholeApp && files.length && brand.length) {
    console.log('\nBrand');
    brand.forEach((words) => console.log(`  ${words}`));
  }

  const isBrandOff = isWholeApp && brand.length > 0;

  if (!total) {
    console.log(`\nChecked ${files.length} files. Every value comes from the tokens.${isWholeApp && !isBrandOff ? ' The brand is in place.' : ''}`);

    if (!files.length) {
      return 2;
    }

    return isBrandOff ? 1 : 0;
  }

  const summary = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([kind, count]) => `${count} ${kind}`).join(', ');

  console.log(`\nChecked ${files.length} files. ${total} typed values: ${summary}.`);

  return 1;
}

process.exitCode = run(process.argv.slice(2));
