import { Contract, Endpoint, Schema } from '../types';

export class AsyncAPIParser {
  parse(spec: any): Contract {
    const channels = spec.channels || {};
    const endpoints: Endpoint[] = [];

    for (const [path, channel] of Object.entries(channels)) {
      if (channel.subscribe) {
        endpoints.push(this.parseOperation(path, 'subscribe', channel.subscribe, spec));
      }
      if (channel.publish) {
        endpoints.push(this.parseOperation(path, 'publish', channel.publish, spec));
      }
    }

    return {
      format: 'asyncapi',
      version: spec.asyncapi || '2.0.0',
      endpoints,
      schemas: this.extractSchemas(spec.components?.schemas || {}),
      metadata: {
        title: spec.info?.title,
        version: spec.info?.version,
        description: spec.info?.description
      }
    };
  }

  private parseOperation(path: string, type: string, operation: any, spec: any): Endpoint {
    return {
      path,
      method: type.toUpperCase(),
      operationId: operation.operationId,
      summary: operation.summary,
      description: operation.description,
      parameters: [],
      requestBody: operation.message ? this.parseMessage(operation.message, spec) : undefined,
      responses: {},
      deprecated: operation.deprecated || false,
      tags: operation.tags || []
    };
  }

  private parseMessage(message: any, spec: any): Schema {
    if (message.$ref) {
      const refPath = message.$ref.split('/').slice(1);
      let resolved = spec;
      for (const part of refPath) {
        resolved = resolved[part];
      }
      message = resolved;
    }

    return {
      type: 'object',
      properties: message.payload?.properties || {},
      required: message.payload?.required || []
    };
  }

  private extractSchemas(schemas: any): Record<string, Schema> {
    const result: Record<string, Schema> = {};
    for (const [name, schema] of Object.entries(schemas)) {
      result[name] = schema as Schema;
    }
    return result;
  }
}
