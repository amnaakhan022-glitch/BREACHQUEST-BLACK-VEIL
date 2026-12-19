
// ===============================================
// BLACK VEIL - CYBER INCIDENT INVESTIGATION GAME
// Educational simulation for NUTECH CS290
// ===============================================

const app = document.getElementById("app");
const startBtn = document.getElementById("startBtn");

let currentStage = 0;
let score = 0;
let hintsUsed = 0;
let mistakes = 0;
let completed = [];
let elapsedSeconds = 0;
let timerInterval = null;

const stages = [
    {
        title: "The Intercepted Message",
        category: "CRYPTOGRAPHY / CONFIDENTIALITY",
        difficulty: "DIFFICULTY: MEDIUM",
        subtitle: "An encrypted message was recovered from a compromised research workstation.",
        evidence: `
            <div class="evidence-card">
                <h3>Evidence A — Intercepted transmission</h3>
                <p>An unknown user left the following encrypted message in a temporary directory.</p>
                <p class="code-evidence">GLIGO XLI EVGLMZI VSSQ</p>
                <p>Message format: alphabetic substitution. Spaces and numbers are unchanged.</p>
            </div>

            <div class="evidence-card">
                <h3>Evidence B — Recovered operator note</h3>
                <p>"The operator used a fixed rotation. The key is the number of sides of the geometric shape used in the university's emergency logo."</p>
                <p>Recovered note status: PARTIALLY DAMAGED</p>
            </div>

            <div class="evidence-card">
                <h3>Evidence C — Encryption observation</h3>
                <p>The message uses a Caesar substitution cipher. Each letter has been shifted forward by the same number of positions.</p>
                <p>To recover the original message, reverse the rotation.</p>
            </div>

            <div class="evidence-card">
                <h3>Analyst instruction</h3>
                <p>Do not guess the plaintext. Determine the rotation from the recovered note, then decode the entire message. Preserve the spaces between words.</p>
            </div>
        `,
        task: `
            <h3>Decryption console</h3>
            <p>Enter the complete recovered message in lowercase. Keep the spaces between words.</p>
            <label class="field-label" for="answer">DECRYPTED MESSAGE</label>
            <input id="answer" type="text" placeholder="Enter the message you decoded..." autocomplete="off">
        `,
        hint: "A square has four sides. The encryption shifted letters forward, so reverse the shift to decrypt the message.",
        validate: () => {
            const value = document.getElementById("answer").value
                .trim().toLowerCase().replace(/\s+/g, " ");
            return value === "check the archive room";
        }
    },

    {
        title: "The Identity Breach",
        category: "AUTHENTICATION / ACCESS CONTROL",
        difficulty: "DIFFICULTY: MEDIUM-HARD",
        subtitle: "The archive server records show several unusual authentication events.",
        evidence: `
            <div class="evidence-card full">
                <h3>Evidence A — Authentication event log</h3>
                <table class="log-table">
                    <tr><th>TIME</th><th>ACCOUNT</th><th>ORIGIN</th><th>EVENT</th></tr>
                    <tr><td>08:12</td><td>research.admin</td><td>Campus LAN</td><td>Successful login</td></tr>
                    <tr><td>02:11</td><td>svc_backup</td><td>External VPN</td><td>Failed login</td></tr>
                    <tr><td>02:12</td><td>svc_backup</td><td>External VPN</td><td>Failed login</td></tr>
                    <tr><td>02:14</td><td>svc_backup</td><td>External VPN</td><td>Successful login</td></tr>
                    <tr><td>02:18</td><td>lab.operator</td><td>Lab subnet</td><td>Successful login</td></tr>
                    <tr><td>02:25</td><td>research.admin</td><td>Campus LAN</td><td>Successful login</td></tr>
                </table>
            </div>

            <div class="evidence-card">
                <h3>Evidence B — Account directory</h3>
                <p><strong>research.admin</strong> — Human administrator account. Normal office-hour access.</p>
                <p><strong>svc_backup</strong> — Automated backup service account. Should not be used for interactive login.</p>
                <p><strong>lab.operator</strong> — Laboratory technician account. Authorized for lab subnet access.</p>
            </div>

            <div class="evidence-card">
                <h3>Evidence C — Security policy</h3>
                <p>Service accounts are restricted to scheduled automated tasks. Interactive access is prohibited.</p>
                <p>Multiple failed authentication attempts followed by a successful external login require investigation.</p>
            </div>
        `,
        task: `
            <h3>Identity investigation console</h3>
            <p>Use the account directory and authentication log together. Identify the account whose activity violates the access policy.</p>
            <label class="field-label" for="answer">SELECT THE COMPROMISED ACCOUNT</label>
            <select id="answer">
                <option value="">Select an account...</option>
                <option value="research.admin">research.admin</option>
                <option value="svc_backup">svc_backup</option>
                <option value="lab.operator">lab.operator</option>
            </select>
        `,
        hint: "Look for an account that is not supposed to have an interactive login. Then compare that rule with the successful login from an external origin.",
        validate: () => {
            return document.getElementById("answer").value === "svc_backup";
        }
    },

    {
        title: "The Altered Evidence",
        category: "HASHING / FILE INTEGRITY",
        difficulty: "DIFFICULTY: HARD",
        subtitle: "The research archive may have been modified after the intrusion.",
        evidence: `
            <div class="evidence-card full">
                <h3>Evidence A — File fingerprint comparison</h3>
                <p>The forensic team recovered original fingerprints from a protected backup and compared them with the files currently stored on the archive server.</p>
                <table class="log-table">
                    <tr><th>FILE</th><th>BACKUP FINGERPRINT</th><th>CURRENT FINGERPRINT</th></tr>
                    <tr><td>research.pdf</td><td>A91F-77C2-11B0</td><td>A91F-77C2-11B0</td></tr>
                    <tr><td>payroll.db</td><td>F42A-901C-77D3</td><td>F42A-901C-77D8</td></tr>
                    <tr><td>policy.docx</td><td>8BC1-33A0-9D21</td><td>8BC1-33A0-9D21</td></tr>
                    <tr><td>inventory.csv</td><td>7D10-4F91-AC22</td><td>7D10-4F91-AC22</td></tr>
                </table>
            </div>

            <div class="evidence-card">
                <h3>Evidence B — Forensic note</h3>
                <p>SHA-256 produces a fixed-length digest from file contents. Even a small change in a file should produce a different digest.</p>
                <p>The team must compare the complete recorded fingerprints, not just the file names.</p>
            </div>

            <div class="evidence-card">
                <h3>Evidence C — Integrity policy</h3>
                <p>A file is considered unchanged only when its current fingerprint matches the trusted backup fingerprint.</p>
                <p>A mismatch is evidence of possible modification and requires quarantine.</p>
            </div>
        `,
        task: `
            <h3>Integrity verification console</h3>
            <p>Compare each backup fingerprint with its current fingerprint. Identify the file that does not match.</p>
            <label class="field-label" for="answer">SELECT THE FILE REQUIRING QUARANTINE</label>
            <select id="answer">
                <option value="">Select a file...</option>
                <option value="research.pdf">research.pdf</option>
                <option value="payroll.db">payroll.db</option>
                <option value="policy.docx">policy.docx</option>
                <option value="inventory.csv">inventory.csv</option>
            </select>
        `,
        hint: "Compare the backup and current fingerprints character by character. One row contains a different final part of the fingerprint.",
        validate: () => {
            return document.getElementById("answer").value === "payroll.db";
        }
    },

    {
        title: "The Network Intrusion",
        category: "NETWORK SECURITY / FIREWALL",
        difficulty: "DIFFICULTY: HARD",
        subtitle: "The perimeter firewall recorded unusual outbound activity during the incident.",
        evidence: `
            <div class="evidence-card full">
                <h3>Evidence A — Network traffic summary</h3>
                <table class="log-table">
                    <tr><th>SOURCE</th><th>DESTINATION</th><th>SESSIONS</th><th>OBSERVED PATTERN</th></tr>
                    <tr><td>192.0.2.18</td><td>Internal DNS</td><td>12</td><td>Routine name resolution</td></tr>
                    <tr><td>198.51.100.42</td><td>Multiple external ports</td><td>486</td><td>Repeated connection attempts</td></tr>
                    <tr><td>192.0.2.31</td><td>University mail server</td><td>8</td><td>Normal mail traffic</td></tr>
                    <tr><td>198.51.100.17</td><td>Public web service</td><td>15</td><td>Normal HTTPS activity</td></tr>
                </table>
                <p class="small-note">All addresses are reserved documentation examples for this fictional simulation.</p>
            </div>

            <div class="evidence-card">
                <h3>Evidence B — Firewall alert</h3>
                <p>The firewall detected repeated attempts to contact multiple ports from one external source.</p>
                <p>Pattern classification: PORT SCANNING SUSPECTED</p>
                <p>Severity: HIGH</p>
            </div>

            <div class="evidence-card">
                <h3>Evidence C — Network policy</h3>
                <p>Routine DNS, mail and web traffic should not be blocked without evidence of abuse.</p>
                <p>Confirmed hostile sources must be denied at the perimeter firewall and escalated for review.</p>
            </div>

            <div class="evidence-card">
                <h3>Evidence D — Analyst warning</h3>
                <p>High traffic volume alone does not prove malicious activity. Correlate the number of sessions with the destination pattern and firewall alert.</p>
            </div>
        `,
        task: `
            <h3>Firewall response console</h3>
            <p>Identify the source associated with the suspicious multi-port connection pattern. Then choose the response required by the network policy.</p>

            <label class="field-label" for="sourceAnswer">SUSPICIOUS SOURCE ADDRESS</label>
            <select id="sourceAnswer">
                <option value="">Select source address...</option>
                <option value="192.0.2.18">192.0.2.18</option>
                <option value="198.51.100.42">198.51.100.42</option>
                <option value="192.0.2.31">192.0.2.31</option>
                <option value="198.51.100.17">198.51.100.17</option>
            </select>

            <label class="field-label" for="actionAnswer">FIREWALL ACTION</label>
            <select id="actionAnswer">
                <option value="">Select action...</option>
                <option value="allow">Allow</option>
                <option value="monitor">Monitor only</option>
                <option value="block">Block at perimeter</option>
            </select>
        `,
        hint: "Find the row with a large number of sessions AND multiple external ports. The firewall policy tells you what to do with a confirmed hostile source.",
        validate: () => {
            return document.getElementById("sourceAnswer").value === "198.51.100.42" &&
                   document.getElementById("actionAnswer").value === "block";
        }
    },

    {
        title: "The Forged Authorization",
        category: "DIGITAL SIGNATURES / PUBLIC KEY VERIFICATION",
        difficulty: "DIFFICULTY: VERY HARD",
        subtitle: "A suspicious authorization message claims to have been approved by the university security office.",
        evidence: `
            <div class="evidence-card">
                <h3>Evidence A — Signed message</h3>
                <p><strong>Message:</strong> Emergency archive access approved.</p>
                <p><strong>Claimed signer:</strong> Security Office</p>
                <p><strong>Key ID:</strong> KEY-NX-09</p>
                <p><strong>Signature status:</strong> Not yet verified</p>
            </div>

            <div class="evidence-card">
                <h3>Evidence B — Trusted certificate registry</h3>
                <table class="log-table">
                    <tr><th>KEY ID</th><th>ISSUER</th><th>STATUS</th></tr>
                    <tr><td>KEY-NX-02</td><td>Nexus Internal CA</td><td>VALID</td></tr>
                    <tr><td>KEY-NX-04</td><td>Nexus Internal CA</td><td>EXPIRED</td></tr>
                    <tr><td>KEY-NX-09</td><td>Unknown issuer</td><td>NOT TRUSTED</td></tr>
                </table>
            </div>

            <div class="evidence-card">
                <h3>Evidence C — Verification procedure</h3>
                <p>A digital signature is created using the sender's private key and checked using the corresponding public key.</p>
                <p>The verifier must also establish that the public key belongs to a trusted identity and that its certificate is valid.</p>
            </div>

            <div class="evidence-card">
                <h3>Evidence D — Security office policy</h3>
                <p>Only certificates issued by the Nexus Internal CA and currently marked VALID are trusted for security-office authorization.</p>
                <p>Messages signed with untrusted or expired keys must be rejected.</p>
            </div>
        `,
        task: `
            <h3>Digital signature verification console</h3>
            <p>Use the certificate registry and the verification policy. Identify the trusted key and decide whether the recovered authorization should be accepted.</p>

            <label class="field-label" for="keyAnswer">TRUSTED SECURITY-OFFICE KEY</label>
            <select id="keyAnswer">
                <option value="">Select key...</option>
                <option value="KEY-NX-02">KEY-NX-02</option>
                <option value="KEY-NX-04">KEY-NX-04</option>
                <option value="KEY-NX-09">KEY-NX-09</option>
            </select>

            <label class="field-label" for="verdictAnswer">AUTHORIZATION VERDICT</label>
            <select id="verdictAnswer">
                <option value="">Select verdict...</option>
                <option value="accept">Accept authorization</option>
                <option value="reject">Reject authorization</option>
            </select>
        `,
        hint: "The claimed signer used KEY-NX-09. Check whether that key is issued by the trusted internal authority and whether its certificate is valid. A signature alone does not prove identity.",
        validate: () => {
            return document.getElementById("keyAnswer").value === "KEY-NX-02" &&
                   document.getElementById("verdictAnswer").value === "reject";
        }
    }
];

