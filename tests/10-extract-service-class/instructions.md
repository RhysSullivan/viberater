# Task: Extract Email Service

## Context
Our email functionality is scattered across utility files and used directly by handlers. This makes it hard to test, configure, and maintain. We want to consolidate this into a proper EmailService class.

## Requirements
- Create an EmailService class that encapsulates all email functionality
- Use dependency injection for configuration
- Update handlers to receive and use the EmailService instance
- Remove or simplify the utils/emailHelpers.ts file
- Keep template helpers separate (they're not email-specific)

## Expected EmailService Interface
```typescript
class EmailService {
  constructor(config: SmtpConfig)
  send(to: string, subject: string, body: string): Promise<boolean>
  sendBulk(recipients: string[], subject: string, body: string): Promise<number>
  sendTemplate(to: string, subject: string, template: string, data: Record<string, string>): Promise<boolean>
  validateEmail(email: string): boolean
  formatAddress(name: string, email: string): string
}
```

## Acceptance Criteria
- TypeScript compilation passes
- Email functionality consolidated into EmailService
- Handlers use dependency injection (receive EmailService as parameter)
- No direct config imports in handlers
