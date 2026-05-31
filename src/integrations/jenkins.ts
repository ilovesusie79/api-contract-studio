import { ContractDiffer } from '../diff/differ';
import { BreakingChangeDetector } from '../rules/breaking-changes';
import * as fs from 'fs';
import * as path from 'path';

export class JenkinsIntegration {
  private differ: ContractDiffer;
  private detector: BreakingChangeDetector;

  constructor() {
    this.differ = new ContractDiffer();
    this.detector = new BreakingChangeDetector();
  }

  async run(baseContract: string, headContract: string, options: any = {}): Promise<void> {
    const result = await this.differ.diff(baseContract, headContract);
    const breakingChanges = this.detector.detect(result.changes);

    const workspace = process.env.WORKSPACE || '.';
    const reportPath = path.join(workspace, 'contract-diff-report.html');

    this.writeHTMLReport(reportPath, result, breakingChanges);
    this.writeJUnitReport(workspace, result, breakingChanges);

    console.log(`\nContract diff report: ${reportPath}`);
    console.log(`Total changes: ${result.changes.length}`);
    console.log(`Breaking changes: ${breakingChanges.length}`);

    if (options.failOnBreaking && breakingChanges.length > 0) {
      throw new Error(`Found ${breakingChanges.length} breaking changes`);
    }
  }

  private writeHTMLReport(filepath: string, result: any, breakingChanges: any[]): void {
    const html = `
<!DOCTYPE html>
<html>
<head>
  <title>API Contract Diff Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; }
    .summary { background: #f0f0f0; padding: 15px; border-radius: 5px; }
    .breaking { color: #d32f2f; }
    .change { margin: 10px 0; padding: 10px; border-left: 3px solid #ccc; }
    .change.breaking { border-left-color: #d32f2f; }
  </style>
</head>
<body>
  <h1>API Contract Changes</h1>
  <div class="summary">
    <p>Total changes: ${result.changes.length}</p>
    <p class="breaking">Breaking changes: ${breakingChanges.length}</p>
    <p>Non-breaking changes: ${result.changes.length - breakingChanges.length}</p>
  </div>
  <h2>Changes</h2>
  ${result.changes.map((change: any) => `
    <div class="change ${breakingChanges.includes(change) ? 'breaking' : ''}">
      <strong>${change.type}</strong>: ${change.path}
      <p>${change.description || ''}</p>
    </div>
  `).join('')}
</body>
</html>
    `;
    fs.writeFileSync(filepath, html);
  }

  private writeJUnitReport(workspace: string, result: any, breakingChanges: any[]): void {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<testsuite name="API Contract Tests" tests="${result.changes.length}" failures="${breakingChanges.length}">
  ${result.changes.map((change: any) => {
    const isBreaking = breakingChanges.includes(change);
    return `
  <testcase name="${change.type}: ${change.path}" classname="ContractDiff">
    ${isBreaking ? `<failure message="Breaking change detected">${change.description}</failure>` : ''}
  </testcase>`;
  }).join('')}
</testsuite>`;
    fs.writeFileSync(path.join(workspace, 'contract-diff-junit.xml'), xml);
  }
}
