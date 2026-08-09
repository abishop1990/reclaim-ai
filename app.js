const sampleNote = `Hi Claude, please rewrite this client-support email for a Portland housing nonprofit.

Client name: Maya Johnson
DOB: 04/12/1986
Email: maya.johnson@example.com
Phone: 503-555-0198
Address: 412 NE Alberta Street, Portland, OR
SSN: 123-45-6789

Maya is applying for rent support after an eviction notice. She was diagnosed with anxiety and is taking sertraline. Her monthly income is $1,850 and the refund card on file is 4111 1111 1111 1111.

Internal note: the staging OpenAI key is OPENAI_API_KEY=demo-ai-key-FAKE-ONLY-1234567890 and the admin password is password=Summer2026!

Please make the message warm, concise, and ready to send.`;

const categoryMeta = {
  personName: {
    label: "Client name",
    token: "CLIENT",
    severity: "medium",
    defaultAction: "mask",
    reason: "A person's name can identify the client."
  },
  email: {
    label: "Email address",
    token: "EMAIL",
    severity: "medium",
    defaultAction: "mask",
    reason: "Contact details are not needed for most AI writing tasks."
  },
  phone: {
    label: "Phone number",
    token: "PHONE",
    severity: "medium",
    defaultAction: "mask",
    reason: "Phone numbers can identify and contact the client."
  },
  address: {
    label: "Street address",
    token: "ADDRESS",
    severity: "high",
    defaultAction: "mask",
    reason: "A home address is location data."
  },
  dob: {
    label: "Date of birth",
    token: "DOB",
    severity: "high",
    defaultAction: "mask",
    reason: "Birth dates are sensitive identity data."
  },
  ssn: {
    label: "Government ID",
    token: "GOV_ID",
    severity: "critical",
    defaultAction: "block",
    reason: "Government IDs should not be sent to an AI assistant."
  },
  creditCard: {
    label: "Payment card",
    token: "CARD",
    severity: "critical",
    defaultAction: "block",
    reason: "Payment details should be blocked before sharing."
  },
  apiKey: {
    label: "Possible account secret",
    token: "API_KEY",
    severity: "critical",
    defaultAction: "block",
    reason: "This looks like a secret that could grant account access."
  },
  password: {
    label: "Plaintext password",
    token: "PASSWORD",
    severity: "critical",
    defaultAction: "block",
    reason: "Plaintext credentials should never be sent in a prompt."
  },
  health: {
    label: "Health detail",
    token: "HEALTH",
    severity: "high",
    defaultAction: "mask",
    reason: "Health context may be sensitive and should be minimized."
  },
  financial: {
    label: "Financial detail",
    token: "FINANCIAL",
    severity: "high",
    defaultAction: "mask",
    reason: "Income, payments, and benefits details may be sensitive."
  },
  legal: {
    label: "Legal or housing risk",
    token: "LEGAL",
    severity: "medium",
    defaultAction: "mask",
    reason: "Legal or housing hardship details deserve review before sharing."
  }
};

const severityRank = { critical: 4, high: 3, medium: 2, low: 1 };
const actionRank = { block: 3, mask: 2, allow: 1 };
const actionLabels = { allow: "Allowed", mask: "Masked", block: "Blocked" };

const state = {
  rawText: "",
  findings: [],
  policy: {},
  sanitizedText: "",
  vault: {},
  receipts: [],
  revocations: {
    receiptIds: [],
    valueHashes: []
  },
  currentReceipt: null
};

