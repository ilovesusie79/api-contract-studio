# API Contract Studio

Comprehensive API contract testing and breaking change detection tool with support for multiple API specification formats.

## Features

- **Multi-Format Support**: OpenAPI/Swagger, GraphQL, gRPC, AsyncAPI, JSON Schema
- **Breaking Change Detection**: Automatically identifies breaking changes between API versions
- **Mock Server**: Generate mock servers from API contracts with request validation
- **CI/CD Integration**: GitHub Actions, GitLab CI, Jenkins plugins
- **Web Dashboard**: Visual interface for viewing diffs and history
- **Plugin System**: Extensible architecture with Slack, Email, Jira integrations
- **Security Analysis**: Detect security issues in API contracts
- **Multiple Export Formats**: Markdown, HTML, JSON, CSV reports

## Installation

```bash
npm install -g api-contract-studio
```

## Quick Start

### CLI Usage

```bash
# Compare two OpenAPI specs
api-contract diff base.yaml head.yaml

# Generate mock server
api-contract mock openapi.yaml --port 3000

# Run security analysis
api-contract security openapi.yaml

# Export diff report
api-contract diff base.yaml head.yaml --format markdown --output report.md
```

### GitHub Actions

```yaml
name: API Contract Check
on: [pull_request]

jobs:
  contract-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: ilovesusie79/api-contract-studio@v1
        with:
          base_contract: main-api.yaml
          head_contract: feature-api.yaml
          fail_on_breaking: true
          comment_on_pr: true
```

### Dashboard

```bash
# Start web dashboard
api-contract dashboard --port 3000
```

Visit `http://localhost:3000` to view the interactive dashboard.

## API Formats Supported

- **OpenAPI 3.x / Swagger 2.0**: Full support for REST APIs
- **GraphQL**: Schema comparison and breaking change detection
- **gRPC**: Protocol Buffer schema analysis
- **AsyncAPI**: Event-driven API contracts
- **JSON Schema**: Generic schema validation

## Breaking Change Detection

The tool automatically detects various types of breaking changes:

- Removed endpoints or fields
- Changed response types
- Required parameter additions
- Authentication requirement changes
- Enum value removals
- And more...

## Plugin System

Extend functionality with plugins:

```typescript
import { PluginManager, SlackNotifierPlugin } from 'api-contract-studio';

const manager = new PluginManager();
manager.register(new SlackNotifierPlugin(webhookUrl));
```

Available plugins:
- Slack notifications
- Email alerts
- Jira ticket creation
- Custom webhooks

## Configuration

Create `.api-contract.json` in your project root:

```json
{
  "formats": ["openapi", "graphql"],
  "breakingChangeRules": {
    "endpoint_removed": "error",
    "field_removed": "error",
    "type_changed": "warning"
  },
  "plugins": [
    {
      "name": "slack-notifier",
      "config": {
        "webhookUrl": "https://hooks.slack.com/..."
      }
    }
  ]
}
```

## CI/CD Integration

### GitLab CI

```yaml
contract-check:
  script:
    - npm install -g api-contract-studio
    - api-contract diff $BASE_CONTRACT $HEAD_CONTRACT --fail-on-breaking
  artifacts:
    reports:
      junit: contract-diff-junit.xml
```

### Jenkins

```groovy
stage('Contract Check') {
  steps {
    sh 'api-contract diff base.yaml head.yaml --format html --output report.html'
    publishHTML([reportDir: '.', reportFiles: 'report.html', reportName: 'Contract Diff'])
  }
}
```

## Security Analysis

Detect common security issues:

```bash
api-contract security openapi.yaml
```

Checks for:
- Missing authentication
- Sensitive data in URLs
- Insecure HTTP methods
- Missing rate limiting
- CORS misconfigurations

## Development

```bash
# Clone repository
git clone https://github.com/ilovesusie79/api-contract-studio.git
cd api-contract-studio

# Install dependencies
npm install

# Build
npm run build

# Run tests
npm test

# Start development server
npm run dev
```

## Architecture

```
src/
├── parsers/          # Format-specific parsers
├── diff/             # Diff engine
├── rules/            # Breaking change rules
├── mocks/            # Mock server generator
├── reporters/        # Report generators
├── cli/              # CLI interface
├── dashboard/        # Web dashboard
├── integrations/     # CI/CD integrations
├── plugins/          # Plugin system
├── validation/       # Schema validation
└── export/           # Export formats
```

## Contributing

Contributions welcome! Please read CONTRIBUTING.md for guidelines.

## License

MIT License - see LICENSE file for details.

## Support

- GitHub Issues: https://github.com/ilovesusie79/api-contract-studio/issues
- Documentation: https://api-contract-studio.dev
- Email: support@api-contract-studio.dev

## Roadmap

- [ ] REST API versioning support
- [ ] Postman collection import
- [ ] Performance benchmarking
- [ ] Contract testing automation
- [ ] Multi-language SDK generation
- [ ] Cloud-hosted dashboard
