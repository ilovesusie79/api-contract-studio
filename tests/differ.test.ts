import { ContractDiffer } from '../src/diff/differ';
import { Contract } from '../src/types';

describe('ContractDiffer', () => {
  let differ: ContractDiffer;

  beforeEach(() => {
    differ = new ContractDiffer();
  });

  const baseContract: Contract = {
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
            schema: { type: 'array' }
          }
        },
        deprecated: false,
        tags: ['users']
      }
    ],
    schemas: {},
    metadata: { title: 'API', version: '1.0.0' }
  };

  test('detects endpoint removal', async () => {
    const headContract = { ...baseContract, endpoints: [] };
    const result = await differ.diff(JSON.stringify(baseContract), JSON.stringify(headContract));
    
    expect(result.changes.length).toBeGreaterThan(0);
    expect(result.changes.some(c => c.type === 'endpoint_removed')).toBe(true);
  });

  test('detects endpoint addition', async () => {
    const headContract = {
      ...baseContract,
      endpoints: [
        ...baseContract.endpoints,
        {
          path: '/posts',
          method: 'GET',
          operationId: 'getPosts',
          summary: 'Get posts',
          description: 'Retrieve all posts',
          parameters: [],
          responses: {},
          deprecated: false,
          tags: []
        }
      ]
    };
    
    const result = await differ.diff(JSON.stringify(baseContract), JSON.stringify(headContract));
    expect(result.changes.some(c => c.type === 'endpoint_added')).toBe(true);
  });

  test('detects method change', async () => {
    const headContract = {
      ...baseContract,
      endpoints: [
        { ...baseContract.endpoints[0], method: 'POST' }
      ]
    };
    
    const result = await differ.diff(JSON.stringify(baseContract), JSON.stringify(headContract));
    expect(result.changes.some(c => c.type === 'method_changed')).toBe(true);
  });

  test('handles identical contracts', async () => {
    const result = await differ.diff(JSON.stringify(baseContract), JSON.stringify(baseContract));
    expect(result.changes.length).toBe(0);
  });

  test('detects parameter changes', async () => {
    const headContract = {
      ...baseContract,
      endpoints: [
        {
          ...baseContract.endpoints[0],
          parameters: [
            { name: 'limit', in: 'query', required: true, schema: { type: 'integer' } }
          ]
        }
      ]
    };
    
    const result = await differ.diff(JSON.stringify(baseContract), JSON.stringify(headContract));
    expect(result.changes.some(c => c.type === 'parameter_added')).toBe(true);
  });
});
