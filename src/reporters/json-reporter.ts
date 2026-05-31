import { DiffResult } from '../types';
import * as fs from 'fs';

export class JSONReporter {
  generate(result: DiffResult): string {
    return JSON.stringify(result, null, 2);
  }

  writeToFile(result: DiffResult, filename: string): void {
    fs.writeFileSync(filename, this.generate(result));
  }
}
