# buyKaro 🛒

A full-stack e-commerce web application built to understand backend architecture — authentication, sessions, middleware, and REST API design — from the ground up.

🔗 **Live Demo:** https://buykaro-rfew.onrender.com/ (free tier — first load may take ~30s to spin up)

## Features

- User signup, login, and logout with session-based authentication
- Password hashing with bcrypt (no plaintext storage)
- Protected routes via custom auth middleware
- Product browsing with category filters, sorting, and search
- Pagination for product listings
- Shopping cart — add, update, remove items
- Order placement and order history
- Admin role and `/admin` panel to add, edit, and delete catalog products
- AI shopping assistant chatbot (`/api/chat`) powered by OpenRouter with deterministic fallback search
- Responsive design with dark mode

## Tech Stack

- **Backend:** Node.js, Express.js
- **Auth:** express-session, bcrypt
- **Frontend:** Vanilla JavaScript, HTML, CSS
- **Deployment:** Render (CI/CD from GitHub)
- **Environment config:** dotenv

## Current Limitations

- Data is currently stored in-memory (resets on server restart) — MongoDB integration is planned for persistent storage
- Frontend is vanilla JS — a React rewrite is planned next

## API Routes

**Auth**
- `POST /auth/signup` — create a new user account
- `POST /auth/login` — authenticate and start a session
- `POST /auth/logout` — end the current session

**Products**
- `GET /products` — list all products (supports filtering, sorting, pagination)
- `GET /products/:id` — get a single product

**Cart**
- `GET /cart` — view current user's cart
- `POST /cart` — add item to cart
- `PUT /cart/:id` — update item quantity
- `DELETE /cart/:id` — remove item from cart

**Orders**
- `POST /orders` — place an order from current cart
- `GET /orders` — view order history

**Admin** *(requires logged-in user with `role: "admin"`)*
- `GET /api/admin/products` — list all products
- `POST /api/admin/products` — create a new product
- `PUT /api/admin/products/:id` — update product details, price, stock, or image URL
- `DELETE /api/admin/products/:id` — delete a product

**Chatbot**
- `POST /api/chat` — shopping assistant endpoint (`{ message, history }`) returning `{ ok, reply, products }`. Uses `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` from `.env` when configured, and falls back deterministically to matching in-memory products when missing or unavailable.

## Setup Locally

```bash
git clone https://github.com/itisansh/buyKaro.git
cd buyKaro
npm install
```

Create a `.env` file in the root with:
SESSION_SECRET=your_secret_here
PORT=3000


Run the server:
```bash
node server.js
```

Visit `http://localhost:3000`

## Roadmap

- [ ] MongoDB integration for persistent data
- [ ] React frontend
- [ ] Payment gateway integration
- [ ] Order tracking status

---

Built by [Ansh Kumar Vishwakarma](https://github.com/itisansh)

### Demo logins

Two demo accounts are seeded automatically on every server start (with bcrypt password hashes):

- **Admin:** username `admin` / password `password` (`role: "admin"`, access to `/admin`)
- **Normal user:** email `user@buykaro.demo` / password `user123` (`role: "user"`, shop/cart/orders only)

You can also sign up with a new unique email on `/signup`. Because all data is stored in memory, custom signup accounts, admin edits, carts, and orders reset when the server restarts, while the two seeded demo accounts return automatically.

> **Security note:** These demo credentials are for local/college demonstration only. Before any real deployment, replace the in-memory store with a database and remove or change both demo accounts.
