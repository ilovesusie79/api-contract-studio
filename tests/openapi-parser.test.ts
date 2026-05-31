import { OpenAPIParser } from '../src/parsers/openapi-parser';

describe('OpenAPIParser', () => {
  let parser: OpenAPIParser;

  beforeEach(() => {
    parser = new OpenAPIParser();
  });

  it('should parse valid OpenAPI spec', () => {
    const spec = JSON.stringify({
      openapi: '3.0.0',
      info: { title: 'Test API', version: '1.0.0' },
      paths: {}
    });

    const contract = parser.parse(spec);
    expect(contract.format).toBe('openapi');
    expect(contract.version).toBe('3.0.0');
  });

  it('should extract endpoints', () => {
    const contract = {
      format: 'openapi' as const,
      version: '3.0.0',
      content: {
        openapi: '3.0.0',
        info: { title: 'Test', version: '1.0.0' },
        paths: {
          '/users': {
            get: { summary: 'Get users', responses: {} }
          }
        }
      }
    };

    const endpoints = parser.extractEndpoints(contract);
    expect(endpoints.length).toBe(1);
    expect(endpoints[0].method).toBe('GET');
  });
});
