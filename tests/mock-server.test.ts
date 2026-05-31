import { MockServer } from '../src/mocks/mock-server';
import { Contract } from '../src/types';
import request from 'supertest';

describe('MockServer', () => {
  const contract: Contract = {
    format: 'openapi',
    version: '3.0.0',
    endpoints: [
      {
        path: '/users',
        method: 'GET',
        operationId: 'getUsers',
        summary: 'Get users',
        description: 'Retrieve all users',
        parameters: [],
        responses: {
          '200': {
            description: 'Success',
            schema: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  name: { type: 'string' }
                }
              }
            }
          }
        },
        deprecated: false,
        tags: []
      }
    ],
    schemas: {},
    metadata: {}
  };

  test('creates mock server from contract', () => {
    const server = new MockServer(contract);
    expect(server).toBeDefined();
  });

  test('generates mock responses', async () => {
    const server = new MockServer(contract);
    const app = server.getApp();
    
    const response = await request(app).get('/users');
    
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  test('validates request parameters', async () => {
    const contractWithParams: Contract = {
      ...contract,
      endpoints: [
        {
          ...contract.endpoints[0],
          path: '/users/{id}',
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string' }
            }
          ]
        }
      ]
    };

    const server = new MockServer(contractWithParams);
    const app = server.getApp();
    
    const response = await request(app).get('/users/123');
    expect(response.status).toBe(200);
  });
});
