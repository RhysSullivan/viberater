import { processPayment, validateCard, refundPayment, PaymentDetails } from './paymentService';
import {
  OrderProcessingError,
  PaymentValidationError,
  PaymentLimitError,
  RefundError,
} from './errors';

export interface Order {
  id: string;
  items: { name: string; price: number }[];
  payment: PaymentDetails;
}

export interface OrderResult {
  orderId: string;
  transactionId: string;
}

export async function processOrder(order: Order): Promise<OrderResult> {
  try {
    await validateCard(order.payment.cardNumber);
  } catch (error) {
    if (error instanceof PaymentValidationError) {
      throw new OrderProcessingError(
        `Order ${order.id} failed: invalid card - ${error.message}`,
        order.id,
        error
      );
    }
    throw error;
  }

  const total = order.items.reduce((sum, item) => sum + item.price, 0);

  try {
    const result = await processPayment({ ...order.payment, amount: total });
    return { orderId: order.id, transactionId: result.transactionId };
  } catch (error) {
    if (error instanceof PaymentValidationError) {
      throw new OrderProcessingError(
        `Order ${order.id} failed: payment validation - ${error.message}`,
        order.id,
        error
      );
    }
    if (error instanceof PaymentLimitError) {
      throw new OrderProcessingError(
        `Order ${order.id} failed: amount ${error.attempted} exceeds limit ${error.limit}`,
        order.id,
        error
      );
    }
    throw error;
  }
}

export async function cancelOrder(orderId: string, transactionId: string, amount: number): Promise<boolean> {
  try {
    await refundPayment(transactionId, amount);
    return true;
  } catch (error) {
    if (error instanceof RefundError) {
      throw new OrderProcessingError(
        `Failed to cancel order ${orderId}: ${error.message}`,
        orderId,
        error
      );
    }
    if (error instanceof PaymentValidationError) {
      throw new OrderProcessingError(
        `Failed to cancel order ${orderId}: invalid refund amount`,
        orderId,
        error
      );
    }
    throw error;
  }
}
