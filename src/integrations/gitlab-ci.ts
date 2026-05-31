import { ContractDiffer } from '../diff/differ';
import { BreakingChangeDetector } from '../rules/breaking-changes';
import * as fs from 'fs';

export class GitLabCIIntegration {
  private differ: ContractDiffer;
  private detector: BreakingChangeDetector;

  constructor() {
    this.differ = new ContractDiffer();
    this.detector = new BreakingChangeDetector();
  }

  async run(): Promise<void> {
    const baseContract = process.env.BASE_CONTRACT || '';
    const headContract = process.env.HEAD_CONTRACT || '';
    const failOnBreaking = process.env.FAIL_ON_BREAKING === 'true';

    if (!baseContract || !headContract) {
      console.error('BASE_CONTRACT and HEAD_CONTRACT environment variables required');
      process.exit(1);
    }

    const result = await this.differ.diff(baseContract, headContract);
    const breakingChanges = this.detector.detect(result.changes);

    this.writeReport(result, breakingChanges);
    this.printSummary(result, breakingChanges);

    if (failOnBreaking && breakingChanges.length > 0) {
      console.error(`\nFailed: Found ${breakingChanges.length} breaking changes`);
      process.exit(1);
    }
  }

  private writeReport(result: any, breakingChanges: any[]): void {
    const report = {
      timestamp: new Date().toISOString(),
      total_changes: result.changes.length,
      breaking_changes: breakingChanges.length,
      changes: result.changes,
      breaking: breakingChanges
    };

    fs.writeFileSync('contract-diff-report.json', JSON.stringify(report, null, 2));
    console.log('Report written to contract-diff-report.json');
  }

  private printSummary(result: any, breakingChanges: any[]): void {
    console.log('\n=== API Contract Changes ===\n');
    console.log(`Total changes: ${result.changes.length}`);
    console.log(`Breaking changes: ${breakingChanges.length}`);
    console.log(`Non-breaking changes: ${result.changes.length - breakingChanges.length}`);

    if (breakingChanges.length > 0) {
      console.log('\n⚠️  Breaking Changes:');
      breakingChanges.forEach(change => {
        console.log(`  - ${change.type}: ${change.path}`);
        console.log(`    ${change.description}`);
      });
    }
  }
}
