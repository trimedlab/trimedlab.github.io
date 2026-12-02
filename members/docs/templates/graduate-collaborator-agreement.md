# TriMED Lab — Graduate / Collaborator Research Agreement (Template)

**Lab / NDMU PI:** TriMED Lab, NDMU / TSGH — Prof. Yen-Sheng (Johnny) Lin  
**Document type:** Blank fill-in agreement (modeled on the Alexander Ye NDMU SOW + TSGH engineering work-plan structure)

**Related lab docs:** [pmp-aligned-lab-practices.md](../pmp-aligned-lab-practices.md) · [../lab-expectations-graduate.md](../lab-expectations-graduate.md) · [../onboarding-checklist.md](../onboarding-checklist.md) · [../data-ethics-and-compute.md](../data-ethics-and-compute.md)

---

## 1. Collaborator information

| Field | Value |
|---|---|
| **Full name** | |
| **Home lab / institution** | |
| **Degree status / expected graduation** | |
| **Email** | `[TBD]` |
| **Period of performance** | |
| **Weekly time commitment** | |
| **Onsite schedule** | |

---

## 2. Collaboration background and objective

**Partner lab / PI (if any):** __________________________________________

**Objective (1–3 sentences):**

_________________________________________________________________
_________________________________________________________________

**Models / methods under evaluation:**

_________________________________________________________________

**Go / no-go criteria (if applicable):**

| Metric | Threshold | Action if not met |
|---|---|---|
| | | |
| | | |

---

## 3. Roles and authorship

| Role | Name | Authorship / responsibility |
|---|---|---|
| Analysis / code lead | | ☐ First author ☐ Other: ______ |
| NDMU / TriMED PI | Prof. Yen-Sheng (Johnny) Lin | ☐ Corresponding ☐ Other: ______ |
| Partner PI | | ☐ Co-senior ☐ Other: ______ |
| Labeling clinicians | `[TBD]` | Estimated hours: ______ |
| Engineering contacts | | |

Final decisions on data use and derivative models (multi-site): coordinated with ______________________.

---

## 4. Research scope

### In scope

- _________________________________________________________________
- _________________________________________________________________
- _________________________________________________________________

### Explicitly out of scope

- _________________________________________________________________
- ☐ Clinical workflow deployment (check if excluded from the research SOW)

### Engineering / operations plan (if separate document exists)

| Phase | Goal | Owner | Notes |
|---|---|---|---|
| Phase 1 — Environment setup | | Eng + collaborator | |
| Phase 2 — Validation / analysis | | Collaborator + PI | |
| Phase 3 — API / deployment (if any) | | Engineering | |

**Scope clarification (required when a work plan mentions deployment but the research SOW excludes it):**

Research SOW governs analysis deliverables and authorship. Any API or clinical deployment track is engineering-led unless a written amendment expands this agreement. Describe the boundary here:

_________________________________________________________________
_________________________________________________________________

---

## 5. Data requirements

| Item | Specification |
|---|---|
| Primary data types | ☐ DICOM ☐ Reports ☐ EHR variables ☐ Other: ______ |
| Linkage keys | |
| Cohort definition | |
| Approximate N | |
| De-identification | ☐ In-house NDMU/TSGH ☐ Partner tools run locally ☐ Other: ______ |
| IRB protocol number | `[TBD]` |
| Consent / waiver plan | |

**Data residency:** Patient data stay on NDMU / TSGH systems. Only results, figures, and summary statistics leave, unless a separate DUA states otherwise.

---

## 6. Compute and access

| Item | Plan |
|---|---|
| Host | ☐ NDMU server ☐ Workstation ☐ Other: ______ |
| GPU | |
| Access path | ☐ Posit (RStudio/VS Code) ☐ VPN / network segment ☐ Other: ______ |
| Air-gapped? | ☐ Yes — no external agent harness ☐ No / limited internet |
| Package / weight delivery | ☐ Native install ☐ Docker with weights ☐ Other: ______ |
| Sample subset for env test | ☐ Requested |

---

## 7. Timeline

| Window | Focus |
|---|---|
| | IRB / data agreements |
| | Data access, cohort assembly, pipeline setup |
| | Baseline / primary results |
| | Fine-tuning / validation (if needed) |
| | Manuscript draft |
| | Handover / access end |

**Access end / graduation date:** ______________  
**Replacement lead (name):** `[TBD]`

---

## 8. Deliverables

| # | Deliverable | Due (approx.) |
|---|---|---|
| 1 | | |
| 2 | | |
| 3 | | |
| 4 | | |
| 5 | Manuscript draft (guideline: ______________) | |

---

## 9. Communications

| Item | Agreement |
|---|---|
| Progress reports | Collaborator may initiate as needed; cadence: ______ |
| Engineering sync | |
| Partner-lab sync | |

---

## 10. Handover before departure

Before graduation or access revocation, the collaborator will:

1. Hand over models, pipeline, experiments, and known issues to engineering and the replacement lead.  
2. Deposit code, configs, and reports on approved systems.  
3. Confirm manuscript and IRB status with the PI (and partner PI if any).  
4. Relinquish accounts; confirm no patient-level data off approved systems.

---

## 11. Signatures

---

## PMP-aligned lab practices

TriMED expects members to follow concise project habits aligned **at a high level** with the current PMI PMP® Exam Content Outline domains (*People*, *Process*, *Business Environment*), plus ethical conduct—see [pmp-aligned-lab-practices.md](../pmp-aligned-lab-practices.md) (lab guide, not a study guide; no PMI exam text reproduced).

Minimum Month-1 habits: stakeholder/contacts table · milestone list with owners · living risk/issue log · agreed communication cadence · scope changes only with PI acknowledgment · ethics/IRB before clinical data.

### Graduate / collaborator

| Field | |
|---|---|
| **Name** | |
| **Role** | |
| **Date** | |
| **Signature** | |

### NDMU / TriMED Principal Investigator

| Field | |
|---|---|
| **Name** | Prof. Yen-Sheng (Johnny) Lin |
| **Role** | PI, TriMED Lab (NDMU / TSGH) |
| **Date** | |
| **Signature** | |

### Partner PI (optional on this local form)

| Field | |
|---|---|
| **Name** | |
| **Role** | |
| **Date** | |
| **Signature** | |

### Engineering acknowledgment (optional)

| Field | |
|---|---|
| **Name** | |
| **Role** | Engineering coordination |
| **Date** | |
| **Signature** | |
