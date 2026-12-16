// SPDX-FileCopyrightText: 2026 Exponential Foundation and 7x
// SPDX-License-Identifier: MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later
// Validates an OpenAPI document as OpenAPI 3.1: node scripts/validate-openapi.mjs <file>. Exit 1 when it is not valid.
import { readFileSync } from 'node:fs';
import { Validator } from '@seriousme/openapi-schema-validator';

const file = process.argv[2];
if (!file) { console.error('usage: validate-openapi.mjs <file>'); process.exit(2); }
const document = JSON.parse(readFileSync(file, 'utf8'));
const validator = new Validator();
const result = await validator.validate(document);
if (!result.valid) { console.error(JSON.stringify(result.errors, null, 2)); console.error(`FAIL ${file} is not valid OpenAPI`); process.exit(1); }
if (validator.version !== '3.1') { console.error(`FAIL ${file} is OpenAPI ${validator.version}, not 3.1`); process.exit(1); }
console.log(`PASS ${file} is valid OpenAPI ${validator.version}, schema ${document.info['x-exponential-schema-hash']}`);
