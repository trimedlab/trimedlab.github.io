# TriMED Lab — Laboratory Expectations for Graduate / Visiting Graduate Researchers

**Lab:** TriMED Lab, National Defense Medical University (NDMU) / Tri-Service General Hospital (TSGH)  
**PI / Supervisor:** Prof. Yen-Sheng (Johnny) Lin  
**Audience:** Graduate students, visiting graduate researchers, and external research collaborators hosted at TriMED / NDMU / TSGH

This document sets reusable lab norms for advanced trainees and collaborators. Project-specific scope, authorship, compute, and timelines belong in the collaborator agreement.

---

## 1. Role and purpose

Graduate / visiting researchers typically:

1. Lead or co-lead a defined analysis plan (methods, metrics, code, and manuscript drafting as agreed).
2. Coordinate with TriMED / TSGH engineering and clinical partners for data access, labeling, and compute.
3. Uphold multi-institution collaboration norms (e.g., with partner labs such as Cedars-Sinai collaborators when named in the agreement).
4. Plan an explicit knowledge handover before departure or loss of data access.

---

## 2. Time commitment and presence

| Item | Expectation |
|---|---|
| Weekly effort | Agreed in the project SOW / collaborator agreement (example pattern: up to ~20 hours/week onsite blocks) |
| Onsite days | Scheduled with the PI; limited periods should be stated in writing |
| Progress reporting | Student/collaborator may initiate progress reports or coordination meetings as needed |
| Flexibility | Notify PI and engineering contacts early when availability changes |

Respect institutional visitor policies. Do not share access credentials.

---

## 3. Collaboration norms

- **Decision rights:** Final decisions on data use and derivative models for multi-site projects are coordinated with the named partner PI(s) as written in the agreement (e.g., partner-lab PI for model governance; NDMU PI for local IRB and site operations).
- **Authorship:** Agree first / corresponding / senior roles in writing at project start; update if scope changes.
- **Clinical labeling:** Physician labeling or re-measurement support is arranged by the NDMU PI; do not cold-contact clinicians without PI approval.
- **Engineering:** Work through designated engineering contacts for servers, VPN / network segments, de-identification tooling, and API deployment. Hold a kickoff so at least one engineer understands the models and plan before large-scale validation.
- **Tentative plans:** Engineering work plans may be adjusted; document material changes with the PI.

---

## 4. Ethics, IRB, and data governance

- Projects involving clinical imaging or EHR-linked data require **NDMU IRB** coverage (retrospective designs may seek a waiver of consent when appropriate — PI-led).
- De-identify with **in-house NDMU / TSGH tools** when available. Partner de-identification code may be tested **locally** so that source studies do not leave NDMU systems; arrange any code sharing with the partner PI.
- **Patient data stay on NDMU / TSGH systems.** Only results, figures, and summary statistics leave the institution, unless a separate data-use agreement says otherwise.
- Do not use external agent harness software on air-gapped research servers.
- Full rules: [data-ethics-and-compute.md](./data-ethics-and-compute.md).

---

## 5. Compute access

| Topic | Expectation |
|---|---|
| Host | NDMU / TSGH server or workstation with adequate storage; GPU as assigned |
| Access path | Often via institutional web IDE (e.g., Posit: RStudio, VS Code) on a designated network segment or VPN |
| Network | Some hosts are **fully air-gapped** (no internet). Plan package / model-weight delivery accordingly (e.g., Docker with weights) |
| GPUs | One GPU may be provided during environment setup; additional GPUs evaluated when ready |
| Sample data | Request a sample subset for environment testing before full cohort access |
| Prohibited | Moving identifiable DICOMs / reports to personal machines or public cloud |

---

## 6. Scientific standards (analysis projects)

- Split cohorts at the **patient level** when fine-tuning reserves are used; report zero-shot and fine-tuned results as designed.
- Prefer pre-registered or SOW-stated metrics and go / no-go thresholds before expanding scope.
- Include uncertainty (e.g., bootstrap CIs) and agreed stratifications when reporting performance.
- Align measurement conventions between local reports and model outputs; document mapping choices.
- Manuscripts should follow relevant reporting guidelines named in the agreement (e.g., TRIPOD+AI) when applicable.

---

## 7. Meetings and documentation

- Maintain runnable pipelines, experiment logs, and a clear README for engineers who will inherit the work.
- Share baseline and validation reports with the PI before external circulation.
- Coordinate partner-lab model specification changes in writing.

---

## 8. Manuscript and dissemination roles

Typical pattern (customize in the agreement):

| Role | Responsibility |
|---|---|
| Analysis lead / first author | Code, experiments, primary draft |
| NDMU PI | Site PI; often corresponding author; IRB and local clinical coordination |
| Partner PI (if any) | Model governance; senior / co-senior authorship as agreed |
| Labeling clinicians | Named contributors / authors per contribution and ICMJE-style criteria |

Do not submit or preprint without PI (and partner PI, if applicable) approval.

---

## 9. Handover and offboarding

Graduate / visiting researchers must plan handover **before** graduation or access revocation:

1. Transfer knowledge of models, pipeline, experiments, and known failure modes to designated engineers and the replacement analysis lead.  
2. Deposit code, configs, environment specs, and metric summaries on approved systems.  
3. Confirm residual tasks, open IRB items, and manuscript status with the PI.  
4. Relinquish accounts, VPN, and physical access.  
5. Confirm no patient-level data remain outside approved systems.

If API / clinical workflow deployment is handled by engineering (see project work plan), document the research vs. deployment boundary in the agreement so expectations stay clear.

---

## 10. Acknowledgment

I have read and understand these graduate / visiting researcher laboratory expectations.

| | Researcher | PI / Supervisor |
|---|---|---|
| **Name** | | Prof. Yen-Sheng (Johnny) Lin |
| **Role** | Graduate / visiting researcher | Principal Investigator, TriMED Lab |
| **Date** | | |
| **Signature** | | |

---

## PMP-aligned lab practices

TriMED expects members to follow concise project habits aligned **at a high level** with the current PMI PMP® Exam Content Outline domains (*People*, *Process*, *Business Environment*), plus ethical conduct—see [pmp-aligned-lab-practices.md](./pmp-aligned-lab-practices.md) (lab guide, not a study guide; no PMI exam text reproduced).

Minimum Month-1 habits: stakeholder/contacts table · milestone list with owners · living risk/issue log · agreed communication cadence · scope changes only with PI acknowledgment · ethics/IRB before clinical data.
