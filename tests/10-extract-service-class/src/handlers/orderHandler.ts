import { sendEmail, sendBulkEmail, validateEmail, formatEmailAddress } from '../utils/emailHelpers';
import { renderTemplate } from '../utils/templateHelpers';
import { config } from '../config';

interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  items: string[];
  total: number;
}

export async function handleOrderConfirmation(order: Order) {
  if (!validateEmail(order.customerEmail)) {
    throw new Error('Invalid customer email');
  }
  const body = renderTemplate(config.templates.orderConfirmation, {
    name: order.customerName,
    orderId: order.id,
    total: order.total.toString(),
  });
  const to = formatEmailAddress(order.customerName, order.customerEmail);
  await sendEmail(to, `Order Confirmation #${order.id}`, body);
}

export async function handleOrderShipped(order: Order, trackingNumber: string) {
  if (!validateEmail(order.customerEmail)) {
    throw new Error('Invalid customer email');
  }
  const body = renderTemplate('shipping-notification', {
    name: order.customerName,
    orderId: order.id,
    tracking: trackingNumber,
  });
  await sendEmail(order.customerEmail, `Your Order #${order.id} Has Shipped!`, body);
}

export async function notifyAdmins(adminEmails: string[], message: string) {
  const validEmails = adminEmails.filter(email => validateEmail(email));
  if (validEmails.length === 0) {
    throw new Error('No valid admin emails');
  }
  await sendBulkEmail(validEmails, 'Admin Notification', message);
}
