import { Contract, Endpoint, Parameter, Schema } from '../types';

export class OpenAPIParser {
  parse(content: string): Contract {
    const spec = JSON.parse(content);
    return {
      format: 'openapi',
      version: spec.openapi || spec.swagger,
      content: spec,
      metadata: {
        title: spec.info?.title,
        version: spec.info?.version,
        servers: spec.servers
      }
    };
  }

  extractEndpoints(contract: Contract): Endpoint[] {
    const endpoints: Endpoint[] = [];
    const paths = contract.content.paths || {};

    Object.entries(paths).forEach(([path, pathItem]: [string, any]) => {
      ['get', 'post', 'put', 'patch', 'delete'].forEach(method => {
        if (pathItem[method]) {
          const operation = pathItem[method];
          endpoints.push({
            path,
            method: method.toUpperCase(),
            summary: operation.summary,
            parameters: this.parseParameters(operation.parameters || []),
            requestBody: operation.requestBody,
            responses: operation.responses,
            security: operation.security
          });
        }
      });
    });

    return endpoints;
  }

  private parseParameters(params: any[]): Parameter[] {
    return params.map(p => ({
      name: p.name,
      in: p.in,
      required: p.required || false,
      schema: p.schema || {},
      description: p.description
    }));
  }

  extractSchemas(contract: Contract): Record<string, Schema> {
    return contract.content.components?.schemas || {};
  }

  validate(contract: Contract): string[] {
    const errors: string[] = [];
    if (!contract.content.openapi && !contract.content.swagger) {
      errors.push('Missing OpenAPI version');
    }
    if (!contract.content.info) {
      errors.push('Missing info object');
    }
    if (!contract.content.paths) {
      errors.push('Missing paths object');
    }
    return errors;
  }
}
