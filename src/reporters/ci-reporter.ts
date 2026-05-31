import { DiffResult } from '../types';

export class CIReporter {
  generateGitHubActions(result: DiffResult): string {
    const breaking = result.changes.filter(c => c.breaking);
    let output = '';
    if (breaking.length > 0) {
      output += `::error::Found ${breaking.length} breaking changes\n`;
      breaking.forEach(change => {
        output += `::error file=${change.path}::${change.description}\n`;
      });
    } else {
      output += `::notice::No breaking changes detected\n`;
    }
    return output;
  }

  generateGitLabCI(result: DiffResult): string {
    const breaking = result.changes.filter(c => c.breaking);
    if (breaking.length > 0) {
      return `Found ${breaking.length} breaking changes\n`;
    }
    return `No breaking changes detected\n`;
  }
}
