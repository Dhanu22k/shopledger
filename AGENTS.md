# Repository Guidelines

## Project Structure & Modules

ShopLedger is a small Express application. `server.js` wires middleware, API routers, and printable invoice pages. `routes/` contains Express endpoints; `lib/` holds business rules for pricing, tax, inventory, orders, coupons, ledgers, reports, invoices, dates, and JSON storage. The browser UI lives in `public/` (`index.html`, `css/`, and `js/`). Runtime records are in `data/db.json`; `docs/architecture.svg` documents the design. There is currently no test directory.

## Run and Test

- `npm install` installs the dependencies declared in `package.json`.
- `npm start` runs the app at `http://localhost:3000` (or the `PORT` environment variable).
- `npm test` is a placeholder that exits with an error; no test framework or build step is configured.

For changes, manually exercise the relevant API route and UI flow locally. Do not describe `npm test` as passing until a real test suite is added.

## Code Style & Naming

Follow the existing CommonJS JavaScript style: two-space indentation, single-quoted strings, semicolons, and `var` declarations. Use lower camelCase for variables and functions, and descriptive lowercase filenames such as `inventory.js`. Keep HTTP handling in `routes/` and reusable business logic in `lib/`. There is no configured formatter or linter; match surrounding code.

## Data and Configuration

`lib/store.js` reads and rewrites the shared JSON file at `data/db.json`. Treat that file as application data: avoid resetting or reformatting it during unrelated work. Server settings are in `config.js`; the port can be overridden with `PORT`. Keep credentials and deployment-specific secrets out of source control, and do not add real customer data to examples.

## Commits and Pull Requests

Git metadata is not present in this checkout, so existing commit conventions cannot be confirmed. Use a short imperative subject (for example, `Fix invoice tax rounding`). A pull request should explain the behavior change, list the main files or routes affected, describe manual verification, link any related issue, and include a screenshot for visible UI changes.
