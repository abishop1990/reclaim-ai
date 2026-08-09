# Reclaim AI Hackathon Validation

## Criteria Check

### Technical Skill - 25

- App loads from a clean browser session.
- Local detection works without a server or paid API.
- Policy controls update the sanitized prompt.
- Receipt creation stores a clear local record.
- Permission receipt tamper check verifies locally.
- Safety checks validate the demo invariants.
- Revocation marks the receipt revoked and blocks matching values on the next scan.
- No raw API keys or secrets are committed.

### Problem Fit - 25

- The app directly addresses governance and observability.
- It makes AI data use legible to someone who is not an engineer.
- It shows what happened, whose approval was used, and how future access can be stopped.

### Local Impact - 20

- The sample is a Portland nonprofit caseworker workflow.
- The use case is realistic for small civic organizations without compliance teams.
- The Monday use case is concrete: rewrite a client note without leaking sensitive data.

### Ingenuity - 15

- The distinctive move is combining prompt preflight, consent receipts, and revocation semantics.
- It avoids claiming impossible provider-side deletion.
- It turns privacy from a hidden setting into a visible decision.

### Demo - 15

- One golden path works without network dependencies.
- The app starts with a single sample button.
- The standout revocation behavior is visible in under four minutes.

## Acceptance Tests

1. Open `http://localhost:4173`.
2. Click `Load Portland case note`.
3. Click `Scan note`.
4. Confirm the app detects client name, DOB, email, phone, address, SSN, health, financial, legal/housing context, card, API key, and password.
5. Confirm API key, password, SSN, and payment card default to blocked.
6. Confirm the safe prompt contains placeholders, not raw secrets.
7. Click `Create safe AI request`.
8. Confirm a data-use receipt appears with authority and counts.
9. Click `Run safety check`.
10. Confirm 6 of 7 safety checks pass, with revocation pending.
11. Click `Stop this data from being used again`.
12. Click `Scan note` again.
13. Confirm revoked values are forced to blocked.
14. Click `Run safety check`.
15. Confirm 7 of 7 safety checks pass.

## Four-Minute Script

0:00-0:20:
"I picked governance: what did the agent use, whose authority allowed it, and how do you stop it. I built Reclaim AI for a Portland nonprofit caseworker who wants AI help without accidentally exposing client data."

0:20-0:50:
"This is the messy note they might paste into Claude: client identity, health context, housing hardship, payment info, plus an accidental API key and password."

0:50-1:40:
"The cockpit scans locally with browser code, not an AI classifier. Secrets and payment data are blocked. Identity and contact data are masked."

1:40-2:20:
"The user can change the permission category by category. The right panel shows the exact prompt the AI would see."

2:20-3:00:
"When the user creates the request, the app records a receipt: what was detected, what was allowed, what was masked, what was blocked, and whose approval was used."

3:00-3:35:
"Now I stop this data from being used again. Re-scanning the same data forces every matching original value to blocked without storing the original private text."

3:35-4:00:
"This does not pretend to unsend data from an outside provider. It prevents unnecessary disclosure, makes consent visible, and proves future-use blocking for what this app controls."

## Last 15 Minutes

- Run the full golden path once.
- Verify `README.md` explains what is real and simulated.
- Open in a clean browser.
- Submit the repo and working link before polishing.
- Stop coding after submission unless a blocking bug appears.
