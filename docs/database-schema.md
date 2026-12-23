# Database Schema – ENG-139055

> **Scope Notice:** Per ENG-139055 (*"Database Schema (Capstone 1): Draft the definitive database schema (ERD) and outline the API contracts. No feature code yet—just architectural planning."*), this document defines the **proposed** relational database schema. No production database is provisioned in this phase.

---

## 1. Requirement Classification

### 1.1 Officially Confirmed Requirements
- Replace manual paper systems and Excel sheets for Ticket QR Code Generator Worker operations.
- Eliminate data loss, operational delays, and inconsistent data management.
- Provide managers with consistently structured data.
- Support floor staff accessing the Ticket QR Code Generator Worker interface.
- Do **not** add authentication unless officially required.

### 1.2 Proposed Schema Decisions (Architectural Design)
All tables, column names, data types, constraints, and indexes below are **proposed architectural decisions** designed to satisfy the confirmed requirements using a normalized relational model (PostgreSQL-compatible SQL types shown as the reference dialect):
- **`tickets`**: Stores the canonical, structured ticket records previously tracked on paper/Excel.
- **`qr_worker_jobs`**: Tracks each QR code generation worker request and result linked to a ticket.
- **`ticket_activity_logs`**: Provides an append-only audit trail for managers to prevent silent data loss and track operational events.
- **No `users` or `auth_sessions` table**: Omitted because authentication is explicitly out of scope unless confirmed later; `created_by_name` and `actor_name` are proposed as plain text fields for floor staff attribution.

### 1.3 Assumptions
- **A-DB-1:** A single ticket may have multiple QR code generation worker jobs over time (e.g., regeneration after a failed job or format change), forming a `1 : N` relationship.
- **A-DB-2:** Ticket codes (`ticket_code`) must be unique across the system to prevent duplicate Excel-style entries.
- **A-DB-3:** UTF-8 text encoding and parameterized SQL queries will be used in implementation; text fields store sanitized plain text (no raw HTML).
- **A-DB-4:** Standard relational RDBMS (such as PostgreSQL) is assumed for `UUID`, `TIMESTAMPTZ`, and `JSONB` types; types can be mapped to MySQL/SQLite equivalents if another engine is mandated.

### 1.4 Questions Requiring Company Clarification
1. **Q-DB-1:** What is the exact official format and naming convention for `ticket_code` (e.g., `PRO-0001`, `ENG-139055`, or barcode/asset ID)?
2. **Q-DB-2:** Which exact fields from the legacy Excel sheets must be migrated or preserved on `tickets` (e.g., department, floor location, priority, asset tag)?
3. **Q-DB-3:** Does the QR code payload (`qr_payload`) encode only `ticket_code`, a deep-link URL, or a JSON payload?
4. **Q-DB-4:** Should `qr_worker_jobs` store only metadata/payload, or also a binary/object-storage URI for the rendered QR image?
5. **Q-DB-5:** What is the data retention / archival policy for `tickets`, `qr_worker_jobs`, and `ticket_activity_logs`?

---

## 2. Table Definitions

### 2.1 `tickets`
**Purpose:** Canonical store for ticket records, replacing manual paper logs and Excel spreadsheets so managers receive consistently structured data.

| Column Name | Data Type | Nullable | Default | Constraints | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | `NOT NULL` | `gen_random_uuid()` | `PRIMARY KEY` | Unique surrogate identifier for the ticket. |
| `ticket_code` | `VARCHAR(64)` | `NOT NULL` | `—` | `UNIQUE` | Human-readable ticket reference number. |
| `title` | `VARCHAR(255)` | `NOT NULL` | `—` | `—` | Short summary or label for the ticket. |
| `description` | `TEXT` | `NULL` | `NULL` | `—` | Optional sanitized ticket details. |
| `status` | `VARCHAR(32)` | `NOT NULL` | `'OPEN'` | `CHECK (status IN ('OPEN', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'))` | Current ticket lifecycle status. |
| `created_by_name` | `VARCHAR(120)` | `NOT NULL` | `—` | `—` | Name/identifier of floor staff member who created the record. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | `—` | UTC timestamp when ticket was created. |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | `—` | UTC timestamp when ticket was last updated. |

**Indexes (`tickets`):**
- `pk_tickets` (`PRIMARY KEY` on `id`)
- `uq_tickets_ticket_code` (`UNIQUE` on `ticket_code`) – Fast exact lookup & duplicate prevention.
- `idx_tickets_status_created_at` (`BTREE` on `status, created_at DESC`) – Supports manager filtering and chronological listing.
- `idx_tickets_title` (`BTREE` on `title`) – Supports prefix/search queries on ticket titles.

