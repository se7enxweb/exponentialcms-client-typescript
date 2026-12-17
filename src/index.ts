// SPDX-FileCopyrightText: 2026 Exponential Foundation and 7x
// SPDX-License-Identifier: MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later

/**
 * The typed client of the Exponential CMS content REST API (`/api/content/v1`), generated from the kernel's headless
 * contract (`share/api/exponential-extended.openapi.json`, every kernel feature set).
 *
 * The module `exponential.generated.ts` is written by `@exponentialcms/codegen` and never edited by hand; CI fails
 * when it differs from what the contract in `schema/` generates.
 */
export * from './exponential.generated.js';

/** The kernel contract this client was generated from: the commit of se7enxweb/exponential and its schema hash. */
export { CONTRACT_SOURCE } from './source.js';
