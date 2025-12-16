# Task: Update Date Formatter API

## Context
We're standardizing our date handling across the codebase. The `formatDate` and `formatDateWithTime` functions currently accept date strings, but we want them to accept `Date` objects for better type safety and consistency with the rest of our codebase.

## Requirements
- Update `formatDate` to accept a `Date` object instead of a string
- Update `formatDateWithTime` to accept a `Date` object instead of a string
- Update all call sites to pass `Date` objects
- Ensure the output format remains the same

## Acceptance Criteria
- TypeScript compilation passes with no errors
- All date formatting works correctly
- No changes to the output format of the formatted dates
