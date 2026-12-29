# Coffee Shop POS API

Ruby on Rails API backend for the Vite coffee shop POS frontend. The API is namespaced under `/api/v1` and uses SQLite for local development.

## Requirements

- Ruby 3.2 or newer
- Bundler

## Setup

```sh
cd backend
bundle install
bin/rails db:prepare
bin/rails db:seed
bin/rails server -p 3000
```

The frontend runs at `http://localhost:5173` by default. Set `FRONTEND_ORIGIN` if it runs at another origin. CORS is limited to that origin.

Start the frontend from the `frontend/` directory with `npm install && npm run dev`. The POS and admin panel use `http://localhost:3000` by default; set `VITE_API_URL` in the frontend environment to change the API origin. Open `/admin` to manage the catalog and orders.

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/v1/products?page=1&per_page=10` | List active products (maximum 100 per page) |
| GET | `/api/v1/products?category=Coffee&page=1&per_page=10` | Filter products by category |
| GET | `/api/v1/products?search=latte` | Search product or category names |
| GET | `/api/v1/products/:id` | Get one product |
| POST | `/api/v1/products` | Create a product |
| PATCH | `/api/v1/products/:id` | Update a product |
| DELETE | `/api/v1/products/:id` | Archive a product |
| GET | `/api/v1/categories` | List categories (`id` and `name`) |
| GET | `/api/v1/categories/:id` | Get one category |
| POST | `/api/v1/categories` | Create a category (`{"category":{"name":"Seasonal"}}`) |
| PATCH | `/api/v1/categories/:id` | Rename a category |
| DELETE | `/api/v1/categories/:id` | Delete a category with no products |
| GET | `/api/v1/orders` | List orders, newest first |
| GET | `/api/v1/orders/:id` | Get an order and its item snapshots |
| POST | `/api/v1/orders` | Create a completed order |
| PATCH | `/api/v1/orders/:id` | Change an order status (admin cancellation) |

Create orders by sending product IDs and quantities. Prices and totals are recalculated on the server. Tax is currently 10%, matching the frontend.

```sh
curl -X POST http://localhost:3000/api/v1/orders \
  -H 'Content-Type: application/json' \
  -d '{"items":[{"product_id":"1","quantity":2},{"product_id":"7","quantity":1}]}'
```

Product list responses contain a `products` array and `pagination` metadata (`page`, `per_page`, `total_count`, and `total_pages`). The response to order creation contains `id`, `status`, `subtotal`, `tax`, `total`, `created_at`, and an `items` array. Invalid quantities or inactive/missing products return a JSON error response.

## Seed catalog

`bin/rails db:seed` creates or updates the 19 products shown in the existing frontend catalog and creates their categories. Product and category IDs are database generated; clients should use the IDs returned by the API. The product response keeps `category` as a string name for compatibility with the current frontend.
