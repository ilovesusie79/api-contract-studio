# Examples

## Basic Diff

Compare two OpenAPI specifications:

```bash
api-contract diff old-api.yaml new-api.yaml
```

Output:
```json
{
  "changes": [
    {
      "type": "removed",
      "path": "GET /users",
      "description": "Removed endpoint: GET /users",
      "breaking": true,
      "severity": "error"
    }
  ],
  "summary": {
    "total": 1,
    "breaking": 1,
    "added": 0,
    "removed": 1,
    "modified": 0
  }
}
```

## Breaking Changes Only

```bash
api-contract breaking old-api.yaml new-api.yaml --fail-on-breaking
```

Exit code 1 if breaking changes found.

## Generate Mock Server

```bash
api-contract mock api-spec.yaml --port 3000
```

Starts a mock server with all endpoints from the spec.

## Markdown Report

```bash
api-contract diff old.yaml new.yaml --format markdown --output changes.md
```

## HTML Report

```bash
api-contract diff old.yaml new.yaml --format html --output report.html
```

## CI/CD Integration

### GitHub Actions

```yaml
name: API Contract Check
on: [pull_request]

jobs:
  contract:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Install API Contract Studio
        run: npm install -g api-contract-studio
      - name: Check for breaking changes
        run: |
          git fetch origin main
          git show origin/main:api-spec.yaml > old-spec.yaml
          api-contract breaking old-spec.yaml api-spec.yaml --fail-on-breaking
```

### GitLab CI

```yaml
api-contract-check:
  stage: test
  script:
    - npm install -g api-contract-studio
    - api-contract breaking $OLD_SPEC $NEW_SPEC --fail-on-breaking
  only:
    - merge_requests
```

## Programmatic Usage

```typescript
import { ContractDiffer, BreakingChangeDetector, OpenAPIParser } from 'api-contract-studio';

const parser = new OpenAPIParser();
const oldContract = parser.parse(oldSpecContent);
const newContract = parser.parse(newSpecContent);

const differ = new ContractDiffer();
const result = await differ.compare(oldContract, newContract);

const detector = new BreakingChangeDetector();
const breaking = detector.analyze(result.changes);

console.log(`Found ${breaking.length} breaking changes`);
breaking.forEach(change => {
  console.log(`- ${change.description}`);
});
```

## Custom Rules

```javascript
// custom-rules.js
module.exports = {
  name: 'org-rules',
  rules: [
    {
      name: 'require-versioned-endpoints',
      description: 'All endpoints must include version',
      severity: 'error',
      check: (change) => {
        return change.path.includes('/v');
      }
    },
    {
      name: 'no-breaking-on-friday',
      description: 'No breaking changes on Fridays',
      severity: 'error',
      check: (change) => {
        const isFriday = new Date().getDay() === 5;
        return !(change.breaking && isFriday);
      }
    }
  ]
};
```

Load custom rules:

```bash
api-contract breaking old.yaml new.yaml --rules ./custom-rules.js
```

## Configuration File

Create `api-contract.config.json`:

```json
{
  "rules": {
    "endpoint-removed": "error",
    "required-param-added": "error",
    "param-now-required": "error",
    "response-field-removed": "warning",
    "type-changed": "error"
  },
  "ignore": [
    "/internal/*",
    "/debug/*",
    "/health"
  ],
  "plugins": [
    "./custom-rules.js"
  ],
  "output": {
    "format": "markdown",
    "file": "api-changes.md"
  }
}
```

## GraphQL Support

```bash
api-contract diff old-schema.graphql new-schema.graphql
```

## JSON Schema Support

```bash
api-contract diff old-schema.json new-schema.json
```

## Mock Server with Custom Responses

```bash
api-contract mock api-spec.yaml \
  --port 3000 \
  --delay 100 \
  --examples \
  --cors
```

Options:
- `--delay`: Add response delay in ms
- `--examples`: Use example values from spec
- `--cors`: Enable CORS headers

## Validate Contract

```bash
api-contract validate api-spec.yaml
```

Checks for:
- Valid OpenAPI/GraphQL/JSON Schema syntax
- Missing required fields
- Best practices violations

## Compare Multiple Versions

```bash
api-contract diff v1.yaml v2.yaml > v1-v2-diff.json
api-contract diff v2.yaml v3.yaml > v2-v3-diff.json
```

## Export to Different Formats

```bash
# JSON
api-contract diff old.yaml new.yaml --format json > changes.json

# Markdown
api-contract diff old.yaml new.yaml --format markdown > changes.md

# HTML
api-contract diff old.yaml new.yaml --format html > changes.html
```

## Watch Mode

```bash
api-contract mock api-spec.yaml --watch
```

Automatically reloads when spec file changes.

## Remote Specs

```bash
api-contract diff \
  https://api.example.com/v1/openapi.yaml \
  https://api.example.com/v2/openapi.yaml
```

## Docker Usage

```bash
docker run -v $(pwd):/workspace api-contract-studio \
  diff /workspace/old.yaml /workspace/new.yaml
```

## Pre-commit Hook

```bash
#!/bin/bash
# .git/hooks/pre-commit

if git diff --cached --name-only | grep -q "api-spec.yaml"; then
  echo "Checking API contract..."
  
  git show HEAD:api-spec.yaml > /tmp/old-spec.yaml
  api-contract breaking /tmp/old-spec.yaml api-spec.yaml --fail-on-breaking
  
  if [ $? -ne 0 ]; then
    echo "Breaking changes detected! Commit rejected."
    exit 1
  fi
fi
```
