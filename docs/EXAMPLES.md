# Examples

## Basic Diff

```typescript
import { ContractDiffer, BreakingChangeDetector } from 'api-contract-studio';
import * as fs from 'fs';

const differ = new ContractDiffer();
const detector = new BreakingChangeDetector();

const baseContract = fs.readFileSync('base.yaml', 'utf8');
const headContract = fs.readFileSync('head.yaml', 'utf8');

const result = await differ.diff(baseContract, headContract);
const breakingChanges = detector.detect(result.changes);

console.log(`Total changes: ${result.changes.length}`);
console.log(`Breaking changes: ${breakingChanges.length}`);
```

## Mock Server with Validation

```typescript
import { MockServer, OpenAPIParser } from 'api-contract-studio';
import * as fs from 'fs';
import * as yaml from 'js-yaml';

const spec = yaml.load(fs.readFileSync('openapi.yaml', 'utf8'));
const parser = new OpenAPIParser();
const contract = parser.parse(spec);

const server = new MockServer(contract, {
  validateRequests: true,
  validateResponses: true
});

server.start(3000);
console.log('Mock server running on http://localhost:3000');
```

## CI/CD Integration

### GitHub Actions Workflow

```yaml
name: API Contract Check

on:
  pull_request:
    paths:
      - 'api/**/*.yaml'

jobs:
  contract-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
        with:
          fetch-depth: 0
      
      - name: Get base contract
        run: |
          git show origin/main:api/openapi.yaml > base.yaml
      
      - name: Install API Contract Studio
        run: npm install -g api-contract-studio
      
      - name: Run diff
        run: |
          api-contract diff base.yaml api/openapi.yaml \
            --format markdown \
            --output diff-report.md \
            --fail-on-breaking
      
      - name: Comment on PR
        uses: actions/github-script@v6
        if: always()
        with:
          script: |
            const fs = require('fs');
            const report = fs.readFileSync('diff-report.md', 'utf8');
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: report
            });
```

## Plugin Usage

### Slack Notifications

```typescript
import { ContractDiffer, BreakingChangeDetector, PluginManager, SlackNotifierPlugin } from 'api-contract-studio';

const differ = new ContractDiffer();
const detector = new BreakingChangeDetector();
const pluginManager = new PluginManager();

pluginManager.register(new SlackNotifierPlugin(process.env.SLACK_WEBHOOK_URL));

const result = await differ.diff(baseContract, headContract);
const breakingChanges = detector.detect(result.changes);

for (const change of breakingChanges) {
  await pluginManager.runHook('onBreakingChange', change);
}
```

### Email Notifications

```typescript
import { EmailNotifierPlugin } from 'api-contract-studio';

const emailPlugin = new EmailNotifierPlugin(
  {
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  },
  ['team@example.com']
);

pluginManager.register(emailPlugin);
```

## Security Analysis

```typescript
import { SecurityAnalyzer, OpenAPIParser } from 'api-contract-studio';
import * as fs from 'fs';
import * as yaml from 'js-yaml';

const spec = yaml.load(fs.readFileSync('openapi.yaml', 'utf8'));
const parser = new OpenAPIParser();
const contract = parser.parse(spec);

const analyzer = new SecurityAnalyzer();
const issues = analyzer.analyze(contract);

const highSeverity = issues.filter(i => i.severity === 'high');
console.log(`Found ${highSeverity.length} high severity issues`);

const report = analyzer.generateReport(issues);
fs.writeFileSync('security-report.md', report);
```

## Export Formats

```typescript
import { MarkdownExporter, HTMLExporter, JSONExporter, CSVExporter } from 'api-contract-studio';

const result = await differ.diff(baseContract, headContract);

// Markdown
new MarkdownExporter().export(result, 'report.md');

// HTML
new HTMLExporter().export(result, 'report.html');

// JSON
new JSONExporter().export(result, 'report.json');

// CSV
new CSVExporter().export(result, 'report.csv');
```
