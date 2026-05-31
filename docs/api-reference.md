# API Reference

## ContractDiffer

Compare two API contracts and detect changes.

```typescript
class ContractDiffer {
  async compare(oldContract: Contract, newContract: Contract): Promise<DiffResult>
}
```

### Parameters

- `oldContract`: The original contract
- `newContract`: The updated contract

### Returns

`DiffResult` containing:
- `changes`: Array of detected changes
- `summary`: Summary statistics

## BreakingChangeDetector

Analyze changes and identify breaking changes.

```typescript
class BreakingChangeDetector {
  analyze(changes: Change[]): Change[]
  getRules(): Rule[]
  addRule(rule: Rule): void
}
```

### Methods

#### analyze(changes)

Filter changes to only breaking changes.

#### getRules()

Get all registered breaking change rules.

#### addRule(rule)

Add a custom breaking change rule.

## OpenAPIParser

Parse and extract information from OpenAPI specifications.

```typescript
class OpenAPIParser {
  parse(content: string): Contract
  extractEndpoints(contract: Contract): Endpoint[]
  extractSchemas(contract: Contract): Record<string, Schema>
  validate(contract: Contract): string[]
}
```

## GraphQLParser

Parse GraphQL schemas.

```typescript
class GraphQLParser {
  parse(content: string): Contract
  extractTypes(contract: Contract): any[]
  validate(contract: Contract): string[]
}
```

## MockServer

Generate mock API server from contract.

```typescript
class MockServer {
  async start(contract: Contract, port: number): Promise<void>
}
```

## Reporters

### MarkdownReporter

```typescript
class MarkdownReporter {
  generate(result: DiffResult): string
  writeToFile(result: DiffResult, filename: string): void
}
```

### HTMLReporter

```typescript
class HTMLReporter {
  generate(result: DiffResult): string
  writeToFile(result: DiffResult, filename: string): void
}
```

### JSONReporter

```typescript
class JSONReporter {
  generate(result: DiffResult): string
  writeToFile(result: DiffResult, filename: string): void
}
```

### CIReporter

```typescript
class CIReporter {
  generateGitHubActions(result: DiffResult): string
  generateGitLabCI(result: DiffResult): string
}
```

## Types

### Contract

```typescript
interface Contract {
  format: 'openapi' | 'graphql' | 'jsonschema';
  version: string;
  content: any;
  metadata?: Record<string, any>;
}
```

### Change

```typescript
interface Change {
  type: 'added' | 'removed' | 'modified';
  path: string;
  description: string;
  oldValue?: any;
  newValue?: any;
  breaking: boolean;
  severity: 'error' | 'warning' | 'info';
  rule?: string;
}
```

### DiffResult

```typescript
interface DiffResult {
  changes: Change[];
  summary: {
    total: number;
    breaking: number;
    added: number;
    removed: number;
    modified: number;
  };
}
```

### Rule

```typescript
interface Rule {
  name: string;
  description: string;
  severity: 'error' | 'warning' | 'info';
  check: (change: Change) => boolean;
}
```

### Config

```typescript
interface Config {
  rules: Record<string, 'error' | 'warning' | 'info'>;
  ignore: string[];
  plugins: string[];
  output?: {
    format: 'json' | 'markdown' | 'html';
    file?: string;
  };
}
```
