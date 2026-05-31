import { Contract } from '../types';
import { OpenAPIParser } from '../parsers/openapi-parser';

export class ContractValidator {
  validate(contract: Contract): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (contract.format === 'openapi') {
      const parser = new OpenAPIParser();
      errors.push(...parser.validate(contract));
    }

    return { valid: errors.length === 0, errors, warnings };
  }
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}
