// SPDX-FileCopyrightText: 2026 Exponential Foundation and 7x
// SPDX-License-Identifier: MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later
// The client against a live installation, anonymously: node examples/live-demo.mjs [https://www.example.com]
// Prints the API version and the hashes, then the first items below the root of the site.
import { createContentApi, SCHEMA_HASH } from "../dist/esm/index.js";

const baseUrl = process.argv[2] || process.env.EXPONENTIAL_URL || "https://www.example.com";
const api = createContentApi({ baseUrl, onSchemaDrift: (served) => console.log(`note: the site serves schema ${served}, this client knows the core contract ${SCHEMA_HASH}`) });
const version = await api.getVersion();
console.log(`PASS ${baseUrl}: API v${version.api}, kernel ${version.kernel}, siteaccess ${version.siteaccess}, ${version.classes} classes`);
console.log(`     OpenAPI ${version.openapi.version} schema ${version.schemaHash}; GraphQL schema ${version.graphql.schemaHash}`);
const root = await api.resolvePath({ path: "/" });
console.log(`     / is "${root.name}" (${root.classIdentifier}, location ${root.location?.id ?? "?"})`);
if (root.location?.id) {
  const page = await api.listChildren({ locationId: root.location.id, limit: 5 });
  for (const item of page.items) console.log(`     - ${item.name} (${item.classIdentifier})`);
}
