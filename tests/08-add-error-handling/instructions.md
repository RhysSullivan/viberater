# Task: Add Error Handling to Payment System

## Context
Our payment processing system throws generic errors that are hard to handle. We need proper typed errors and error handling throughout the payment flow.

## Requirements
- Create specific error types for different failure cases (ValidationError, PaymentError, etc.)
- Update paymentService to throw typed errors
- Add try/catch handling in orderProcessor with appropriate error recovery/re-throwing
- Ensure errors can be properly caught and typed by callers

## Acceptance Criteria
- TypeScript compilation passes
- All functions that can fail have proper error handling
- Callers can catch and distinguish between error types
- No generic Error throws remain
