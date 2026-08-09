# Reclaim AI Final Demo Pack

Live demo: https://abishop1990.github.io/reclaim-ai/?v=5e3f4fa

Repo: https://github.com/abishop1990/reclaim-ai

## Repeat This Sentence

Reclaim AI does not promise to delete data from OpenAI or Claude after the fact; it prevents unnecessary disclosure up front, records what was allowed, and proves future-use blocking.

Short version:

Reclaim AI turns vague AI privacy promises into visible permissions you can inspect, prove, and revoke.

## 20-Second Opener

I picked governance because most people using AI cannot answer three basic questions: what did the AI see, who allowed it, and how can I stop that data from being used again?

Reclaim AI is built for a Portland nonprofit caseworker who wants AI help rewriting a client note without exposing identity, health, housing, payment, or account-secret data.

## Four-Minute Run Of Show

### 0:00-0:25 - Stakes

Say:

"AI privacy usually asks people to trust a settings page or a policy they never read. Reclaim AI makes the data decision visible before the prompt leaves the browser."

Click:

- Start on the clean deployed page.
- Point to the promise box: "The prepared request contains only what you approve."

### 0:25-0:55 - Load The Realistic Local Story

Click:

- `Reset` if anything is already loaded
- `Load Portland case note`

Say:

"This is the kind of messy note a caseworker might paste into Claude: a client name, DOB, phone, address, SSN, medical context, income, payment card, plus an accidental account secret and plaintext password."

Avoid:

- Do not dwell on every raw value.
- Do not imply this is real client data. It is synthetic.

### 0:55-1:40 - Scan Locally

Click:

- `Scan note`

Say:

"The important part: this scan happened locally in the browser. It is not asking an AI whether sensitive data is safe to send to AI."

Point to:

- The reassurance banner.
- The finding counts.
- "Possible account secret," "Government ID," and "Payment card" blocked by default.
- `Plain-English Findings`.

### 1:40-2:20 - Show Permission Control

Say:

"A non-technical user does not need to read raw logs. They see plain categories, plain reasons, and simple choices: allowed, masked, or blocked."

Click:

- Optionally toggle one low-risk category to show the safe prompt changes.

Avoid:

- Do not over-customize during the demo. One toggle is enough.
- Do not click every permission control.

### 2:20-2:55 - Create The Safe Request And Receipt

Click:

- `Create safe AI request`

Say:

"Now the AI request is prepared with placeholders instead of secrets. The receipt records what was found, what was blocked, what was masked, and whose approval was used."

Point to:

- `What Will Be Shared`
- `What AI Was Allowed To See`
- `Trust Boundary`

### 2:55-3:20 - Safety Check

Click:

- `Run safety check`

Say:

"Before revocation, six of seven checks pass. The pending check is intentional: we have not revoked yet."

### 3:20-3:45 - Revoke And Prove Future Blocking

Click:

- `Stop this data from being used again`
- `Scan note`
- `Run safety check`

Say:

"After revocation, re-scanning the same data forces every matching original value to blocked. The safety check moves to seven of seven."

Expected:

- Before revocation: `6/7 passed`.
- After revocation: `7/7 passed`.

### 3:45-4:00 - Honest Close

Say:

"This does not pretend to delete data from OpenAI or Claude after it has already left. It changes the trust boundary: detect locally, minimize before sharing, create a permission receipt, and prove future-use blocking in the wrapper."

## 10-Second Closer

Reclaim AI is for the person behind the prompt. It gives them a simple answer to what AI saw, why it was allowed, and how to stop it next time.

## Submission Blurb

Reclaim AI is a local AI data-permission cockpit for non-technical users. Built around a Portland nonprofit caseworker workflow, it scans messy notes in the browser, explains sensitive findings in plain English, prepares a sanitized AI request, records a permission receipt, and proves future-use blocking after revocation. It does not claim provider-side deletion; it makes consent visible before data leaves.

Alternate shorter submission blurb:

Reclaim AI is a governance cockpit for non-technical AI users. Built around a Portland nonprofit caseworker workflow, it scans sensitive notes locally in the browser, shows what an AI request is trying to use, creates a plain-language permission receipt, and proves future-use blocking after revocation. It does not claim provider-side deletion; it makes consent, sharing, and revocation visible before data leaves the user's control.

## Judge Questions

### Does this send sensitive text to an AI for analysis?

No. The scanner is deterministic browser JavaScript. The AI response in the demo is mocked and labeled.

### Can you force Claude or OpenAI to delete data?

No, and the app says so. Reclaim AI controls the wrapper boundary: what gets shared, what gets recorded, and what is blocked in future local use.

### Is regex enough for production sensitive-data detection?

No. This is a demo of the governance pattern. Production would combine deterministic rules, local classifiers, organization policy, testing, and human review.

### Why is this more than a DLP scanner?

DLP usually tells an organization what leaked. Reclaim AI explains the decision to the person using AI and gives them a receipt plus a stop control.

### Why does this fit Governance?

It answers the governance questions directly: what did the AI try to use, whose authority allowed it, what was blocked, and how can future access stop?

### Why is this locally relevant?

Small Portland nonprofits, schools, clinics, and legal-aid groups already use AI but often lack security teams. This gives them a practical Monday-morning workflow.

### What is real in the demo?

Local scanning, data categorization, permission controls, sanitized prompt generation, receipt creation, tamper checking, safety checks, and future-use blocking.

### What is simulated?

The model response and provider integration. No external AI model receives the sample note in the demo.

### Can OpenAI or Claude ignore this?

Yes, if raw data is sent directly to them outside this wrapper. Reclaim AI's job is to move the trust boundary earlier: detect locally, minimize before sharing, record permission, and block future reuse. It does not rely on provider promises to protect data that should never have been sent.

## Do Not Say

- "We guarantee deletion from AI providers."
- "This makes the user compliant."
- "This catches every sensitive value."
- "The receipt is a legal audit log."
- "The data is encrypted in production."
- "Claude/OpenAI integration is finished."

## Say Instead

- "This makes risky AI sharing visible before it happens."
- "Revocation means future-use blocking inside the wrapper."
- "The demo is honest about what is real and what is simulated."
- "It gives non-technical users agency without making them read a privacy policy."
- "The response is mocked so the governance layer is testable without network or model behavior."

## Hype Lines

- The privacy setting becomes a button you can understand.
- Before AI sees the note, the user sees the risk.
- Consent is not a checkbox. It is a receipt, a boundary, and a stop control.
- Reclaim AI is a seatbelt for everyday AI use.
- Own the data before the model sees it.
- Scan locally. Share deliberately. Revoke with proof.

## Do Not Click During The Four-Minute Demo

- Do not download the receipt unless asked.
- Do not manually change every permission toggle.
- Do not scroll through all raw sample text.
- Do not dwell on hashes, JSON, or implementation details unless asked.
- Do not refresh mid-demo unless something breaks.
- Do not run the safety check before loading and scanning the note.
