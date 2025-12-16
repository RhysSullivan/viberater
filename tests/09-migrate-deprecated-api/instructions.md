# Task: Migrate to New EventEmitter API

## Context
Our EventEmitter library has been updated with a new API. The old methods (on, off, emit, once) are deprecated and will be removed in the next major version. We need to migrate all code to use the new API.

## New API Mapping
- `on(event, handler)` -> `subscribe(event, handler)` (returns unsubscribe function)
- `off(event, handler)` -> `unsubscribe(event, handler)`
- `emit(event, data)` -> `dispatch(event, data)`
- `once(event, handler)` -> `subscribeOnce(event, handler)` (returns unsubscribe function)

## Requirements
- Update all services to use the new API
- Take advantage of the returned unsubscribe functions where appropriate
- Remove manual handler tracking where unsubscribe functions can be used instead
- Do NOT modify the eventEmitter.ts library file

## Acceptance Criteria
- TypeScript compilation passes
- No usages of deprecated on/off/emit/once methods in service files
- All event handling continues to work correctly