// ===============================================
// START THE MISSION
// ===============================================

startBtn.addEventListener("click", () => {
    document.querySelector(".landing").classList.add("hidden");
    document.getElementById("gameScreen").classList.remove("hidden");

    startTimer();
    renderNavigation();
    renderStage();
    updateDashboard();
});

// ===============================================
// TIMER
// ===============================================

function startTimer() {
    if (timerInterval) clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        elapsedSeconds++;

        const minutes = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0");
        const seconds = String(elapsedSeconds % 60).padStart(2, "0");

        document.getElementById("timerText").textContent =
            `${minutes}:${seconds}`;
    }, 1000);
}

// ===============================================
// DASHBOARD AND NAVIGATION
// ===============================================

function updateDashboard() {
    document.getElementById("progressText").textContent =
        `${completed.length} / ${stages.length}`;

    document.getElementById("scoreText").textContent = score;

    document.getElementById("progressBar").style.width =
        `${(completed.length / stages.length) * 100}%`;

    document.getElementById("statusText").textContent =
        completed.length === stages.length ? "COMPLETED" : "ACTIVE";
}

function renderNavigation() {
    const nav = document.getElementById("stageNavigation");

    nav.innerHTML = stages.map((stage, index) => {
        const isDone = completed.includes(index);
        const isLocked = index > currentStage && !isDone;

        return `
            <div class="stage-link ${index === currentStage ? "active" : ""} ${isDone ? "completed" : ""} ${isLocked ? "locked" : ""}">
                <span class="stage-number">${isDone ? "✓" : "0" + (index + 1)}</span>
                <span>${stage.title}</span>
            </div>
        `;
    }).join("");
}

