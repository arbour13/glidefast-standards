#!/usr/bin/env node
/* Reads a theme's own values, for writing its rules before a review. It only reads files.

   node theme-values.js <variables file> [a file or folder that sets the modes] [--only=<words a name must start with>]

   It prints each variable with its final value, every reference followed, and its value in each mode where that
   differs. Variables are found as $name: value, and a mode's values as --name: value inside a [data-theme=...] or
   :root block. A value that needs Sass to work out is printed as it is written. */
'use strict';

const fs = require('fs');
const path = require('path');

const files = process.argv.slice(2).filter(function (word) { return !word.startsWith('--'); });
const only = (process.argv.find(function (word) { return word.startsWith('--only='); }) || '--only=').slice(7).split(',').filter(Boolean);

function read(file) {
  return fs.readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

function variablesIn(text) {
  const found = new Map();

  for (const match of text.matchAll(/^\$([\w-]+):\s*([^;]+);/gm)) {
    const isDefault = /!default\s*$/.test(match[2]);

    // A later default never replaces a value already set. A later plain value does.
    if (!isDefault || !found.has(match[1])) {
      found.set(match[1], match[2].replace(/\s*!default\s*$/, '').replace(/\s+/g, ' ').trim());
    }
  }

  return found;
}

function modesIn(text) {
  const modes = new Map();

  for (const match of text.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    const names = Array.from(match[1].matchAll(/\[data-(?:theme|mode|color-scheme)\s*=\s*['"]?([\w-]+)/g)).map(function (name) { return name[1]; });
    const values = Array.from(match[2].matchAll(/--([\w-]+):\s*([^;]+);/g));

    if (values.length === 0 || (names.length === 0 && !/:root/.test(match[1]))) {
      continue;
    }
    (names.length > 0 ? names : ['root']).forEach(function (name) {
      const values_ = modes.get(name) || new Map();

      values.forEach(function (value) { values_.set(value[1], value[2].replace(/\s+/g, ' ').trim()); });
      modes.set(name, values_);
    });
  }

  return modes;
}

function resolve(value, variables, depth) {
  if (depth > 30) {
    return value;
  }

  const next = value
    .replace(/var\(--[\w-]+,\s*(\$[\w-]+)\)/g, '$1')
    .replace(/\$([\w-]+)/g, function (whole, name) { return variables.has(name) ? variables.get(name) : whole; })
    .replace(/rgba\(\s*#([0-9a-f]{6})\s*,\s*([\d.]+)\s*\)/gi, function (whole, hex, alpha) {
      return 'rgba(' + [0, 2, 4].map(function (at) { return parseInt(hex.slice(at, at + 2), 16); }).join(', ') + ', ' + alpha + ')';
    });

  return next === value ? value : resolve(next, variables, depth + 1);
}

if (files.length === 0) {
  console.error('Name the theme\'s variables file.');
  process.exit(1);
}

const variables = variablesIn(read(files[0]));
const modeFiles = files.slice(1).flatMap(function (file) {
  return fs.statSync(file).isDirectory()
    ? fs.readdirSync(file).map(function (name) { return path.join(file, name); })
    : [file];
});
const modes = new Map();

modeFiles.forEach(function (file) {
  modesIn(read(file)).forEach(function (values, mode) {
    modes.set(mode, new Map([...(modes.get(mode) || []), ...values]));
  });
});

const names = new Set([...variables.keys(), ...Array.from(modes.values()).flatMap(function (values) { return Array.from(values.keys()); })]);

names.forEach(function (name) {
  if (only.length > 0 && !only.some(function (word) { return name.startsWith(word); })) {
    return;
  }

  const base = variables.has(name) ? resolve('$' + name, variables, 0) : '';
  const inModes = Array.from(modes.entries()).filter(function (entry) {
    return entry[1].has(name) && entry[1].get(name) !== base;
  }).map(function (entry) {
    return entry[0] + ': ' + entry[1].get(name);
  });

  console.log(name + ' = ' + [base].concat(inModes).filter(Boolean).join(' | '));
});
