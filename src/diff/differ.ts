import { Contract, Change, DiffResult, Endpoint } from '../types';
import { OpenAPIParser } from '../parsers/openapi-parser';

export class ContractDiffer {
  private parser = new OpenAPIParser();

  async compare(oldContract: Contract, newContract: Contract): Promise<DiffResult> {
    const changes: Change[] = [];

    if (oldContract.format === 'openapi' && newContract.format === 'openapi') {
      changes.push(...this.compareOpenAPI(oldContract, newContract));
    }

    const summary = this.calculateSummary(changes);
    return { changes, summary };
  }

  private compareOpenAPI(oldContract: Contract, newContract: Contract): Change[] {
    const changes: Change[] = [];
    const oldEndpoints = this.parser.extractEndpoints(oldContract);
    const newEndpoints = this.parser.extractEndpoints(newContract);

    changes.push(...this.compareEndpoints(oldEndpoints, newEndpoints));
    changes.push(...this.compareSchemas(oldContract, newContract));

    return changes;
  }

  private compareEndpoints(oldEndpoints: Endpoint[], newEndpoints: Endpoint[]): Change[] {
    const changes: Change[] = [];
    const oldMap = new Map(oldEndpoints.map(e => [`${e.method} ${e.path}`, e]));
    const newMap = new Map(newEndpoints.map(e => [`${e.method} ${e.path}`, e]));

    newMap.forEach((endpoint, key) => {
      if (!oldMap.has(key)) {
        changes.push({
          type: 'added',
          path: key,
          description: `Added endpoint: ${key}`,
          newValue: endpoint,
          breaking: false,
          severity: 'info'
        });
      }
    });

    oldMap.forEach((endpoint, key) => {
      if (!newMap.has(key)) {
        changes.push({
          type: 'removed',
          path: key,
          description: `Removed endpoint: ${key}`,
          oldValue: endpoint,
          breaking: true,
          severity: 'error',
          rule: 'endpoint-removed'
        });
      } else {
        const newEndpoint = newMap.get(key)!;
        changes.push(...this.compareEndpointDetails(key, endpoint, newEndpoint));
      }
    });

    return changes;
  }

  private compareEndpointDetails(path: string, oldEndpoint: Endpoint, newEndpoint: Endpoint): Change[] {
    const changes: Change[] = [];

    if (oldEndpoint.parameters && newEndpoint.parameters) {
      changes.push(...this.compareParameters(path, oldEndpoint.parameters, newEndpoint.parameters));
    }

    if (JSON.stringify(oldEndpoint.responses) !== JSON.stringify(newEndpoint.responses)) {
      changes.push({
        type: 'modified',
        path: `${path}/responses`,
        description: `Response schema changed for ${path}`,
        oldValue: oldEndpoint.responses,
        newValue: newEndpoint.responses,
        breaking: true,
        severity: 'warning',
        rule: 'response-changed'
      });
    }

    return changes;
  }

  private compareParameters(path: string, oldParams: any[], newParams: any[]): Change[] {
    const changes: Change[] = [];
    const oldMap = new Map(oldParams.map(p => [p.name, p]));
    const newMap = new Map(newParams.map(p => [p.name, p]));

    newMap.forEach((param, name) => {
      const oldParam = oldMap.get(name);
      if (!oldParam) {
        if (param.required) {
          changes.push({
            type: 'added',
            path: `${path}/parameters/${name}`,
            description: `Added required parameter: ${name}`,
            newValue: param,
            breaking: true,
            severity: 'error',
            rule: 'required-param-added'
          });
        }
      } else if (oldParam.required !== param.required && param.required) {
        changes.push({
          type: 'modified',
          path: `${path}/parameters/${name}`,
          description: `Parameter ${name} is now required`,
          oldValue: oldParam,
          newValue: param,
          breaking: true,
          severity: 'error',
          rule: 'param-now-required'
        });
      }
    });

    oldMap.forEach((param, name) => {
      if (!newMap.has(name)) {
        changes.push({
          type: 'removed',
          path: `${path}/parameters/${name}`,
          description: `Removed parameter: ${name}`,
          oldValue: param,
          breaking: param.required,
          severity: param.required ? 'error' : 'warning',
          rule: 'param-removed'
        });
      }
    });

    return changes;
  }

  private compareSchemas(oldContract: Contract, newContract: Contract): Change[] {
    const changes: Change[] = [];
    const oldSchemas = this.parser.extractSchemas(oldContract);
    const newSchemas = this.parser.extractSchemas(newContract);

    Object.keys(oldSchemas).forEach(schemaName => {
      if (!newSchemas[schemaName]) {
        changes.push({
          type: 'removed',
          path: `/schemas/${schemaName}`,
          description: `Removed schema: ${schemaName}`,
          oldValue: oldSchemas[schemaName],
          breaking: true,
          severity: 'error',
          rule: 'schema-removed'
        });
      } else {
        changes.push(...this.compareSchemaProperties(schemaName, oldSchemas[schemaName], newSchemas[schemaName]));
      }
    });

    return changes;
  }

  private compareSchemaProperties(schemaName: string, oldSchema: any, newSchema: any): Change[] {
    const changes: Change[] = [];
    const oldProps = oldSchema.properties || {};
    const newProps = newSchema.properties || {};

    Object.keys(oldProps).forEach(propName => {
      if (!newProps[propName]) {
        changes.push({
          type: 'removed',
          path: `/schemas/${schemaName}/${propName}`,
          description: `Removed property: ${schemaName}.${propName}`,
          oldValue: oldProps[propName],
          breaking: true,
          severity: 'error',
          rule: 'property-removed'
        });
      } else if (oldProps[propName].type !== newProps[propName].type) {
        changes.push({
          type: 'modified',
          path: `/schemas/${schemaName}/${propName}`,
          description: `Type changed for ${schemaName}.${propName}`,
          oldValue: oldProps[propName].type,
          newValue: newProps[propName].type,
          breaking: true,
          severity: 'error',
          rule: 'type-changed'
        });
      }
    });

    return changes;
  }

  private calculateSummary(changes: Change[]) {
    return {
      total: changes.length,
      breaking: changes.filter(c => c.breaking).length,
      added: changes.filter(c => c.type === 'added').length,
      removed: changes.filter(c => c.type === 'removed').length,
      modified: changes.filter(c => c.type === 'modified').length
    };
  }
}