// ===============================================
// RENDER EACH INVESTIGATION STAGE
// ===============================================

function renderStage() {
    if (currentStage >= stages.length) {
        showFinalReport();
        return;
    }

    const stage = stages[currentStage];
    const area = document.getElementById("puzzleArea");

    area.innerHTML = `
        <div class="puzzle-header">
            <div>
                <div class="stage-label">STAGE 0${currentStage + 1} / ${stage.category}</div>
                <h2>${stage.title}</h2>
                <p class="puzzle-subtitle">${stage.subtitle}</p>
            </div>
            <div class="difficulty">${stage.difficulty}</div>
        </div>

        <div class="section-title">RECOVERED DIGITAL EVIDENCE</div>
        <div class="evidence-grid">
            ${stage.evidence}
        </div>

        <div class="task-card">
            ${stage.task}

            <div class="action-row">
                <button class="primary-btn" id="submitBtn">SUBMIT FINDINGS →</button>
                <button class="secondary-btn" id="hintBtn">REQUEST HINT</button>
            </div>

            <div id="feedback" class="feedback"></div>
            <div id="hintBox" class="hint-box"></div>
        </div>
    `;

    document.getElementById("submitBtn").addEventListener("click", checkAnswer);

    document.getElementById("hintBtn").addEventListener("click", showHint);
    renderNavigation();
}

