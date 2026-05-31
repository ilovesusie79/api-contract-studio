import { Contract } from '../types';

export class GraphQLParser {
  parse(content: string): Contract {
    return {
      format: 'graphql',
      version: '1.0',
      content: this.parseSchema(content),
      metadata: {}
    };
  }

  private parseSchema(sdl: string): any {
    const types: any[] = [];
    const typeRegex = /type\s+(\w+)\s*{([^}]*)}/g;
    let match;

    while ((match = typeRegex.exec(sdl)) !== null) {
      const typeName = match[1];
      const fields = this.parseFields(match[2]);
      types.push({ name: typeName, fields });
    }

    return { types };
  }

  private parseFields(fieldsStr: string): any[] {
    const fields: any[] = [];
    const lines = fieldsStr.split('\n').map(l => l.trim()).filter(l => l);

    lines.forEach(line => {
      const match = line.match(/(\w+):\s*(\[?\w+\]?!?)/);
      if (match) {
        fields.push({
          name: match[1],
          type: match[2],
          required: match[2].includes('!')
        });
      }
    });

    return fields;
  }

  extractTypes(contract: Contract): any[] {
    return contract.content.types || [];
  }

  validate(contract: Contract): string[] {
    const errors: string[] = [];
    if (!contract.content.types || contract.content.types.length === 0) {
      errors.push('No types found in schema');
    }
    return errors;
  }
}
