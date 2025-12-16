import { processOrder, cancelOrder, Order } from './expected/src/orderProcessor';
import {
  AppError,
  PaymentValidationError,
  PaymentLimitError,
  OrderProcessingError,
} from './expected/src/errors';
import { validateCard, processPayment, refundPayment } from './expected/src/paymentService';

async function testErrorTypes(): Promise<string[]> {
  const errors: string[] = [];

  // Test that error classes exist and extend properly
  const appError = new AppError('test', 'TEST');
  if (!(appError instanceof Error)) {
    errors.push('AppError should extend Error');
  }
  if (appError.code !== 'TEST') {
    errors.push('AppError should have code property');
  }

  // Test PaymentValidationError
  try {
    const validationError = new PaymentValidationError('test', 'field');
    if (!(validationError instanceof AppError)) {
      errors.push('PaymentValidationError should extend AppError');
    }
    if (validationError.field !== 'field') {
      errors.push('PaymentValidationError should have field property');
    }
  } catch {
    errors.push('PaymentValidationError class not found or malformed');
  }

  // Test PaymentLimitError
  try {
    const limitError = new PaymentLimitError('test', 10000, 15000);
    if (!(limitError instanceof AppError)) {
      errors.push('PaymentLimitError should extend AppError');
    }
    if (limitError.limit !== 10000 || limitError.attempted !== 15000) {
      errors.push('PaymentLimitError should have limit and attempted properties');
    }
  } catch {
    errors.push('PaymentLimitError class not found or malformed');
  }

  // Test OrderProcessingError
  try {
    const orderError = new OrderProcessingError('test', 'order-1');
    if (!(orderError instanceof AppError)) {
      errors.push('OrderProcessingError should extend AppError');
    }
    if (orderError.orderId !== 'order-1') {
      errors.push('OrderProcessingError should have orderId property');
    }
  } catch {
    errors.push('OrderProcessingError class not found or malformed');
  }

  return errors;
}

async function testPaymentServiceErrors(): Promise<string[]> {
  const errors: string[] = [];

  // Test validateCard throws PaymentValidationError
  try {
    await validateCard('123');
    errors.push('validateCard should throw for invalid card number');
  } catch (error) {
    if (!(error instanceof PaymentValidationError)) {
      errors.push('validateCard should throw PaymentValidationError, not generic Error');
    }
  }

  // Test processPayment throws PaymentValidationError for invalid amount
  try {
    await processPayment({
      amount: -10,
      currency: 'USD',
      cardNumber: '1234567890123456',
      expiryDate: '12/25',
    });
    errors.push('processPayment should throw for invalid amount');
  } catch (error) {
    if (!(error instanceof PaymentValidationError)) {
      errors.push('processPayment should throw PaymentValidationError for invalid amount');
    }
  }

  // Test processPayment throws PaymentLimitError for exceeding limit
  try {
    await processPayment({
      amount: 15000,
      currency: 'USD',
      cardNumber: '1234567890123456',
      expiryDate: '12/25',
    });
    errors.push('processPayment should throw for amount exceeding limit');
  } catch (error) {
    if (!(error instanceof PaymentLimitError)) {
      errors.push('processPayment should throw PaymentLimitError for exceeding limit');
    }
  }

  // Test refundPayment throws appropriate error
  try {
    await refundPayment('', 100);
    errors.push('refundPayment should throw for empty transaction ID');
  } catch (error) {
    if (!(error instanceof AppError)) {
      errors.push('refundPayment should throw a typed error (AppError or subclass)');
    }
  }

  return errors;
}

async function testOrderProcessorErrorHandling(): Promise<string[]> {
  const errors: string[] = [];

  const invalidCardOrder: Order = {
    id: 'order-1',
    items: [{ name: 'Item', price: 100 }],
    payment: {
      amount: 100,
      currency: 'USD',
      cardNumber: '123', // Invalid
      expiryDate: '12/25',
    },
  };

  // Test processOrder wraps card validation error
  try {
    await processOrder(invalidCardOrder);
    errors.push('processOrder should throw for invalid card');
  } catch (error) {
    if (!(error instanceof OrderProcessingError)) {
      errors.push('processOrder should throw OrderProcessingError for card validation failure');
    } else if (!error.cause || !(error.cause instanceof PaymentValidationError)) {
      errors.push('OrderProcessingError should include original PaymentValidationError as cause');
    }
  }

  const overLimitOrder: Order = {
    id: 'order-2',
    items: [{ name: 'Expensive Item', price: 15000 }],
    payment: {
      amount: 15000,
      currency: 'USD',
      cardNumber: '1234567890123456',
      expiryDate: '12/25',
    },
  };

  // Test processOrder handles payment limit error
  try {
    await processOrder(overLimitOrder);
    errors.push('processOrder should throw for over-limit order');
  } catch (error) {
    if (!(error instanceof OrderProcessingError)) {
      errors.push('processOrder should throw OrderProcessingError for payment limit exceeded');
    }
  }

  // Test cancelOrder error handling
  try {
    await cancelOrder('order-3', '', 100);
    errors.push('cancelOrder should throw for empty transaction ID');
  } catch (error) {
    if (!(error instanceof OrderProcessingError)) {
      errors.push('cancelOrder should throw OrderProcessingError for refund failure');
    }
  }

  return errors;
}

async function testSuccessfulOperations(): Promise<string[]> {
  const errors: string[] = [];

  // Test successful payment flow
  try {
    const valid = await validateCard('1234567890123456');
    if (valid !== true) {
      errors.push('validateCard should return true for valid card');
    }
  } catch {
    errors.push('validateCard should not throw for valid card');
  }

  try {
    const result = await processPayment({
      amount: 100,
      currency: 'USD',
      cardNumber: '1234567890123456',
      expiryDate: '12/25',
    });
    if (result.status !== 'success') {
      errors.push('processPayment should return success status');
    }
  } catch {
    errors.push('processPayment should not throw for valid payment');
  }

  // Test successful order
  const validOrder: Order = {
    id: 'order-valid',
    items: [{ name: 'Item', price: 50 }],
    payment: {
      amount: 50,
      currency: 'USD',
      cardNumber: '1234567890123456',
      expiryDate: '12/25',
    },
  };

  try {
    const result = await processOrder(validOrder);
    if (!result.orderId || !result.transactionId) {
      errors.push('processOrder should return orderId and transactionId');
    }
  } catch {
    errors.push('processOrder should not throw for valid order');
  }

  return errors;
}

async function main() {
  const allErrors: string[] = [];

  console.log('Testing error types...');
  allErrors.push(...(await testErrorTypes()));

  console.log('Testing payment service errors...');
  allErrors.push(...(await testPaymentServiceErrors()));

  console.log('Testing order processor error handling...');
  allErrors.push(...(await testOrderProcessorErrorHandling()));

  console.log('Testing successful operations...');
  allErrors.push(...(await testSuccessfulOperations()));

  if (allErrors.length > 0) {
    console.error('\nValidation failed:');
    allErrors.forEach((error) => console.error(`  - ${error}`));
    process.exit(1);
  }

  console.log('\nValidation passed!');
  console.log('  - Error types are properly defined and extend AppError');
  console.log('  - Payment service throws typed errors');
  console.log('  - Order processor handles errors with try/catch');
  console.log('  - Successful operations work correctly');
  process.exit(0);
}

main();
