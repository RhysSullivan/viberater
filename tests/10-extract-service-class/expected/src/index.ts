import { config } from './config';
import { EmailService } from './services/emailService';
import { handleUserRegistration, handlePasswordReset } from './handlers/userHandler';
import {
  handleOrderConfirmation,
  handleOrderShipped,
  notifyAdmins,
} from './handlers/orderHandler';

async function main() {
  // Create email service with injected configuration
  const emailService = new EmailService(config.smtp);

  // User registration flow
  await handleUserRegistration(emailService, {
    name: 'John Doe',
    email: 'john@example.com',
  }, config.templates);

  // Password reset flow
  await handlePasswordReset(emailService, 'john@example.com', config.templates);

  // Order confirmation flow
  await handleOrderConfirmation(
    emailService,
    {
      id: 'ORD-123',
      customerName: 'John Doe',
      customerEmail: 'john@example.com',
      items: ['Widget', 'Gadget'],
      total: 99.99,
    },
    config.templates
  );

  // Order shipped flow
  await handleOrderShipped(
    emailService,
    {
      id: 'ORD-123',
      customerName: 'John Doe',
      customerEmail: 'john@example.com',
      items: ['Widget', 'Gadget'],
      total: 99.99,
    },
    'TRACK-456'
  );

  // Admin notification
  await notifyAdmins(
    emailService,
    ['admin1@example.com', 'admin2@example.com'],
    'New order received!'
  );
}

main().catch(console.error);
