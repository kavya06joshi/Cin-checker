// Run with: node checker.test.js
const assert = require("node:assert");
const { check } = require("./checker.js");

const cases = [
  ["L17110MH1973PLC019786", "COMPANY"],
  ["  u72200gj2015ptc081234 ", "COMPANY"],
  ["AAA-1234", "LLP"],
  ["AAB4521", "INVALID"],
  ["U72200GJ2015PTC81234", "INVALID"],
  ["L17110XX1973PLC019786", "INVALID"],
  ["U72200GJ2035PTC081234", "INVALID"],
  ["X72200GJ2015PTC081234", "INVALID"],
  ["U72200GJ2015ABC081234", "INVALID"],
  ["U72200GJ2015PTC000000", "INVALID"],
  ["U72200 GJ2015PTC081234", "INVALID"],
  ["F01234", "INVALID"],
  ["hello", "INVALID"],
  ["", "INVALID"]
];
for (const [input, kind] of cases) assert.strictEqual(check(input, 2026).kind, kind, input);
console.log(`All ${cases.length} cases passed`);
