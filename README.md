# @exponentialcms/client-typescript

The typed TypeScript client of the [Exponential](https://github.com/se7enxweb/exponential) content REST API
(`/api/content/v1`), generated from the kernel's headless contract: the OpenAPI 3.1 document every installation serves
at `/api/openapi.json` and the kernel keeps as `share/api/exponential-core.openapi.json`.

Nothing here is written by hand: `src/exponential.generated.ts` comes from
[`@exponentialcms/codegen`](https://github.com/se7enxweb/exponentialcms-codegen), and CI fails when it differs from what
the contract in `schema/` generates. The Contract workflow takes the kernel's current contract every day, validates
it, regenerates the client and opens a pull request.

## Install

```bash
npm i @exponentialcms/client-typescript
```

## Quick start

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

A live installation, anonymously: `npm run build && node examples/live-demo.mjs https://www.example.com` reads the API
version, the hashes and the first items below the root of the site.

## API reference

Every export with its description: [docs/api-reference.md](docs/api-reference.md), generated from the source
(`npm run docs:api`). The operations are those of the contract: `getVersion`, `listClasses`, `getClass`, `getContent`,
`getContentByRemoteId`, `getLocation`, `listChildren`, `resolvePath`, `search`, `getOpenApiDocument`.

## Configuration

`createContentApi(options)`: `baseUrl` (the site, or its `/api/content/v1` address), `apiKey` (sent as
`Authorization: Bearer`), `siteaccess` (sent as `X-Siteaccess`), `headers`, `imageAliases`, `fetch` (your own fetch,
for tests or a runtime without one) and `onSchemaDrift`.

## Errors

A non-2xx answer throws `ExponentialApiError` with `status`, the RFC 9457 `problem` of the answer and the `url`.
Network errors are those of `fetch`.

## Runtime compatibility

Node.js 20 or later, Deno, Bun, browsers and edge runtimes: the client uses `fetch` and nothing else. ESM and CommonJS
builds with type declarations.

## Security

Personal API keys are for servers and build steps, never for code that runs in a browser; a browser reads anonymously
(the public contract) or with a public read key. Keys are sent only in the `Authorization` header, never in the address.

## Your own classes

This package covers the kernel's core contract: the operations and the value types every installation has. The
content classes are each site's own. Generate a client for your site from its contract:

```bash
npx exponential-codegen --openapi https://www.example.com/api/openapi.json --out src/exponential.ts
```

## Related packages

- [`@exponentialcms/codegen`](https://github.com/se7enxweb/exponentialcms-codegen): the generator, for a site's own contract
- [`@exponentialcms/datatypes`](https://github.com/se7enxweb/exponentialcms-datatypes): the field value types
- The same contract for other languages: [PHP](https://github.com/se7enxweb/exponentialcms-client-php),
  [Python](https://github.com/se7enxweb/exponentialcms-client-python), [Dart](https://github.com/se7enxweb/exponentialcms-client-dart),
  [Swift](https://github.com/se7enxweb/exponentialcms-client-swift), [C++/Qt](https://github.com/se7enxweb/exponentialcms-client-qt),
  [Vala/GObject](https://github.com/se7enxweb/exponentialcms-client-vala)

## Versions

The first version on npm is 0.0.2. A version is a tag `v<version>` on `main`, published by the Release workflow; a
published version is never changed or replaced.

## License

MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later, at your choice. See [LICENSING.md](LICENSING.md).
