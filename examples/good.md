# API field naming guide

All JSON request and response fields use `snake_case`. Do not mix `camelCase`, `kebab-case`, or `PascalCase` unless a legacy exception is documented with an alias and migration plan. OpenAPI and JSON Schema `properties` must use the same canonical names as the public docs and generated SDKs.

## Standard fields

Reserved and common system fields:

| Field | Meaning |
|---|---|
| `id` | Stable UUID identifier for this resource |
| `type` | Resource type string |
| `status` | Current lifecycle status |
| `created_at` | ISO 8601 timestamp in UTC |
| `updated_at` | ISO 8601 timestamp in UTC |
| `deleted_at` | Nullable ISO 8601 timestamp for soft deletes |
| `metadata` | Customer-defined object; keys must not start with `_` |

## Identifiers and references

Primary IDs are UUID strings. Foreign references end in `_id`, for example `user_id`, `account_id`, and `workspace_id`. Do not use unclear names like `uid`, `acct`, or `ref` unless the abbreviation is an industry standard and defined in the field description.

## Booleans

Boolean names should read clearly as true or false. Prefer `is_`, `has_`, and `can_` prefixes for computed fields, and clear adjectives for stored settings.

Good boolean examples:

```json
{
  "is_verified": true,
  "has_overdue_invoice": false,
  "can_export": true,
  "enabled": true
}
```

Avoid ambiguous boolean names like `public`, `flag`, or `state` without an explicit true/false meaning.

## Time and date fields

Timestamps end with `_at`, for example `created_at`, `expires_at`, and `paid_at`. Date-only fields end with `_date`, for example `billing_date`. All timestamps are ISO 8601 strings normalized to UTC. Date-only values are `YYYY-MM-DD` and have no timezone.

## Arrays and nested objects

Array fields use plural nouns such as `items`, `invoice_lines`, or `payment_methods`. Nested object names use singular nouns such as `billing_address` and `shipping_address`. Child collections should keep item names searchable and consistent with resource names.

## Units, currency, and precision

Measurement fields must include units in the name or document them beside the field. Prefer explicit names:

```json
{
  "amount_cents": 1299,
  "currency": "USD",
  "duration_ms": 250,
  "size_bytes": 4096,
  "quantity": 3
}
```

Do not use `amount` without currency and precision, or `timeout` without seconds/milliseconds.

## Good and bad examples

Prefer:

```json
{
  "account_id": "9f8b5fa4-0000-4000-9000-14e28e8b1111",
  "created_at": "2026-06-29T08:00:00Z",
  "amount_cents": 2500,
  "payment_methods": []
}
```

Avoid:

```json
{
  "accountId": "9f8b5fa4-0000-4000-9000-14e28e8b1111",
  "created": "today",
  "amt": 25,
  "paymentMethod": []
}
```

## Renames and compatibility

Field renames are breaking changes unless the old name remains as a deprecated alias for at least one API version. The docs must include a migration table, deprecation date, and backward compatible behavior. New fields must be additive and safe for clients that ignore unknown properties.

## Validation errors

Unknown or invalid field names return `422` with field-level details.

```json
{
  "error": {
    "code": "invalid_field_name",
    "message": "accountId is not a valid public field name; use account_id",
    "details": [{ "field": "accountId", "reason": "expected snake_case" }]
  }
}
```
