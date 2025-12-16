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

// These functions can throw but don't have proper error handling
export async function validateCard(cardNumber: string): Promise<boolean> {
  if (cardNumber.length !== 16) {
    throw new Error('Invalid card number');  // Should be typed error
  }
  return true;
}

export async function processPayment(details: PaymentDetails): Promise<PaymentResult> {
  if (details.amount <= 0) {
    throw new Error('Invalid amount');  // Should be typed error
  }
  if (details.amount > 10000) {
    throw new Error('Amount exceeds limit');  // Should be typed error
  }
  // Simulate processing
  return { transactionId: 'txn-123', status: 'success', amount: details.amount };
}

export async function refundPayment(transactionId: string, amount: number): Promise<PaymentResult> {
  if (!transactionId) {
    throw new Error('Transaction ID required');  // Should be typed error
  }
  return { transactionId, status: 'success', amount: -amount };
}
