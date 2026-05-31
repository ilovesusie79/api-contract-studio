# Contributing to API Contract Studio

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## Development Setup

1. Fork the repository
2. Clone your fork: `git clone https://github.com/YOUR_USERNAME/api-contract-studio.git`
3. Install dependencies: `npm install`
4. Create a branch: `git checkout -b feature/your-feature-name`

## Building

```bash
npm run build
```

## Testing

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific test file
npm test -- tests/differ.test.ts
```

## Code Style

We use ESLint and TypeScript strict mode. Run linting before committing:

```bash
npm run lint
```

## Commit Messages

Follow conventional commits format:

- `feat: add new feature`
- `fix: bug fix`
- `docs: documentation changes`
- `test: add or update tests`
- `refactor: code refactoring`
- `chore: maintenance tasks`

## Pull Request Process

1. Update tests for your changes
2. Ensure all tests pass
3. Update documentation if needed
4. Create a pull request with a clear description
5. Link any related issues

## Adding New Parsers

To add support for a new API format:

1. Create parser in `src/parsers/your-format-parser.ts`
2. Implement the `Parser` interface
3. Add tests in `tests/parsers.test.ts`
4. Update README with format support

## Adding New Plugins

To create a new plugin:

1. Create plugin in `src/plugins/your-plugin.ts`
2. Implement the `Plugin` interface
3. Add tests
4. Document usage in README

## Questions?

Open an issue for questions or discussions.
