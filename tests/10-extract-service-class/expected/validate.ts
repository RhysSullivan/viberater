import { EmailService } from './expected/src/services/emailService';
import {
  handleUserRegistration,
  handlePasswordReset,
} from './expected/src/handlers/userHandler';
import {
  handleOrderConfirmation,
  handleOrderShipped,
  notifyAdmins,
} from './expected/src/handlers/orderHandler';
import { config } from './expected/src/config';

interface ValidationResult {
  passed: boolean;
  message: string;
}

const results: ValidationResult[] = [];

function assert(condition: boolean, message: string): void {
  results.push({ passed: condition, message });
}

async function runValidation(): Promise<void> {
  console.log('Validating EmailService extraction...\n');

  // Test 1: EmailService class exists and has correct constructor
  const emailService = new EmailService(config.smtp);
  assert(
    emailService instanceof EmailService,
    'EmailService class can be instantiated with SmtpConfig'
  );

  // Test 2: EmailService has all required methods
  assert(typeof emailService.send === 'function', 'EmailService has send method');
  assert(typeof emailService.sendBulk === 'function', 'EmailService has sendBulk method');
  assert(
    typeof emailService.sendTemplate === 'function',
    'EmailService has sendTemplate method'
  );
  assert(
    typeof emailService.validateEmail === 'function',
    'EmailService has validateEmail method'
  );
  assert(
    typeof emailService.formatAddress === 'function',
    'EmailService has formatAddress method'
  );

  // Test 3: Email validation works
  assert(
    emailService.validateEmail('test@example.com') === true,
    'validateEmail accepts valid email'
  );
  assert(
    emailService.validateEmail('invalid-email') === false,
    'validateEmail rejects invalid email'
  );

  // Test 4: Format address works
  assert(
    emailService.formatAddress('John Doe', 'john@example.com') ===
      'John Doe <john@example.com>',
    'formatAddress formats correctly'
  );

  // Test 5: send returns Promise<boolean>
  const sendResult = await emailService.send('to@example.com', 'Subject', 'Body');
  assert(sendResult === true, 'send returns Promise<boolean>');

  // Test 6: sendBulk returns Promise<number>
  const bulkResult = await emailService.sendBulk(
    ['a@example.com', 'b@example.com'],
    'Subject',
    'Body'
  );
  assert(bulkResult === 2, 'sendBulk returns count of recipients');

  // Test 7: sendTemplate works
  const templateResult = await emailService.sendTemplate(
    'to@example.com',
    'Subject',
    'template-name',
    { key: 'value' }
  );
  assert(templateResult === true, 'sendTemplate returns Promise<boolean>');

  // Test 8: Handlers use dependency injection (receive EmailService as parameter)
  try {
    await handleUserRegistration(
      emailService,
      { name: 'Test User', email: 'test@example.com' },
      config.templates
    );
    assert(true, 'handleUserRegistration accepts EmailService as first parameter');
  } catch {
    assert(false, 'handleUserRegistration accepts EmailService as first parameter');
  }

  // Test 9: handlePasswordReset uses dependency injection
  try {
    await handlePasswordReset(emailService, 'test@example.com', config.templates);
    assert(true, 'handlePasswordReset accepts EmailService as first parameter');
  } catch {
    assert(false, 'handlePasswordReset accepts EmailService as first parameter');
  }

  // Test 10: handleOrderConfirmation uses dependency injection
  try {
    await handleOrderConfirmation(
      emailService,
      {
        id: 'ORD-1',
        customerName: 'Test',
        customerEmail: 'test@example.com',
        items: ['item'],
        total: 10,
      },
      config.templates
    );
    assert(true, 'handleOrderConfirmation accepts EmailService as first parameter');
  } catch {
    assert(false, 'handleOrderConfirmation accepts EmailService as first parameter');
  }

  // Test 11: handleOrderShipped uses dependency injection
  try {
    await handleOrderShipped(
      emailService,
      {
        id: 'ORD-1',
        customerName: 'Test',
        customerEmail: 'test@example.com',
        items: ['item'],
        total: 10,
      },
      'TRACK-123'
    );
    assert(true, 'handleOrderShipped accepts EmailService as first parameter');
  } catch {
    assert(false, 'handleOrderShipped accepts EmailService as first parameter');
  }

  // Test 12: notifyAdmins uses dependency injection
  try {
    await notifyAdmins(emailService, ['admin@example.com'], 'Test message');
    assert(true, 'notifyAdmins accepts EmailService as first parameter');
  } catch {
    assert(false, 'notifyAdmins accepts EmailService as first parameter');
  }

  // Test 13: Invalid email throws error in handlers
  try {
    await handleUserRegistration(
      emailService,
      { name: 'Test', email: 'invalid' },
      config.templates
    );
    assert(false, 'handleUserRegistration throws on invalid email');
  } catch (e) {
    assert(
      e instanceof Error && e.message === 'Invalid email',
      'handleUserRegistration throws on invalid email'
    );
  }

  // Test 14: notifyAdmins throws when no valid emails
  try {
    await notifyAdmins(emailService, ['invalid', 'also-invalid'], 'Test');
    assert(false, 'notifyAdmins throws when no valid emails provided');
  } catch (e) {
    assert(
      e instanceof Error && e.message === 'No valid admin emails',
      'notifyAdmins throws when no valid emails provided'
    );
  }

  // Print results
  console.log('\n--- Validation Results ---\n');
  let passCount = 0;
  let failCount = 0;

  for (const result of results) {
    const status = result.passed ? 'PASS' : 'FAIL';
    const icon = result.passed ? '✓' : '✗';
    console.log(`${icon} [${status}] ${result.message}`);
    if (result.passed) {
      passCount++;
    } else {
      failCount++;
    }
  }

  console.log(`\n--- Summary ---`);
  console.log(`Passed: ${passCount}/${results.length}`);
  console.log(`Failed: ${failCount}/${results.length}`);

  if (failCount > 0) {
    process.exit(1);
  }
}

runValidation().catch(console.error);
