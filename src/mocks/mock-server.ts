import express from 'express';
import { Contract, Endpoint } from '../types';
import { OpenAPIParser } from '../parsers/openapi-parser';

export class MockServer {
  private app = express();
  private parser = new OpenAPIParser();

  async start(contract: Contract, port: number): Promise<void> {
    const endpoints = this.parser.extractEndpoints(contract);
    
    this.app.use(express.json());
    
    endpoints.forEach(endpoint => {
      this.registerEndpoint(endpoint);
    });
    
    this.app.listen(port, () => {
      console.log(`Mock server running on port ${port}`);
      console.log(`Registered ${endpoints.length} endpoints`);
    });
  }

  private registerEndpoint(endpoint: Endpoint): void {
    const method = endpoint.method.toLowerCase();
    const path = this.convertPath(endpoint.path);
    
    (this.app as any)[method](path, (req: any, res: any) => {
      const response = this.generateResponse(endpoint);
      res.json(response);
    });
    
    console.log(`  ${endpoint.method} ${endpoint.path}`);
  }

  private convertPath(path: string): string {
    return path.replace(/{(\w+)}/g, ':$1');
  }

  private generateResponse(endpoint: Endpoint): any {
    const response = endpoint.responses?.['200'];
    if (!response) return { message: 'OK' };
    
    const schema = response.content?.['application/json']?.schema;
    if (!schema) return { message: 'OK' };
    
    return this.generateFromSchema(schema);
  }

  private generateFromSchema(schema: any): any {
    if (schema.type === 'object') {
      const obj: any = {};
      Object.entries(schema.properties || {}).forEach(([key, prop]: [string, any]) => {
        obj[key] = this.generateFromSchema(prop);
      });
      return obj;
    } else if (schema.type === 'array') {
      return [this.generateFromSchema(schema.items)];
    } else if (schema.type === 'string') {
      return schema.example || 'string';
    } else if (schema.type === 'integer' || schema.type === 'number') {
      return schema.example || 0;
    } else if (schema.type === 'boolean') {
      return schema.example || false;
    }
    return null;
  }
}
