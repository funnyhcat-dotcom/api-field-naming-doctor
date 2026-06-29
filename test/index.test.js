import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { auditFieldNamingDocs, formatReport, parseArgs } from '../src/index.js';

const good = readFileSync(new URL('../examples/good.md', import.meta.url), 'utf8');
const bad = readFileSync(new URL('../examples/bad.md', import.meta.url), 'utf8');

test('good field naming docs score highly', () => {
  const report = auditFieldNamingDocs(good, { minScore: 90 });
  assert.equal(report.passed, true);
  assert.equal(report.score, 100);
});

test('bad docs fail with recommendations', () => {
  const report = auditFieldNamingDocs(bad, { minScore: 80 });
  assert.equal(report.passed, false);
  assert.ok(report.score < 20);
  assert.ok(report.recommendations.some(r => r.includes('canonical field case style')));
});

test('warnings catch naming rough edges', () => {
  const report = auditFieldNamingDocs('snake_case camelCase amount price active renamed new field.', { minScore: 1 });
  assert.ok(report.warnings.length >= 3);
});

test('formats readable report', () => {
  assert.match(formatReport(auditFieldNamingDocs(bad)), /api-field-naming-doctor score/);
});

test('parses args', () => {
  assert.deepEqual(parseArgs(['docs.md', '--min-score', '90', '--json']), { file: 'docs.md', minScore: 90, json: true, help: false, expectFail: false });
});
