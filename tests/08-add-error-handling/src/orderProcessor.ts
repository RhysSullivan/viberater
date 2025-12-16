import { processPayment, validateCard, refundPayment, PaymentDetails } from './paymentService';

export interface Order {
  id: string;
  items: { name: string; price: number }[];
  payment: PaymentDetails;
}

export async function processOrder(order: Order): Promise<{ orderId: string; transactionId: string }> {
  // No error handling!
  await validateCard(order.payment.cardNumber);
  const total = order.items.reduce((sum, item) => sum + item.price, 0);
  const result = await processPayment({ ...order.payment, amount: total });
  return { orderId: order.id, transactionId: result.transactionId };
}

export async function cancelOrder(_orderId: string, transactionId: string, amount: number): Promise<boolean> {
  // No error handling!
  await refundPayment(transactionId, amount);
  return true;
}
