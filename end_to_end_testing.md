# End-to-End Testing Steps

This document outlines the step-by-step verification script for testing the **Online Food Order Processing System** flow from client checkout to final status updates.

---

## 🛠️ Prerequisites & Setup
1. **Infrastructure**: Start Docker containers via `docker-compose up -d` (exposes MySQL on `3306` and ActiveMQ on `61616` / `8161`).
2. **Microservices**: Launch all four Spring Boot backend services (`order-service`, `payment-service`, `kitchen-service`, `delivery-service`).
3. **Frontend**: Start the Vite React app (`npm run dev` in `frontend/` directory).
4. **Tooling**: Ensure you have **Postman** (collection imported) or a **Web Browser** ready.

---

## 📋 Scenario Testing Script

### Step 1: Place Order
* **Action**:
  * Option A: Use the React UI Form at `http://localhost:5173`. Fill in:
    * **Customer Name**: `Alice`
    * **Food Item**: `Burger`
    * **Amount**: `15.00`
    * Click **Place Order**.
  * Option B: Invoke Postman request **`Create Order`** (or execute cURL):
    ```bash
    curl -X POST http://localhost:8081/api/orders \
      -H "Content-Type: application/json" \
      -d '{"customerName": "Alice", "item": "Burger", "amount": 15.00}'
    ```
* **Verification**:
  * Response returns HTTP status `201 Created` with payload: `{"orderId": X}` (e.g., `{"orderId": 1}`).
  * Check database `order_db` orders table:
    ```sql
    SELECT * FROM orders WHERE id = 1;
    ```
    * *Expected Status*: `PLACED`.

---

### Step 2: Verify ActiveMQ Message
* **Action**:
  1. Open a browser and navigate to the ActiveMQ Web Console: `http://localhost:8161/admin/` (Credentials: `admin`/`admin`).
  2. Click on the **Queues** tab.
* **Verification**:
  * Locate queue `order.created`.
  * *Expected Result*: The queue shows **1 Messages Enqueued** and **1 Messages Dequeued** (indicating the event was successfully published by the service and immediately consumed by the JMS listener).

---

### Step 3: Verify Camunda Workflow Starts
* **Action**:
  1. Open the Order Service terminal output logs.
  2. Navigate to Camunda Cockpit at `http://localhost:8081/camunda/app/cockpit/` (Credentials: `admin`/`password`).
* **Verification**:
  * In the Order Service logs, locate:
    ```
    INFO Received OrderCreatedEvent from ActiveMQ for Order ID: 1
    INFO Successfully started Camunda process instance ID: <uuid> for Order ID: 1
    ```
  * In Camunda Cockpit, verify that a new instance of the process `order-process` has been launched.

---

### Step 4: Verify Payment
* **Action**:
  1. Open the Payment Service console output logs.
  2. Check database `payment_db` payments table:
    ```sql
    SELECT * FROM payments WHERE order_id = 1;
    ```
* **Verification**:
  * Payment Service logs will output one of two random scenarios (80% Success / 20% Fail):
    * **Scenario A (Success)**:
      * Console logs: `[PaymentService] Order #1 - Payment SUCCESS`
      * Database: Payment record exists with status `SUCCESS`.
      * Camunda context: Process variable `paymentSuccess` is set to `true` and workflow advances to Kitchen Service.
    * **Scenario B (Fail)**:
      * Console logs: `[PaymentService] Order #1 - Payment FAILED`
      * Database: Payment record exists with status `FAILED`.
      * Camunda context: Process variable `paymentSuccess` is set to `false`. Workflow branches to `Cancel Order` task.

---

### Step 5: Verify Kitchen Ticket (Conditional on Payment Success)
* **Action**:
  * Monitor the Kitchen Service console output logs.
  * Check database `kitchen_db` kitchen_tickets table:
    ```sql
    SELECT * FROM kitchen_tickets WHERE order_id = 1;
    ```
* **Verification**:
  * If payment succeeded, the Order Service delegate launches a REST invocation:
    * Kitchen logs show ticket created in `PREPARING` status.
  * After a 3-second preparation delay, check:
    * Kitchen logs show: `[KitchenService] Order #1 - Food READY`.
    * Database status for ticket: `READY`.

---

### Step 6: Verify Delivery Assignment (Conditional on Kitchen Ready)
* **Action**:
  * Monitor the Delivery Service console output logs.
  * Check database `delivery_db` deliveries table:
    ```sql
    SELECT * FROM deliveries WHERE order_id = 1;
    ```
* **Verification**:
  * Once the kitchen task completes, the Order Service delegate calls the Delivery Service REST API:
    * Delivery logs show courier assigned and status `ASSIGNED`.
  * After a 3-second transit simulation delay, verify:
    * Delivery logs show: `[DeliveryService] Order #1 - DELIVERED`.
    * Database status for delivery: `DELIVERED`.

---

### Step 7: Verify Final Order Database Status
* **Action**:
  * Check database `order_db` orders table:
    ```sql
    SELECT * FROM orders WHERE id = 1;
    ```
  * Monitor Order Service console logs.
* **Verification**:
  * **Success Route**:
    * Order Service logs: `[OrderService] Order #1 status updated to DELIVERED`.
    * Database: order record status is updated to `DELIVERED`.
  * **Failure Route**:
    * Order Service logs: `[OrderService] Order #1 status updated to CANCELLED`.
    * Database: order record status is updated to `CANCELLED`.

---

### Step 8: Verify React Dashboard Updates
* **Action**:
  * Open the React frontend browser window (`http://localhost:5173`).
* **Verification**:
  * Check the **Live Orders Dashboard** table.
  * *Expected Result*: Within 2 seconds of each backend state change, the order status column updates in real-time, showing the correct Tailwind badge (`PLACED` -> `PAYMENT_SUCCESS`/`PAYMENT_FAILED` -> `KITCHEN_PREPARING` -> `DELIVERED`/`CANCELLED`) without manual page refreshing.
