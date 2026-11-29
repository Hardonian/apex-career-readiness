#!/usr/bin/env node
/**
 * Validate and optionally sync a zero-PII verification.json receipt
 * from Hardonian/apex-readiness-evidence into src/content/vaultVerification.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const TARGET = path.join(REPO_ROOT, 'src', 'content', 'vaultVerification.json');

const EXPECTED_DOCS = new Map([
  ['DOC-01', '01_Pre_Job_Description.pdf'],
  ['DOC-02', '02_Pre_Resume.pdf'],
  ['DOC-03', '03_Post_Resume.pdf'],
  ['DOC-04', '04_Post_Placement_Report.pdf'],
  ['DOC-05', '05_Presenter_Cue_Card.pdf'],
  ['DOC-06', '06_Facilitator_Run_Sheet.pdf'],
]);

const TOP_KEYS = new Set([
  'project',
  'verified_at',
  'present',
  'required',
  'unexpected_files',
  'documents',
  'note',
]);

const DOC_KEYS = new Set([
  'id',
  'file',
  'status',
  'bytes',
  'sha256',
  'modified',
  'hash_locked',
]);

const ALLOWED_STATUSES = new Set(['missing', 'present', 'hash-mismatch', 'invalid-pdf']);
const SHA256_RE = /^[0-9a-f]{64}$/;

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

export function validateReceipt(raw) {
  assert(raw && typeof raw === 'object' && !Array.isArray(raw), 'Receipt root must be a JSON object.');
  for (const key of Object.keys(raw)) {
    assert(TOP_KEYS.has(key), `Disallowed top-level key in receipt: ${key}`);
  }
  for (const reqKey of TOP_KEYS) {
    assert(reqKey in raw, `Missing required top-level key: ${reqKey}`);
  }

  assert(typeof raw.project === 'string' && raw.project.trim().length > 0, 'project must be a non-empty string.');
  assert(typeof raw.verified_at === 'string' && !Number.isNaN(Date.parse(raw.verified_at)), 'verified_at must be a valid ISO timestamp.');
  assert(Number.isInteger(raw.required) && raw.required === EXPECTED_DOCS.size, `required must equal ${EXPECTED_DOCS.size}.`);
  assert(Number.isInteger(raw.present) && raw.present >= 0 && raw.present <= raw.required, 'present must be an integer between 0 and required.');
  assert(Array.isArray(raw.unexpected_files) && raw.unexpected_files.length === 0, 'unexpected_files must be an empty array.');
  assert(typeof raw.note === 'string' && raw.note.trim().length > 0, 'note must be a non-empty string.');
  assert(Array.isArray(raw.documents) && raw.documents.length === EXPECTED_DOCS.size, `documents must have ${EXPECTED_DOCS.size} entries.`);

  const seenIds = new Set();
  let countedPresent = 0;

  const cleanDocs = raw.documents.map((doc, i) => {
    assert(doc && typeof doc === 'object' && !Array.isArray(doc), `documents[${i}] must be an object.`);
    for (const key of Object.keys(doc)) {
      assert(DOC_KEYS.has(key), `Disallowed document key (zero-PII guard) in documents[${i}]: ${key}`);
    }
    for (const reqKey of DOC_KEYS) {
      assert(reqKey in doc, `Missing document key ${reqKey} in documents[${i}]`);
    }
    const expectedFile = EXPECTED_DOCS.get(doc.id);
    assert(expectedFile, `Unexpected document id: ${doc.id}`);
    assert(!seenIds.has(doc.id), `Duplicate document id: ${doc.id}`);
    seenIds.add(doc.id);
    assert(doc.file === expectedFile, `Filename mismatch for ${doc.id}: expected ${expectedFile}, got ${doc.file}`);
    assert(ALLOWED_STATUSES.has(doc.status), `Invalid status for ${doc.id}: ${doc.status}`);
    assert(doc.bytes === null || (Number.isInteger(doc.bytes) && doc.bytes >= 0), `Invalid bytes for ${doc.id}`);
    assert(doc.sha256 === null || (typeof doc.sha256 === 'string' && SHA256_RE.test(doc.sha256)), `Invalid sha256 for ${doc.id}`);
    assert(doc.modified === null || (typeof doc.modified === 'string' && !Number.isNaN(Date.parse(doc.modified))), `Invalid modified timestamp for ${doc.id}`);
    assert(typeof doc.hash_locked === 'boolean', `hash_locked must be boolean for ${doc.id}`);

    if (doc.status === 'present') {
      assert(typeof doc.sha256 === 'string' && typeof doc.bytes === 'number', `Present document ${doc.id} must include bytes and sha256.`);
      countedPresent += 1;
    }

    return {
      id: doc.id,
      file: doc.file,
      status: doc.status,
      bytes: doc.bytes,
      sha256: doc.sha256,
      modified: doc.modified,
      hash_locked: doc.hash_locked,
    };
  });

  assert(seenIds.size === EXPECTED_DOCS.size, 'Receipt does not cover all six required document IDs.');
  assert(countedPresent === raw.present, `present count (${raw.present}) does not match documents with status=present (${countedPresent}).`);

  return {
    project: raw.project,
    verified_at: raw.verified_at,
    present: raw.present,
    required: raw.required,
    unexpected_files: [],
    documents: cleanDocs,
    note: raw.note,
  };
}

function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args[0] === '--verify') {
    const raw = JSON.parse(fs.readFileSync(TARGET, 'utf8'));
    const validated = validateReceipt(raw);
    console.log(`Vault receipt verified: ${validated.present}/${validated.required} documents present (verified_at=${validated.verified_at}).`);
    return;
  }

  const sourcePath = path.resolve(process.cwd(), args[0]);
  const raw = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
  const validated = validateReceipt(raw);
  fs.writeFileSync(TARGET, `${JSON.stringify(validated, null, 2)}\n`, 'utf8');
  console.log(`Synced zero-PII vault receipt -> ${path.relative(REPO_ROOT, TARGET)} (${validated.present}/${validated.required} present).`);
  console.log('Reminder: document presence and SHA-256 verification do not automatically pass pilot gate G-05.');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (err) {
    console.error(`ERROR: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}
