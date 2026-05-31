#!/usr/bin/env node
import { Command } from 'commander';
import { ContractDiffer } from '../diff/differ';
import { BreakingChangeDetector } from '../rules/breaking-change-detector';
import { OpenAPIParser } from '../parsers/openapi-parser';
import * as fs from 'fs';

const program = new Command();

program
  .name('api-contract')
  .description('API contract testing and breaking change detection')
  .version('1.0.0');

program
  .command('diff')
  .description('Compare two API contracts')
  .argument('<old>', 'Old contract file')
  .argument('<new>', 'New contract file')
  .option('-f, --format <format>', 'Output format (json, markdown)', 'json')
  .option('-o, --output <file>', 'Output file')
  .action(async (oldFile, newFile, options) => {
    try {
      const parser = new OpenAPIParser();
      const oldContent = fs.readFileSync(oldFile, 'utf8');
      const newContent = fs.readFileSync(newFile, 'utf8');
      
      const oldContract = parser.parse(oldContent);
      const newContract = parser.parse(newContent);
      
      const differ = new ContractDiffer();
      const result = await differ.compare(oldContract, newContract);
      
      const output = options.format === 'json' 
        ? JSON.stringify(result, null, 2)
        : formatMarkdown(result);
      
      if (options.output) {
        fs.writeFileSync(options.output, output);
        console.log(`Diff written to ${options.output}`);
      } else {
        console.log(output);
      }
    } catch (error: any) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('breaking')
  .description('Detect breaking changes')
  .argument('<old>', 'Old contract file')
  .argument('<new>', 'New contract file')
  .option('--fail-on-breaking', 'Exit with code 1 if breaking changes found')
  .action(async (oldFile, newFile, options) => {
    try {
      const parser = new OpenAPIParser();
      const oldContent = fs.readFileSync(oldFile, 'utf8');
      const newContent = fs.readFileSync(newFile, 'utf8');
      
      const oldContract = parser.parse(oldContent);
      const newContract = parser.parse(newContent);
      
      const differ = new ContractDiffer();
      const result = await differ.compare(oldContract, newContract);
      
      const detector = new BreakingChangeDetector();
      const breaking = detector.analyze(result.changes);
      
      console.log(`Found ${breaking.length} breaking changes:`);
      breaking.forEach(change => {
        console.log(`  - ${change.description} (${change.severity})`);
      });
      
      if (options.failOnBreaking && breaking.length > 0) {
        process.exit(1);
      }
    } catch (error: any) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('validate')
  .description('Validate API contract')
  .argument('<file>', 'Contract file')
  .action((file) => {
    try {
      const parser = new OpenAPIParser();
      const content = fs.readFileSync(file, 'utf8');
      const contract = parser.parse(content);
      const errors = parser.validate(contract);
      
      if (errors.length === 0) {
        console.log('✓ Contract is valid');
      } else {
        console.log('Validation errors:');
        errors.forEach(err => console.log(`  - ${err}`));
        process.exit(1);
      }
    } catch (error: any) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

function formatMarkdown(result: any): string {
  let md = `# API Contract Diff\n\n`;
  md += `## Summary\n\n`;
  md += `- Total changes: ${result.summary.total}\n`;
  md += `- Breaking changes: ${result.summary.breaking}\n`;
  md += `- Added: ${result.summary.added}\n`;
  md += `- Removed: ${result.summary.removed}\n`;
  md += `- Modified: ${result.summary.modified}\n\n`;
  md += `## Changes\n\n`;
  
  result.changes.forEach((change: any) => {
    const icon = change.breaking ? '🔴' : '🟢';
    md += `${icon} **${change.type.toUpperCase()}**: ${change.description}\n`;
  });
  
  return md;
}

program.parse();
