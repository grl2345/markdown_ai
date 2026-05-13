// Sanity-check a handful of converters via the built output's JS chunks.
// We import directly from src via ts-loader… or simpler: re-run a tiny harness
// using the same parsers we ship.

import yaml from 'js-yaml';
import * as toml from 'smol-toml';

const tests = [
  ['JSON.parse', () => JSON.parse('{"a":1}').a === 1],
  ['yaml.dump', () => yaml.dump({ a: 1 }).includes('a: 1')],
  ['toml.stringify', () => toml.stringify({ a: 1 }).includes('a = 1')],
];

let pass = 0;
for (const [name, fn] of tests) {
  try {
    const ok = fn();
    console.log(ok ? `✓ ${name}` : `✗ ${name}`);
    if (ok) pass++;
  } catch (e) {
    console.log(`✗ ${name}: ${e.message}`);
  }
}
console.log(`\n${pass}/${tests.length} passed`);
process.exit(pass === tests.length ? 0 : 1);
