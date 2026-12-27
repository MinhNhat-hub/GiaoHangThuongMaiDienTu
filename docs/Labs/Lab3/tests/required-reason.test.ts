import { beforeEach, describe, expect, it } from 'vitest';
import { Scenario } from './helpers';

describe('Function16 RequiredReason', () => {
  let scenario: Scenario;
  let requestId: string;
  let issueId: string;

  beforeEach(() => {
    scenario = new Scenario();
    requestId = scenario.requestReturn(scenario.delivered().id).id;
    issueId = scenario.report(scenario.delivering().id, 'DAMAGED');
  });

  // Records the given text as the result of the issue under test.
  function resolve(resolutionNotes: string) {
    return scenario.storage.resolveIssue(issueId, { resolutionNotes }, scenario.admin);
  }

  // Expects the text to be refused both as a rejection reason and as an issue result.
  function expectRefused(text: string): void {
    expect(() => scenario.reject(requestId, text)).toThrow();
    expect(() => resolve(text)).toThrow();
    expect(scenario.storage.findReturnById(requestId)!.status).toBe('PENDING_APPROVAL');
    expect(scenario.storage.findIssueById(issueId)!.resolved).toBe(false);
  }

  // SRS: FR-37, FR-50
  it('UTCID01: "Không đủ điều kiện" is accepted', () => {
    expect(scenario.reject(requestId, 'Không đủ điều kiện').status).toBe('REJECTED');
    expect(resolve('Không đủ điều kiện').resolved).toBe(true);
  });

  // SRS: FR-37, FR-50
  it('UTCID02: an empty text is refused', () => {
    expectRefused('');
  });

  // SRS: FR-37, FR-50
  it('UTCID03: a text of three spaces is refused', () => {
    expectRefused('   ');
  });
});
