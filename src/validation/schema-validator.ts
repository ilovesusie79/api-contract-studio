import Ajv from 'ajv';
import { Schema } from '../types';

export class SchemaValidator {
  private ajv: Ajv;

  constructor() {
    this.ajv = new Ajv({ allErrors: true, strict: false });
  }

  validate(data: any, schema: Schema): { valid: boolean; errors: any[] } {
    const validate = this.ajv.compile(schema);
    const valid = validate(data);

    return {
      valid: !!valid,
      errors: validate.errors || []
    };
  }

  validateContract(contract: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!contract.format) {
      errors.push('Contract format is required');
    }

    if (!contract.endpoints || !Array.isArray(contract.endpoints)) {
      errors.push('Contract must have endpoints array');
    }

    if (contract.endpoints) {
      contract.endpoints.forEach((endpoint: any, index: number) => {
        if (!endpoint.path) {
          errors.push(`Endpoint ${index}: path is required`);
        }
        if (!endpoint.method) {
          errors.push(`Endpoint ${index}: method is required`);
        }
      });
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  validateOpenAPISpec(spec: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!spec.openapi && !spec.swagger) {
      errors.push('Missing OpenAPI/Swagger version');
    }

    if (!spec.info) {
      errors.push('Missing info object');
    } else {
      if (!spec.info.title) errors.push('Missing info.title');
      if (!spec.info.version) errors.push('Missing info.version');
    }

    if (!spec.paths) {
      errors.push('Missing paths object');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}
