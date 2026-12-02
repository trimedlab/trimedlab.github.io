# TriMED Lab — Graduate / Collaborator Onboarding & Expectation Agreement

**Researcher:** Alexander Ye  
**Document date basis:** NDMU Collaboration Statement of Work (25 Nov 2026) and TSGH Echo Work Plan (prepared by Peter Wu, 30 Nov 2026)  
**NDMU / TriMED PI:** Prof. Yen-Sheng (Johnny) Lin  
**Cedars-Sinai / partner PI:** Dr. David Ouyang (Ouyang Lab — Cedars-Sinai and Kaiser Permanente)  
**Engineering coordination (TSGH plan):** Peter, Ting  

**Related lab docs:** [pmp-aligned-lab-practices.md](./pmp-aligned-lab-practices.md) · [lab-expectations-graduate.md](./lab-expectations-graduate.md) · [onboarding-checklist.md](./onboarding-checklist.md) · [data-ethics-and-compute.md](./data-ethics-and-compute.md)

---

## 1. Background and objective

The Ouyang Lab hopes to collaborate with Tri-Service General Hospital (TSGH) and the National Defense Medical University (NDMU) to evaluate AI models for echocardiogram interpretation. The first project phase retrospectively characterizes model performance in a Taiwanese cohort, informing potential research, randomized controlled trials, and federated learning efforts.

**Models:** EchoPrime combined with EchoNet-Measurements for comprehensive preliminary echocardiogram interpretation (full range of tasks to draft an echo report). Model specifications are arranged with Dr. Ouyang.

**Go / no-go baselines (to proceed toward prospective evaluation):**

| Metric | Threshold |
|---|---|
| View classification top-1 accuracy | **> 85%** |
| LVEF MAE | **< 8.0 points** |

If baselines are not met: fine-tune and re-evaluate. If still below thresholds: **do not proceed prospectively**.

---

## 2. Parties and authorship roles

| Role | Name | Notes |
|---|---|---|
| Analysis and code; first author | Alexander Ye | |
| NDMU PI; corresponding author | Yen-Sheng (Johnny) Lin | IRB; local clinical / labeling coordination |
| Cedars-Sinai PI; co-senior author | David Ouyang | Model specs; data-use / derivative-model decisions coordinated with Dr. Ouyang |
| Labeling cardiologists | `[name 1]`, `[name 2]` | ~5 hours total estimated for view labeling and report checks |
| Engineering support | Peter, Ting | Environment, compute, de-id tooling, API path per work plan |

---

## 3. Research SOW scope (NDMU collaboration)

### In scope

- Retrospective analysis of available echocardiography DICOMs and reports in the NDMU EHR.  
- Priority targets: LVEF, LA size, LV size, LV IVS, LVPW, PASP, LVOT diameter, AO diameters.  
- Valvular heart disease reporting only if **> 30 cases** in the defined cohort.  
- View-classifier characterization (EchoPrime depends on view weighting): cardiologist labels a stratified sample (~30–40 videos per clinically important view); per-class top-1 accuracy and confusion matrix; second cardiologist for inter-rater agreement; optional additional labeling for fine-tuning if suboptimal.  
- Confirm NDMU clinician report structure (may need custom parsing) and measurement conventions / mapping to model outputs (e.g., LA size categorical 0–3).  
- Continuous targets: MAE, R², Bland–Altman. Categorical: AUC, sensitivity, specificity, calibration. Bootstrap CIs and stratified analysis (scanner model, image quality grade, sex, age).  
- Patient-level split: evaluation set **60%** / fine-tuning reserve **40%**; zero-shot reported on the full cohort.  
- Second blinded cardiologist re-measures ~**50** evaluation-set studies as a reliability benchmark for the initial clinician report.  
- Fine-tune on reserved studies and re-evaluate if EchoPrime outputs are suboptimal.

### Out of scope (research SOW)

**Deployment in a clinical workflow is out of scope for Alexander’s NDMU research Statement of Work.**

### Scope clarification — TSGH Work Plan Phase 3

The separate **TSGH Echo Work Plan** (Peter Wu) includes **Phase 3: API deployment** — engineers work with Alex to deploy models as an **on-premises in-house API** for research and clinical use, plus knowledge handover to engineers.

| Document | Deployment language | How TriMED treats it |
|---|---|---|
| Alex NDMU SOW | Clinical workflow deployment **out of scope** | Governs research deliverables, authorship, and analysis commitments through May graduation |
| TSGH Echo Work Plan Phase 3 | On-prem API deployment with engineering | Engineering-led operational track; Alex contributes knowledge / collaboration as capacity allows; **does not add a SOW research obligation** to own clinical go-live |

No new clinical-deployment commitments are created by this onboarding pack beyond what those two source documents already state. If Phase 3 proceeds, success criteria and ownership remain with engineering and the PI unless a written amendment expands Alex’s research SOW.

---

## 4. Data requirements

1. DICOMs from echocardiography studies  
2. Clinician echo report for each study  
3. Mechanism to link DICOMs to reports (e.g., patient ID, study ID)

| Item | Plan |
|---|---|
| Initial cohort | All hospital echocardiography studies in any **1–3 month** period in **2026**, ideally ~**3,000** studies |
| Views / modalities | All views preferred; color Doppler, B-mode, M-mode |
| EHR variables | Helpful but not necessary |
| De-identification | In-house NDMU tools; Cedars tools may be tested **locally** so DICOMs do not leave NDMU systems; preprocessing code sharing arranged with Dr. Ouyang |

**Governance:** NDMU IRB approval required (likely waiver of consent for retrospective design). IRB arranged by Prof. Yen-Sheng Lin. Final decisions on data use and derivative models coordinated with Dr. Ouyang.

