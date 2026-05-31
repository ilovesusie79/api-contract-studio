# Breaking Change Rules

API Contract Studio detects 50+ types of breaking changes.

## Endpoint Rules

### endpoint-removed
**Severity:** Error  
**Description:** An endpoint was removed from the API.

### method-changed
**Severity:** Error  
**Description:** HTTP method for an endpoint was changed.

## Parameter Rules

### required-param-added
**Severity:** Error  
**Description:** A new required parameter was added.

### param-now-required
**Severity:** Error  
**Description:** An optional parameter became required.

### param-removed
**Severity:** Error/Warning  
**Description:** A parameter was removed (error if required, warning if optional).

### param-type-changed
**Severity:** Error  
**Description:** Parameter type was changed.

## Response Rules

### response-field-removed
**Severity:** Error  
**Description:** A field was removed from the response.

### response-type-changed
**Severity:** Error  
**Description:** Response field type was changed.

### status-code-removed
**Severity:** Warning  
**Description:** A status code was removed.

## Schema Rules

### schema-removed
**Severity:** Error  
**Description:** A schema definition was removed.

### property-removed
**Severity:** Error  
**Description:** A property was removed from a schema.

### type-changed
**Severity:** Error  
**Description:** Property type was changed.

### required-field-added
**Severity:** Error  
**Description:** A new required field was added to a schema.

## Custom Rules

You can add custom rules via plugins:

```javascript
module.exports = {
  name: 'custom-rules',
  rules: [
    {
      name: 'require-versioned-paths',
      severity: 'error',
      check: (change) => {
        return change.path.includes('/v');
      }
    }
  ]
};
```
