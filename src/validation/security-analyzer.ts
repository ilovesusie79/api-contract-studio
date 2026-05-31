import { Contract, Endpoint } from '../types';

export interface SecurityIssue {
  severity: 'high' | 'medium' | 'low';
  type: string;
  path: string;
  description: string;
  recommendation: string;
}

export class SecurityAnalyzer {
  analyze(contract: Contract): SecurityIssue[] {
    const issues: SecurityIssue[] = [];

    contract.endpoints.forEach(endpoint => {
      issues.push(...this.checkEndpointSecurity(endpoint));
    });

    return issues;
  }

  private checkEndpointSecurity(endpoint: Endpoint): SecurityIssue[] {
    const issues: SecurityIssue[] = [];

    if (!endpoint.security || endpoint.security.length === 0) {
      issues.push({
        severity: 'high',
        type: 'missing_authentication',
        path: `${endpoint.method} ${endpoint.path}`,
        description: 'Endpoint has no authentication requirements',
        recommendation: 'Add authentication requirements to protect this endpoint'
      });
    }

    if (endpoint.method === 'GET' && endpoint.requestBody) {
      issues.push({
        severity: 'medium',
        type: 'get_with_body',
        path: `${endpoint.method} ${endpoint.path}`,
        description: 'GET request should not have a request body',
        recommendation: 'Use query parameters or change to POST/PUT'
      });
    }

    if (endpoint.parameters) {
      endpoint.parameters.forEach(param => {
        if (param.in === 'query' && param.name.toLowerCase().includes('password')) {
          issues.push({
            severity: 'high',
            type: 'sensitive_data_in_query',
            path: `${endpoint.method} ${endpoint.path}`,
            description: `Sensitive parameter '${param.name}' in query string`,
            recommendation: 'Move sensitive data to request body or headers'
          });
        }
      });
    }

    if (!endpoint.responses['401'] && !endpoint.responses['403']) {
      issues.push({
        severity: 'low',
        type: 'missing_auth_responses',
        path: `${endpoint.method} ${endpoint.path}`,
        description: 'Missing 401/403 response definitions',
        recommendation: 'Document authentication and authorization error responses'
      });
    }

    return issues;
  }

  generateReport(issues: SecurityIssue[]): string {
    const high = issues.filter(i => i.severity === 'high');
    const medium = issues.filter(i => i.severity === 'medium');
    const low = issues.filter(i => i.severity === 'low');

    let report = '# Security Analysis Report\n\n';
    report += `## Summary\n`;
    report += `- High severity: ${high.length}\n`;
    report += `- Medium severity: ${medium.length}\n`;
    report += `- Low severity: ${low.length}\n\n`;

    if (high.length > 0) {
      report += `## High Severity Issues\n\n`;
      high.forEach(issue => {
        report += `### ${issue.type}\n`;
        report += `**Path:** ${issue.path}\n`;
        report += `**Description:** ${issue.description}\n`;
        report += `**Recommendation:** ${issue.recommendation}\n\n`;
      });
    }

    return report;
  }
}
