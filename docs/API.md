# API Documentation

## Core Classes

### ContractDiffer

Compares two API contracts and generates a diff.

```typescript
import { ContractDiffer } from 'api-contract-studio';

const differ = new ContractDiffer();
const result = await differ.diff(baseContract, headContract);
```

### BreakingChangeDetector

Identifies breaking changes from a diff result.

```typescript
import { BreakingChangeDetector } from 'api-contract-studio';

const detector = new BreakingChangeDetector();
const breakingChanges = detector.detect(result.changes);
```

### MockServer

Generates a mock server from an API contract.

```typescript
import { MockServer } from 'api-contract-studio';

const server = new MockServer(contract);
server.start(3000);
```

### SecurityAnalyzer

Analyzes API contracts for security issues.

```typescript
import { SecurityAnalyzer } from 'api-contract-studio';

const analyzer = new SecurityAnalyzer();
const issues = analyzer.analyze(contract);
```

## Parsers

### OpenAPIParser

```typescript
import { OpenAPIParser } from 'api-contract-studio';

const parser = new OpenAPIParser();
const contract = parser.parse(openApiSpec);
```

### GraphQLParser

```typescript
import { GraphQLParser } from 'api-contract-studio';

const parser = new GraphQLParser();
const contract = parser.parse(graphqlSchema);
```

### AsyncAPIParser

```typescript
import { AsyncAPIParser } from 'api-contract-studio';

const parser = new AsyncAPIParser();
const contract = parser.parse(asyncApiSpec);
```

## Plugin System

### Creating a Plugin

```typescript
import { Plugin } from 'api-contract-studio';

export class MyPlugin implements Plugin {
  name = 'my-plugin';
  version = '1.0.0';
  
  hooks = {
    beforeDiff: async (base, head) => {
      // Called before diff
    },
    afterDiff: async (result) => {
      // Called after diff
      return result;
    },
    onBreakingChange: async (change) => {
      // Called for each breaking change
    }
  };
}
```

### Registering Plugins

```typescript
import { PluginManager } from 'api-contract-studio';

const manager = new PluginManager();
manager.register(new MyPlugin());
```

## Types

### Contract

```typescript
interface Contract {
  format: SchemaFormat;
  version: string;
  endpoints: Endpoint[];
  schemas: Record<string, Schema>;
  metadata: Record<string, any>;
}
```

### Endpoint

```typescript
interface Endpoint {
  path: string;
  method: string;
  operationId?: string;
  summary?: string;
  description?: string;
  parameters?: Parameter[];
  requestBody?: Schema;
  responses: Record<string, Response>;
  deprecated: boolean;
  tags: string[];
  security?: SecurityRequirement[];
}
```

### DiffResult

```typescript
interface DiffResult {
  changes: Change[];
  summary: {
    added: number;
    removed: number;
    modified: number;
  };
}
```

## CLI Commands

### diff

Compare two contracts:

```bash
api-contract diff base.yaml head.yaml [options]

Options:
  --format <format>     Output format (json|markdown|html|csv)
  --output <file>       Output file path
  --fail-on-breaking    Exit with error if breaking changes found
```

### mock

Start mock server:

```bash
api-contract mock contract.yaml [options]

Options:
  --port <port>         Server port (default: 3000)
  --validate            Validate requests against schema
```

### security

Run security analysis:

```bash
api-contract security contract.yaml [options]

Options:
  --format <format>     Output format (json|markdown)
  --output <file>       Output file path
```

### dashboard

Start web dashboard:

```bash
api-contract dashboard [options]

Options:
  --port <port>         Server port (default: 3000)
```
