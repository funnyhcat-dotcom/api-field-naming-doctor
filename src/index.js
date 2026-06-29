const CHECKS = [
  { id: 'case-style', points: 10, message: 'Defines canonical field case style.', test: t => /(snake_case|camelCase|kebab-case|PascalCase|field naming|naming convention)/i.test(t) },
  { id: 'consistency-rules', points: 9, message: 'Explains consistency rules and exceptions.', test: t => /(consistent|consistency|exception|legacy|do not mix|same style|canonical)/i.test(t) },
  { id: 'reserved-fields', points: 8, message: 'Documents reserved/common fields.', test: t => /\b(id|created_at|updated_at|deleted_at|type|status|metadata)\b/i.test(t) && /(reserved|standard|common|system field|base fields)/i.test(t) },
  { id: 'boolean-names', points: 8, message: 'Covers boolean naming.', test: t => /(boolean|true|false|is_|has_|can_|should_|enabled|active)/i.test(t) },
  { id: 'time-fields', points: 9, message: 'Covers time/date field suffixes and formats.', test: t => /(created_at|updated_at|expires_at|timestamp|date|time|ISO 8601|UTC|_at|_date)/i.test(t) },
  { id: 'ids-and-refs', points: 8, message: 'Explains IDs and references.', test: t => /(id|uuid|ulid|identifier|reference|foreign key|user_id|account_id)/i.test(t) },
  { id: 'arrays-objects', points: 7, message: 'Explains arrays and nested object names.', test: t => /(array|list|items|objects|nested|plural|singular|children)/i.test(t) },
  { id: 'units-currency', points: 8, message: 'Documents units and currency naming.', test: t => /(amount|price|currency|usd|cents|unit|bytes|milliseconds|ms|seconds|quantity)/i.test(t) },
  { id: 'avoid-ambiguity', points: 8, message: 'Warns against ambiguous abbreviations.', test: t => /(avoid|ambiguous|abbreviation|abbr|unclear|short name|meaning|rename)/i.test(t) },
  { id: 'examples', points: 10, message: 'Includes good and bad examples.', test: t => /(good|bad|prefer|avoid|example)/i.test(t) && /```(json|md|text)?/i.test(t) },
  { id: 'breaking-changes', points: 7, message: 'Explains renames and compatibility.', test: t => /(breaking|rename|alias|deprecated|deprecation|migration|version|backward compatible)/i.test(t) },
  { id: 'validation-errors', points: 5, message: 'Shows validation/lint errors.', test: t => /(400|422|validation|lint|error|invalid field|unknown field|details)/i.test(t) },
  { id: 'openapi-schema', points: 3, message: 'Mentions OpenAPI/JSON Schema alignment.', test: t => /(OpenAPI|JSON Schema|schema|properties)/i.test(t) }
];

export function parseArgs(argv) {
  const options = { file: '', minScore: 80, json: false, help: false, expectFail: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--expect-fail') options.expectFail = true;
    else if (arg === '--min-score') {
      const n = Number(argv[++i]);
      if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error('--min-score must be 0-100');
      options.minScore = n;
    } else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    else if (!options.file) options.file = arg;
    else throw new Error(`Unexpected argument: ${arg}`);
  }
  return options;
}

export function auditFieldNamingDocs(documentText, options = {}) {
  const text = String(documentText || '');
  const checks = CHECKS.map(c => ({ id: c.id, points: c.points, passed: c.test(text), message: c.message }));
  const earned = checks.filter(c => c.passed).reduce((s, c) => s + c.points, 0);
  const possible = checks.reduce((s, c) => s + c.points, 0);
  const score = Math.round((earned / possible) * 100);
  const minScore = options.minScore ?? 80;
  const warnings = buildWarnings(text);
  return { score, minScore, passed: score >= minScore, earned, possible, checks, warnings, recommendations: checks.filter(c => !c.passed).map(c => recommendationFor(c.id)) };
}

function buildWarnings(text) {
  const warnings = [];
  if (/snake_case/i.test(text) && /camelCase/.test(text) && !/(exception|legacy|alias|migration)/i.test(text)) warnings.push('Docs mention multiple case styles but do not explain exceptions, aliases, or migration rules.');
  if (/(amount|price|size|duration|timeout)/i.test(text) && !/(unit|currency|cents|bytes|milliseconds|seconds|precision)/i.test(text)) warnings.push('Measurement fields should encode or document units and precision.');
  if (/\b(active|enabled|verified|public)\b/i.test(text) && !/(boolean|true|false|is_|has_|can_)/i.test(text)) warnings.push('Boolean fields should have explicit true/false semantics and a naming pattern.');
  if (/(rename|renamed|new field)/i.test(text) && !/(deprecated|alias|migration|version|breaking)/i.test(text)) warnings.push('Field renames need compatibility, deprecation, and migration guidance.');
  return warnings;
}

function recommendationFor(id) {
  return {
    'case-style': 'Choose and document one canonical field case style, such as snake_case for JSON response fields.',
    'consistency-rules': 'Explain consistency rules, legacy exceptions, aliases, and how mixed naming is handled.',
    'reserved-fields': 'Document reserved/common fields like id, type, status, created_at, updated_at, deleted_at, and metadata.',
    'boolean-names': 'Define boolean naming with prefixes such as is_, has_, can_, or clear adjective rules like enabled.',
    'time-fields': 'Document timestamp suffixes such as _at, date-only suffixes such as _date, ISO 8601, and UTC rules.',
    'ids-and-refs': 'Explain identifier names, UUID/ULID formats, and references such as user_id or account_id.',
    'arrays-objects': 'Define singular/plural naming for arrays, nested objects, items, and child collections.',
    'units-currency': 'Require units in field names or docs, such as amount_cents, duration_ms, size_bytes, and currency.',
    'avoid-ambiguity': 'Warn against ambiguous abbreviations and unclear short names; prefer readable, searchable names.',
    examples: 'Add good/bad JSON examples showing preferred names and rejected names.',
    'breaking-changes': 'Explain field renames, aliases, deprecation windows, versioning, and migration guidance.',
    'validation-errors': 'Show validation or lint errors for unknown, deprecated, or invalid field names.',
    'openapi-schema': 'Tie naming rules back to OpenAPI or JSON Schema properties so docs and generated SDKs align.'
  }[id] || `Improve ${id}.`;
}

export function formatReport(report) {
  const lines = [`${report.passed ? '✅' : '❌'} api-field-naming-doctor score: ${report.score}/100 (minimum ${report.minScore})`, ''];
  for (const c of report.checks) lines.push(`${c.passed ? '✅' : '❌'} ${c.id} (+${c.points}) — ${c.message}`);
  if (report.warnings.length) lines.push('', 'Warnings:', ...report.warnings.map(w => `- ${w}`));
  if (report.recommendations.length) lines.push('', 'Recommendations:', ...report.recommendations.map(r => `- ${r}`));
  return lines.join('\n');
}
