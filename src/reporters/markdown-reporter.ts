import { DiffResult, Change } from '../types';
import * as fs from 'fs';

export class MarkdownReporter {
  generate(result: DiffResult): string {
    let md = `# API Contract Changes Report\n\n`;
    md += `Generated: ${new Date().toISOString()}\n\n`;
    md += this.generateSummary(result);
    md += this.generateBreakingChanges(result);
    md += this.generateAllChanges(result);
    return md;
  }

  private generateSummary(result: DiffResult): string {
    let md = `## Summary\n\n`;
    md += `| Metric | Count |\n`;
    md += `|--------|-------|\n`;
    md += `| Total Changes | ${result.summary.total} |\n`;
    md += `| Breaking Changes | ${result.summary.breaking} |\n`;
    md += `| Added | ${result.summary.added} |\n`;
    md += `| Removed | ${result.summary.removed} |\n`;
    md += `| Modified | ${result.summary.modified} |\n\n`;
    return md;
  }

  private generateBreakingChanges(result: DiffResult): string {
    const breaking = result.changes.filter(c => c.breaking);
    if (breaking.length === 0) return `## Breaking Changes\n\nNo breaking changes detected. ✅\n\n`;
    
    let md = `## Breaking Changes ⚠️\n\n`;
    breaking.forEach(change => {
      md += `### ${change.path}\n\n`;
      md += `- **Type**: ${change.type}\n`;
      md += `- **Severity**: ${change.severity}\n`;
      md += `- **Description**: ${change.description}\n`;
      if (change.rule) md += `- **Rule**: ${change.rule}\n`;
      md += `\n`;
    });
    return md;
  }

  private generateAllChanges(result: DiffResult): string {
    let md = `## All Changes\n\n`;
    
    const grouped = this.groupByType(result.changes);
    
    Object.entries(grouped).forEach(([type, changes]) => {
      md += `### ${type.charAt(0).toUpperCase() + type.slice(1)}\n\n`;
      changes.forEach(change => {
        const icon = change.breaking ? '🔴' : '🟢';
        md += `${icon} ${change.description}\n`;
      });
      md += `\n`;
    });
    
    return md;
  }

  private groupByType(changes: Change[]): Record<string, Change[]> {
    return changes.reduce((acc, change) => {
      if (!acc[change.type]) acc[change.type] = [];
      acc[change.type].push(change);
      return acc;
    }, {} as Record<string, Change[]>);
  }

  writeToFile(result: DiffResult, filename: string): void {
    const content = this.generate(result);
    fs.writeFileSync(filename, content);
  }
}
