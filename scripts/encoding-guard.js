const path = require('node:path');

const cp = (...values) => String.fromCodePoint(...values);
const suspiciousSequences = [
  cp(0xfffd),
  ...Array.from({ length: 32 }, (_, index) => cp(0xc3, 0xa0 + index)),
  cp(0xc3, 0x2030), cp(0xc3, 0x017d), cp(0xc3, 0x2018), cp(0xc3, 0x2019),
  cp(0xc3, 0x201c), cp(0xc3, 0x201d), cp(0xc3, 0x2026),
  cp(0xc2, 0x00a0), cp(0xc2, 0x00a9), cp(0xc2, 0x00ae), cp(0xc2, 0x00b0), cp(0xc2, 0x00b7),
  cp(0xe2, 0x20ac), cp(0xe2, 0x2020), cp(0xe2, 0x02dc), cp(0xe2, 0x2013), cp(0xe2, 0x0153), cp(0xe2, 0x201a),
  cp(0xef, 0xbf, 0xbd), cp(0xf0, 0x0178),
];

function assertCleanText(text, fileName = 'text') {
  const content = String(text);
  const bad = suspiciousSequences.find(sequence => content.includes(sequence));
  if (bad) throw new Error(`${path.relative(process.cwd(), fileName)} contains a suspicious encoding sequence ${JSON.stringify(bad)}`);
}

module.exports = { assertCleanText };
