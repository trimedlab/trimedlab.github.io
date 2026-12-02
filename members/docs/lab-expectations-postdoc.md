# TriMED Lab — Laboratory Expectations for Postdoctoral Fellows

**Lab:** TriMED Lab, National Defense Medical University (NDMU) / Tri-Service General Hospital (TSGH)  
**PI / Supervisor:** Prof. Yen-Sheng (Johnny) Lin  
**Audience:** Postdoctoral fellows (博士後研究員) hosted at TriMED / NDMU / TSGH

Reusable lab norms for postdocs. Project-specific aims, funding, authorship, and timelines belong in the research agreement.

**Related docs:** [pmp-aligned-lab-practices.md](./pmp-aligned-lab-practices.md) · [onboarding-checklist.md](./onboarding-checklist.md) · [data-ethics-and-compute.md](./data-ethics-and-compute.md) · [templates/postdoc-research-agreement.md](./templates/postdoc-research-agreement.md)

---

## 1. Role and purpose

Postdoctoral fellows typically:

1. Lead an independent analysis or methods workstream aligned with TriMED priorities (imaging AI, biomarkers, clinical translation).
2. Mentor junior trainees when assigned; model reproducible science and data hygiene.
3. Drive manuscripts, abstracts, and grant-supporting figures under PI guidance.
4. Coordinate with engineering and clinical partners for data access and compute.
5. Plan explicit handover before the appointment ends.

---

## 2. Time commitment and presence

| Item | Expectation |
|---|---|
| Effort | Full-time unless the agreement states otherwise |
| Onsite / remote | Agreed with Prof. Lin; institutional visitor rules apply |
| Progress | Regular written updates; initiate coordination meetings as needed |
| Mentoring | Support undergrad / MS / PhD trainees as directed |

Do not share access credentials.

---

## 3. Scientific leadership

- Own study design, analysis plans, code quality, and primary drafts for assigned projects.
- Pre-register or SOW-state metrics and go / no-go criteria when expanding scope.
- Prefer patient-level splits, uncertainty estimates, and agreed reporting guidelines (e.g., TRIPOD+AI).
- Align measurement conventions between local reports and model outputs; document mapping choices.

---

## 4. Collaboration and authorship

- Authorship (first / corresponding / senior) agreed in writing at project start; update if scope changes.
- Multi-site data-use and derivative-model decisions follow the agreement and partner PI(s).
- Physician labeling is arranged by the NDMU PI; do not cold-contact clinicians without approval.
- Mentorship credit for juniors should be visible in internal reports and discussed for external papers.

---

## 5. Ethics, IRB, and data

- Clinical imaging / EHR-linked work requires **NDMU IRB** coverage (PI-led).
- De-identify with **in-house NDMU / TSGH tools** when available; partner tools may run **locally** only.
- **Patient data stay on NDMU / TSGH systems.** Results, figures, and summaries may leave unless a DUA says otherwise.
- No external agent harness software on air-gapped hosts.
- Full rules: [data-ethics-and-compute.md](./data-ethics-and-compute.md).

---

## 6. Compute

| Topic | Expectation |
|---|---|
| Host | Institutional server / workstation; GPU as assigned |
| Access | Posit or equivalent IDE; VPN / designated network segment |
| Air-gap | Plan Docker (or equivalent) delivery of packages and weights |
| Prohibited | Moving identifiable DICOMs / reports to personal machines or public cloud |

---

## 7. Meetings and documentation

- Maintain runnable pipelines, experiment logs, and README suitable for engineers and successors.
- Share baseline / validation reports with Prof. Lin before external circulation.
- Attend lab meetings; present milestones on the agreed cadence.

---

## 8. Handover and offboarding

Before appointment end:

1. Transfer models, pipelines, experiments, and known failure modes to designated successors.  
2. Deposit code, configs, environment specs, and metric summaries on approved systems.  
3. Confirm residual tasks, IRB items, and manuscript status with the PI.  
4. Relinquish accounts, VPN, and physical access; confirm no patient-level data off approved systems.

---

## 9. Acknowledgment

I have read and understand these postdoctoral laboratory expectations.

| | Postdoctoral fellow | PI / Supervisor |
|---|---|---|
| **Name** | | Prof. Yen-Sheng (Johnny) Lin |
| **Role** | Postdoctoral fellow | Principal Investigator, TriMED Lab |
| **Date** | | |
| **Signature** | | |

---

## PMP-aligned lab practices

TriMED expects members to follow concise project habits aligned **at a high level** with the current PMI PMP® Exam Content Outline domains (*People*, *Process*, *Business Environment*), plus ethical conduct—see [pmp-aligned-lab-practices.md](./pmp-aligned-lab-practices.md) (lab guide, not a study guide; no PMI exam text reproduced).

Minimum Month-1 habits: stakeholder/contacts table · milestone list with owners · living risk/issue log · agreed communication cadence · scope changes only with PI acknowledgment · ethics/IRB before clinical data.