// ===============================================
// ANSWER CHECKING
// ===============================================

function checkAnswer() {
    const feedback = document.getElementById("feedback");
    const stage = stages[currentStage];

    if (stage.validate()) {
        if (!completed.includes(currentStage)) {
            completed.push(currentStage);
            score += 100;
        }

        feedback.textContent =
            "✓ Evidence accepted. Your investigation findings are consistent with the recovered records.";

        feedback.className = "feedback success";

        document.getElementById("submitBtn").disabled = true;
        document.getElementById("submitBtn").textContent = "STAGE VERIFIED";

        updateDashboard();
        renderNavigation();

        const task = document.querySelector(".task-card");

        const nextButton = document.createElement("button");
        nextButton.className = "primary-btn";
        nextButton.style.marginTop = "15px";
        nextButton.textContent =
            currentStage === stages.length - 1
                ? "GENERATE FINAL INCIDENT REPORT →"
                : "UNLOCK NEXT INVESTIGATION →";

        nextButton.addEventListener("click", () => {
            currentStage++;
            renderStage();
            updateDashboard();
        });

        task.appendChild(nextButton);

    } else {
        mistakes++;
        score = Math.max(0, score - 10);

        feedback.textContent =
            "✕ Finding rejected. The evidence does not support this decision. Re-examine the records and try again.";

        feedback.className = "feedback error";

        updateDashboard();
    }
}

