# Entity Relationship Diagram (ERD) – ENG-139055

This ERD matches [database-schema.md](./database-schema.md) **1:1** across all entities, attributes, data types, primary keys, foreign keys, and relationships.

## 1. Visual Diagram

```mermaid
erDiagram
    tickets ||--o{ qr_worker_jobs : "generates"
    tickets ||--o{ ticket_activity_logs : "records"
    qr_worker_jobs |o--o{ ticket_activity_logs : "referenced_in"

    tickets {
        UUID id PK "NOT NULL, DEFAULT gen_random_uuid()"
        VARCHAR_64 ticket_code UK "NOT NULL, UNIQUE"
        VARCHAR_255 title "NOT NULL"
        TEXT description "NULL"
        VARCHAR_32 status "NOT NULL, DEFAULT 'OPEN'"
        VARCHAR_120 created_by_name "NOT NULL"
        TIMESTAMPTZ created_at "NOT NULL, DEFAULT NOW()"
        TIMESTAMPTZ updated_at "NOT NULL, DEFAULT NOW()"
    }

    qr_worker_jobs {
        UUID id PK "NOT NULL, DEFAULT gen_random_uuid()"
        UUID ticket_id FK "NOT NULL -> tickets.id"
        TEXT qr_payload "NOT NULL"
        VARCHAR_16 qr_format "NOT NULL, DEFAULT 'PNG'"
        VARCHAR_32 worker_status "NOT NULL, DEFAULT 'PENDING'"
        TEXT error_message "NULL"
        TIMESTAMPTZ generated_at "NULL"
        TIMESTAMPTZ created_at "NOT NULL, DEFAULT NOW()"
    }

    ticket_activity_logs {
        UUID id PK "NOT NULL, DEFAULT gen_random_uuid()"
        UUID ticket_id FK "NOT NULL -> tickets.id"
        UUID qr_worker_job_id FK "NULL -> qr_worker_jobs.id"
        VARCHAR_64 event_type "NOT NULL"
        VARCHAR_120 actor_name "NOT NULL"
        JSONB metadata "NULL"
        TIMESTAMPTZ created_at "NOT NULL, DEFAULT NOW()"
    }
```

## 2. Cardinality & Relationship Explanations

1. **`tickets` to `qr_worker_jobs` (`1 : 0..N` / `||--o{`)**
   - Each `tickets` record is uniquely identified by `tickets.id` (`PK`).
   - A ticket may have zero, one, or many associated `qr_worker_jobs` records linked via `qr_worker_jobs.ticket_id` (`FK`, `NOT NULL`).
   - Every `qr_worker_jobs` record must belong to exactly one `tickets` record.
   - Deleting a ticket cascades (`ON DELETE CASCADE`) to its `qr_worker_jobs`.

2. **`tickets` to `ticket_activity_logs` (`1 : 0..N` / `||--o{`)**
   - Each `tickets` record may have zero or more operational audit entries in `ticket_activity_logs` linked via `ticket_activity_logs.ticket_id` (`FK`, `NOT NULL`).
   - Every `ticket_activity_logs` entry must belong to exactly one `tickets` record.
   - Deleting a ticket cascades (`ON DELETE CASCADE`) to its `ticket_activity_logs`.

3. **`qr_worker_jobs` to `ticket_activity_logs` (`0..1 : 0..N` / `|o--o{`)**
   - A `ticket_activity_logs` entry may optionally reference a specific `qr_worker_jobs` record via `ticket_activity_logs.qr_worker_job_id` (`FK`, `NULL`).
   - Ticket-level events (e.g., `TICKET_CREATED`, `TICKET_UPDATED`) leave `qr_worker_job_id` as `NULL`; QR-specific events (e.g., `QR_REQUESTED`, `QR_GENERATED`, `QR_FAILED`) populate `qr_worker_job_id`.
   - If a `qr_worker_jobs` row is deleted, `ticket_activity_logs.qr_worker_job_id` is set to `NULL` (`ON DELETE SET NULL`) to preserve the audit record.
