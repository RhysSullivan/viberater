// Needs generic constraints
export function validateRequired(obj: any, fields: string[]): string[] {
  const errors: string[] = [];
  for (const field of fields) {
    if (obj[field] === undefined || obj[field] === null || obj[field] === '') {
      errors.push(`${field} is required`);
    }
  }
  return errors;
}

export function validateType(value: any, expectedType: string): boolean {
  return typeof value === expectedType;
}

export function validateEnum(value: any, allowedValues: any[]): boolean {
  return allowedValues.includes(value);
}

export function createValidator(rules: any): (obj: any) => string[] {
  return (obj: any) => {
    const errors: string[] = [];
    for (const [field, rule] of Object.entries(rules)) {
      const fieldRule = rule as { required?: boolean; type?: string };
      if (fieldRule.required && !obj[field]) {
        errors.push(`${field} is required`);
      }
      if (fieldRule.type && typeof obj[field] !== fieldRule.type) {
        errors.push(`${field} must be of type ${fieldRule.type}`);
      }
    }
    return errors;
  };
}
