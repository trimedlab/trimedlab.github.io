# TriMED Lab — Data Ethics and Compute Rules

**Lab:** TriMED Lab, NDMU / TSGH  
**PI:** Prof. Yen-Sheng (Johnny) Lin  

Concise rules for all trainees and collaborators. Project agreements may add detail; they must not weaken these constraints.

---

## 1. IRB and ethics

| Rule | Detail |
|---|---|
| Coverage first | Do not access clinical imaging, reports, or EHR-linked identifiers until the PI confirms IRB coverage for that use. |
| PI-led IRB | IRB submissions and amendments are arranged by **Prof. Yen-Sheng Lin** (or designee). Trainees assist with materials when asked; they do not self-authorize new data uses. |
| Consent / waiver | Retrospective chart / imaging studies may proceed under a waiver of consent when IRB-approved; do not assume waiver without documentation. |
| Orientation | Complete IRB / data-ethics orientation during onboarding (undergraduate Q1 expectation; required for all tracks before clinical data). |
| Protocol fidelity | Stay within the approved aims, cohort windows, and data elements. Ask the PI before expanding targets or sharing beyond the study team. |

**IRB protocol number(s):** `[TBD — PI fills]`

---

## 2. De-identification

- Prefer **existing NDMU / TSGH in-house de-identification tools** for DICOMs and related exports.
- Partner-lab de-identification preprocessing (when offered) may be run **locally on NDMU systems** so source studies do not leave the institution. Arrange any code or weight sharing with the partner PI (e.g., Dr. Ouyang for Cedars collaborations).
- Strip or hash direct identifiers per institutional SOP before analysis datasets are considered “analysis-ready.”
- Never re-identify subjects for convenience. Linkage keys stay under PI / engineering control.

---

## 3. Data residency — patient data do not leave

| Allowed to leave NDMU / TSGH systems | Must stay on NDMU / TSGH systems |
|---|---|
| Aggregate results, figures, summary statistics | Raw DICOMs, identifiable reports, patient-level tables |
| De-identified summaries explicitly approved by PI / DUA | Linkage files, accession lists with MRNs, identifiable screenshots |
| Manuscript text without patient-level rows | Model training caches that embed identifiable frames (treat as patient data) |

- No upload of patient data to personal Google Drive, GitHub, email, chat apps, USB drives, or public Colab sessions.
- Undergraduate Colab work uses **sample / approved pilot data** only unless the PI provisions an institutional alternative.
- “Results leave; patients stay” is the default collaboration posture with external partners.

---

## 4. Air-gapped / intranet compute

Some TSGH / NDMU research hosts are **fully air-gapped** (no internet).

| Constraint | Practice |
|---|---|
| No public internet | Do not expect `pip install` / GitHub clone from the host |
| No external agent harness software | Do not install or run external coding-agent tools on these servers |
| Access path | Often web IDE (e.g., Posit: RStudio, VS Code) via designated network segment or VPN |
| Packaging | Prefer Docker (or equivalent) bundles that include model weights and dependencies |
| GPU | One GPU may be assigned during environment setup; request more through engineering after the environment is stable |
| Sample subset | Request a small test cohort before mounting full study volumes |

If a machine *can* reach GitHub for package download, still keep **patient data** off any synced personal repos.

---

## 5. Approved tools (default)

| Use case | Default tools | Notes |
|---|---|---|
| Undergrad tabular / radiomics practice | Python, Google Colab, lab-provided scripts (e.g., GLCM / PyRadiomics) | Sample data unless told otherwise |
| Echo / GPU model work | Institutional server + Posit (RStudio / VS Code); Docker with weights if offline | Coordinate with engineering |
| De-identification | In-house NDMU/TSGH tools; partner tools only when locally approved | |
| Sharing code (no PHI) | Lab-approved repo or shared drive | No secrets or paths with MRNs |
| Manuscript / figures | Lab shared drive; PI-approved external partners | |

Unlisted SaaS tools that process clinical data require **explicit PI approval**.

---

## 6. Who to ask

| Question | Ask |
|---|---|
| IRB status, new data use, clinician labeling, authorship | **Prof. Yen-Sheng (Johnny) Lin** (PI) |
| Server access, VPN / network segment, GPU, de-id tooling, API deploy | **Engineering** (for echo work plans: **Peter**, **Ting**) |
| Partner model specs, preprocessing code sharing, derivative-model governance | **Partner PI** named in the agreement (e.g., **Dr. David Ouyang** for Cedars collaborations) |
| Day-to-day analysis methods (undergrad) | Assigned **graduate mentor** |

Contact emails / phone numbers: `[TBD — lab fills at onboarding]`

---

## 7. Acknowledgment

I will follow these data ethics and compute rules and will ask the PI or engineering before bypassing any constraint.

| | Trainee / collaborator | PI |
|---|---|---|
| **Name** | | Prof. Yen-Sheng (Johnny) Lin |
| **Role** | | Principal Investigator |
| **Date** | | |
| **Signature** | | |

---

## PMP-aligned lab practices

TriMED expects members to follow concise project habits aligned **at a high level** with the current PMI PMP® Exam Content Outline domains (*People*, *Process*, *Business Environment*), plus ethical conduct—see [pmp-aligned-lab-practices.md](./pmp-aligned-lab-practices.md) (lab guide, not a study guide; no PMI exam text reproduced).

Minimum Month-1 habits: stakeholder/contacts table · milestone list with owners · living risk/issue log · agreed communication cadence · scope changes only with PI acknowledgment · ethics/IRB before clinical data.
