// SPDX-FileCopyrightText: 2026 Exponential Foundation and 7x
// SPDX-License-Identifier: MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later
// Takes one of the kernel's contracts at a ref (default main) into schema/ and writes src/source.ts:
//   CONTRACT=core|extended node scripts/sync-contract.mjs [ref]
// CONTRACT picks the document: core (share/api/exponential-core.openapi.json, the read API with the editorial, media
// and access feature sets) or extended (share/api/exponential-extended.openapi.json, every kernel feature set). It
// defaults to the package's "config.contract" (extended for this client) when run through npm, else to core.
// Then `npm run contract` regenerates the client. The Contract workflow runs both and opens a pull request.
import { writeFileSync } from 'node:fs';

const contract = process.env.CONTRACT || process.env.npm_package_config_contract || 'core';
if (!['core', 'extended'].includes(contract)) { console.error(`FAIL CONTRACT=${contract}: use core or extended`); process.exit(1); }
const file = `exponential-${contract}.openapi.json`;
const ref = process.argv[2] || 'main';
const api = `https://api.github.com/repos/se7enxweb/exponential/commits/${encodeURIComponent(ref)}`;
const commit = await (await fetch(api, { headers: { Accept: 'application/vnd.github+json' } })).json();
if (!commit.sha) { console.error(`FAIL no commit for ${ref}`); process.exit(1); }
const url = `https://raw.githubusercontent.com/se7enxweb/exponential/${commit.sha}/share/api/${file}`;
const response = await fetch(url);
if (!response.ok) { console.error(`FAIL ${url}: ${response.status}`); process.exit(1); }
const text = await response.text();
const document = JSON.parse(text);
writeFileSync(`schema/${file}`, text);
writeFileSync('src/source.ts', source(commit.sha, file, document.info['x-exponential-schema-hash']));
console.log(`PASS schema/${file} from se7enxweb/exponential@${commit.sha.slice(0, 10)}, schema ${document.info['x-exponential-schema-hash']}`);

function source(sha, file, hash) {
  return `// SPDX-FileCopyrightText: 2026 Exponential Foundation and 7x
// SPDX-License-Identifier: MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later
// Written by scripts/sync-contract.mjs; do not edit.

/** The kernel contract this client was generated from. */
export const CONTRACT_SOURCE = {
  repository: 'se7enxweb/exponential',
  commit: '${sha}',
  path: 'share/api/${file}',
  schemaHash: '${hash}',
} as const;
`;
}
