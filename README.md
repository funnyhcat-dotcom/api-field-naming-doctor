# api-field-naming-doctor

A tiny zero-dependency CLI that grades API documentation for field naming conventions. It helps teams make JSON fields predictable before naming drift creates SDK bugs, migration pain, and confusing docs.

## Why people use it

Field names are API design. Good docs answer:

- Do we use `snake_case` or `camelCase`?
- Should booleans be `is_active`, `active`, or `enabled`?
- Are timestamps always `_at` and UTC?
- Does `amount` mean dollars, cents, or decimal currency?
- What happens when a field is renamed?

`api-field-naming-doctor` checks those decisions in seconds.

## Run

```bash
npx api-field-naming-doctor docs/naming.md
npx api-field-naming-doctor README.md --min-score 90
npx api-field-naming-doctor docs/naming.md --json
```

No dependencies. Node.js 18+.

## What it checks

- Canonical case style: `snake_case`, `camelCase`, etc.
- Consistency rules and legacy exceptions
- Reserved fields: `id`, `type`, `status`, `created_at`, `updated_at`, `metadata`
- Boolean naming rules
- Timestamp/date suffixes and UTC format
- IDs and foreign references
- Arrays and nested object naming
- Units, currency, precision, bytes, and milliseconds
- Ambiguous abbreviations and unclear short names
- Good/bad JSON examples
- Renames, aliases, deprecations, migration, and versioning
- Validation errors for invalid or unknown field names
- OpenAPI / JSON Schema alignment

## CLI

```text
api-field-naming-doctor <README.md|docs.md> [--min-score 80] [--json] [--expect-fail]
```

Exit codes:

- `0` passes the minimum score
- `1` fails the minimum score
- `2` invalid CLI usage or unreadable file

## Development

```bash
npm test
npm run check
```

## License

MIT
