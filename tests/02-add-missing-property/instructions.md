# Task: Fix Data Validation Errors

## Context
Our data layer is failing validation. The TypeScript compiler is reporting that several data objects don't conform to their expected interfaces.

After a recent schema update, we added `role` and `createdAt` fields to the `User` interface, and `category` and `inStock` fields to the `Product` interface. However, not all existing data records were updated with these new required properties.

## Requirements
- Update all data objects in `src/data.ts` to include the required properties
- Use sensible default values where appropriate:
  - For missing user roles, use `"viewer"` as the default
  - For missing dates, use a reasonable default like `new Date("2024-01-01")`
  - For missing product categories, infer from the product name or use a generic category
  - For missing stock status, default to `true`
- Maintain consistency with existing data patterns

## Acceptance Criteria
- TypeScript compilation passes with no errors
- All `User` objects have: `id`, `name`, `email`, `role`, `createdAt`
- All `Product` objects have: `id`, `name`, `price`, `category`, `inStock`
