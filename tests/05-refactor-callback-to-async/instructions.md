# Task: Modernize Async Code

## Context

Our codebase has legacy callback-based async code that's become difficult to read and maintain. The deeply nested callbacks (sometimes called "callback hell") make error handling inconsistent and the code flow hard to follow.

We need to modernize this code to use async/await, which will improve readability, make error handling more straightforward, and align with modern JavaScript/TypeScript best practices.

## Files to Update

1. `src/database.ts` - Core database operations using callbacks
2. `src/userService.ts` - User management service with nested callbacks  
3. `src/orderService.ts` - Order management service with nested callbacks

## Requirements

### Database Module (`database.ts`)
- Convert all callback-based functions to return Promises
- Remove the `Callback<T>` type definition as it's no longer needed
- Each function should be marked as `async` and return `Promise<T>`
- Preserve the setTimeout simulation (wrap in Promise)

### Service Modules (`userService.ts`, `orderService.ts`)
- Convert all service functions to use async/await
- Replace nested callback patterns with sequential await calls
- Replace callback-based error handling (`if (err) return callback(err)`) with thrown errors
- Remove `ServiceCallback<T>` type definitions
- Update function signatures to return `Promise<T>` instead of accepting callbacks

## Acceptance Criteria

- [ ] TypeScript compilation passes with no errors
- [ ] All async operations use async/await syntax
- [ ] No callback parameters in any function signatures
- [ ] No `Callback` or `ServiceCallback` type definitions remain
- [ ] Error handling is preserved (errors should be thrown, not passed to callbacks)
- [ ] The same functionality is maintained (same data returned, same validations performed)

## Example Transformation

Before (callback style):
```typescript
function getData(id: string, callback: (err: Error | null, data?: Data) => void): void {
  fetchFromDb(id, (err, result) => {
    if (err) return callback(err);
    processData(result, (err, processed) => {
      if (err) return callback(err);
      callback(null, processed);
    });
  });
}
```

After (async/await style):
```typescript
async function getData(id: string): Promise<Data> {
  const result = await fetchFromDb(id);
  const processed = await processData(result);
  return processed;
}
```
