# Task: Consolidate Type Definitions

## Context

Our codebase has grown organically and now has duplicate type definitions across multiple files. This makes maintenance difficult and increases the risk of inconsistencies.

## Requirements

- Identify duplicate or near-duplicate type definitions
- Create shared types in types.ts
- Update all files to import and use the shared types
- Handle minor variations (optional fields, naming differences) appropriately

## Acceptance Criteria

- TypeScript compilation passes
- No duplicate type definitions across files
- All modules use shared types from types.ts
- Functionality is preserved
