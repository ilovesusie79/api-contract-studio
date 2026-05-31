import { Plugin } from './plugin-system';
import axios from 'axios';

export class SlackNotifierPlugin implements Plugin {
  name = 'slack-notifier';
  version = '1.0.0';
  private webhookUrl: string;

  constructor(webhookUrl: string) {
    this.webhookUrl = webhookUrl;
  }

  hooks = {
    onBreakingChange: async (change: any) => {
      await axios.post(this.webhookUrl, {
        text: `⚠️ Breaking API Change Detected`,
        attachments: [{
          color: 'danger',
          fields: [
            { title: 'Type', value: change.type, short: true },
            { title: 'Path', value: change.path, short: true },
            { title: 'Description', value: change.description || 'No description' }
          ]
        }]
      });
    }
  };
}
