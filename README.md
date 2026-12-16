# @exponentialcms/client-typescript

The typed TypeScript client of the [Exponential](https://github.com/se7enxweb/exponential) content REST API
(`/api/content/v1`), generated from the kernel's headless contract: the OpenAPI 3.1 document every installation serves
at `/api/openapi.json` and the kernel keeps as `share/api/exponential-core.openapi.json`.

Nothing here is written by hand: `src/exponential.generated.ts` comes from
[`@exponentialcms/codegen`](https://github.com/se7enxweb/exponentialcms-codegen), and CI fails when it differs from what
the contract in `schema/` generates. The Contract workflow takes the kernel's current contract every day, validates
it, regenerates the client and opens a pull request.

## Use

```ts
import { createContentApi, SCHEMA_HASH } from '@exponentialcms/client-typescript';

const api = createContentApi({
  baseUrl: 'https://www.example.com',
  apiKey: process.env.EXPONENTIAL_API_KEY,          // optional: anonymous requests read the public contract
  onSchemaDrift: (served, generated) => console.warn(`schema ${served}, client ${generated}: regenerate`),
});

const version = await api.getVersion();
const page = await api.listChildren({ locationId: 2, limit: 10 });
for (const item of page.items) console.log(item.name);
```

Every answer carries the server's schema hash (`X-Exponential-Schema`); the client compares it with `SCHEMA_HASH`, the
hash it was generated from. Errors are `ExponentialApiError` with the RFC 9457 problem of the answer.

## A live installation

```bash
npm run build && node examples/live-demo.mjs https://www.example.com
```

reads the API version, the hashes and the first items below the root of the site, anonymously.

## Your own classes

This package covers the kernel's core contract: the operations and the value types every installation has. The
content classes are each site's own. Generate a client for your site from its contract:

```bash
npx exponential-codegen --openapi https://www.example.com/api/openapi.json --out src/exponential.ts
```

## Versions

The first version is 0.0.1. A version is a tag `v<version>` on `main`, published by the Release workflow; a
published version is never changed or replaced.

## Licensing

MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later, at your choice. See [LICENSING.md](LICENSING.md).
