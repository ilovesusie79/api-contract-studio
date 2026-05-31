import { Schema } from '../types';

export class ResponseGenerator {
  generate(schema: Schema): any {
    if (!schema) return null;
    if (schema.type === 'object') return this.generateObject(schema);
    if (schema.type === 'array') return this.generateArray(schema);
    return this.generatePrimitive(schema);
  }

  private generateObject(schema: Schema): any {
    const obj: any = {};
    if (schema.properties) {
      Object.entries(schema.properties).forEach(([key, propSchema]) => {
        obj[key] = this.generate(propSchema);
      });
    }
    return obj;
  }

  private generateArray(schema: Schema): any[] {
    if (schema.items) return [this.generate(schema.items)];
    return [];
  }

  private generatePrimitive(schema: Schema): any {
    if (schema.enum && schema.enum.length > 0) return schema.enum[0];
    switch (schema.type) {
      case 'string': return 'string';
      case 'integer': return 0;
      case 'number': return 0.0;
      case 'boolean': return false;
      default: return null;
    }
  }
}