// ===============================================
// HINT SYSTEM
// ===============================================

function showHint() {
    const hintBox = document.getElementById("hintBox");

    if (hintBox.classList.contains("visible")) {
        return;
    }

    hintsUsed++;
    score = Math.max(0, score - 15);

    hintBox.textContent = "ANALYST HINT: " + stages[currentStage].hint;
    hintBox.classList.add("visible");

    document.getElementById("hintBtn").disabled = true;
    document.getElementById("hintBtn").textContent = "HINT USED";

    updateDashboard();
}

// ===============================================
// FINAL INCIDENT REPORT
// ===============================================

function showFinalReport() {
    clearInterval(timerInterval);

    document.getElementById("statusText").textContent = "RESOLVED";

    const minutes = Math.floor(elapsedSeconds / 60);
    const seconds = elapsedSeconds % 60;

    document.getElementById("puzzleArea").innerHTML = `
        <div class="success-panel">
            <div class="success-icon">✓</div>
            <div class="stage-label">INCIDENT BQ-001 / INVESTIGATION COMPLETE</div>
            <h2>BLACK VEIL CONTAINED</h2>
            <p>
                Your response team has completed all five investigation stages.
                The evidence has been reviewed and the simulated incident
                response report has been generated.
            </p>

            <div class="final-report">
                <h3>FINAL INCIDENT REPORT</h3>
                <p><strong>Incident:</strong> Operation Black Veil</p>
                <p><strong>Organization:</strong> Nexus University of Technology (fictional)</p>
                <p><strong>Incident classification:</strong> Unauthorized access and suspected data tampering</p>
                <p><strong>Compromised account:</strong> svc_backup</p>
                <p><strong>Altered evidence file:</strong> payroll.db</p>
                <p><strong>Suspicious network source:</strong> 198.51.100.42</p>
                <p><strong>Forged authorization:</strong> Rejected due to an untrusted signing key</p>
                <p><strong>Attacker identity:</strong> Not established by the available evidence</p>
                <p><strong>Recommended response:</strong> Disable the compromised account, quarantine the altered file, block the suspicious source, rotate affected credentials, and preserve forensic evidence.</p>
            </div>

            <div class="final-report">
                <h3>TEAM PERFORMANCE</h3>
                <p><strong>Stages completed:</strong> ${completed.length} / 5</p>
                <p><strong>Final score:</strong> ${score}</p>
                <p><strong>Hints requested:</strong> ${hintsUsed}</p>
                <p><strong>Incorrect submissions:</strong> ${mistakes}</p>
                <p><strong>Time taken:</strong> ${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}</p>
            </div>

            <button class="primary-btn" onclick="location.reload()">
                RESTART SIMULATION ↻
            </button>
        </div>
    `;

    renderNavigation();
    updateDashboard();
}
