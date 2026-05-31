import { BreakingChangeDetector } from '../src/rules/breaking-changes';
import { Change } from '../src/types';

describe('BreakingChangeDetector', () => {
  let detector: BreakingChangeDetector;

  beforeEach(() => {
    detector = new BreakingChangeDetector();
  });

  test('identifies endpoint removal as breaking', () => {
    const changes: Change[] = [
      {
        type: 'endpoint_removed',
        path: '/users',
        description: 'Endpoint removed'
      }
    ];
    
    const breaking = detector.detect(changes);
    expect(breaking.length).toBe(1);
    expect(breaking[0].type).toBe('endpoint_removed');
  });

  test('identifies required parameter addition as breaking', () => {
    const changes: Change[] = [
      {
        type: 'parameter_added',
        path: '/users',
        description: 'Required parameter added',
        newValue: { required: true }
      }
    ];
    
    const breaking = detector.detect(changes);
    expect(breaking.length).toBe(1);
  });

  test('does not flag optional parameter addition as breaking', () => {
    const changes: Change[] = [
      {
        type: 'parameter_added',
        path: '/users',
        description: 'Optional parameter added',
        newValue: { required: false }
      }
    ];
    
    const breaking = detector.detect(changes);
    expect(breaking.length).toBe(0);
  });

  test('identifies response type change as breaking', () => {
    const changes: Change[] = [
      {
        type: 'response_type_changed',
        path: '/users',
        description: 'Response type changed',
        oldValue: { type: 'array' },
        newValue: { type: 'object' }
      }
    ];
    
    const breaking = detector.detect(changes);
    expect(breaking.length).toBe(1);
  });

  test('identifies field removal as breaking', () => {
    const changes: Change[] = [
      {
        type: 'field_removed',
        path: '/users.name',
        description: 'Field removed from response'
      }
    ];
    
    const breaking = detector.detect(changes);
    expect(breaking.length).toBe(1);
  });
});
