import { DiffResult } from '../types';
import * as fs from 'fs';

export class HTMLReporter {
  generate(result: DiffResult): string {
    return `<!DOCTYPE html>
<html>
<head>
  <title>API Contract Changes</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 1200px; margin: 0 auto; padding: 20px; }
    h1 { color: #333; }
    .summary { background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0; }
    .summary table { width: 100%; border-collapse: collapse; }
    .summary th, .summary td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
    .breaking { background: #ffebee; padding: 15px; border-left: 4px solid #f44336; margin: 10px 0; }
    .change { padding: 10px; margin: 5px 0; border-left: 3px solid #2196F3; }
    .added { border-left-color: #4CAF50; }
    .removed { border-left-color: #f44336; }
    .modified { border-left-color: #FF9800; }
    .severity-error { color: #f44336; font-weight: bold; }
    .severity-warning { color: #FF9800; }
    .severity-info { color: #2196F3; }
  </style>
</head>
<body>
  <h1>API Contract Changes Report</h1>
  <p>Generated: ${new Date().toISOString()}</p>
  
  <div class="summary">
    <h2>Summary</h2>
    <table>
      <tr><th>Metric</th><th>Count</th></tr>
      <tr><td>Total Changes</td><td>${result.summary.total}</td></tr>
      <tr><td>Breaking Changes</td><td>${result.summary.breaking}</td></tr>
      <tr><td>Added</td><td>${result.summary.added}</td></tr>
      <tr><td>Removed</td><td>${result.summary.removed}</td></tr>
      <tr><td>Modified</td><td>${result.summary.modified}</td></tr>
    </table>
  </div>
  
  <h2>Breaking Changes</h2>
  ${this.renderBreakingChanges(result)}
  
  <h2>All Changes</h2>
  ${this.renderAllChanges(result)}
</body>
</html>`;
  }

  private renderBreakingChanges(result: DiffResult): string {
    const breaking = result.changes.filter(c => c.breaking);
    if (breaking.length === 0) return '<p>No breaking changes detected. ✅</p>';
    
    return breaking.map(change => `
      <div class="breaking">
        <strong>${change.path}</strong>
        <p>${change.description}</p>
        <p>Severity: <span class="severity-${change.severity}">${change.severity}</span></p>
      </div>
    `).join('');
  }

  private renderAllChanges(result: DiffResult): string {
    return result.changes.map(change => `
      <div class="change ${change.type}">
        <strong>${change.type.toUpperCase()}</strong>: ${change.description}
      </div>
    `).join('');
  }

  writeToFile(result: DiffResult, filename: string): void {
    const content = this.generate(result);
    fs.writeFileSync(filename, content);
  }
}
