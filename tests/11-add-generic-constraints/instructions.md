# Task: Add Type Safety with Generics

## Context
Our utility modules use `any` types extensively, which defeats TypeScript's type checking. We need to add proper generic type parameters to improve type safety.

## Requirements
- Add generic type parameters to Repository class
  - Should constrain to types extending Entity
  - create() input should omit id/createdAt/updatedAt
  - All methods should return properly typed results
  
- Add generics to transformer functions
  - pick() should return a type with only the picked keys
  - omit() should return a type without the omitted keys
  - groupBy() should be properly typed
  - mapArray() should properly type input and output
  
- Add generics to validator functions
  - validateRequired() should constrain fields to keys of the object
  - validateEnum() should be properly typed
  - createValidator() should be properly typed

## Files to Modify
- `src/repository.ts` - Add generic type parameter constrained to Entity
- `src/transformers.ts` - Add generic type parameters for type-safe transformations
- `src/validators.ts` - Add generic type parameters for type-safe validation
- `src/usage.ts` - Update to use generics (should get proper type inference)

## Acceptance Criteria
- TypeScript compilation passes with strict mode
- No `any` types in function signatures (implementation details may use `any` internally if needed)
- usage.ts gets proper type inference
- Type errors caught at compile time (e.g., picking non-existent keys)
