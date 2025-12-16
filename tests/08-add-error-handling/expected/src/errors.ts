export class AppError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'AppError';
  }
}

export class PaymentValidationError extends AppError {
  constructor(message: string, public field: string) {
    super(message, 'PAYMENT_VALIDATION_ERROR');
    this.name = 'PaymentValidationError';
  }
}

export class PaymentLimitError extends AppError {
  constructor(message: string, public limit: number, public attempted: number) {
    super(message, 'PAYMENT_LIMIT_ERROR');
    this.name = 'PaymentLimitError';
  }
}

export class PaymentProcessingError extends AppError {
  constructor(message: string, public transactionId?: string) {
    super(message, 'PAYMENT_PROCESSING_ERROR');
    this.name = 'PaymentProcessingError';
  }
}

export class RefundError extends AppError {
  constructor(message: string, public transactionId?: string) {
    super(message, 'REFUND_ERROR');
    this.name = 'RefundError';
  }
}

export class OrderProcessingError extends AppError {
  constructor(message: string, public orderId: string, public cause?: Error) {
    super(message, 'ORDER_PROCESSING_ERROR');
    this.name = 'OrderProcessingError';
  }
}
