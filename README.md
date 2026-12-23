# Prodesk IT – ENG-139055: Ticket QR Code Generator Worker

**Ticket ID:** ENG-139055  
**Epic:** Core Infrastructure Overhaul  
**Priority:** P1 – High  
**Story Points:** 5  
**Assignee:** @You  
**Reporter:** Amit Sharma – Senior Staff Engineer  
**Scope:** Architecture-Only (Database Schema, ERD, API Contracts, and Requirements Documentation)

## Overview

This repository contains the architectural documentation for the **Ticket QR Code Generator Worker** system at Prodesk IT. The client currently manages ticket QR code generator worker operations through manual paper systems and Excel spreadsheets, resulting in data loss, operational delays, and inconsistent data management.

Per the Technical Requirements Document (*"Database Schema (Capstone 1) — Draft the definitive database schema (ERD) and outline the API contracts. No feature code yet—just architectural planning."*), this deliverable is strictly **architecture-only**. No QR generator implementation, frontend application, backend endpoints, or production database instances are included.

## Documentation Structure

- [PROMPTS.md](./PROMPTS.md) – Actual sequence of prompts and workflow stages used to produce and validate this architecture.
- [docs/project-overview.md](./docs/project-overview.md) – Official ticket metadata, business problem, objectives, and strict scope boundaries.
- [docs/functional-requirements.md](./docs/functional-requirements.md) – Official user stories, acceptance criteria, Happy Path, and Unhappy Path (empty states, bad connectivity, invalid inputs) specifications.
- [docs/non-functional-requirements.md](./docs/non-functional-requirements.md) – Accessibility (100% Lighthouse target), telemetry, security, and corporate design constraints.
- [docs/database-schema.md](./docs/database-schema.md) – Definitive proposed relational database schema with confirmed vs. proposed distinctions, constraints, and indexes.
- [docs/erd.md](./docs/erd.md) – Entity Relationship Diagram (Mermaid) and cardinality explanations matching `database-schema.md` exactly.
- [docs/api-contracts.md](./docs/api-contracts.md) – Proposed REST API contracts, status codes, validation errors, network failure responses, and unresolved decisions.
- [docs/error-handling.md](./docs/error-handling.md) – Error handling matrix for empty results, invalid inputs, slow connections, offline states, malformed responses, unexpected errors, and loading states.
- [docs/security.md](./docs/security.md) – XSS prevention, input sanitization, safe text handling, storage considerations, and security limitations.
- [docs/telemetry.md](./docs/telemetry.md) – Required simulated console telemetry specification and trigger conditions.
- [docs/design-handoff.md](./docs/design-handoff.md) – Monochromatic corporate design rules, 16px/32px spacing tokens, and UI state guidelines.
- [docs/assumptions-and-open-questions.md](./docs/assumptions-and-open-questions.md) – Consolidated assumptions and open questions requiring company clarification.
- [tests/architecture-validation.test.mjs](./tests/architecture-validation.test.mjs) – Automated architecture & consistency validation suite (Node.js built-in test runner).

## Running Architecture Validation Tests

```powershell
node --test tests/architecture-validation.test.mjs
```
