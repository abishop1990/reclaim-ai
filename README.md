# Reclaim AI

Make every AI permission visible, explainable, and reclaimable.

This prototype answers the Claude Impact Portland governance prompt:

> Make an agent's behavior legible to someone who isn't an engineer: what it did, on whose authority, and how to stop it.

## What It Does

The app runs a local privacy preflight before text is sent to an AI assistant:

1. Detects sensitive data in a messy note.
2. Explains each finding in plain language.
3. Lets the user allow, mask, or block data categories.
4. Produces the sanitized prompt prepared for the mock AI request.
5. Creates a local data-use receipt.
6. Creates a local tamper check for the permission receipt.
7. Runs a visible safety check against the demo claims.
8. Revokes a receipt by blocking future local reuse of matching values.

## What Is Real

- Local deterministic scanning for PII, credentials, secrets, and sensitive context.
- Permission controls by data category.
- Sanitized prompt generation.
- Local receipts stored in browser storage.
- Local receipt tamper checks.
- Visible safety checks for the demo invariants.
- Future-use blocking without saving the original private text.
- Future scans force revoked values to blocked.

## What Is Simulated

- The model provider call is mocked.
- The provider retention summary is an example receipt, not a live policy lookup.
- The local vault is a demo vault, not production-grade encrypted storage.

## Privacy Limits

Revocation fully controls only data this app manages locally. It cannot unsend plaintext already disclosed to a hosted provider. The prototype is intentionally honest about that boundary.

## Demo Claims

This demo proves local detection, policy enforcement, sanitization, receipt generation, integrity checking, and local future-use blocking against synthetic fixtures.

It does not prove detector completeness, production encryption, provider deletion, legal compliance, or third-party retention behavior.

## Why This Meets The Hackathon Prompt

- `What did it do?` It shows every detected data category and the prepared mock AI request.
- `On whose authority?` It records caseworker approval and category-level decisions in a receipt.
- `How do I stop it?` It revokes local access and forces matching values to blocked on the next scan.
- `Why can a non-engineer understand it?` The product uses plain-language reasons, status labels, and a safety check instead of raw logs.

## Run

Open `index.html` in a browser, or serve this folder with any static file server.

```powershell
python -m http.server 4173
```

Then open `http://localhost:4173`.

## Publish

This is a static app. It can be hosted from the repository root on GitHub Pages, Netlify, Cloudflare Pages, Vercel static output, or any plain file server.

Recommended GitHub flow:

```powershell
git remote add origin https://github.com/OWNER/ai-data-permission-cockpit.git
git push -u origin master
```

Then enable GitHub Pages from the `master` branch and repository root.

## Demo Path

1. Click `Load Portland case note`.
2. Click `Scan note`.
3. Review findings and permission controls.
4. Click `Create safe AI request`.
5. Click `Run safety check`; before revocation, 6 of 7 checks should pass and revocation should be pending.
6. Click `Stop this data from being used again`.
7. Click `Scan note` again and see revoked values forced to blocked.
8. Click `Run safety check`; after revocation, 7 of 7 checks should pass.

## Resolved Assumptions

- The core demo does not require a live Claude/OpenAI API call, so it stays within the no-paid-managed-services constraint.
- The app uses synthetic data only.
- The provider interaction is labeled as mocked.
- The repo can be public because it contains no real secrets, credentials, or private data.
- Revocation is framed as local future-use blocking, not impossible third-party deletion.

## Pitch

> DLP tells security what leaked. AI gateways control traffic. Consent platforms record permission. This cockpit makes AI data sharing understandable and revocable for the person whose data is at stake.

For the final presentation script, submission blurb, judge answers, and click-by-click run of show, use [docs/final-demo-pack.md](docs/final-demo-pack.md).

## Latest Validation

- `node --check app.js` passed.
- Local server returned HTTP 200.
- Latest DOM harness path passed with 15 expected synthetic findings, 4 default blocked values, receipt creation, receipt tamper verification, local revocation, and 15 revoked values forced to blocked on re-scan.
- Safety checks showed 6/7 passed before revocation and 7/7 passed after revocation.
- Local server returned the updated human-trust copy over HTTP.
