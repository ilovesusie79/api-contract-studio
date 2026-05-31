import { BreakingChangeDetector } from '../src/rules/breaking-change-detector';
import { Change } from '../src/types';

describe('BreakingChangeDetector', () => {
  let detector: BreakingChangeDetector;

  beforeEach(() => {
    detector = new BreakingChangeDetector();
  });

  it('should detect endpoint removal as breaking', () => {
    const changes: Change[] = [
      {
        type: 'removed',
        path: '/users',
        description: 'Removed endpoint',
        breaking: true,
        severity: 'error'
      }
    ];

    const breaking = detector.analyze(changes);
    expect(breaking.length).toBe(1);
  });

  it('should detect required parameter addition as breaking', () => {
    const changes: Change[] = [
      {
        type: 'added',
        path: '/users/parameters/filter',
        description: 'Added required parameter',
        newValue: { required: true },
        breaking: true,
        severity: 'error'
      }
    ];

    const breaking = detector.analyze(changes);
    expect(breaking.length).toBe(1);
  });
});
