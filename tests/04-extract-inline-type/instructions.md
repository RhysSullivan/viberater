# Task: Improve Type Organization

## Context
Our API module has grown organically and now has a lot of duplicated inline type definitions. This makes the code harder to maintain and increases the risk of inconsistencies when we need to update the shape of our data.

## Requirements
- Extract repeated inline type definitions into named type aliases
- Place type aliases at the top of the file (after any imports)
- Update all functions to use the new type aliases
- Ensure no functionality changes
- Export the type aliases so they can be used by other modules

## Acceptance Criteria
- TypeScript compilation passes
- No inline object types in function signatures
- Type aliases are reused where appropriate
- All existing function exports continue to work
