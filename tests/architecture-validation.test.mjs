import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function readDoc(relPath) {
  const fullPath = path.join(ROOT, relPath);
  assert.ok(fs.existsSync(fullPath), `Missing required file: ${relPath}`);
  return fs.readFileSync(fullPath, 'utf8');
}

describe('ENG-139055 Architecture-Only Validation Suite', () => {
  it('1. Required documentation structure exists and no feature code was created', () => {
    const requiredFiles = [
      'README.md',
      'PROMPTS.md',
      'docs/project-overview.md',
      'docs/functional-requirements.md',
      'docs/non-functional-requirements.md',
      'docs/database-schema.md',
      'docs/erd.md',
      'docs/api-contracts.md',
      'docs/error-handling.md',
      'docs/security.md',
      'docs/telemetry.md',
      'docs/design-handoff.md',
      'docs/assumptions-and-open-questions.md',
    ];

    for (const file of requiredFiles) {
      const content = readDoc(file);
      assert.ok(content.trim().length > 100, `File ${file} should not be empty or trivial`);
    }

    const prohibitedDirs = ['src', 'app', 'frontend', 'backend', 'dist', 'build'];
    for (const dir of prohibitedDirs) {
      assert.equal(
        fs.existsSync(path.join(ROOT, dir)),
        false,
        `Prohibited implementation directory found: ${dir}`
      );
    }

    const prohibitedRootFiles = ['index.html', 'package.json', 'server.js', 'app.js', 'main.js'];
    for (const file of prohibitedRootFiles) {
      assert.equal(
        fs.existsSync(path.join(ROOT, file)),
        false,
        `Prohibited implementation/config file found: ${file}`
      );
    }
  });

  it('2. Database schema is complete with confirmed vs proposed distinctions', () => {
    const schema = readDoc('docs/database-schema.md');

    for (const section of [
      'Officially Confirmed Requirements',
      'Proposed Schema Decisions',
      'Assumptions',
      'Questions Requiring Company Clarification',
    ]) {
      assert.ok(schema.includes(section), `Missing section in database-schema.md: ${section}`);
    }

    for (const table of ['tickets', 'qr_worker_jobs', 'ticket_activity_logs']) {
      assert.ok(schema.includes(`\`${table}\``), `Missing table definition: ${table}`);
    }

    for (const keyword of ['PRIMARY KEY', 'FOREIGN KEY', 'UNIQUE', 'NOT NULL', 'Default', 'Indexes']) {
      assert.ok(schema.includes(keyword), `Missing schema specification keyword: ${keyword}`);
    }
  });

  it('3. ERD matches the database schema across all entities, columns, and relationships', () => {
    const schema = readDoc('docs/database-schema.md');
    const erd = readDoc('docs/erd.md');

    assert.ok(erd.includes('erDiagram'), 'ERD must contain a Mermaid erDiagram block');
    assert.ok(erd.includes('Cardinality'), 'ERD must explain cardinality');

    const expectedColumnsByTable = {
      tickets: ['id', 'ticket_code', 'title', 'description', 'status', 'created_by_name', 'created_at', 'updated_at'],
      qr_worker_jobs: ['id', 'ticket_id', 'qr_payload', 'qr_format', 'worker_status', 'error_message', 'generated_at', 'created_at'],
      ticket_activity_logs: ['id', 'ticket_id', 'qr_worker_job_id', 'event_type', 'actor_name', 'metadata', 'created_at'],
    };

    for (const [table, columns] of Object.entries(expectedColumnsByTable)) {
      assert.ok(schema.includes(table), `Schema missing table ${table}`);
      const entityRegex = new RegExp(`${table}\\s*\\{([\\s\\S]*?)\\}`, 'm');
      const match = erd.match(entityRegex);
      assert.ok(match, `ERD missing Mermaid entity block for ${table}`);
      const entityBody = match[1];
      for (const col of columns) {
        assert.ok(schema.includes(`\`${col}\``), `Schema missing column ${table}.${col}`);
        assert.ok(
          new RegExp(`\\b${col}\\b`).test(entityBody),
          `ERD entity block for ${table} missing attribute ${col}`
        );
      }
    }

    for (const rel of [
      'tickets ||--o{ qr_worker_jobs',
      'tickets ||--o{ ticket_activity_logs',
      'qr_worker_jobs |o--o{ ticket_activity_logs',
    ]) {
      assert.ok(erd.includes(rel), `ERD missing relationship: ${rel}`);
    }
  });

  it('4. API contracts are complete and consistent with the schema', () => {
    const api = readDoc('docs/api-contracts.md');

    for (const endpoint of [
      '/api/v1/tickets',
      '/api/v1/tickets/{ticketId}',
      '/api/v1/tickets/{ticketId}/qr-jobs',
      '/api/v1/qr-jobs/{jobId}',
      '/api/v1/tickets/{ticketId}/activity-logs',
    ]) {
      assert.ok(api.includes(endpoint), `Missing API endpoint: ${endpoint}`);
    }

    for (const requiredPart of [
      'HTTP Method:',
      'Purpose:',
      'Request Parameters',
      'Request Body:',
      'Successful Response',
      'HTTP Status Codes:',
      'Validation Errors',
      'Network Failure Responses:',
      'Unresolved Business Decisions',
    ]) {
      assert.ok(api.includes(requiredPart), `API contracts missing required section: ${requiredPart}`);
    }
  });

  it('5. Happy Path requirements and official user stories are covered', () => {
    const func = readDoc('docs/functional-requirements.md');
    assert.ok(func.includes('User Story 1'), 'Missing User Story 1');
    assert.ok(func.includes('User Story 2'), 'Missing User Story 2');
    assert.ok(func.includes('User Story 3'), 'Missing User Story 3');
    assert.ok(func.includes('Acceptance Criteria:'), 'Missing Acceptance Criteria');
    assert.ok(func.includes('Happy Path'), 'Missing Happy Path section');
  });

  it('6. Unhappy Path requirements and error handling scenarios are covered', () => {
    const func = readDoc('docs/functional-requirements.md');
    const err = readDoc('docs/error-handling.md');

    assert.ok(func.includes('No data found'), 'Empty state must specify "No data found"');
    assert.ok(func.includes('Slow 3G'), 'Bad connectivity must address Slow 3G');
    assert.ok(func.includes('highlighted in red'), 'Invalid inputs must specify red highlighting');

    for (const scenario of [
      'Empty Results',
      'Invalid Inputs',
      'Slow Connections',
      'Internet Unavailable',
      'Malformed Responses',
      'Unexpected Errors',
      'Loading States',
    ]) {
      assert.ok(err.includes(scenario), `Error handling missing scenario: ${scenario}`);
    }
  });

  it('7. Accessibility and design requirements are documented', () => {
    const nfr = readDoc('docs/non-functional-requirements.md');
    const design = readDoc('docs/design-handoff.md');

    assert.ok(nfr.includes('100% Lighthouse'), 'Missing 100% Lighthouse accessibility target');
    assert.ok(nfr.includes('ARIA'), 'Missing ARIA label requirement');
    assert.ok(nfr.includes('Keyboard Navigation'), 'Missing keyboard navigation requirement');
    assert.ok(design.includes('monochromatic'), 'Missing monochromatic corporate design requirement');
    assert.ok(design.includes('16px') && design.includes('32px'), 'Missing 16px and 32px spacing steps');
  });

  it('8. Security requirements and limitations are documented', () => {
    const sec = readDoc('docs/security.md');
    assert.ok(sec.includes('XSS'), 'Missing XSS prevention documentation');
    assert.ok(sec.includes('Sanitize Before State Storage'), 'Missing pre-state sanitization rule');
    assert.ok(
      sec.includes('Client-side sanitization alone does **not** guarantee complete security'),
      'Missing explicit disclaimer on client-side sanitization limitations'
    );
  });

  it('9. Telemetry requirements specify the exact console message and triggers', () => {
    const tel = readDoc('docs/telemetry.md');
    assert.ok(
      tel.includes('[Analytics] User interacted with Ticket QR Code Generator Worker'),
      'Missing exact required telemetry console message'
    );
    assert.ok(tel.includes('When to Trigger'), 'Missing telemetry trigger conditions');
  });

  it('10. Assumptions and open questions are documented', () => {
    const aq = readDoc('docs/assumptions-and-open-questions.md');
    assert.ok(aq.includes('Architectural Assumptions'), 'Missing Architectural Assumptions section');
    assert.ok(aq.includes('Open Questions Requiring Company Clarification'), 'Missing Open Questions section');
  });
});
