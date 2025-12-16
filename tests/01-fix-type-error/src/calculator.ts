/**
 * Calculator module for financial calculations
 * Handles currency formatting and percentage calculations
 */

interface CalculationResult {
  value: number;
  formatted: string;
}

/**
 * Formats a number as currency
 */
function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

/**
 * Calculates the percentage of a value
 */
function calculatePercentage(value: number, percentage: number): number {
  return value * (percentage / 100);
}

/**
 * Applies a discount to a price and returns the discounted amount
 */
function applyDiscount(price: number, discountPercent: number): CalculationResult {
  const discount = calculatePercentage(price, discountPercent);
  const finalPrice = price - discount;
  
  return {
    value: finalPrice,
    formatted: formatCurrency(finalPrice),
  };
}

/**
 * Calculates tax on a price
 */
function calculateTax(price: number, taxRate: number): CalculationResult {
  const tax = calculatePercentage(price, taxRate);
  const totalWithTax = price + tax;
  
  return {
    value: totalWithTax,
    formatted: formatCurrency(totalWithTax),
  };
}

/**
 * Calculates the final price after discount and tax
 * First applies discount, then adds tax to the discounted price
 */
export function calculateFinalPrice(
  basePrice: number,
  discountPercent: number,
  taxRate: number
): CalculationResult {
  // Apply discount first
  const afterDiscount = applyDiscount(basePrice, discountPercent);
  
  // Then calculate tax on the discounted price
  const finalResult = calculateTax(afterDiscount.formatted, taxRate);
  
  return finalResult;
}

/**
 * Calculates the total for multiple items with quantity
 */
export function calculateItemTotal(
  unitPrice: number,
  quantity: number,
  discountPercent: number = 0
): CalculationResult {
  const subtotal = unitPrice * quantity;
  
  if (discountPercent > 0) {
    return applyDiscount(subtotal, discountPercent);
  }
  
  return {
    value: subtotal,
    formatted: formatCurrency(subtotal),
  };
}

/**
 * Sums up multiple calculation results
 */
export function sumResults(results: CalculationResult[]): CalculationResult {
  const total = results.reduce((sum, result) => sum + result.value, 0);
  
  return {
    value: total,
    formatted: formatCurrency(total),
  };
}
