# Changelog

## 0.0.1

- Added: The typed client of the content REST API `/api/content/v1`, generated from the kernel's core contract
  (OpenAPI 3.1) with `@exponentialcms/codegen`: every operation, the value types, `SCHEMA_HASH`, `API_VERSION`, schema
  drift reporting and `ExponentialApiError`.
- Added: CI validates the contract as OpenAPI 3.1, checks that the generated client is current and type-checks it; the
  Contract workflow regenerates it from the kernel's current contract and opens a pull request.
