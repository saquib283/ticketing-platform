# EventFlow - Full-Stack Dynamic Ticketing Platform

This repository contains the code for EventFlow, a full-stack event ticketing platform featuring a dynamic pricing engine. Ticket prices automatically adjust based on time until the event, booking velocity, and remaining inventory.

## Project Overview 

* **Problem:** Event ticket pricing is often static, leading to lost revenue potential or unsold inventory.
* **Solution:** EventFlow implements a dynamic pricing algorithm that reacts to market conditions in real-time.
* **Core Features:**
    * Dynamic Pricing Engine (Time, Demand, Inventory rules)
    * Concurrency Control to prevent overselling
    * REST API for events and bookings
    * Modern frontend using Next.js App Router

## Technical Stack 

* **Monorepo:** Turborepo
* **Frontend:** Next.js 15 (App Router) with TypeScript & Tailwind CSS
* **Backend:** Express.js with TypeScript
* **Database:** PostgreSQL
* **ORM:** Drizzle ORM
* **Language:** TypeScript (Strict Mode)

## Prerequisites 

* Node.js (v18.x or later recommended)
* pnpm (v8.x or later recommended)
* PostgreSQL Database (Running locally or accessible via URL)
* *(Optional)* Docker & Docker Compose

## Installation & Setup 

1.  **Clone the repository:**
    ```bash
    git clone <your-repo-url>
    cd <repo-name>
    ```

2.  **Install dependencies:**
    ```bash
    pnpm install
    ```

3.  **Configure Environment Variables:**
    * Navigate to the backend package (e.g., `apps/api`).
    * Copy `.env.example` to `.env`.
    * Fill in your `DATABASE_URL` and any other required variables (like pricing rule weights).
    * *(If applicable)* Repeat for other packages (`apps/web`, `packages/database`).

4.  **Set up the Database:**
    * Ensure your PostgreSQL server is running.
    * Run Drizzle migrations (from the `packages/database` directory):
        ```bash
        # Ensure you are in packages/database
        pnpm db:generate # Generate migration files based on schema changes
        pnpm db:push     # Apply migrations to the database
        ```

5.  **Seed the Database:**
    * Run the seed script (adjust command based on your setup, e.g., run from root or specific package):
        ```bash
        # Example: Run seed script from database package
        cd packages/database
        pnpm db:seed
        # Or from the root using Turborepo filter:
        # pnpm --filter database db:seed
        ```
    * *(Alternatively, if you have a seeding API endpoint)*:
        ```bash
        curl -X POST http://localhost:<api-port>/seed
        ```

## Running the Application 

* **Development Mode (All packages):**
    ```bash
    pnpm dev
    ```
    This command uses Turborepo to start the frontend (`apps/web`) and backend (`apps/api`) concurrently.
    * Frontend typically available at `http://localhost:3000`
    * Backend API typically available at `http://localhost:3001` (or your configured port)

* **Build for Production:**
    ```bash
    pnpm build
    ```

* **Run Production Build:**
    * Start the backend: `cd apps/api && pnpm start`
    * Start the frontend: `cd apps/web && pnpm start`

## Running Tests 

* **Run all tests (Unit, Integration, Concurrency):**
    ```bash
    pnpm test
    ```
    This command will use Turborepo to run test scripts in all relevant packages.

* **Run tests for a specific package:**
    ```bash
    # Example: Run tests only for the backend API
    pnpm --filter api test
    ```

* **Check Test Coverage (if configured):**
    ```bash
    pnpm test:coverage
    ```

## Environment Variables 

* **`apps/api/.env`:**
    * `DATABASE_URL`: PostgreSQL connection string (e.g., `postgresql://user:password@host:port/database`)
    * `PORT`: Port for the backend API (e.g., `3001`)
    * `RULE_WEIGHT_TIME`: Weight for the Time-Based rule (e.g., `0.4`)
    * `RULE_WEIGHT_DEMAND`: Weight for the Demand-Based rule (e.g., `0.3`)
    * `RULE_WEIGHT_INVENTORY`: Weight for the Inventory-Based rule (e.g., `0.3`)
    * *(Add any other API-specific variables)*

* **`apps/web/.env.local`:**
    * `NEXT_PUBLIC_API_URL`: Base URL of your backend API (e.g., `http://localhost:3001`)
    * *(Add any other frontend-specific variables)*

* **`packages/database/.env`:**
    * `DATABASE_URL`: Required for Drizzle Kit commands (migrations, seeding).

*(Make sure to update the example values and add any specific variables you introduced)*