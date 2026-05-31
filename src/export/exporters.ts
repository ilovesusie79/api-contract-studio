import { DiffResult } from '../types';
import * as fs from 'fs';

export class MarkdownExporter {
  export(result: DiffResult, filepath: string): void {
    let md = '# API Contract Diff Report\n\n';
    md += `Generated: ${new Date().toISOString()}\n\n`;
    md += `## Summary\n\n`;
    md += `- Total Changes: ${result.changes.length}\n`;
    md += `- Added: ${result.summary.added}\n`;
    md += `- Removed: ${result.summary.removed}\n`;
    md += `- Modified: ${result.summary.modified}\n\n`;
    md += `## Changes\n\n`;

    result.changes.forEach(change => {
      md += `### ${change.type}: ${change.path}\n\n`;
      if (change.description) {
        md += `${change.description}\n\n`;
      }
      if (change.oldValue) {
        md += `**Old:** \`${JSON.stringify(change.oldValue)}\`\n\n`;
      }
      if (change.newValue) {
        md += `**New:** \`${JSON.stringify(change.newValue)}\`\n\n`;
      }
    });

    fs.writeFileSync(filepath, md);
  }
}

export class HTMLExporter {
  export(result: DiffResult, filepath: string): void {
    const html = `
<!DOCTYPE html>
<html>
<head>
  <title>API Contract Diff Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; }
    .summary { background: #f0f0f0; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
    .change { margin: 15px 0; padding: 15px; border-left: 4px solid #ccc; background: #fafafa; }
    .change.added { border-left-color: #4CAF50; }
    .change.removed { border-left-color: #f44336; }
    .change.modified { border-left-color: #ff9800; }
    code { background: #e0e0e0; padding: 2px 6px; border-radius: 3px; }
  </style>
</head>
<body>
  <h1>API Contract Diff Report</h1>
  <p>Generated: ${new Date().toISOString()}</p>
  
  <div class="summary">
    <h2>Summary</h2>
    <p>Total Changes: ${result.changes.length}</p>
    <p>Added: ${result.summary.added}</p>
    <p>Removed: ${result.summary.removed}</p>
    <p>Modified: ${result.summary.modified}</p>
  </div>

  <h2>Changes</h2>
  ${result.changes.map(change => \`
    <div class="change \${change.type}">
      <h3>\${change.type}: \${change.path}</h3>
      \${change.description ? \`<p>\${change.description}</p>\` : ''}
      \${change.oldValue ? \`<p><strong>Old:</strong> <code>\${JSON.stringify(change.oldValue)}</code></p>\` : ''}
      \${change.newValue ? \`<p><strong>New:</strong> <code>\${JSON.stringify(change.newValue)}</code></p>\` : ''}
    </div>
  \`).join('')}
</body>
</html>
    `;

    fs.writeFileSync(filepath, html);
  }
}

export class JSONExporter {
  export(result: DiffResult, filepath: string): void {
    fs.writeFileSync(filepath, JSON.stringify(result, null, 2));
  }
}

export class CSVExporter {
  export(result: DiffResult, filepath: string): void {
    let csv = 'Type,Path,Description,Old Value,New Value\n';
    
    result.changes.forEach(change => {
      const row = [
        change.type,
        change.path,
        change.description || '',
        change.oldValue ? JSON.stringify(change.oldValue) : '',
        change.newValue ? JSON.stringify(change.newValue) : ''
      ].map(v => \`"\${v.replace(/"/g, '""')}"\`).join(',');
      
      csv += row + '\n';
    });

    fs.writeFileSync(filepath, csv);
  }
}
