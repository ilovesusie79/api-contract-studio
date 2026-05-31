import { Contract, Schema } from '../types';

export class JSONSchemaParser {
  parse(content: string): Contract {
    const schema = JSON.parse(content);
    return {
      format: 'jsonschema',
      version: schema.$schema || 'draft-07',
      content: schema,
      metadata: { title: schema.title, description: schema.description }
    };
  }

  extractSchemas(contract: Contract): Record<string, Schema> {
    const schemas: Record<string, Schema> = {};
    if (contract.content.definitions) {
      Object.entries(contract.content.definitions).forEach(([name, schema]) => {
        schemas[name] = schema as Schema;
      });
    }
    return schemas;
  }

  validate(contract: Contract): string[] {
    const errors: string[] = [];
    if (!contract.content.$schema) errors.push('Missing $schema property');
    return errors;
  }
}
