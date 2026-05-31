# Getting Started with API Contract Studio

## Installation

```bash
npm install -g api-contract-studio
```

## Basic Usage

### Compare Two API Versions

```bash
api-contract diff old-api.yaml new-api.yaml
```

### Detect Breaking Changes

```bash
api-contract breaking old-api.yaml new-api.yaml --fail-on-breaking
```

### Generate Mock Server

```bash
api-contract mock api-spec.yaml --port 3000
```

## Configuration

Create `api-contract.config.json`:

```json
{
  "rules": {
    "endpoint-removed": "error",
    "field-type-changed": "error"
  },
  "ignore": ["/internal/*"]
}
```

## CI/CD Integration

### GitHub Actions

```yaml
- name: Check API Contract
  run: |
    npm install -g api-contract-studio
    api-contract breaking main-spec.yaml pr-spec.yaml --fail-on-breaking
```

### GitLab CI

```yaml
api-contract:
  script:
    - npm install -g api-contract-studio
    - api-contract breaking $OLD_SPEC $NEW_SPEC --fail-on-breaking
```

## Next Steps

- Read the [full documentation](https://api-contract-studio.dev)
- Check out [examples](./examples)
- Join our [Discord community](https://discord.gg/api-contract-studio)