---

### 2.2 `qr_worker_jobs`
**Purpose:** Tracks each QR code generation worker job requested for a ticket, including payload, output format, worker status, and failure diagnostics.

| Column Name | Data Type | Nullable | Default | Constraints | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | `NOT NULL` | `gen_random_uuid()` | `PRIMARY KEY` | Unique identifier for the QR worker job. |
| `ticket_id` | `UUID` | `NOT NULL` | `—` | `FOREIGN KEY REFERENCES tickets(id) ON DELETE CASCADE` | Associated ticket record. |
| `qr_payload` | `TEXT` | `NOT NULL` | `—` | `—` | Structured data/URI encoded into the QR code. |
| `qr_format` | `VARCHAR(16)` | `NOT NULL` | `'PNG'` | `CHECK (qr_format IN ('PNG', 'SVG'))` | Output format of the generated QR code. |
| `worker_status` | `VARCHAR(32)` | `NOT NULL` | `'PENDING'` | `CHECK (worker_status IN ('PENDING', 'GENERATED', 'FAILED'))` | Processing state of the QR worker job. |
| `error_message` | `TEXT` | `NULL` | `NULL` | `—` | Diagnostic error message when `worker_status = 'FAILED'`. |
| `generated_at` | `TIMESTAMPTZ` | `NULL` | `NULL` | `—` | UTC timestamp when QR generation completed. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | `—` | UTC timestamp when job was queued/created. |

**Indexes (`qr_worker_jobs`):**
- `pk_qr_worker_jobs` (`PRIMARY KEY` on `id`)
- `idx_qr_worker_jobs_ticket_id` (`BTREE` on `ticket_id`) – Joins and lookups of all QR jobs for a ticket.
- `idx_qr_worker_jobs_worker_status_created_at` (`BTREE` on `worker_status, created_at DESC`) – Worker polling and failed-job monitoring.

---

### 2.3 `ticket_activity_logs`
**Purpose:** Append-only operational audit log recording ticket and QR worker lifecycle events for manager visibility and traceability.

| Column Name | Data Type | Nullable | Default | Constraints | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | `NOT NULL` | `gen_random_uuid()` | `PRIMARY KEY` | Unique identifier for the log entry. |
| `ticket_id` | `UUID` | `NOT NULL` | `—` | `FOREIGN KEY REFERENCES tickets(id) ON DELETE CASCADE` | Associated ticket record. |
| `qr_worker_job_id` | `UUID` | `NULL` | `NULL` | `FOREIGN KEY REFERENCES qr_worker_jobs(id) ON DELETE SET NULL` | Optional associated QR worker job. |
| `event_type` | `VARCHAR(64)` | `NOT NULL` | `—` | `CHECK (event_type IN ('TICKET_CREATED', 'TICKET_UPDATED', 'QR_REQUESTED', 'QR_GENERATED', 'QR_FAILED'))` | Categorized operational event name. |
| `actor_name` | `VARCHAR(120)` | `NOT NULL` | `—` | `—` | Floor staff member or worker process that triggered the event. |
| `metadata` | `JSONB` | `NULL` | `NULL` | `—` | Structured event context (e.g., previous/new status). |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | `—` | UTC timestamp when event occurred. |

**Indexes (`ticket_activity_logs`):**
- `pk_ticket_activity_logs` (`PRIMARY KEY` on `id`)
- `idx_ticket_activity_logs_ticket_id_created_at` (`BTREE` on `ticket_id, created_at DESC`) – Chronological audit history per ticket.
- `idx_ticket_activity_logs_qr_worker_job_id` (`BTREE` on `qr_worker_job_id`) – Traceability to specific QR worker jobs.

---

## 3. Relationships Summary

| Parent Table | Child Table | Foreign Key | Cardinality | Delete Behavior |
| :--- | :--- | :--- | :--- | :--- |
| `tickets` | `qr_worker_jobs` | `qr_worker_jobs.ticket_id` -> `tickets.id` | `1 : N` (One ticket has zero or more QR worker jobs) | `ON DELETE CASCADE` |
| `tickets` | `ticket_activity_logs` | `ticket_activity_logs.ticket_id` -> `tickets.id` | `1 : N` (One ticket has zero or more activity logs) | `ON DELETE CASCADE` |
| `qr_worker_jobs` | `ticket_activity_logs` | `ticket_activity_logs.qr_worker_job_id` -> `qr_worker_jobs.id` | `1 : N` (Optional; one QR job has zero or more activity logs) | `ON DELETE SET NULL` |