**IRB protocol number:** `[TBD]`

---

## 5. Compute and access

| Requirement | Detail |
|---|---|
| Host | NDMU server or NDMU computer with GPU and adequate storage |
| Data residency | Patient data stay on NDMU systems; only results, figures, and summary statistics leave |
| Connectivity | Ideally can reach GitHub / download packages; otherwise Docker container with model weights |
| TSGH access path | Web interface (Posit: RStudio, VS Code); designated network segment or VPN |
| Network posture | Fully air-gapped intranet possible — **do not use external agent harness software** |
| GPUs | One GPU during environment setup; additional GPUs evaluated once ready |
| Sample data | Sample subset on request for environment testing |

---

## 6. Time commitment

| Window | Availability |
|---|---|
| Through end of **December 2026** | Slightly limited; onsite **Wednesdays and Fridays** |
| **January–May 2027** | More flexible; plan **Monday, Wednesday, Friday**, **5–6 hours/day**, **≤ 20 hours/week** |

**Graduation / access:** Upon planned graduation in **May**, Alexander loses access to NDMU data; a **replacement lead** is required. Results generated before then may be published or used in subsequent research.

---

## 7. Preliminary research timeline (SOW)

| Window | Focus |
|---|---|
| Nov–Feb | IRB approval and data agreements |
| February | Data access, cohort assembly, view-classifier labeling, pipeline setup |
| March | Baseline results |
| April–May | Fine-tuning (if needed), validation report, manuscript draft |

---

## 8. TSGH Echo Work Plan phases (engineering-aligned)

*Plan is tentative; execution may be adjusted. Alex may initiate progress reports or coordination meetings as needed.*

### Phase 1 — Environment setup

Get EchoPrime and EchoNet-Measurements running on the in-house compute server (Posit access; air-gap constraints; one GPU; sample subset; in-house de-id; IRB by Prof. Lin).

### Phase 2 — Model validation

Kickoff so at least one engineer understands the models and plan; **3,000+** studies per data specification; experimental design and reporting planned by Alex and Prof. Lin; fine-tuning resources discussed separately if needed; physician support arranged by Prof. Lin.

### Phase 3 — API deployment (engineering track)

Engineers work with Alex to deploy an on-premises API for in-house research and clinical use. **Handover:** Alex hands over knowledge of models, pipeline, and experiments to engineers.  
See §3 for the distinction from the research SOW’s “clinical workflow deployment out of scope” clause.

---

## 9. Research deliverables (SOW)

1. View classifier evaluation  
2. Manual verification of **50** parsed reports and per-field extraction accuracy  
3. Zero-shot performance report across priority targets  
4. Fine-tuned model and comparison to zero-shot performance, if warranted  
5. Manuscript draft (TRIPOD+AI and a flow diagram)

---

## 10. Onboarding checklist (personalized)

Complete [onboarding-checklist.md](./onboarding-checklist.md), with emphasis on:

| When | Priority items |
|---|---|
| Day 1 | Intro with Prof. Lin; meet Peter/Ting; confirm VPN / Posit path; read graduate expectations + data ethics |
| Week 1 | Server account; air-gap tooling plan (Docker/weights); IRB status check; sample subset request |
| Month 1 / Phase 1 | Models runnable on in-house server; de-id path chosen; Phase 2 kickoff scheduled with ≥1 engineer |

---

## 11. Handover before May graduation

1. Document environment, pipelines, metrics, and open issues for engineers (Peter/Ting) and the replacement analysis lead.  
2. Deposit code, configs, and validation artifacts on approved NDMU systems.  
3. Confirm manuscript draft status with Drs. Lin and Ouyang.  
4. Relinquish accounts; verify no patient-level data off approved systems.  
5. If Phase 3 is active, complete knowledge handover even if clinical API ownership stays with engineering.

---

## 12. Acknowledgment and signatures

By signing, Alexander Ye agrees to the research scope, data residency rules, time commitment, deliverables, and lab policies referenced above, and acknowledges the Phase 3 vs. research-SOW distinction in §3. The NDMU PI agrees to site supervision, IRB leadership, and coordination of clinical labeling support. Partner-PI signature is optional on this local pack; multi-site DUAs / IRBs remain separate institutional documents.

---

## PMP-aligned lab practices

TriMED expects members to follow concise project habits aligned **at a high level** with the current PMI PMP® Exam Content Outline domains (*People*, *Process*, *Business Environment*), plus ethical conduct—see [pmp-aligned-lab-practices.md](./pmp-aligned-lab-practices.md) (lab guide, not a study guide; no PMI exam text reproduced).

Minimum Month-1 habits: stakeholder/contacts table · milestone list with owners · living risk/issue log · agreed communication cadence · scope changes only with PI acknowledgment · ethics/IRB before clinical data.

### Graduate / collaborator

| Field | |
|---|---|
| **Name** | Alexander Ye |
| **Role** | Visiting graduate researcher / analysis lead |
| **Date** | |
| **Signature** | |

### NDMU / TriMED Principal Investigator

| Field | |
|---|---|
| **Name** | Prof. Yen-Sheng (Johnny) Lin |
| **Role** | PI, TriMED Lab (NDMU / TSGH); corresponding author |
| **Date** | |
| **Signature** | |

### Cedars-Sinai / partner PI (optional on this local form)

| Field | |
|---|---|
| **Name** | Dr. David Ouyang |
| **Role** | Partner PI; co-senior author |
| **Date** | |
| **Signature** | |

### Engineering acknowledgment (optional)

| Field | |
|---|---|
| **Name** | Peter / Ting / `[TBD]` |
| **Role** | Engineering coordination |
| **Date** | |
| **Signature** | |
