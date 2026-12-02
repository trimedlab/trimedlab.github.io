# TriMED Lab — Laboratory Expectations for Research Engineers

**Lab:** TriMED Lab, National Defense Medical University (NDMU) / Tri-Service General Hospital (TSGH)  
**PI / Supervisor:** Prof. Yen-Sheng (Johnny) Lin  
**Audience:** Research Engineers supporting TriMED compute, data pipelines, and deployment

Reusable engineering norms. System ownership, SLAs, and deployment phases belong in the engineer agreement and any linked work plan.

**Related docs:** [pmp-aligned-lab-practices.md](./pmp-aligned-lab-practices.md) · [onboarding-checklist.md](./onboarding-checklist.md) · [data-ethics-and-compute.md](./data-ethics-and-compute.md) · [templates/research-engineer-agreement.md](./templates/research-engineer-agreement.md)

---

## 1. Role and purpose

Research Engineers typically:

1. Provision and maintain approved compute (servers, GPUs, Posit / IDE, VPN / network segments).
2. Support de-identification tooling, data residency controls, and secure data movement **within** NDMU / TSGH systems.
3. Package models and dependencies for air-gapped hosts (e.g., Docker with weights).
4. Partner with analysts (postdocs, PhD, visiting researchers) on environment setup and reproducible runs.
5. When in scope: lead or co-lead on-prem API / service deployment and knowledge capture from researchers.

---

## 2. Time commitment and coordination

| Item | Expectation |
|---|---|
| Availability | As stated in the agreement / work plan |
| Kickoffs | Hold environment kickoffs so ≥1 engineer understands models and plans before large validation |
| Change control | Document material changes to infrastructure or deployment plans with the PI |
| Researcher interface | Prefer scheduled syncs; escalate blockers early |

Do not share personal or service credentials outside approved channels.

---

## 3. Security and data residency

- **Patient data stay on NDMU / TSGH systems.** Prefer in-house de-id tools; partner tools only when approved to run locally.
- No external agent harness software on air-gapped research servers.
- Secrets, MRNs, and linkage keys never belong in public repos or chat logs.
- Full rules: [data-ethics-and-compute.md](./data-ethics-and-compute.md).

---

## 4. Engineering practices

- Infrastructure-as-documented: host inventory, access paths, GPU allocation, backup / restore notes.
- Prefer reproducible environments (containers, lockfiles, weight bundles) over ad-hoc installs on air-gapped machines.
- Separate **research analysis** ownership from **clinical / API deployment** ownership unless a written amendment says otherwise.
- Log incidents that affect data integrity, availability, or unauthorized access; notify the PI promptly.

---

## 5. Collaboration with researchers

- Provide sample subsets for environment testing before full cohort mounts.
- Capture researcher handover (models, pipelines, failure modes) into engineering-owned docs.
- Do not expand clinical go-live scope without PI and (if applicable) partner-PI written approval.

---

## 6. Meetings and documentation

- Maintain runbooks and README for successors.
- Attend technical syncs with analysts and the PI as scheduled.
- Keep deployment success criteria and ownership explicit in the agreement / work plan.

---

## 7. Offboarding

Before role change or exit:

1. Transfer runbooks, credentials custody, and open tickets to a named successor.  
2. Confirm service accounts and VPN memberships are revoked or reassigned.  
3. Verify no patient-level data or secrets remain on personal devices.  
4. Document remaining Phase / sprint work for the PI.

---

## 8. Acknowledgment

I have read and understand these Research Engineer laboratory expectations.

| | Research Engineer | PI / Supervisor |
|---|---|---|
| **Name** | | Prof. Yen-Sheng (Johnny) Lin |
| **Role** | Research Engineer | Principal Investigator, TriMED Lab |
| **Date** | | |
| **Signature** | | |

---

## PMP-aligned lab practices

TriMED expects members to follow concise project habits aligned **at a high level** with the current PMI PMP® Exam Content Outline domains (*People*, *Process*, *Business Environment*), plus ethical conduct—see [pmp-aligned-lab-practices.md](./pmp-aligned-lab-practices.md) (lab guide, not a study guide; no PMI exam text reproduced).

Minimum Month-1 habits: stakeholder/contacts table · milestone list with owners · living risk/issue log · agreed communication cadence · scope changes only with PI acknowledgment · ethics/IRB before clinical data.
