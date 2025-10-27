# EventFlow - Design Document

This document outlines the design choices, architecture, and solutions implemented in the EventFlow dynamic ticketing platform.

## 1. Dynamic Pricing Algorithm Implementation 

The core of the platform is the dynamic pricing engine. The goal was to create a deterministic, testable, and configurable system.

* **Formula:** The final price is calculated using the formula:
    `currentPrice = basePrice * (1 + sum_of_weighted_adjustments)`
    The `currentPrice` is constrained by the event's `floorPrice` and `ceilingPrice`.

* **Rules:**
    1.  **Time-Based Rule:** Calculates an adjustment percentage based on how close the event date is. The thresholds (e.g., 30+ days, 7 days, 1 day) and corresponding percentage increases (e.g., 0%, +20%, +50%) are implemented in the backend logic. (*Consider specifying if these are hardcoded or configurable*).
    2.  **Demand-Based Rule:** Calculates an adjustment based on recent booking velocity. This involves querying the `bookings` table for recent entries (e.g., within the last hour). If the count exceeds a threshold (e.g., 10 bookings), a configured percentage increase (e.g., +15%) is applied. (*Consider mentioning potential caching with Redis here if implemented*).
    3.  **Inventory-Based Rule:** Calculates an adjustment based on the percentage of tickets remaining (`(totalTickets - bookedTickets) / totalTickets`). When remaining inventory drops below a threshold (e.g., 20%), a configured percentage increase (e.g., +25%) is applied.

* **Weighting:** Each rule's calculated adjustment percentage is multiplied by a configurable weight (set via environment variables `RULE_WEIGHT_TIME`, `RULE_WEIGHT_DEMAND`, `RULE_WEIGHT_INVENTORY`). The sum of these weighted adjustments is used in the final price formula. This allows for prioritizing certain factors (e.g., making inventory scarcity have a larger impact).

* **Implementation:** The pricing calculation logic resides primarily within the backend service (e.g., `PricingService` in NestJS). This service takes an `Event` object as input and returns the calculated `currentPrice` along with a breakdown of adjustments applied by each rule. This function is designed to be pure and easily unit-testable. The calculated `currentPrice` is updated and stored in the `events` table periodically or on demand (*Specify update frequency/trigger*).

## 2. Concurrency Control Solution 

Preventing overselling during simultaneous booking requests was a critical requirement.

* **Problem:** If two users try to book the last ticket simultaneously, a simple "check-then-book" sequence can fail, leading to overselling.
* **Solution:** Database-level transaction handling with pessimistic locking.
* **Mechanism:**
    1.  **Start Transaction:** When a booking request (`POST /bookings`) is received, the backend initiates a database transaction.
    2.  **Select For Update:** Before checking availability, the specific event row is selected using `SELECT ... FOR UPDATE` (or the Drizzle ORM equivalent). This places a row-level lock on the event record, preventing other transactions from modifying or locking the same row until the current transaction completes (commits or rolls back).
    3.  **Check Availability:** Inside the transaction, the `ticketsBooked` count is read from the locked row. Availability (`totalTickets - ticketsBooked`) is compared against the requested `quantity`.
    4.  **Update or Rollback:**
        * If tickets are available, the `bookings` table is updated with the new booking, and the `events` table's `ticketsBooked` count is incremented. The transaction is then committed.
        * If tickets are *not* available, the transaction is rolled back, ensuring no changes are made. A specific error (e.g., 409 Conflict or 400 Bad Request) is returned to the user.
    5.  **Lock Release:** The row lock is automatically released upon `COMMIT` or `ROLLBACK`.

* **Database Choice:** PostgreSQL natively supports `SELECT FOR UPDATE`, making it suitable for this locking strategy. Drizzle ORM provides abstractions to work with transactions effectively.
* **Testing:** A dedicated integration test simulates two concurrent requests attempting to book the last ticket for an event, asserting that only one succeeds and the other receives the expected error, proving the lock prevents overselling.

## 3. Monorepo Architecture (Turborepo) 

Turborepo was used to manage the project as a monorepo, offering several benefits:

* **Code Sharing:** Common code like type definitions (`packages/types`), database schema/client (`packages/database`), and utility functions can be shared between the frontend (`apps/web`) and backend (`apps/api`).
* **Simplified Dependency Management:** `pnpm workspaces` manages dependencies across the monorepo.
* **Faster Builds & Tasks:** Turborepo's caching (`build`, `test`, `lint` tasks) significantly speeds up development and CI/CD pipelines.
* **Consistent Tooling:** ESLint, Prettier, and TypeScript configurations can be defined at the root and extended by individual packages for consistency.
* **Structure:**
    * `apps/web`: Next.js frontend application.
    * `apps/api`: NestJS/Express backend application.
    * `packages/database`: Drizzle ORM schema, client, migrations, and seeding logic.
    * `packages/ui`: *(Optional)* Shared React components (if needed beyond basic types).
    * `packages/types`: Shared TypeScript interfaces and types.

## 4. Trade-offs and Future Improvements 

* **Trade-offs:**
    * **Mock Data:** The current frontend relies heavily on mock data and simulated API calls. Integrating the real backend will require replacing these mocks.
    * **Simple Auth:** No real authentication is implemented; user identification relies solely on an email provided during booking. This is insecure for a production system.
    * **Polling:** Real-time price updates use basic polling (`setInterval`). WebSockets could offer a more efficient real-time experience but add complexity.
    * **Pricing Update Frequency:** The mechanism for *updating* the `currentPrice` in the database isn't fully specified (e.g., cron job, triggered on booking). A background job might be needed for time-based updates. (*Refine this based on actual implementation*).
* **Future Improvements:**
    * **Real Authentication:** Implement a proper authentication system (e.g., JWT, OAuth).
    * **Payment Gateway Integration:** Integrate Stripe or another payment provider.
    * **WebSockets:** Replace polling with WebSockets for instant price updates.
    * **Caching:** Implement Redis caching for frequently accessed data (event lists, booking velocity checks) to improve API performance.
    * **Admin Interface:** Add a simple interface for managing events.
    * **More Sophisticated Pricing Rules:** Allow rules to be configured via an admin UI instead of just environment variables.
    * **Observability:** Add logging, monitoring, and tracing.