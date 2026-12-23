# Non-Functional Requirements – ENG-139055

## 1. Accessibility

- **Target Score:** 100% Lighthouse Accessibility score.
- **ARIA Labels:** Every interactive element (buttons, inputs, search fields, status banners, loading indicators) must have explicit `aria-label` or associated `<label>` elements. Error states must use `aria-invalid="true"` and `aria-describedby` pointing to the error message. Dynamic updates (`"No data found"`, loading states, error alerts) must use `aria-live="polite"` or `role="alert"` as appropriate.
- **Keyboard Navigation:** Full keyboard operability (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`) with visible focus indicators and logical DOM tab order. No keyboard traps.
- **Accessible Interactive Elements:** Use native semantic HTML elements (`<button>`, `<input>`, `<form>`, `<main>`, `<table/list>`) rather than clickable `<div>` elements. Maintain WCAG AA/AAA contrast ratios within the monochromatic corporate palette.

## 2. Telemetry

- **Required Simulated Console Message:**
  ```text
  [Analytics] User interacted with Ticket QR Code Generator Worker
  ```
- **Trigger Conditions:** Documented in full in [telemetry.md](./telemetry.md). Fired when a user meaningfully interacts with the Ticket QR Code Generator Worker interface (e.g., form interaction, search/filter, QR generation request, or record action), without flooding the console on every keystroke.

## 3. Security

- **XSS Prevention:** Sanitize all text inputs against Cross-Site Scripting (XSS) before storing them in application state.
- **Safe Input Handling:** Treat all user-supplied text as untrusted data; escape/encode output on render and never inject raw HTML (`innerHTML` / `dangerouslySetInnerHTML`).
- **Security Limitations:** Client-side sanitization alone does **not** guarantee complete security. Server-side validation, parameterized database queries, output encoding, and Content Security Policy (CSP) headers are required in implementation phases. See [security.md](./security.md) for full details.

## 4. Design Constraints

- **Palette:** Clean monochromatic corporate design.
- **Spacing System:** Strict, consistent `16px` and `32px` spacing steps across layout containers, form groups, and cards.
- **Color Discipline:** No rogue hex colors; no additional third-party design systems or UI component libraries.
- See [design-handoff.md](./design-handoff.md) for the complete specification.

## 5. Performance & Responsiveness

- UI interactions must feel immediate with zero unnecessary full-page reloads or long blocking loading screens.
- Asynchronous network calls must handle Slow 3G conditions gracefully with clear loading indicators and bounded timeouts.
