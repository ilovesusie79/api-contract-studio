import { OpenAPIParser } from '../src/parsers/openapi-parser';
import { GraphQLParser } from '../src/parsers/graphql-parser';

describe('OpenAPIParser', () => {
  let parser: OpenAPIParser;

  beforeEach(() => {
    parser = new OpenAPIParser();
  });

  test('parses basic OpenAPI 3.0 spec', () => {
    const spec = {
      openapi: '3.0.0',
      info: { title: 'Test API', version: '1.0.0' },
      paths: {
        '/users': {
          get: {
            operationId: 'getUsers',
            summary: 'Get users',
            responses: {
              '200': {
                description: 'Success',
                content: {
                  'application/json': {
                    schema: { type: 'array' }
                  }
                }
              }
            }
          }
        }
      }
    };

    const contract = parser.parse(spec);
    
    expect(contract.format).toBe('openapi');
    expect(contract.endpoints.length).toBe(1);
    expect(contract.endpoints[0].path).toBe('/users');
    expect(contract.endpoints[0].method).toBe('GET');
  });

  test('extracts parameters correctly', () => {
    const spec = {
      openapi: '3.0.0',
      info: { title: 'Test API', version: '1.0.0' },
      paths: {
        '/users/{id}': {
          get: {
            parameters: [
              {
                name: 'id',
                in: 'path',
                required: true,
                schema: { type: 'string' }
              },
              {
                name: 'include',
                in: 'query',
                required: false,
                schema: { type: 'string' }
              }
            ],
            responses: {}
          }
        }
      }
    };

    const contract = parser.parse(spec);
    
    expect(contract.endpoints[0].parameters?.length).toBe(2);
    expect(contract.endpoints[0].parameters?.[0].name).toBe('id');
    expect(contract.endpoints[0].parameters?.[0].required).toBe(true);
  });
});

describe('GraphQLParser', () => {
  let parser: GraphQLParser;

  beforeEach(() => {
    parser = new GraphQLParser();
  });

  test('parses GraphQL schema', () => {
    const schema = `
      type Query {
        users: [User!]!
        user(id: ID!): User
      }
      
      type User {
        id: ID!
        name: String!
        email: String
      }
    `;

    const contract = parser.parse(schema);
    
    expect(contract.format).toBe('graphql');
    expect(contract.endpoints.length).toBeGreaterThan(0);
  });
});
