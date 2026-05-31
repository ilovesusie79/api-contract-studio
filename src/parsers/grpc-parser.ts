import { Contract, Endpoint, Schema } from '../types';
import * as protobuf from 'protobufjs';

export class GRPCParser {
  async parse(protoFile: string): Promise<Contract> {
    const root = await protobuf.load(protoFile);
    const endpoints: Endpoint[] = [];
    const schemas: Record<string, Schema> = {};

    this.extractServices(root, endpoints, schemas);
    this.extractMessages(root, schemas);

    return {
      format: 'grpc',
      version: '3.0',
      endpoints,
      schemas,
      metadata: {
        title: root.name || 'gRPC Service',
        version: '1.0.0'
      }
    };
  }

  private extractServices(root: protobuf.Root, endpoints: Endpoint[], schemas: Record<string, Schema>) {
    root.nestedArray.forEach(nested => {
      if (nested instanceof protobuf.Service) {
        Object.values(nested.methods).forEach(method => {
          endpoints.push({
            path: `/${nested.name}/${method.name}`,
            method: 'POST',
            operationId: `${nested.name}.${method.name}`,
            summary: method.comment || '',
            description: method.comment || '',
            parameters: [],
            requestBody: this.messageToSchema(method.requestType),
            responses: {
              '200': {
                description: 'Success',
                schema: this.messageToSchema(method.responseType)
              }
            },
            deprecated: false,
            tags: [nested.name]
          });
        });
      }
    });
  }

  private extractMessages(root: protobuf.Root, schemas: Record<string, Schema>) {
    root.nestedArray.forEach(nested => {
      if (nested instanceof protobuf.Type) {
        schemas[nested.name] = this.messageToSchema(nested.name);
      }
    });
  }

  private messageToSchema(typeName: string): Schema {
    return {
      type: 'object',
      properties: {},
      required: [],
      description: `gRPC message: ${typeName}`
    };
  }
}
