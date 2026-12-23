# Proposed API Contracts – ENG-139055

> **Scope Notice:** All API endpoints documented below are **proposed contracts** for the Ticket QR Code Generator Worker system. **No API endpoints are implemented** in this architecture-only phase.

## 1. General Contract Conventions

- **Confirmed vs. Proposed Distinction:**
  - *Officially Confirmed Drivers:* Endpoints must deliver consistently structured data to managers, support immediate UI responsiveness, reject invalid/malformed inputs, support empty states, and exclude authentication unless officially required.
  - *Proposed Architectural Decisions:* The `/api/v1` prefix, REST resource paths, UUID identifiers, pagination envelope, and asynchronous `202 Accepted` QR job workflow are **proposed** contracts awaiting stakeholder sign-off.
- **Base Path (Proposed):** `/api/v1`
- **Content-Type:** `application/json; charset=utf-8`
- **Authentication:** Not included in this phase per strict scope (*"Do not add authentication unless officially required"*). See Unresolved Business Decisions below.
- **Standard Error Envelope (Proposed):**
  ```json
  {
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "One or more fields failed validation.",
      "details": [
        {
          "field": "ticket_code",
          "message": "ticket_code is required."
        }
      ]
    }
  }
  ```
- **Network Failure Behavior (Client-Side Transport Layer):** When no HTTP response is received (offline, DNS failure, Slow 3G timeout, or connection reset), no HTTP status code exists. The client must abort/timeout cleanly, stop any loading indicator, preserve user input, and display actionable offline/network error feedback.

---

## 2. Proposed Endpoints

### 2.1 List / Search Tickets
- **HTTP Method:** `GET`
- **Endpoint:** `/api/v1/tickets`
- **Purpose:** Retrieve a paginated list of structured ticket records for floor staff and managers, with optional search and status filtering.
- **Request Parameters (Query):**
  - `search` (`string`, optional): Case-insensitive filter matched against `ticket_code` or `title` (sanitized, max 100 chars).
  - `status` (`string`, optional): Filter by `OPEN | IN_PROGRESS | COMPLETED | CANCELLED`.
  - `page` (`integer`, optional, default `1`, min `1`).
  - `limit` (`integer`, optional, default `20`, min `1`, max `100`).
- **Request Body:** None.
- **Successful Response (`200 OK`):**
  ```json
  {
    "data": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "ticket_code": "PRO-1001",
        "title": "Floor 2 Printer QR Label",
        "description": "Replacement QR asset tag for Zebra printer.",
        "status": "OPEN",
        "created_by_name": "Alex Rivera",
        "created_at": "2026-12-23T05:00:00Z",
        "updated_at": "2026-12-23T05:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 1
    }
  }
  ```
  *Empty State (`200 OK`):* When no tickets match or the database is empty, returns `"data": []` and `"pagination": { "page": 1, "limit": 20, "total": 0 }`. UI renders `"No data found"`.
- **HTTP Status Codes:** `200 OK`, `400 Bad Request`, `500 Internal Server Error`.
- **Validation Errors (`400 Bad Request`):** Invalid `status` enum value, non-numeric or out-of-range `page`/`limit`, or `search` exceeding 100 characters.
- **Network Failure Responses:** Client catches `TypeError` / timeout (`AbortError`), clears loading indicator, and shows `"Unable to load tickets. Please check your network connection."`.

---

### 2.2 Create Ticket
- **HTTP Method:** `POST`
- **Endpoint:** `/api/v1/tickets`
- **Purpose:** Create a new structured ticket record, replacing manual paper/Excel entry.
- **Request Parameters:** None.
- **Request Body:**
  ```json
  {
    "ticket_code": "PRO-1002",
    "title": "Warehouse Scanner Dock B",
    "description": "Generate QR code for handheld scanner.",
    "created_by_name": "Alex Rivera"
  }
  ```
- **Successful Response (`201 Created`):**
  ```json
  {
    "data": {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "ticket_code": "PRO-1002",
      "title": "Warehouse Scanner Dock B",
      "description": "Generate QR code for handheld scanner.",
      "status": "OPEN",
      "created_by_name": "Alex Rivera",
      "created_at": "2026-12-23T05:05:00Z",
      "updated_at": "2026-12-23T05:05:00Z"
    }
  }
  ```
- **HTTP Status Codes:** `201 Created`, `400 Bad Request`, `409 Conflict`, `422 Unprocessable Entity`, `500 Internal Server Error`.
- **Validation Errors (`400` / `422`):**
  - Missing `ticket_code`, `title`, or `created_by_name`.
  - Whitespace-only values or values exceeding column max lengths (`ticket_code` > 64, `title` > 255, `created_by_name` > 120).
  - `409 Conflict`: `ticket_code` already exists (`uq_tickets_ticket_code`).
- **Network Failure Responses:** Client preserves form values, removes loading state, and displays retryable network error feedback.

---

### 2.3 Get Ticket Details
- **HTTP Method:** `GET`
- **Endpoint:** `/api/v1/tickets/{ticketId}`
- **Purpose:** Retrieve a single ticket record and its latest associated QR worker jobs.
- **Request Parameters (Path):**
  - `ticketId` (`UUID`, required): Ticket primary key (`tickets.id`).
- **Request Body:** None.
- **Successful Response (`200 OK`):**
  ```json
  {
    "data": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "ticket_code": "PRO-1001",
      "title": "Floor 2 Printer QR Label",
      "description": "Replacement QR asset tag for Zebra printer.",
      "status": "OPEN",
      "created_by_name": "Alex Rivera",
      "created_at": "2026-12-23T05:00:00Z",
      "updated_at": "2026-12-23T05:00:00Z",
      "qr_worker_jobs": []
    }
  }
  ```
