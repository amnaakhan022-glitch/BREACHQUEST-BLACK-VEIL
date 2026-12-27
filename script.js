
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
        difficulty: "DIFFICULTY: HARD",
        subtitle: "An encrypted message was recovered from a compromised research workstation. The encryption method and its key are unknown.",
        evidence: `
            <div class="evidence-card">
                <h3>Evidence A — Intercepted transmission</h3>
                <p>An unknown user left the following encrypted message in a temporary directory.</p>
                <p class="code-evidence">PLBWC GLB UJPLFPW ESLG</p>
                <p>Word spacing has been preserved from the original transmission. No encryption metadata was recovered.</p>
            </div>

            <div class="evidence-card">
                <h3>Evidence B — Frequency analysis report</h3>
                <p>A comparison from the same workstation shows that an identical plaintext letter did not always produce the same encrypted letter when it appeared at different positions.</p>
                <p>The analyst ruled out a simple one-alphabet substitution and a single fixed rotation. The pattern suggests that the encryption changes according to a repeating sequence.</p>
            </div>

            <div class="evidence-card">
                <h3>Evidence C — Recovered institutional inscription</h3>
                <p>A damaged note contains the following line from the university's founding inscription:</p>
                <p class="code-evidence">“A university is the meeting point of people, knowledge, and ideas.”</p>
                <p>The operator's key was described as the central idea represented by this inscription—not a department number, person's name, or building code.</p>
            </div>

            <div class="evidence-card">
                <h3>Evidence D — Analyst observation</h3>
                <p>The recovered transmission contains alphabetic characters only, with spaces retained. The same repeating sequence was believed to be applied to letters in order; spaces do not consume a position in that sequence.</p>
                <p>Determine the encryption family from the forensic pattern, infer the key from the institutional evidence, and then recover the message.</p>
            </div>

            <div class="evidence-card">
                <h3>Analyst instruction</h3>
                <p>Do not assume the encryption method or key. Record your conclusions before entering the recovered message. Your answer must include the method, the key, and the complete plaintext.</p>
            </div>
        `,
        task: `
            <h3>Decryption console</h3>
            <p>Submit all three findings. Method and key are checked separately from the recovered message.</p>
            <label class="field-label" for="cipherAnswer">IDENTIFIED ENCRYPTION METHOD</label>
            <input id="cipherAnswer" type="text" placeholder="Enter the cipher method you identified..." autocomplete="off">
            <label class="field-label" for="keyAnswer">RECOVERED KEY</label>
            <input id="keyAnswer" type="text" placeholder="Enter the inferred key..." autocomplete="off">
            <label class="field-label" for="answer">DECRYPTED MESSAGE</label>
            <input id="answer" type="text" placeholder="Enter the complete message in lowercase..." autocomplete="off">
        `,
        hint: "A fixed rotation applies the same shift throughout. The forensic report says the substitution changes with position, suggesting a repeating-key method. For the key, interpret the central idea in the university's founding inscription; think of a word meaning a meeting point or connection.",
        validate: () => {
            const method = document.getElementById("cipherAnswer").value
                .trim().toLowerCase().replace(/[\s-]+/g, "");
            const key = document.getElementById("keyAnswer").value.trim().toUpperCase();
            const value = document.getElementById("answer").value
                .trim().toLowerCase().replace(/\s+/g, " ");
            const validMethods = ["vigenere", "vigenerecipher", "vigenère", "vigenèrecipher", "polyalphabetic", "polyalphabeticsubstitution", "repeatingkeypolyalphabetic"];
            return validMethods.includes(method) && key === "NEXUS" && value === "check the archive room";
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
        subtitle: "A high-priority archive access order claims approval from the Security Office. Verify the signer, key trust and signature before making a decision.",
        evidence: `
            <div class="evidence-card">
                <h3>Evidence A — Recovered authorization</h3>
                <p><strong>Message:</strong> Emergency archive access approved.</p>
                <p><strong>Claimed signer:</strong> Security Office</p>
                <p><strong>Signing key ID:</strong> KEY-NX-09</p>
                <p><strong>Signature check:</strong> NOT COMPLETED</p>
                <p class="small-note">The message's claim is not proof that the Security Office actually issued it.</p>
            </div>

            <div class="evidence-card full">
                <h3>Evidence B — Trusted certificate registry</h3>
                <table class="log-table">
                    <tr><th>KEY ID</th><th>REGISTERED OWNER</th><th>ISSUER</th><th>CERTIFICATE STATUS</th></tr>
                    <tr><td>KEY-NX-02</td><td>Security Office</td><td>Nexus Internal CA</td><td>VALID</td></tr>
                    <tr><td>KEY-NX-04</td><td>Former IT contractor</td><td>Nexus Internal CA</td><td>EXPIRED</td></tr>
                    <tr><td>KEY-NX-09</td><td>Unknown identity</td><td>Unknown issuer</td><td>NOT TRUSTED</td></tr>
                </table>
                <p>The registry is the approved source for checking the registered owner and trust status of university signing keys.</p>
            </div>

            <div class="evidence-card">
                <h3>Evidence C — Verification procedure</h3>
                <p>1. Match the key ID in the message with the certificate registry.</p>
                <p>2. Confirm that the certificate chains to the Nexus Internal CA and is currently valid.</p>
                <p>3. Confirm that the registered key owner matches the claimed signer.</p>
                <p>4. Only then perform the cryptographic signature check with the corresponding public key.</p>
            </div>

            <div class="evidence-card">
                <h3>Evidence D — Security Office policy</h3>
                <p>Only a currently valid certificate issued by the Nexus Internal CA and registered to the Security Office may be used for Security Office authorization.</p>
                <p>A message using an untrusted key, or a key registered to a different or unknown identity, must not be accepted as Security Office approval.</p>
            </div>

            <div class="evidence-card">
                <h3>Analyst note — Important distinction</h3>
                <p>A certificate marked VALID means the registered certificate is trusted under the stated policy. It does not automatically prove that a particular message's digital signature is valid.</p>
                <p>In this simulation, the message uses KEY-NX-09, which is not trusted. Therefore, its claimed Security Office identity cannot be authenticated and the authorization must be rejected. The game does not perform a real cryptographic signature calculation.</p>
            </div>
        `,
        task: `
            <h3>Digital signature verification console</h3>
            <p>Complete the evidence chain. Identify the key actually used by the message, the key registered to the Security Office, determine whether the claimed signer is authenticated, and make the authorization decision.</p>

            <label class="field-label" for="usedKeyAnswer">KEY ID FOUND IN THE RECOVERED MESSAGE</label>
            <select id="usedKeyAnswer">
                <option value="">Select key used...</option>
                <option value="KEY-NX-02">KEY-NX-02</option>
                <option value="KEY-NX-04">KEY-NX-04</option>
                <option value="KEY-NX-09">KEY-NX-09</option>
            </select>

            <label class="field-label" for="trustedKeyAnswer">KEY REGISTERED TO THE SECURITY OFFICE</label>
            <select id="trustedKeyAnswer">
                <option value="">Select registered key...</option>
                <option value="KEY-NX-02">KEY-NX-02</option>
                <option value="KEY-NX-04">KEY-NX-04</option>
                <option value="KEY-NX-09">KEY-NX-09</option>
            </select>

            <label class="field-label" for="signerAnswer">IS THE CLAIMED SECURITY OFFICE SIGNER AUTHENTICATED BY THIS KEY REGISTRY?</label>
            <select id="signerAnswer">
                <option value="">Select finding...</option>
                <option value="yes">Yes, authenticated</option>
                <option value="no">No, not authenticated</option>
            </select>

            <label class="field-label" for="verdictAnswer">FINAL AUTHORIZATION DECISION</label>
            <select id="verdictAnswer">
                <option value="">Select verdict...</option>
                <option value="accept">Accept authorization</option>
                <option value="reject">Reject authorization</option>
            </select>
        `,
        hint: "The message names KEY-NX-09, but the registry identifies KEY-NX-02 as the valid Security Office key. Because KEY-NX-09 has an unknown owner and issuer and is not trusted, the claimed signer is not authenticated. Reject the order.",
        validate: () => {
            return document.getElementById("usedKeyAnswer").value === "KEY-NX-09" &&
                   document.getElementById("trustedKeyAnswer").value === "KEY-NX-02" &&
                   document.getElementById("signerAnswer").value === "no" &&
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

        feedback.textContent = currentStage === 4
            ? "✓ Evidence accepted. The message uses untrusted KEY-NX-09, whose owner and issuer are unknown. The registry identifies KEY-NX-02 as the valid Security Office key. Therefore, the claimed signer is not authenticated and the authorization must be rejected. This is a simulated certificate-trust assessment, not a real cryptographic signature calculation."
            : "✓ Evidence accepted. Your investigation findings are consistent with the recovered records.";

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
                <p><strong>Suspicious authorization:</strong> Rejected because it used untrusted KEY-NX-09 instead of the Security Office's registered KEY-NX-02</p>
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
