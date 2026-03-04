# Supplier Price Lists – MVP

Internal web tool for managing supplier price lists and streamlining customer estimates.

## Features

- **10 demo suppliers** with products, options (size, material/finish), and company-specific discount formulas
- **Pricing logic**: Net Cost (discounts → EUR→USD → 20% tariff) and Retail (50% markup)
- **Privacy switch**: Toggle between customer-facing Retail Price and internal Net Cost
- **Estimate profiles**: Create profiles (e.g. "Boris"), add favorites, generate summary reports
- **CSV import**: Import pricing data from CSV (see `sample-import.csv` for format)

## Quick Start

Open `index.html` in a browser. No build step required.

## CSV Import Format

| Column   | Description                    |
|----------|--------------------------------|
| Company  | Supplier/company name           |
| Product/Item | Product name or item number |
| Price    | Base price (EUR)                |
| Size     | Optional size option           |
| Finish   | Optional material/finish       |

## Future Integration

Planned: link to existing order system for one-click invoice/order basket generation.
