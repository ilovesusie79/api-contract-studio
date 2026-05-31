import * as core from '@actions/core';
import * as github from '@actions/github';
import { ContractDiffer } from '../diff/differ';
import { BreakingChangeDetector } from '../rules/breaking-changes';
import { DiffResult } from '../types';

export class GitHubActionsIntegration {
  private differ: ContractDiffer;
  private detector: BreakingChangeDetector;

  constructor() {
    this.differ = new ContractDiffer();
    this.detector = new BreakingChangeDetector();
  }

  async run(): Promise<void> {
    try {
      const baseContract = core.getInput('base_contract', { required: true });
      const headContract = core.getInput('head_contract', { required: true });
      const failOnBreaking = core.getBooleanInput('fail_on_breaking');
      const commentOnPR = core.getBooleanInput('comment_on_pr');

      const result = await this.differ.diff(baseContract, headContract);
      const breakingChanges = this.detector.detect(result.changes);

      if (commentOnPR && github.context.payload.pull_request) {
        await this.commentOnPR(result, breakingChanges);
      }

      this.setOutputs(result, breakingChanges);

      if (failOnBreaking && breakingChanges.length > 0) {
        core.setFailed(`Found ${breakingChanges.length} breaking changes`);
      }
    } catch (error) {
      core.setFailed(`Action failed: ${error.message}`);
    }
  }

  private async commentOnPR(result: DiffResult, breakingChanges: any[]): Promise<void> {
    const token = core.getInput('github_token');
    const octokit = github.getOctokit(token);
    const { owner, repo } = github.context.repo;
    const prNumber = github.context.payload.pull_request!.number;

    const body = this.formatComment(result, breakingChanges);

    await octokit.rest.issues.createComment({
      owner,
      repo,
      issue_number: prNumber,
      body
    });
  }

  private formatComment(result: DiffResult, breakingChanges: any[]): string {
    let comment = '## API Contract Changes\n\n';
    
    if (breakingChanges.length > 0) {
      comment += '### ⚠️ Breaking Changes\n\n';
      breakingChanges.forEach(change => {
        comment += `- **${change.type}**: ${change.path}\n`;
        comment += `  ${change.description}\n\n`;
      });
    }

    comment += `### Summary\n\n`;
    comment += `- Total changes: ${result.changes.length}\n`;
    comment += `- Breaking: ${breakingChanges.length}\n`;
    comment += `- Non-breaking: ${result.changes.length - breakingChanges.length}\n`;

    return comment;
  }

  private setOutputs(result: DiffResult, breakingChanges: any[]): void {
    core.setOutput('total_changes', result.changes.length);
    core.setOutput('breaking_changes', breakingChanges.length);
    core.setOutput('has_breaking_changes', breakingChanges.length > 0);
    core.setOutput('diff_summary', JSON.stringify(result.summary));
  }
}

export async function runAction(): Promise<void> {
  const integration = new GitHubActionsIntegration();
  await integration.run();
}
