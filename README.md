# AI Data Permission Cockpit

Not logs for engineers. Accountability for everyone else.

This prototype answers the Claude Impact Portland governance prompt:

> Make an agent's behavior legible to someone who isn't an engineer: what it did, on whose authority, and how to stop it.

## What It Does

The app runs a local privacy preflight before text is sent to an AI assistant:

1. Detects sensitive data in a messy note.
2. Explains each finding in plain language.
3. Lets the user allow, mask, or block data categories.
4. Produces the sanitized prompt the AI would actually see.
5. Creates a local data-use receipt.
6. Revokes a receipt by blocking future local reuse of matching values.

## What Is Real

- Local deterministic scanning for PII, credentials, secrets, and sensitive context.
- Permission controls by data category.
- Sanitized prompt generation.
- Local receipts stored in browser storage.
- Revocation denylist using value hashes.
- Future scans force revoked values to blocked.

## What Is Simulated

- The model provider call is mocked.
- The provider retention summary is an example receipt, not a live policy lookup.
- The local vault is a demo vault, not production-grade encrypted storage.

## Privacy Limits

Revocation fully controls only data this app manages locally. It cannot unsend plaintext already disclosed to a hosted provider. The prototype is intentionally honest about that boundary.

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
5. Click `Revoke local access`.
6. Click `Scan note` again and see revoked values forced to blocked.

## Resolved Assumptions

- The core demo does not require a live Claude/OpenAI API call, so it stays within the no-paid-managed-services constraint.
- The app uses synthetic data only.
- The provider interaction is labeled as mocked.
- The repo can be public because it contains no real secrets, credentials, or private data.
- Revocation is framed as local future-use blocking, not impossible third-party deletion.

## Pitch

> DLP tells security what leaked. AI gateways control traffic. Consent platforms record permission. This cockpit makes AI data sharing understandable and revocable for the person whose data is at stake.

## Latest Validation

- `node --check app.js` passed.
- Local server returned HTTP 200.
- Browser demo path passed with 15 findings, 4 default blocked values, receipt creation, receipt download enabled, local revocation, and 15 revoked values forced to blocked on re-scan.
- Browser console check showed no errors during the golden path.
