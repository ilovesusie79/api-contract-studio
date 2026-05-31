export type SchemaFormat = 'openapi' | 'graphql' | 'jsonschema';
export type ChangeType = 'added' | 'removed' | 'modified';
export type Severity = 'error' | 'warning' | 'info';

export interface Contract {
  format: SchemaFormat;
  version: string;
  content: any;
  metadata?: Record<string, any>;
}

export interface Endpoint {
  path: string;
  method: string;
  summary?: string;
  parameters?: Parameter[];
  requestBody?: RequestBody;
  responses?: Record<string, Response>;
  security?: SecurityRequirement[];
}

export interface Parameter {
  name: string;
  in: 'path' | 'query' | 'header' | 'cookie';
  required: boolean;
  schema: Schema;
  description?: string;
}

export interface RequestBody {
  required: boolean;
  content: Record<string, MediaType>;
}

export interface Response {
  description: string;
  content?: Record<string, MediaType>;
  headers?: Record<string, Header>;
}

export interface MediaType {
  schema: Schema;
  examples?: Record<string, any>;
}

export interface Schema {
  type?: string;
  format?: string;
  properties?: Record<string, Schema>;
  required?: string[];
  items?: Schema;
  enum?: any[];
  nullable?: boolean;
}

export interface Header {
  schema: Schema;
  required?: boolean;
}

export interface SecurityRequirement {
  [name: string]: string[];
}

export interface Change {
  type: ChangeType;
  path: string;
  description: string;
  oldValue?: any;
  newValue?: any;
  breaking: boolean;
  severity: Severity;
  rule?: string;
}

export interface DiffResult {
  changes: Change[];
  summary: {
    total: number;
    breaking: number;
    added: number;
    removed: number;
    modified: number;
  };
}

export interface Rule {
  name: string;
  description: string;
  severity: Severity;
  check: (change: Change) => boolean;
}

export interface Config {
  rules: Record<string, Severity>;
  ignore: string[];
  plugins: string[];
  output?: {
    format: 'json' | 'markdown' | 'html';
    file?: string;
  };
}
