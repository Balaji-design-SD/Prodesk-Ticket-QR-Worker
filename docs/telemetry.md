# Telemetry Specification – ENG-139055

## 1. Required Simulated Console Message

Per the official non-functional requirements, the simulated telemetry console output is:

```text
[Analytics] User interacted with Ticket QR Code Generator Worker
```

> **Note:** The exact string above must be preserved verbatim (no altered prefix, casing, or wording).

## 2. When to Trigger the Message

The telemetry event must be triggered when a floor staff member or manager performs a meaningful interaction with the **Ticket QR Code Generator Worker** interface:

1. **Form Submission / Action Trigger:** Submitting the ticket creation form or triggering a QR code generation worker request.
2. **Search / Filter Interaction:** Executing a search query or changing a ticket status filter.
3. **Record Selection / Inspection:** Selecting a ticket row/card to view its QR worker jobs or activity logs.
4. **Initial Meaningful Form Engagement (Optional Debounced/Once-per-Action):** Focusing and interacting with primary worker controls if no prior interaction has been logged in the current action cycle.

## 3. When NOT to Trigger (Anti-Noise Rules)

- Do **not** fire on passive page load before any user interaction.
- Do **not** fire on every individual `onChange` keystroke (avoid console flooding; trigger on submit, debounced search execution, or discrete button/selection actions).
- Do **not** include raw PII, unsanitized user input, or sensitive internal identifiers in the simulated console log.
