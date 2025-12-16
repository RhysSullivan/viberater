import { EmailService } from '../services/emailService';

interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  items: string[];
  total: number;
}

export async function handleOrderConfirmation(
  emailService: EmailService,
  order: Order,
  templates: { orderConfirmation: string }
) {
  if (!emailService.validateEmail(order.customerEmail)) {
    throw new Error('Invalid customer email');
  }
  const to = emailService.formatAddress(order.customerName, order.customerEmail);
  await emailService.sendTemplate(
    to,
    `Order Confirmation #${order.id}`,
    templates.orderConfirmation,
    {
      name: order.customerName,
      orderId: order.id,
      total: order.total.toString(),
    }
  );
}

export async function handleOrderShipped(
  emailService: EmailService,
  order: Order,
  trackingNumber: string
) {
  if (!emailService.validateEmail(order.customerEmail)) {
    throw new Error('Invalid customer email');
  }
  await emailService.sendTemplate(
    order.customerEmail,
    `Your Order #${order.id} Has Shipped!`,
    'shipping-notification',
    {
      name: order.customerName,
      orderId: order.id,
      tracking: trackingNumber,
    }
  );
}

export async function notifyAdmins(
  emailService: EmailService,
  adminEmails: string[],
  message: string
) {
  const validEmails = adminEmails.filter(email => emailService.validateEmail(email));
  if (validEmails.length === 0) {
    throw new Error('No valid admin emails');
  }
  await emailService.sendBulk(validEmails, 'Admin Notification', message);
}
