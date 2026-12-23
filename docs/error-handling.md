# Error Handling Specification – ENG-139055

This document defines the expected system and UI behavior across all required Unhappy Path and operational error scenarios.

## 1. Error Handling Matrix

| Scenario | Trigger Condition | Expected Behavior | User-Facing Feedback | Accessibility / State Rules |
| :--- | :--- | :--- | :--- | :--- |
| **Empty Results** | Empty ticket list (`total === 0`) or search query returns `[]`. | Render dedicated empty-state view; do not treat as an error. | `"No data found"` | Announced via `aria-live="polite"`; no error alert styling. |
| **Invalid Inputs** | Missing required form values or malformed input (e.g., blank `ticket_code`, invalid characters/length). | Block form submission before any API call; highlight offending fields in red. | Inline field-level error message explaining what to fix. | Set `aria-invalid="true"` and `aria-describedby="<error-id>"` on offending inputs. |
| **Slow Connections** | Slow 3G or high-latency API response (>300ms). | Display non-blocking visual loading indicator; enforce request timeout (e.g., 15s) to prevent indefinite hangs. | Loading indicator with accessible status text (e.g., `"Loading..."`). | Use `aria-busy="true"` on the loading region and `role="status"`. |
| **Internet Unavailable** | `navigator.onLine === false` or transport-level network failure (`TypeError: Failed to fetch` / timeout). | Abort/fail gracefully, clear loading indicator, preserve unsaved form inputs. | `"Unable to connect. Please check your internet connection and try again."` | Render in `role="alert"` banner; offer a keyboard-accessible Retry action. |
| **Malformed Responses** | API returns non-JSON body, unexpected `Content-Type`, or missing required envelope fields (`data` / `error`). | Catch parse/schema errors safely without crashing the UI; log structured diagnostic error. | `"Received an unexpected response from the server. Please try again."` | Clear loading indicator; do not render partial/corrupted state. |
| **Unexpected Errors** | Unhandled runtime exceptions or `500 Internal Server Error` from the backend. | Catch via error boundary / global handler; prevent blank white screen. | `"Something went wrong. Please try again or contact IT support."` | Never expose stack traces, SQL errors, or internal host details to the user. |
| **Loading States** | Any asynchronous fetch, create, or QR worker job request in flight. | Disable duplicate submit triggers while keeping navigation accessible; show loading indicator. | Visual loading indicator + `"Processing..."` / `"Loading..."`. | Prevent double-submission; restore button focus/state once settled. |

## 2. Recovery & Data Preservation Principles

- **Zero Data Loss on Failure:** If a `POST` request fails due to Slow 3G timeout, offline state, or `500` error, form inputs must remain populated so floor staff do not have to re-enter data.
- **No Silent Failures:** Every failed asynchronous operation must clear its loading indicator and transition to a clear error state.
