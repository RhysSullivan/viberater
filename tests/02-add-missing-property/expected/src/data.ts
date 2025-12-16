import type { User, Product } from "./types";

// User data - migrated from legacy system
// TODO: Some records are missing fields after the schema update
export const users: User[] = [
  {
    id: "usr_001",
    name: "Alice Johnson",
    email: "alice@example.com",
    role: "admin",
    createdAt: new Date("2023-01-15"),
  },
  {
    id: "usr_002",
    name: "Bob Smith",
    email: "bob@example.com",
    role: "viewer",
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "usr_003",
    name: "Carol Williams",
    email: "carol@example.com",
    role: "editor",
    createdAt: new Date("2024-01-01"),
  },
];

// Product catalog - some items weren't fully updated
export const products: Product[] = [
  {
    id: "prod_001",
    name: "Wireless Keyboard",
    price: 79.99,
    category: "Electronics",
    inStock: true,
  },
  {
    id: "prod_002",
    name: "USB-C Hub",
    price: 45.0,
    category: "Accessories",
    inStock: true,
  },
  {
    id: "prod_003",
    name: "Monitor Stand",
    price: 129.99,
    category: "Furniture",
    inStock: true,
  },
];
