# Security Architecture – ENG-139055

## 1. Cross-Site Scripting (XSS) Prevention

- **Sanitize Before State Storage:** All user-supplied text inputs (e.g., `ticket_code`, `title`, `description`, `created_by_name`, `search`) must be sanitized against XSS **before** being stored in client application state.
- **Safe Sanitization Rules:**
  - Strip or neutralize HTML tags, `<script>` blocks, `javascript:` / `data:` URI schemes, and inline event handlers (`onload=`, `onerror=`, `onclick=`).
  - Trim leading/trailing whitespace and normalize control characters.
- **Safe Rendering:**
  - Treat all text values as plain text, never executable markup.
  - Rely on framework text-node escaping by default; strictly prohibit `innerHTML`, `outerHTML`, `document.write()`, and `dangerouslySetInnerHTML`.

## 2. Safe Input Handling

- **Client-Side Validation:** Enforce required fields, max lengths matching database column limits (`ticket_code <= 64`, `title <= 255`, `created_by_name <= 120`), and character allowlists before state mutation or API submission.
- **Server-Side Validation:** All API endpoints must independently validate, sanitize, and type-check incoming JSON payloads regardless of client-side checks.
- **QR Payload Safety:** Validate `qr_payload` length and content before passing it to any QR generation worker to prevent QR-based injection (e.g., malicious `javascript:` or phishing URIs if scanned by mobile devices).

## 3. Data Storage Considerations

- **Parameterized Queries Only:** Backend persistence must use parameterized queries / prepared statements for all SQL operations (`tickets`, `qr_worker_jobs`, `ticket_activity_logs`) to prevent SQL Injection.
- **Minimal Client Storage:** Avoid storing sensitive operational data in `localStorage` or `sessionStorage` unless strictly required; if transient draft state is stored, sanitize before saving and before reading back.
- **Error Message Hygiene:** Never return raw database errors, stack traces, or internal file paths in API error responses.

## 4. Security Limitations (Explicit Disclaimer)

> **Important:** Client-side sanitization alone does **not** guarantee complete security.

- Attackers can bypass browser UI and client-side JavaScript by sending requests directly to API endpoints (`curl`, scripts, proxy interception).
- Complete security in future implementation phases requires defense-in-depth:
  1. Server-side input validation and sanitization.
  2. Parameterized database queries.
  3. Strict Content Security Policy (CSP) headers.
  4. Output encoding at every rendering boundary.
  5. Authentication and authorization (currently deferred per ENG-139055 scope).
