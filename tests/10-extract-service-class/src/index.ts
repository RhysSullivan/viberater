import { handleUserRegistration, handlePasswordReset } from './handlers/userHandler';
import { handleOrderConfirmation, handleOrderShipped, notifyAdmins } from './handlers/orderHandler';

async function main() {
  // User registration flow
  await handleUserRegistration({
    name: 'John Doe',
    email: 'john@example.com',
  });

  // Password reset flow
  await handlePasswordReset('john@example.com');

  // Order confirmation flow
  await handleOrderConfirmation({
    id: 'ORD-123',
    customerName: 'John Doe',
    customerEmail: 'john@example.com',
    items: ['Widget', 'Gadget'],
    total: 99.99,
  });

  // Order shipped flow
  await handleOrderShipped(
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
    ['admin1@example.com', 'admin2@example.com'],
    'New order received!'
  );
}

main().catch(console.error);
