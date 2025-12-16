# Task: Fix Build Error in Calculator Module

## Context

The calculator module is used throughout our e-commerce platform for price calculations including discounts and taxes. The build pipeline is currently failing due to a TypeScript type error.

## Background

The module provides functions for:
- Calculating discounts on prices
- Adding tax to prices  
- Computing final prices after discount and tax
- Summing multiple calculation results

Each calculation returns a `CalculationResult` object containing both the numeric value and a formatted currency string.

## Requirements

- Fix the type error(s) in the calculator module
- Ensure the calculation logic flows correctly between functions
- The module should compile with `tsc --noEmit`

## Acceptance Criteria

- TypeScript compilation passes with no errors
- All existing functionality is preserved
- The `calculateFinalPrice` function correctly chains discount and tax calculations
