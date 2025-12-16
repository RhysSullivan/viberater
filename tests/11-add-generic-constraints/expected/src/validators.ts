// Generic validation with proper type constraints
export function validateRequired<T extends object>(
  obj: T,
  fields: (keyof T)[]
): string[] {
  const errors: string[] = [];
  for (const field of fields) {
    const value = obj[field];
    if (value === undefined || value === null || value === '') {
      errors.push(`${String(field)} is required`);
    }
  }
  return errors;
}

export function validateType<T>(
  value: T,
  expectedType: 'string' | 'number' | 'boolean' | 'object' | 'undefined'
): boolean {
  return typeof value === expectedType;
}

export function validateEnum<T>(value: T, allowedValues: readonly T[]): boolean {
  return allowedValues.includes(value);
}

// Validation rule types
export interface ValidationRule {
  required?: boolean;
  type?: 'string' | 'number' | 'boolean' | 'object';
}

export type ValidationRules<T> = {
  [K in keyof T]?: ValidationRule;
};

export function createValidator<T extends object>(
  rules: ValidationRules<T>
): (obj: T) => string[] {
  return (obj: T) => {
    const errors: string[] = [];
    for (const [field, rule] of Object.entries(rules) as [keyof T, ValidationRule][]) {
      if (!rule) continue;
      
      const value = obj[field];
      if (rule.required && (value === undefined || value === null || value === '')) {
        errors.push(`${String(field)} is required`);
      }
      if (rule.type && value !== undefined && typeof value !== rule.type) {
        errors.push(`${String(field)} must be of type ${rule.type}`);
      }
    }
    return errors;
  };
}