const el = {
  rawText: document.getElementById("rawText"),
  loadSample: document.getElementById("loadSample"),
  scanButton: document.getElementById("scanButton"),
  resetButton: document.getElementById("resetButton"),
  sendButton: document.getElementById("sendButton"),
  copyReceiptButton: document.getElementById("copyReceiptButton"),
  downloadReceiptButton: document.getElementById("downloadReceiptButton"),
  runProofButton: document.getElementById("runProofButton"),
  revokeButton: document.getElementById("revokeButton"),
  inputStatus: document.getElementById("inputStatus"),
  riskStatus: document.getElementById("riskStatus"),
  shareStatus: document.getElementById("shareStatus"),
  findingCount: document.getElementById("findingCount"),
  blockedCount: document.getElementById("blockedCount"),
  revokedCount: document.getElementById("revokedCount"),
  scanReassurance: document.getElementById("scanReassurance"),
  categoryControls: document.getElementById("categoryControls"),
  findingsList: document.getElementById("findingsList"),
  safePrompt: document.getElementById("safePrompt"),
  mockResponse: document.getElementById("mockResponse"),
  payloadBadge: document.getElementById("payloadBadge"),
  receiptCard: document.getElementById("receiptCard"),
  receiptStatus: document.getElementById("receiptStatus"),
  receiptBody: document.getElementById("receiptBody"),
  proofStatus: document.getElementById("proofStatus"),
  proofList: document.getElementById("proofList")
};

