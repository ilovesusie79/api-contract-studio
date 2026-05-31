export function formatPath(path: string): string {
  return path.replace(/{(\w+)}/g, ':$1');
}

export function isBreakingChange(changeType: string, severity: string): boolean {
  return severity === 'error' || changeType === 'removed';
}

export function groupBy<T>(array: T[], key: keyof T): Record<string, T[]> {
  return array.reduce((acc, item) => {
    const group = String(item[key]);
    if (!acc[group]) acc[group] = [];
    acc[group].push(item);
    return acc;
  }, {} as Record<string, T[]>);
}

export function deepEqual(obj1: any, obj2: any): boolean {
  return JSON.stringify(obj1) === JSON.stringify(obj2);
}

export function sanitizePath(path: string): string {
  return path.replace(/[^a-zA-Z0-9-_/]/g, '');
}

export function generateMockData(type: string): any {
  const mockData: Record<string, any> = {
    'string': 'example',
    'integer': 42,
    'number': 3.14,
    'boolean': true,
    'array': [],
    'object': {}
  };
  return mockData[type] || null;
}

export function validateSchema(schema: any): string[] {
  const errors: string[] = [];
  if (!schema.type && !schema.$ref) {
    errors.push('Schema must have type or $ref');
  }
  return errors;
}
