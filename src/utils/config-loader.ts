import * as fs from 'fs';
import { Config } from '../types';

export class ConfigLoader {
  load(path: string = 'api-contract.config.json'): Config {
    if (!fs.existsSync(path)) {
      return this.getDefaultConfig();
    }
    const content = fs.readFileSync(path, 'utf8');
    return JSON.parse(content);
  }

  private getDefaultConfig(): Config {
    return {
      rules: {
        'endpoint-removed': 'error',
        'required-param-added': 'error',
        'param-now-required': 'error',
        'response-field-removed': 'error',
        'type-changed': 'error',
        'schema-removed': 'error',
        'property-removed': 'error'
      },
      ignore: [],
      plugins: []
    };
  }

  save(config: Config, path: string = 'api-contract.config.json'): void {
    fs.writeFileSync(path, JSON.stringify(config, null, 2));
  }
}
