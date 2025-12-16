import {
  PaymentValidationError,
  PaymentLimitError,
  RefundError,
} from './errors';

export interface PaymentDetails {
  amount: number;
  currency: string;
  cardNumber: string;
  expiryDate: string;
}

export interface PaymentResult {
  transactionId: string;
  status: 'success' | 'failed';
  amount: number;
}

const PAYMENT_LIMIT = 10000;

export async function validateCard(cardNumber: string): Promise<boolean> {
  if (cardNumber.length !== 16) {
    throw new PaymentValidationError('Invalid card number: must be 16 digits', 'cardNumber');
  }
  return true;
}

export async function processPayment(details: PaymentDetails): Promise<PaymentResult> {
  if (details.amount <= 0) {
    throw new PaymentValidationError('Invalid amount: must be greater than zero', 'amount');
  }
  if (details.amount > PAYMENT_LIMIT) {
    throw new PaymentLimitError(
      `Amount exceeds limit of ${PAYMENT_LIMIT}`,
      PAYMENT_LIMIT,
      details.amount
    );
  }
  // Simulate processing
  return { transactionId: 'txn-123', status: 'success', amount: details.amount };
}

export async function refundPayment(transactionId: string, amount: number): Promise<PaymentResult> {
  if (!transactionId) {
    throw new RefundError('Transaction ID required for refund');
  }
  if (amount <= 0) {
    throw new PaymentValidationError('Refund amount must be greater than zero', 'amount');
  }
  return { transactionId, status: 'success', amount: -amount };
}
