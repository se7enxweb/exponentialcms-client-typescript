// SPDX-FileCopyrightText: 2026 Exponential Foundation and 7x
// SPDX-License-Identifier: MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContentApi, ExponentialApiError, SCHEMA_HASH, API_VERSION, CONTRACT_SOURCE } from '../src/index.js';

const contract = JSON.parse(readFileSync(new URL('../../schema/exponential-extended.openapi.json', import.meta.url), 'utf8')) as {
  info: { version: string; 'x-exponential-schema-hash': string };
};

interface Sent { url: string; init: RequestInit }

function fakeFetch(status: number, body: unknown, headers: Record<string, string> = {}): { fetch: typeof fetch; sent: Sent[] } {
  const sent: Sent[] = [];
  const impl = (async (url: string | URL | Request, init?: RequestInit) => {
    sent.push({ url: String(url), init: init ?? {} });
    return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } });
  }) as typeof fetch;
  return { fetch: impl, sent };
}

test('the client is the contract it was generated from', () => {
  assert.equal(SCHEMA_HASH, contract.info['x-exponential-schema-hash']);
  assert.equal(API_VERSION, contract.info.version);
  assert.equal(CONTRACT_SOURCE.schemaHash, SCHEMA_HASH);
});

test('requests go to /api/content/v1 with the key and the siteaccess', async () => {
  const fake = fakeFetch(200, { api: 1 });
  const api = createContentApi({ baseUrl: 'https://www.example.com/', apiKey: 'expk_abc_def', siteaccess: 'site', fetch: fake.fetch });
  await api.getVersion();
  await api.listChildren({ locationId: 2, limit: 10, sort: 'PRIORITY' });
  assert.equal(fake.sent[0]?.url, 'https://www.example.com/api/content/v1/version');
  assert.equal(fake.sent[1]?.url, 'https://www.example.com/api/content/v1/locations/2/children?limit=10&sort=PRIORITY');
  const headers = fake.sent[0]?.init.headers as Record<string, string>;
  assert.equal(headers['Authorization'], 'Bearer expk_abc_def');
  assert.equal(headers['X-Siteaccess'], 'site');
});

test('a served schema hash that differs is reported once', async () => {
  const fake = fakeFetch(200, {}, { 'X-Exponential-Schema': 'ffffffffffff' });
  const drift: string[] = [];
  const api = createContentApi({ baseUrl: 'https://www.example.com', fetch: fake.fetch, onSchemaDrift: (served) => drift.push(served) });
  await api.getVersion();
  await api.getVersion();
  assert.deepEqual(drift, ['ffffffffffff']);
});

test('an error answer becomes an ExponentialApiError with the problem', async () => {
  const fake = fakeFetch(404, { type: 'about:blank', title: 'Not found', status: 404, code: 'not_found' });
  const api = createContentApi({ baseUrl: 'https://www.example.com', fetch: fake.fetch });
  await assert.rejects(api.getContent({ contentId: 1 }), (error: unknown) => error instanceof ExponentialApiError && error.status === 404);
});
