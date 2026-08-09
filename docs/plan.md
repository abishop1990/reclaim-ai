# Reclaim AI Build Plan

## Target User

A Portland nonprofit caseworker who wants AI help rewriting a client-support note without exposing client identity, health context, payment details, passwords, or API keys.

## Core Promise

"You own the original. The prepared request contains only what you approve."

## MVP Scope

- Single-page local app.
- Synthetic Portland case note.
- Local sensitive-data scanner.
- Plain-English reasons.
- Allow/mask/block category controls.
- Safe prompt preview.
- Mock provider response.
- Data-use receipt.
- Receipt integrity hash.
- Visible proof checks.
- Revocation that blocks future local reuse of matching values.

## Acceptance Tests

- The sample detects email, phone, SSN, DOB, address, API key, password, credit card, health context, financial context, and legal/housing context.
- Secrets and passwords default to blocked.
- Contact and client identity data default to masked.
- Changing a permission updates the safe prompt.
- A mock receipt records what was detected, allowed, masked, and blocked.
- The receipt integrity hash verifies locally.
- Revoking a receipt marks it revoked and stores value hashes.
- Re-scanning the same note forces matching values to blocked with a revoked explanation.

## Hackathon Criteria Fit

- Technical skill: real client-side scanning, state, sanitization, receipts, integrity checks, proof checks, and revocation.
- Problem fit: directly answers what the agent used, who allowed it, and how to stop future use.
- Local impact: Portland nonprofit/caseworker workflow that could be used Monday.
- Ingenuity: combines DLP, consent receipts, and revocation semantics for non-technical users.
- Demo: one tight golden path with visible before/after behavior.
