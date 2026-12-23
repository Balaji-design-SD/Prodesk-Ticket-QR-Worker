# Assumptions & Open Questions – ENG-139055

This document consolidates all architectural assumptions and unresolved questions requiring clarification from Amit Sharma (Senior Staff Engineer) or the Prodesk IT product/business stakeholders before Capstone 2 (implementation).

## 1. Architectural Assumptions

| ID | Area | Assumption | Impact if Changed |
| :--- | :--- | :--- | :--- |
| **A-01** | Scope & Auth | Authentication and RBAC are excluded from Capstone 1 per ticket instructions; floor staff attribution uses a plain `created_by_name` / `actor_name` field. | Adding SSO/RBAC later will require a `users` or external identity mapping table and `Authorization` headers on API contracts. |
| **A-02** | Database Engine | PostgreSQL-compatible SQL types (`UUID`, `TIMESTAMPTZ`, `JSONB`) are used as the reference schema dialect. | If MySQL or SQLite is mandated, `UUID` maps to `CHAR(36)`/`TEXT` and `JSONB` maps to `JSON`/`TEXT`. |
| **A-03** | Ticket-to-QR Cardinality | One ticket can have multiple QR worker jobs (`1 : N`) to support retries on `FAILED` jobs or format changes (`PNG` vs `SVG`). | If strictly `1 : 1`, a `UNIQUE` constraint on `qr_worker_jobs.ticket_id` would be added. |
| **A-04** | Ticket Uniqueness | `ticket_code` is unique across all active and historical tickets to eliminate Excel-style duplicates. | If codes are recycled, uniqueness would need to be scoped or replaced by soft-delete rules. |
| **A-05** | Async QR Worker | QR generation is modeled as an asynchronous worker job (`PENDING` -> `GENERATED` / `FAILED`) via `202 Accepted` and polling `GET /api/v1/qr-jobs/{jobId}`. | If QR generation is synchronous in-request, `POST /qr-jobs` can return `201 Created` directly. |
| **A-06** | Design Tokens | Red error highlighting for invalid inputs is permitted as the sole semantic exception to the monochromatic palette. | Confirm exact corporate error red token if a corporate CSS variable already exists. |

## 2. Open Questions Requiring Company Clarification

| ID | Category | Question | Needed Before |
| :--- | :--- | :--- | :--- |
| **Q-01** | Data Model | What is the exact official format/regex for `ticket_code` (e.g., `ENG-139055`, `PRO-0001`, or barcode ID)? | Implementation / Validation |
| **Q-02** | Legacy Migration | Which exact columns from the existing manual paper logs and Excel sheets must be imported or added to `tickets`? | Capstone 2 / Migration |
| **Q-03** | QR Payload | What exact data should `qr_payload` encode (plain `ticket_code`, a deep-link URL, or structured JSON)? | Worker Implementation |
| **Q-04** | QR Output | Should `qr_worker_jobs` store only metadata, or also a rendered image URI / Base64 payload, and which formats (`PNG`, `SVG`, `PDF`) are required? | API & Storage Design |
| **Q-05** | Security / Auth | Will floor staff and managers require login/SSO in Capstone 2, or is the tool deployed on an internal trusted network? | Capstone 2 |
| **Q-06** | Retention | What is the retention and archival policy for `tickets`, `qr_worker_jobs`, and `ticket_activity_logs`? | Production DB Setup |
| **Q-07** | Lifecycle | Should floor staff be allowed to edit or cancel existing tickets (`PATCH /api/v1/tickets/{ticketId}`), or are tickets append-only once created? | API Implementation |
