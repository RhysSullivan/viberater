import { users, products } from "./src/data";
import type { User, Product } from "./src/types";

function validateUser(user: User, index: number): string[] {
  const errors: string[] = [];
  const requiredFields: (keyof User)[] = [
    "id",
    "name",
    "email",
    "role",
    "createdAt",
  ];

  for (const field of requiredFields) {
    if (user[field] === undefined || user[field] === null) {
      errors.push(`User[${index}] missing required field: ${field}`);
    }
  }

  if (user.role && !["admin", "editor", "viewer"].includes(user.role)) {
    errors.push(`User[${index}] has invalid role: ${user.role}`);
  }

  if (user.createdAt && !(user.createdAt instanceof Date)) {
    errors.push(`User[${index}] createdAt must be a Date instance`);
  }

  return errors;
}

function validateProduct(product: Product, index: number): string[] {
  const errors: string[] = [];
  const requiredFields: (keyof Product)[] = [
    "id",
    "name",
    "price",
    "category",
    "inStock",
  ];

  for (const field of requiredFields) {
    if (product[field] === undefined || product[field] === null) {
      errors.push(`Product[${index}] missing required field: ${field}`);
    }
  }

  if (typeof product.inStock !== "boolean") {
    errors.push(`Product[${index}] inStock must be a boolean`);
  }

  if (typeof product.price !== "number" || product.price < 0) {
    errors.push(`Product[${index}] price must be a non-negative number`);
  }

  return errors;
}

function main() {
  const allErrors: string[] = [];

  // Validate users
  users.forEach((user, index) => {
    allErrors.push(...validateUser(user, index));
  });

  // Validate products
  products.forEach((product, index) => {
    allErrors.push(...validateProduct(product, index));
  });

  if (allErrors.length > 0) {
    console.error("Validation failed:");
    allErrors.forEach((error) => console.error(`  - ${error}`));
    process.exit(1);
  }

  console.log("Validation passed!");
  console.log(`  - ${users.length} users validated`);
  console.log(`  - ${products.length} products validated`);
  process.exit(0);
}

main();
