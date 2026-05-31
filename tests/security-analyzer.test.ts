import { SecurityAnalyzer } from '../src/validation/security-analyzer';
import { Contract } from '../src/types';

describe('SecurityAnalyzer', () => {
  let analyzer: SecurityAnalyzer;

  beforeEach(() => {
    analyzer = new SecurityAnalyzer();
  });

  test('detects missing authentication', () => {
    const contract: Contract = {
      format: 'openapi',
      version: '3.0.0',
      endpoints: [
        {
          path: '/users',
          method: 'GET',
          operationId: 'getUsers',
          summary: 'Get users',
          description: '',
          parameters: [],
          responses: {},
          deprecated: false,
          tags: []
        }
      ],
      schemas: {},
      metadata: {}
    };

    const issues = analyzer.analyze(contract);
    
    expect(issues.length).toBeGreaterThan(0);
    expect(issues.some(i => i.type === 'missing_authentication')).toBe(true);
  });

  test('detects sensitive data in query parameters', () => {
    const contract: Contract = {
      format: 'openapi',
      version: '3.0.0',
      endpoints: [
        {
          path: '/login',
          method: 'GET',
          operationId: 'login',
          summary: 'Login',
          description: '',
          parameters: [
            {
              name: 'password',
              in: 'query',
              required: true,
              schema: { type: 'string' }
            }
          ],
          responses: {},
          deprecated: false,
          tags: []
        }
      ],
      schemas: {},
      metadata: {}
    };

    const issues = analyzer.analyze(contract);
    
    expect(issues.some(i => i.type === 'sensitive_data_in_query')).toBe(true);
    expect(issues.some(i => i.severity === 'high')).toBe(true);
  });

  test('detects GET with request body', () => {
    const contract: Contract = {
      format: 'openapi',
      version: '3.0.0',
      endpoints: [
        {
          path: '/search',
          method: 'GET',
          operationId: 'search',
          summary: 'Search',
          description: '',
          parameters: [],
          requestBody: {
            type: 'object',
            properties: {}
          },
          responses: {},
          deprecated: false,
          tags: []
        }
      ],
      schemas: {},
      metadata: {}
    };

    const issues = analyzer.analyze(contract);
    
    expect(issues.some(i => i.type === 'get_with_body')).toBe(true);
  });
});