- **HTTP Status Codes:** `200 OK`, `400 Bad Request`, `404 Not Found`, `500 Internal Server Error`.
- **Validation Errors:** `400 Bad Request` if `ticketId` is not a valid UUID; `404 Not Found` if no ticket exists with `ticketId`.
- **Network Failure Responses:** Client displays network failure message with retry option.

---

### 2.4 Create QR Worker Job
- **HTTP Method:** `POST`
- **Endpoint:** `/api/v1/tickets/{ticketId}/qr-jobs`
- **Purpose:** Enqueue/create a Ticket QR Code Generator Worker job for a specific ticket.
- **Request Parameters (Path):**
  - `ticketId` (`UUID`, required): Target ticket ID.
- **Request Body:**
  ```json
  {
    "qr_payload": "PRO-1001",
    "qr_format": "PNG",
    "actor_name": "Alex Rivera"
  }
  ```
- **Successful Response (`202 Accepted`):**
  ```json
  {
    "data": {
      "id": "770e8400-e29b-41d4-a716-446655440002",
      "ticket_id": "550e8400-e29b-41d4-a716-446655440000",
      "qr_payload": "PRO-1001",
      "qr_format": "PNG",
      "worker_status": "PENDING",
      "error_message": null,
      "generated_at": null,
      "created_at": "2026-12-23T05:10:00Z"
    }
  }
  ```
- **HTTP Status Codes:** `202 Accepted`, `400 Bad Request`, `404 Not Found`, `422 Unprocessable Entity`, `500 Internal Server Error`.
- **Validation Errors:**
  - `400 Bad Request`: Invalid `ticketId` UUID or malformed JSON.
  - `404 Not Found`: Referenced `ticketId` does not exist.
  - `422 Unprocessable Entity`: Missing `qr_payload` or `actor_name`, or `qr_format` not in `['PNG', 'SVG']`.
- **Network Failure Responses:** Client halts loading indicator, preserves inputs, and notifies user of connectivity failure.

---

### 2.5 Get QR Worker Job Status
- **HTTP Method:** `GET`
- **Endpoint:** `/api/v1/qr-jobs/{jobId}`
- **Purpose:** Retrieve the current status (`PENDING`, `GENERATED`, `FAILED`) of a QR worker job.
- **Request Parameters (Path):**
  - `jobId` (`UUID`, required): QR worker job primary key (`qr_worker_jobs.id`).
- **Request Body:** None.
- **Successful Response (`200 OK`):**
  ```json
  {
    "data": {
      "id": "770e8400-e29b-41d4-a716-446655440002",
      "ticket_id": "550e8400-e29b-41d4-a716-446655440000",
      "qr_payload": "PRO-1001",
      "qr_format": "PNG",
      "worker_status": "GENERATED",
      "error_message": null,
      "generated_at": "2026-12-23T05:10:02Z",
      "created_at": "2026-12-23T05:10:00Z"
    }
  }
  ```
- **HTTP Status Codes:** `200 OK`, `400 Bad Request`, `404 Not Found`, `500 Internal Server Error`.
- **Validation Errors:** `400 Bad Request` for malformed `jobId`; `404 Not Found` if job does not exist.
- **Network Failure Responses:** Client stops polling or slows retry backoff and alerts user of connectivity loss.

---

### 2.6 List Ticket Activity Logs
- **HTTP Method:** `GET`
- **Endpoint:** `/api/v1/tickets/{ticketId}/activity-logs`
- **Purpose:** Provide managers with a chronological, structured audit log of ticket and QR worker events.
- **Request Parameters:**
  - Path: `ticketId` (`UUID`, required)
  - Query: `page` (`integer`, optional, default `1`), `limit` (`integer`, optional, default `20`, max `100`)
- **Request Body:** None.
- **Successful Response (`200 OK`):**
  ```json
  {
    "data": [
      {
        "id": "880e8400-e29b-41d4-a716-446655440003",
        "ticket_id": "550e8400-e29b-41d4-a716-446655440000",
        "qr_worker_job_id": "770e8400-e29b-41d4-a716-446655440002",
        "event_type": "QR_GENERATED",
        "actor_name": "QR-Worker-Service",
        "metadata": { "qr_format": "PNG" },
        "created_at": "2026-12-23T05:10:02Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 1
    }
  }
  ```
  *Empty State (`200 OK`):* Returns `"data": []` when no logs exist; UI displays `"No data found"`.
- **HTTP Status Codes:** `200 OK`, `400 Bad Request`, `404 Not Found`, `500 Internal Server Error`.
- **Validation Errors:** `400 Bad Request` for invalid `ticketId` or pagination parameters; `404 Not Found` if ticket does not exist.
- **Network Failure Responses:** Client displays network error message with retry control.

---

## 3. Unresolved Business Decisions

1. **Authentication & Authorization:** Currently excluded per ticket scope. Must clarify whether floor staff vs. manager endpoints require SSO, API keys, or role-based access control (RBAC) in Capstone 2+.
2. **Synchronous vs. Asynchronous QR Generation:** Proposed `POST /api/v1/tickets/{ticketId}/qr-jobs` uses `202 Accepted` for async worker processing. If QR generation is fast enough to be synchronous, `201 Created` returning the completed job directly may be preferred.
3. **QR Image Delivery:** Clarify whether the API should return a signed download URL, inline Base64/SVG string, or only metadata.
4. **Ticket Update / Delete Endpoints:** Clarify whether floor staff can edit/cancel tickets (`PATCH /api/v1/tickets/{ticketId}`) or if tickets are immutable once created.
