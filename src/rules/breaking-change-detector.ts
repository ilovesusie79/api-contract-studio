import { Change, Rule } from '../types';

export class BreakingChangeDetector {
  private rules: Rule[] = [
    {
      name: 'endpoint-removed',
      description: 'Endpoint was removed',
      severity: 'error',
      check: (change) => change.type === 'removed' && change.path.includes('/')
    },
    {
      name: 'required-param-added',
      description: 'New required parameter added',
      severity: 'error',
      check: (change) => change.type === 'added' && change.path.includes('parameters') && change.newValue?.required
    },
    {
      name: 'param-now-required',
      description: 'Optional parameter became required',
      severity: 'error',
      check: (change) => change.type === 'modified' && change.path.includes('parameters')
    },
    {
      name: 'response-field-removed',
      description: 'Response field was removed',
      severity: 'error',
      check: (change) => change.type === 'removed' && change.path.includes('responses')
    },
    {
      name: 'type-changed',
      description: 'Field type was changed',
      severity: 'error',
      check: (change) => change.rule === 'type-changed'
    }
  ];

  analyze(changes: Change[]): Change[] {
    return changes.filter(change => {
      if (change.breaking) return true;
      return this.rules.some(rule => rule.check(change));
    });
  }

  getRules(): Rule[] {
    return this.rules;
  }

  addRule(rule: Rule): void {
    this.rules.push(rule);
  }
}
