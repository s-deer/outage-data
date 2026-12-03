#!/usr/bin/env node
// Keeps only real changes in data/*.json: parse_fact.js rewrites lastUpdated and
// lastUpdateStatus on every run, so a file whose meta.contentHash (fact + preset) and
// meta.attentionHash (the DTEK banner) match the committed version is restored from HEAD.
// A commit then happens only when the schedule or the banner changed.
// A region whose fetch or parse failed (lastUpdateStatus.ok false) keeps its committed file and
// is listed in the step output `failed`, so the workflow can fail after committing the others.
// Usage: node scripts/changed.mjs kyiv-region kyiv

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const failed = [];

function committed(file) {
  try {
    return JSON.parse(execFileSync('git', ['show', `HEAD:${file}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
  } catch {
    return null; // not committed yet
  }
}

for (const region of process.argv.slice(2)) {
  const file = `data/${region}.json`;
  if (!fs.existsSync(file)) {
    console.warn(`[WARN] ${file} does not exist`);
    continue;
  }
  const now = JSON.parse(fs.readFileSync(file, 'utf8'));
  const old = committed(file);
  if (!now.lastUpdateStatus?.ok || !now.fact) {
    failed.push(region);
    if (old) execFileSync('git', ['checkout', '--', file]);
    else fs.rmSync(file);
    console.warn(`[WARN] ${region}: failed (${now.lastUpdateStatus?.message ?? 'no fact'}), file not updated`);
    continue;
  }
  const same = old
    && old.meta?.contentHash === now.meta?.contentHash
    && (old.meta?.attentionHash ?? null) === (now.meta?.attentionHash ?? null);
  if (same) {
    execFileSync('git', ['checkout', '--', file]);
    console.log(`[INFO] ${region}: unchanged`);
  } else {
    console.log(`[INFO] ${region}: changed, update ${JSON.stringify(now.fact?.update ?? null)}`);
  }
}

if (process.env.GITHUB_OUTPUT) {
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `failed=${failed.join(' ')}\n`);
}
