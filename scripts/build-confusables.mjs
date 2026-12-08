#!/usr/bin/env node
/**
 * Compiles official Unicode UTS #39 confusables.txt into a compact,
 * lazy-loadable browser + Node.js + Web Worker module (docs/data/confusables.js).
 *
 * Source: https://www.unicode.org/Public/security/latest/confusables.txt
 * License: Unicode License v3 (https://www.unicode.org/terms_of_use.html)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const srcPath = path.join(__dirname, 'vendor', 'confusables.txt');
const outPath = path.join(__dirname, '..', 'docs', 'data', 'confusables.js');

if (!fs.existsSync(srcPath)) {
  console.error('Missing scripts/vendor/confusables.txt');
  process.exit(1);
}

const raw = fs.readFileSync(srcPath, 'utf8');
const lines = raw.split(/\r?\n/);

let version = 'unknown';
let date = 'unknown';
const map = Object.create(null);
let entryCount = 0;

for (const line of lines) {
  if (line.startsWith('# Version:')) {
    version = line.slice('# Version:'.length).trim();
    continue;
  }
  if (line.startsWith('# Date:')) {
    date = line.slice('# Date:'.length).trim();
    continue;
  }
  const clean = line.split('#')[0].trim();
  if (!clean) continue;
  const parts = clean.split(';').map(s => s.trim());
  if (parts.length < 2) continue;
  const srcHex = parts[0];
  const tgtHexes = parts[1].split(/\s+/).filter(Boolean);
  if (!/^[0-9A-Fa-f]+$/.test(srcHex) || !tgtHexes.length) continue;
  const srcCp = parseInt(srcHex, 16);
  const srcChar = String.fromCodePoint(srcCp);
  const tgtStr = tgtHexes.map(h => String.fromCodePoint(parseInt(h, 16))).join('');
  if (srcChar !== tgtStr) {
    map[srcChar] = tgtStr;
    entryCount++;
  }
}

const banner = `/*
 * Bidi Scope 3.0 — Official Unicode UTS #39 Confusables Dataset
 * Source: https://www.unicode.org/Public/security/latest/confusables.txt
 * Standard: Unicode Technical Standard #39 (Unicode Security Mechanisms)
 * Version: ${version} | Date: ${date} | Entries: ${entryCount}
 *
 * Copyright © 1991–2026 Unicode, Inc. All rights reserved.
 * Distributed under the Unicode License v3 (https://www.unicode.org/terms_of_use.html).
 * Data files are provided "AS IS", without warranty of any kind.
 */
'use strict';
(function(root){
  var data = Object.freeze({
    standard: 'UTS #39',
    version: ${JSON.stringify(version)},
    date: ${JSON.stringify(date)},
    source: 'https://www.unicode.org/Public/security/latest/confusables.txt',
    license: 'Unicode License v3 (https://www.unicode.org/terms_of_use.html)',
    count: ${entryCount},
    map: Object.freeze(${JSON.stringify(map)})
  });
  if (typeof module === 'object' && module.exports) module.exports = data;
  else root.BidiConfusablesData = data;
})(typeof globalThis !== 'undefined' ? globalThis : self);
`;

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, banner, 'utf8');
console.log(`Generated ${outPath} (${entryCount} entries, UTS #39 v${version}, ${(Buffer.byteLength(banner)/1024).toFixed(1)} KiB)`);
