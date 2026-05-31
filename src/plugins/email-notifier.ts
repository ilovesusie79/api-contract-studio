import { Plugin } from './plugin-system';
import nodemailer from 'nodemailer';

export class EmailNotifierPlugin implements Plugin {
  name = 'email-notifier';
  version = '1.0.0';
  private transporter: any;
  private recipients: string[];

  constructor(smtpConfig: any, recipients: string[]) {
    this.transporter = nodemailer.createTransporter(smtpConfig);
    this.recipients = recipients;
  }

  hooks = {
    afterDiff: async (result: any) => {
      const breakingCount = result.breakingChanges?.length || 0;
      
      if (breakingCount > 0) {
        await this.transporter.sendMail({
          from: 'api-contract-studio@example.com',
          to: this.recipients.join(', '),
          subject: `⚠️ ${breakingCount} Breaking API Changes Detected`,
          html: this.formatEmail(result)
        });
      }
    }
  };

  private formatEmail(result: any): string {
    return `
      <h2>API Contract Changes Detected</h2>
      <p><strong>Total Changes:</strong> ${result.summary.total}</p>
      <p><strong>Breaking Changes:</strong> ${result.summary.breaking}</p>
      <h3>Breaking Changes:</h3>
      <ul>
        ${result.breakingChanges.map((c: any) => `
          <li><strong>${c.type}</strong>: ${c.path}<br>${c.description || ''}</li>
        `).join('')}
      </ul>
    `;
  }
}
