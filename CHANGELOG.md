# Changelog

## 0.0.4

- Updated: The client is generated from the kernel's extended contract `share/api/exponential-extended.openapi.json`
  (schema `50720e4973cc`, se7enxweb/exponential `d867300022`), every kernel feature set, instead of the core document
  (schema `da5fb4df49c5`). `scripts/sync-contract.mjs` takes `CONTRACT=core|extended` (default core; this package sets
  extended in `config.contract`).
- Added: The operations of the editorial, media and access feature sets (drafts, versions, diff, locks, locations,
  translations, approval, scheduling, preview tokens, uploads, image aliases and focal points, access checks) and every
  other kernel feature set of the extended contract.
- Updated: `GET /resolve` takes `urlAlias`; `path` is deprecated and still accepted.
- Updated: `Content` is one object schema instead of an `allOf`, every cacheable GET takes `If-None-Match`, and eztags
  fields carry `<field>_tags`.

## 0.0.3

- Added: The dependency `@scarf/scarf`, which counts installs as another package's dependency or global installs for
  the project's download statistics. The client sends nothing at run time. The README's new Telemetry section says
  what is sent and how to opt out (`SCARF_ANALYTICS=false`, `DO_NOT_TRACK=1`, `scarfSettings.enabled = false`).

## 0.0.2

- Added: The README sections the release requires (install, API reference, configuration, errors, runtime
  compatibility, security, related packages, license) and docs/api-reference.md, generated from the source.
- Updated: The first version on npm. The tag v0.0.1 was refused by the release gates for the missing README sections
  and API reference before anything was published; it holds the same client and stays as it is.

## 0.0.1

- Added: The typed client of the content REST API `/api/content/v1`, generated from the kernel's core contract
  (OpenAPI 3.1) with `@exponentialcms/codegen`: every operation, the value types, `SCHEMA_HASH`, `API_VERSION`, schema
  drift reporting and `ExponentialApiError`.
- Added: CI validates the contract as OpenAPI 3.1, checks that the generated client is current and type-checks it; the
  Contract workflow regenerates it from the kernel's current contract and opens a pull request.
