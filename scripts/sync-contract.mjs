// SPDX-FileCopyrightText: 2026 Exponential Foundation and 7x
// SPDX-License-Identifier: MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later
// Takes one of the kernel's contracts at a ref (default main) into schema/ and writes src/source.ts:
//   CONTRACT=core|extended node scripts/sync-contract.mjs [ref]
// CONTRACT picks the document: core (share/api/exponential-core.openapi.json, the read API with the editorial, media
// and access feature sets) or extended (share/api/exponential-extended.openapi.json, every kernel feature set). It
// defaults to the package's "config.contract" (extended for this client) when run through npm, else to core.
// Then `npm run contract` regenerates the client. The Contract workflow runs both and opens a pull request.
import { writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { URL } from 'node:url';

const contract = process.env.CONTRACT || process.env.npm_package_config_contract || 'core';
if (!['core', 'extended'].includes(contract)) { console.error(`FAIL CONTRACT=${contract}: use core or extended`); process.exit(1); }
const file = `exponential-${contract}.openapi.json`;
const ref = process.argv[2] || 'main';
// With GITHUB_TOKEN (the workflow's token) the API call is not subject to the shared anonymous rate limit of the runners
const auth = process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {};
const api = new URL(`/repos/se7enxweb/exponential/commits/${encodeURIComponent(ref)}`, 'https://api.github.com');
const commit = await (await fetchRetry(api, { headers: { Accept: 'application/vnd.github+json', ...auth } })).json();
if (!commit.sha) { console.error(`FAIL ${api}: no commit for ${ref}`); process.exit(1); }
const url = new URL(`/se7enxweb/exponential/${commit.sha}/share/api/${file}`, 'https://raw.githubusercontent.com');
const response = await fetchRetry(url);
const text = await response.text();
const document = JSON.parse(text);
writeFileSync(`schema/${file}`, text);
writeFileSync('src/source.ts', source(commit.sha, file, document.info['x-exponential-schema-hash']));
console.log(`PASS schema/${file} from se7enxweb/exponential@${commit.sha.slice(0, 10)}, schema ${document.info['x-exponential-schema-hash']}`);

// Fetches with up to 5 tries, waiting 2, 4, 8 and 16 s between them, on a network error, 429 or 5xx (the transient
// failures of GitHub); any other status is final. Exits with the URL and the last status when every try failed.
async function fetchRetry(url, options = {}, tries = 5) {
  let last;
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      const response = await fetch(url, options);
      if (response.ok) return response;
      last = `HTTP ${response.status}`;
      if (response.status !== 429 && response.status < 500) break;
    } catch (error) {
      last = `network error: ${error.cause?.code || error.cause?.message || error.message}`;
    }
    if (attempt < tries) {
      const wait = 2 ** attempt;
      console.error(`retry ${attempt}/${tries - 1} in ${wait} s: ${url} (${last})`);
      await sleep(wait * 1000);
    }
  }
  console.error(`FAIL ${url}: ${last}`);
  process.exit(1);
}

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
