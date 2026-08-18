# ✦ Lumina Market

A full-stack e-commerce marketplace with a soft pastel, glassmorphism UI.

- **Backend:** Java 17 · Spring Boot 3.3 microservices · REST APIs · JWT auth
- **Frontend:** React 18 · Vite · Tailwind CSS · Framer Motion · Stripe Elements
- **Database:** MySQL 8 (one schema per service) - H2 fallback profile for machines without MySQL
- **Payments:** Stripe PaymentIntents (test mode) with an optional mock mode for demos

## Architecture

```
                    ┌────────────────────┐
   React (5173) ───►│  API Gateway 8080  │  JWT validation · CORS · routing
                    └───┬──────┬──────┬──┘
                        │      │      │   X-User-Id / X-User-Role headers
              ┌─────────▼─┐ ┌──▼───────┐ ┌─▼─────────┐
              │ user-svc  │ │ product  │ │ order-svc │
              │   8081    │ │ svc 8082 │ │   8083    │──► Stripe API
              └─────┬─────┘ └────┬─────┘ └─────┬─────┘
                    │            │  ▲          │  /internal/** calls
                 user_db    product_db└─────────┘  (X-Internal-Token)
                                        order_db
```

- The **gateway** validates JWTs once and forwards trusted `X-User-*` headers; client-supplied copies are stripped.
- The **order service** never trusts client prices - it revalidates carts against the product service and snapshots name/price into order items.
- `/internal/**` endpoints are not routed by the gateway and require a shared service token.

## Roles

| Role | Abilities |
|---|---|
| **Buyer** | Self-registers · browses/searches · cart · Stripe checkout · order tracking |
| **Shop owner** | Registers → **pending until admin approves** · creates one shop · product CRUD · fulfils orders (PAID → SHIPPED → DELIVERED) |
| **Admin** | Approves/rejects shop owners · enables/disables users · suspends shops · hides products · sees all orders + marketplace stats |

## Demo accounts (seeded on first run)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@marketplace.com` | `Admin@123` |
| Shop owner | `owner@aurora.com` | `Owner@123` |
| Shop owner | `owner@nimbus.com` | `Owner@123` |
| Buyer | `buyer@demo.com` | `Buyer@123` |

## Running with MySQL (recommended, needs Docker)

```
cp .env.example .env          # then edit secrets
docker compose up -d           # MySQL 8.4 with user_db / product_db / order_db
```

Then start each service (4 terminals) and the frontend:

```
cd user-service    && mvn spring-boot:run
cd product-service && mvn spring-boot:run
cd order-service   && mvn spring-boot:run
cd api-gateway     && mvn spring-boot:run
cd frontend        && npm install && npm run dev
```

Open http://localhost:5173.

> On Windows use `mvnw.cmd`/`mvn` from a JDK 17 environment. If port 3306 is
> taken, change the mapping in `docker-compose.yml` to `3307:3306` and set
> `DB_PORT=3307` in `.env`.

## Running without MySQL/Docker (H2 "local" profile)

Each service ships an `application-local.yml` that uses a file-based **H2
database in MySQL compatibility mode** - same code, same JPA mappings, zero
install. This is how the app runs on locked-down machines:

```
java -jar user-service/target/user-service-1.0.0.jar    --spring.profiles.active=local
java -jar product-service/target/product-service-1.0.0.jar --spring.profiles.active=local
java -jar order-service/target/order-service-1.0.0.jar  --spring.profiles.active=local   # add PAYMENTS_MODE=mock for demo payments
java -jar api-gateway/target/api-gateway-1.0.0.jar
```

Or simply run the provided script:

```
powershell -ExecutionPolicy Bypass -File .\start-all.ps1
```

## Stripe (test mode)

1. Create a free account and grab **test keys** at https://dashboard.stripe.com/test/apikeys
2. Backend: set `STRIPE_SECRET_KEY=sk_test_...` (`.env` or environment) for the order service.
3. Frontend: copy `frontend/.env.example` → `frontend/.env`, set `VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...`.
4. Pay with test card **4242 4242 4242 4242**, any future expiry, any CVC/ZIP.
   Use **4000 0000 0000 0002** to test a declined card (order stays PENDING).

No Stripe keys? Set `PAYMENTS_MODE=mock` on the order service - checkout then
uses a clearly-labelled simulated payment (dev/demo only). The confirm endpoint
still runs the same server-side verification path.

## Ports

| Component | Port |
|---|---|
| React dev server | 5173 |
| API Gateway | 8080 |
| user-service | 8081 |
| product-service | 8082 |
| order-service | 8083 |
| MySQL | 3306 |

## End-to-end smoke test

1. Sign in as **admin** → dashboard shows stats.
2. Register a new **shop owner** → login is blocked with "awaiting approval" → admin approves under *Approvals* → owner signs in, creates a shop, adds a product (paste any Unsplash image URL).
3. Register a **buyer** → search/filter the catalogue → product page → add to bag → checkout → pay (Stripe test card or mock) → order shows **PAID**, stock decremented.
4. Shop owner marks the order **SHIPPED** then **DELIVERED** → buyer's timeline animates forward.
5. Admin suspends a shop → its products disappear from the public store instantly.
