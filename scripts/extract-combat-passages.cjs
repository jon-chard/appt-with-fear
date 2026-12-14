#!/usr/bin/env node
/* Generates source evidence only; it never reads the game implementation. */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const source = JSON.parse(fs.readFileSync(path.join(root, 'spec/passages.json'), 'utf8'));
const rows = Object.entries(source)
  .filter(([, passage]) => passage.features?.includes('combat'))
  .map(([number, passage]) => ({
    passage: Number(number),
    source_id: 'SPEC-BOOK-PDF',
    location: `PDF page ${passage.pdf_page} ${passage.side}`,
    features: passage.features,
    text: passage.text
  }))
  .sort((a, b) => a.passage - b.passage);

const output = {
  schema_version: 1,
  generated_from: 'spec/passages.json',
  generated_from_sha256: '4fb5c32567ac7e04f21488d8179be45ee7745623a6f50798e328eec90568a4ea',
  source_id: 'SPEC-BOOK-PDF',
  rows
};
const destination = path.join(root, '.spec-sdlc/fixtures/combat-passages.json');
fs.mkdirSync(path.dirname(destination), {recursive: true});
fs.writeFileSync(destination, `${JSON.stringify(output, null, 2)}\n`);
console.log(`Wrote ${rows.length} tagged passages to ${path.relative(root, destination)}`);
