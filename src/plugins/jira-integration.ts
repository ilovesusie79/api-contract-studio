import { Plugin } from './plugin-system';
import axios from 'axios';

export class JiraIntegrationPlugin implements Plugin {
  name = 'jira-integration';
  version = '1.0.0';
  private jiraUrl: string;
  private auth: { username: string; password: string };
  private projectKey: string;

  constructor(jiraUrl: string, auth: { username: string; password: string }, projectKey: string) {
    this.jiraUrl = jiraUrl;
    this.auth = auth;
    this.projectKey = projectKey;
  }

  hooks = {
    onBreakingChange: async (change: any) => {
      await axios.post(
        `${this.jiraUrl}/rest/api/2/issue`,
        {
          fields: {
            project: { key: this.projectKey },
            summary: `Breaking API Change: ${change.type} at ${change.path}`,
            description: change.description || 'No description provided',
            issuetype: { name: 'Bug' },
            priority: { name: 'High' },
            labels: ['api-breaking-change', 'automated']
          }
        },
        {
          auth: this.auth,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
  };
}
