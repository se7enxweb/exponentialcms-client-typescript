// SPDX-FileCopyrightText: 2026 Exponential Foundation and 7x
// SPDX-License-Identifier: MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later
// Takes the kernel's core contract at a ref (default main) into schema/ and writes src/source.ts:
//   node scripts/sync-contract.mjs [ref]
// Then `npm run contract` regenerates the client. The Contract workflow runs both and opens a pull request.
import { writeFileSync } from 'node:fs';

const ref = process.argv[2] || 'main';
const api = `https://api.github.com/repos/se7enxweb/exponential/commits/${encodeURIComponent(ref)}`;
const commit = await (await fetch(api, { headers: { Accept: 'application/vnd.github+json' } })).json();
if (!commit.sha) { console.error(`FAIL no commit for ${ref}`); process.exit(1); }
const url = `https://raw.githubusercontent.com/se7enxweb/exponential/${commit.sha}/share/api/exponential-core.openapi.json`;
const response = await fetch(url);
if (!response.ok) { console.error(`FAIL ${url}: ${response.status}`); process.exit(1); }
const text = await response.text();
const document = JSON.parse(text);
writeFileSync('schema/exponential-core.openapi.json', text);
writeFileSync('src/source.ts', source(commit.sha, document.info['x-exponential-schema-hash']));
console.log(`PASS schema/exponential-core.openapi.json from se7enxweb/exponential@${commit.sha.slice(0, 10)}, schema ${document.info['x-exponential-schema-hash']}`);

function source(sha, hash) {
  return `// SPDX-FileCopyrightText: 2026 Exponential Foundation and 7x
// SPDX-License-Identifier: MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later
// Written by scripts/sync-contract.mjs; do not edit.

/** The kernel contract this client was generated from. */
export const CONTRACT_SOURCE = {
  repository: 'se7enxweb/exponential',
  commit: '${sha}',
  path: 'share/api/exponential-core.openapi.json',
  schemaHash: '${hash}',
} as const;
`;
}