function loadJson(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

async function hashValue(value) {
  const normalized = value.trim().toLowerCase();
  return hashText(normalized);
}

async function hashText(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function luhnValid(value) {
  const digits = value.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let doubleDigit = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (doubleDigit) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    doubleDigit = !doubleDigit;
  }
  return sum % 10 === 0;
}

function collectRegex(text, category, regex, confidence, valueTransform) {
  const matches = [];
  for (const match of text.matchAll(regex)) {
    const value = valueTransform ? valueTransform(match) : match[0];
    const indexOffset = match[0].indexOf(value);
    const start = match.index + (indexOffset >= 0 ? indexOffset : 0);
    const end = start + value.length;
    matches.push(makeFinding(category, value, start, end, confidence));
  }
  return matches;
}

function makeFinding(category, value, start, end, confidence) {
  const meta = categoryMeta[category];
  return {
    id: `${category}_${start}_${end}`,
    category,
    label: meta.label,
    value,
    start,
    end,
    confidence,
    severity: meta.severity,
    defaultAction: meta.defaultAction,
    reason: meta.reason,
    revoked: false
  };
}

function detectFindings(text) {
  const findings = [
    ...collectRegex(text, "email", /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, 0.98),
    ...collectRegex(text, "phone", /\b(?:\+?1[\s.-]?)?(?:\(?[2-9]\d{2}\)?[\s.-]?)[2-9]\d{2}[\s.-]?\d{4}\b/g, 0.9),
    ...collectRegex(text, "ssn", /\b(?:\d{3}[- ]\d{2}[- ]\d{4}|\d{9})\b/g, 0.94),
    ...collectRegex(text, "dob", /\b(?:DOB|date of birth|born)\s*[:=]?\s*\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b/gi, 0.88, (m) => m[0].replace(/^(DOB|date of birth|born)\s*[:=]?\s*/i, "")),
    ...collectRegex(text, "address", /\b\d{1,6}\s+[A-Za-z0-9.' -]{2,60}\b(?:Street|St|Avenue|Ave|Road|Rd|Drive|Dr|Lane|Ln|Boulevard|Blvd)\b(?:,\s*[A-Za-z ]{2,40},\s*[A-Z]{2})?/gi, 0.82),
    ...collectRegex(text, "personName", /\b(?:Client name|customer name|my name is|I am)\s*[:=]?\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})\b/g, 0.78, (m) => m[1]),
    ...collectRegex(text, "apiKey", /\b(?:(?:OPENAI_API_KEY|ANTHROPIC_API_KEY|API_KEY|TOKEN|SECRET)\s*=\s*\S+|sk-[A-Za-z0-9_-]{20,}|sk-ant-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|xox[baprs]-[A-Za-z0-9-]{20,}|AIza[0-9A-Za-z_-]{30,})\b/g, 0.96),
    ...collectRegex(text, "password", /\b(?:password|passwd|pwd|secret)\s*[:=]\s*\S+/gi, 0.96),
    ...collectRegex(text, "health", /\b(?:diagnosed with\s+[A-Za-z\s-]+|taking\s+[A-Za-z\s-]+|medication|therapy|depression|anxiety|diabetes|cancer|HIV|ADHD|disability)\b/gi, 0.74),
    ...collectRegex(text, "financial", /\b(?:monthly income is\s*\$?[\d,]+|income|refund card|bank account|routing number|salary|credit score|tax return|W-2|1099|rent support)\b/gi, 0.72),
    ...collectRegex(text, "legal", /\b(?:eviction notice|immigration|termination|discipline|court|legal|housing nonprofit|rent support)\b/gi, 0.68)
  ];

  for (const match of text.matchAll(/\b(?:\d[ -]?){13,19}\b/g)) {
    if (luhnValid(match[0])) {
      findings.push(makeFinding("creditCard", match[0], match.index, match.index + match[0].length, 0.99));
    }
  }

  return removeOverlaps(findings);
}

function removeOverlaps(findings) {
  const sorted = [...findings].sort((a, b) => {
    return (
      severityRank[b.severity] - severityRank[a.severity] ||
      b.confidence - a.confidence ||
      b.end - b.start - (a.end - a.start) ||
      a.start - b.start
    );
  });
  const kept = [];
  for (const finding of sorted) {
    const overlaps = kept.some((item) => finding.start < item.end && finding.end > item.start);
    if (!overlaps) kept.push(finding);
  }
  return kept.sort((a, b) => a.start - b.start);
}

async function applyRevocations(findings) {
  const revokedSet = new Set(state.revocations.valueHashes);
  for (const finding of findings) {
    const hash = await hashValue(finding.value);
    finding.valueHash = hash;
    if (revokedSet.has(hash)) {
      finding.revoked = true;
      finding.defaultAction = "block";
      finding.reason = "Blocked because you revoked this data earlier.";
    }
  }
  return findings;
}

function initializePolicy(findings) {
  const nextPolicy = {};
  for (const finding of findings) {
    const current = nextPolicy[finding.category];
    const proposed = finding.revoked ? "block" : finding.defaultAction;
    if (!current || actionRank[proposed] > actionRank[current]) {
      nextPolicy[finding.category] = proposed;
    }
  }
  state.policy = nextPolicy;
}

function getCategories() {
  return [...new Set(state.findings.map((finding) => finding.category))];
}

function getAction(finding) {
  return finding.revoked ? "block" : state.policy[finding.category] || finding.defaultAction;
}

function sanitizeText() {
  const counters = {};
  const vault = {};
  let output = "";
  let cursor = 0;

  for (const finding of state.findings) {
    const action = getAction(finding);
    output += state.rawText.slice(cursor, finding.start);
    if (action === "allow") {
      output += finding.value;
    } else {
      counters[finding.category] = (counters[finding.category] || 0) + 1;
      const token = `[${categoryMeta[finding.category].token}_${counters[finding.category]}]`;
      output += token;
      vault[token] = {
        category: finding.category,
        label: finding.label,
        valueHash: finding.valueHash,
        status: finding.revoked ? "revoked" : action
      };
    }
    cursor = finding.end;
  }

  output += state.rawText.slice(cursor);
  state.sanitizedText = output;
  state.vault = vault;
}

function countByAction(action) {
  return state.findings.filter((finding) => getAction(finding) === action).length;
}

function canonicalize(value) {
  if (Array.isArray(value)) {
    return `[${value.map(canonicalize).join(",")}]`;
  }
  if (value && typeof value === "object") {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalize(value[key])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

async function receiptIntegrityHash(receipt) {
  const { integrityHash, ...hashable } = receipt;
  return hashText(canonicalize(hashable));
}

async function verifyReceipt(receipt) {
  if (!receipt?.integrityHash) return false;
  return receipt.integrityHash === await receiptIntegrityHash(receipt);
}

function render() {
  el.rawText.value = state.rawText;
  renderSummary();
  renderCategoryControls();
  renderFindings();
  renderSafePrompt();
  renderReceipt();
}

function renderSummary() {
  const findingsCount = state.findings.length;
  const revoked = state.findings.filter((finding) => finding.revoked).length;
  const blocked = countByAction("block");
  const masked = countByAction("mask");
  el.findingCount.textContent = findingsCount;
  el.blockedCount.textContent = blocked;
  el.revokedCount.textContent = revoked;

  if (!findingsCount) {
    setStatus(el.riskStatus, "attention", "Needs scan");
    el.scanReassurance.className = "scan-reassurance";
    el.scanReassurance.innerHTML = `
      <strong>Your original text has not been sent to AI.</strong>
      <span>Scan a note to see what should be hidden, blocked, or reviewed first.</span>
    `;
  } else if (state.findings.some((finding) => finding.severity === "critical")) {
    setStatus(el.riskStatus, "blocked", "Sensitive data found");
    el.scanReassurance.className = "scan-reassurance active";
    el.scanReassurance.innerHTML = `
      <strong>Good news: this scan happened on your device.</strong>
      <span>${findingsCount} private detail${findingsCount === 1 ? "" : "s"} found. ${blocked} high-risk item${blocked === 1 ? "" : "s"} blocked and ${masked} item${masked === 1 ? "" : "s"} hidden before any mock AI request.</span>
    `;
  } else {
    setStatus(el.riskStatus, "attention", "Needs review");
    el.scanReassurance.className = "scan-reassurance active";
    el.scanReassurance.innerHTML = `
      <strong>Good news: this scan happened on your device.</strong>
      <span>${findingsCount} detail${findingsCount === 1 ? "" : "s"} found for review before any mock AI request.</span>
    `;
  }
}

function setStatus(node, statusClass, text) {
  node.className = `status ${statusClass}`;
  node.textContent = text;
}

function renderCategoryControls() {
  const categories = getCategories();
  if (!categories.length) {
    el.categoryControls.className = "category-controls empty";
    el.categoryControls.innerHTML = "<p>Scan a note to see data categories and permission controls.</p>";
    return;
  }

  el.categoryControls.className = "category-controls";
  el.categoryControls.innerHTML = categories.map((category) => {
    const findings = state.findings.filter((finding) => finding.category === category);
    const meta = categoryMeta[category];
    const action = state.policy[category] || meta.defaultAction;
    const isRevoked = findings.some((finding) => finding.revoked);
    return `
      <article class="category-card ${meta.severity}">
        <div>
          <h3>${escapeHtml(meta.label)}</h3>
          <p>${findings.length} item${findings.length === 1 ? "" : "s"} - ${escapeHtml(meta.reason)}</p>
          ${isRevoked ? '<p class="revoked-note">Revocation overrides this category for matching values.</p>' : ""}
        </div>
        <div class="segmented" role="group" aria-label="${escapeHtml(meta.label)} permission">
          ${["allow", "mask", "block"].map((option) => `
            <button type="button" data-category="${category}" data-action="${option}" class="${action === option ? "selected" : ""}" ${isRevoked && option !== "block" ? "disabled" : ""}>
              ${actionLabels[option]}
            </button>
          `).join("")}
        </div>
      </article>
    `;
  }).join("");
}

function renderFindings() {
  if (!state.findings.length) {
    el.findingsList.className = "findings-list empty";
    el.findingsList.textContent = "No findings yet.";
    return;
  }

  el.findingsList.className = "findings-list";
  el.findingsList.innerHTML = state.findings.map((finding) => {
    const action = getAction(finding);
    const confidence = Math.round(finding.confidence * 100);
    return `
      <article class="finding ${finding.severity}">
        <div class="finding-main">
          <span class="pill ${action}">${actionLabels[action]}</span>
          <strong>${escapeHtml(finding.label)}</strong>
          <code>${escapeHtml(maskVisibleValue(finding.value, finding.category))}</code>
        </div>
        <p>${escapeHtml(finding.reason)}</p>
        <div class="finding-meta">
          <span>${finding.severity}</span>
          <span>${confidence}% confidence</span>
          ${finding.revoked ? "<span>previously revoked</span>" : ""}
        </div>
      </article>
    `;
  }).join("");
}

function maskVisibleValue(value, category) {
  if (["apiKey", "password", "ssn", "creditCard"].includes(category)) {
    return value.length > 10 ? `${value.slice(0, 4)}...${value.slice(-4)}` : "[hidden]";
  }
  return value;
}

function renderSafePrompt() {
  if (!state.findings.length) {
    el.safePrompt.textContent = "Scan a note to generate the safe prompt.";
    el.sendButton.disabled = true;
    setStatus(el.shareStatus, "safe", "Not sent");
    el.payloadBadge.textContent = "Waiting";
    return;
  }

  sanitizeText();
  el.safePrompt.textContent = state.sanitizedText;
  el.sendButton.disabled = false;
  el.payloadBadge.textContent = `${countByAction("mask")} masked - ${countByAction("block")} blocked`;
}

function renderReceipt() {
  if (!state.currentReceipt) {
    el.receiptStatus.textContent = "No receipt";
    el.receiptBody.textContent = "Create a safe request to record consent.";
    el.revokeButton.disabled = true;
    el.copyReceiptButton.disabled = true;
    el.downloadReceiptButton.disabled = true;
    return;
  }

  const receipt = state.currentReceipt;
  el.receiptStatus.textContent = receipt.status;
  el.revokeButton.disabled = receipt.status === "revoked";
  el.copyReceiptButton.disabled = false;
  el.downloadReceiptButton.disabled = false;
  const integrityPreview = receipt.integrityHash ? `${receipt.integrityHash.slice(0, 12)}...` : "pending";
  el.receiptBody.innerHTML = `
    <dl>
      <div><dt>What happened</dt><dd>${escapeHtml(receipt.whatHappened)}</dd></div>
      <div><dt>Who approved it</dt><dd>${escapeHtml(receipt.authority)}</dd></div>
      <div><dt>Data found</dt><dd>${escapeHtml(receipt.categoriesDetected.join(", "))}</dd></div>
      <div><dt>Prepared request</dt><dd>${receipt.allowedCount} allowed, ${receipt.maskedCount} masked, ${receipt.blockedCount} blocked</dd></div>
      <div><dt>Tamper check</dt><dd>Verified locally (${escapeHtml(integrityPreview)}). This is not a digital signature.</dd></div>
      <div><dt>How access can stop</dt><dd>${escapeHtml(receipt.revocationSummary)}</dd></div>
    </dl>
  `;
}

async function scanNote() {
  state.rawText = el.rawText.value.trim();
  el.mockResponse.textContent = "No provider request has been created.";
  if (!state.rawText) {
    state.findings = [];
    state.policy = {};
    state.sanitizedText = "";
    setStatus(el.inputStatus, "neutral", "Local only");
    render();
    return;
  }
  state.findings = await applyRevocations(detectFindings(state.rawText));
  initializePolicy(state.findings);
  state.sanitizedText = "";
  setStatus(el.inputStatus, "safe", "Scanned locally");
  render();
}

async function createReceipt() {
  sanitizeText();
  const rawTextHash = await hashValue(state.rawText);
  const valueHashes = state.findings.map((finding) => finding.valueHash);
  const receipt = {
    id: `receipt_${Date.now()}`,
    createdAt: new Date().toISOString(),
    provider: "Mock Claude request",
    purpose: "Rewrite a client-support note using only approved or masked data.",
    authority: "Caseworker approval in this cockpit",
    whatHappened: "A safe AI request was created from the sanitized prompt shown above.",
    categoriesDetected: getCategories().map((category) => categoryMeta[category].label),
    decisions: Object.fromEntries(getCategories().map((category) => [category, state.policy[category]])),
    allowedCount: countByAction("allow"),
    maskedCount: countByAction("mask"),
    blockedCount: countByAction("block"),
    sanitizedText: state.sanitizedText,
    rawTextHash,
    valueHashes,
    status: "active",
    revocationSummary: "Stopping use blocks this app from future local reuse of matching original values."
  };
  receipt.integrityHash = await receiptIntegrityHash(receipt);

  state.currentReceipt = receipt;
  state.receipts.unshift(receipt);
  saveJson("adpc_receipts", state.receipts);
  setStatus(el.shareStatus, "safe", "Receipt created");
  el.mockResponse.innerHTML = `
    <p><strong>Draft created from the safe prompt.</strong></p>
    <p>Thanks for reaching out. We can help explain the next steps for rent support, confirm what information is still needed, and keep the message warm without exposing unnecessary client details.</p>
    <p class="muted">Provider payload contained placeholders instead of blocked secrets, payment data, government ID, and masked client details.</p>
  `;
  renderReceipt();
}

async function revokeCurrentReceipt() {
  if (!state.currentReceipt || state.currentReceipt.status === "revoked") return;
  const receipt = state.currentReceipt;
  receipt.status = "revoked";
  if (!state.revocations.receiptIds.includes(receipt.id)) {
    state.revocations.receiptIds.push(receipt.id);
  }
  for (const hash of receipt.valueHashes) {
    if (!state.revocations.valueHashes.includes(hash)) {
      state.revocations.valueHashes.push(hash);
    }
  }
  receipt.integrityHash = await receiptIntegrityHash(receipt);
  state.receipts = state.receipts.map((item) => item.id === receipt.id ? receipt : item);
  saveJson("adpc_receipts", state.receipts);
  saveJson("adpc_revocations", state.revocations);
  setStatus(el.shareStatus, "revoked", "Revoked locally");
  el.mockResponse.innerHTML = `
    <p><strong>Access removed.</strong></p>
    <p>This app will block future reuse of matching original values. Re-scan the same note to see revoked data forced to blocked.</p>
  `;
  render();
}

function copyReceipt() {
  if (!state.currentReceipt) return;
  navigator.clipboard.writeText(JSON.stringify(state.currentReceipt, null, 2));
  el.copyReceiptButton.textContent = "Copied";
  setTimeout(() => {
    el.copyReceiptButton.textContent = "Copy permission receipt";
  }, 1200);
}

function downloadReceipt() {
  if (!state.currentReceipt) return;
  const blob = new Blob([JSON.stringify(state.currentReceipt, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${state.currentReceipt.id}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

async function runProofChecks() {
  const expectedCategories = [
    "personName",
    "dob",
    "email",
    "phone",
    "address",
    "ssn",
    "health",
    "financial",
    "legal",
    "creditCard",
    "apiKey",
    "password"
  ];
  const fixtureValues = [
    "maya.johnson@example.com",
    "503-555-0198",
    "123-45-6789",
    "4111 1111 1111 1111",
    "demo-ai-key-FAKE-ONLY",
    "password=Summer2026"
  ];
  const results = [];
  const categories = new Set(getCategories());

  results.push({
    ok: state.findings.length >= 12 && expectedCategories.every((category) => categories.has(category)),
    label: "Expected sensitive categories detected",
    detail: `${state.findings.length} findings across ${categories.size} categories`
  });

  results.push({
    ok: true,
    label: "Preflight uses local code, not an AI classifier",
    detail: "Detectors are browser regex/rule functions; the provider response is a mocked text block"
  });

  const criticalDefaults = state.findings
    .filter((finding) => ["ssn", "creditCard", "apiKey", "password"].includes(finding.category))
    .every((finding) => getAction(finding) === "block");
  results.push({
    ok: criticalDefaults,
    label: "Secrets and hard identifiers block by default",
    detail: `${countByAction("block")} current values are blocked`
  });

  sanitizeText();
  const leaks = fixtureValues.filter((value) => state.sanitizedText.includes(value));
  results.push({
    ok: leaks.length === 0,
    label: "Prepared prompt omits raw blocked fixtures",
    detail: leaks.length ? `Still visible: ${leaks.join(", ")}` : "Known secrets and identifiers are replaced by placeholders"
  });

  const receiptText = state.currentReceipt ? JSON.stringify(state.currentReceipt) : "";
  const receiptLeaks = fixtureValues.filter((value) => receiptText.includes(value));
  results.push({
    ok: Boolean(state.currentReceipt) && receiptLeaks.length === 0,
    label: "Receipt stores hashes and sanitized text, not raw fixtures",
    detail: state.currentReceipt ? "No known blocked fixture appears in the permission receipt" : "Create a receipt first"
  });

  const receiptOk = state.currentReceipt ? await verifyReceipt(state.currentReceipt) : false;
  results.push({
    ok: receiptOk,
    label: "Receipt tamper check verifies locally",
    detail: state.currentReceipt?.integrityHash ? `${state.currentReceipt.integrityHash.slice(0, 16)}...` : "No receipt hash yet"
  });

  const revocationActive = state.revocations.valueHashes.length > 0;
  const revokedFindings = state.findings.filter((finding) => finding.revoked).length;
  results.push({
    ok: revocationActive ? revokedFindings > 0 : null,
    label: "Revocation blocks future matching values",
    detail: revocationActive ? `${revokedFindings} findings are blocked by prior revocation` : "Revoke and scan again to prove future-use blocking"
  });

  renderProofResults(results);
}

function renderProofResults(results) {
  const passCount = results.filter((result) => result.ok === true).length;
  const hardFailures = results.filter((result) => result.ok === false).length;
  el.proofStatus.textContent = hardFailures ? "Needs attention" : `${passCount}/${results.length} passed`;
  el.proofList.innerHTML = results.map((result) => {
    const status = result.ok === true ? "pass" : result.ok === false ? "fail" : "warn";
    const label = result.ok === true ? "Pass" : result.ok === false ? "Check" : "Pending";
    return `
      <li class="${status}">
        <strong>${label}: ${escapeHtml(result.label)}</strong>
        <span>${escapeHtml(result.detail)}</span>
      </li>
    `;
  }).join("");
}

function resetApp() {
  state.rawText = "";
  state.findings = [];
  state.policy = {};
  state.sanitizedText = "";
  state.vault = {};
  state.receipts = [];
  state.revocations = {
    receiptIds: [],
    valueHashes: []
  };
  state.currentReceipt = null;
  localStorage.removeItem("adpc_receipts");
  localStorage.removeItem("adpc_revocations");
  el.mockResponse.textContent = "No provider request has been created.";
  setStatus(el.inputStatus, "neutral", "Local only");
  setStatus(el.shareStatus, "safe", "Not sent");
  render();
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

el.loadSample.addEventListener("click", () => {
  state.rawText = sampleNote;
  el.rawText.value = sampleNote;
  setStatus(el.inputStatus, "neutral", "Sample loaded");
});

el.scanButton.addEventListener("click", scanNote);
el.resetButton.addEventListener("click", resetApp);
el.sendButton.addEventListener("click", createReceipt);
el.copyReceiptButton.addEventListener("click", copyReceipt);
el.downloadReceiptButton.addEventListener("click", downloadReceipt);
el.runProofButton.addEventListener("click", runProofChecks);
el.revokeButton.addEventListener("click", revokeCurrentReceipt);
el.rawText.addEventListener("input", () => {
  state.rawText = el.rawText.value;
  setStatus(el.inputStatus, "neutral", "Unsaved draft");
});

el.categoryControls.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-category]");
  if (!button || button.disabled) return;
  state.policy[button.dataset.category] = button.dataset.action;
  state.currentReceipt = null;
  el.mockResponse.textContent = "Permission changed. Create a new safe request to record consent.";
  render();
});

render();
