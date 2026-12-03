# 03. PostgreSQL Database Schema — KitchenMind

All tables use UUID primary keys (`uuid_generate_v4()` / Python `uuid4`), explicit foreign keys, `created_at` / `updated_at` timestamps, `CHECK` constraints for non-negative quantities/prices, and composite indexes on `(branch_id, created_at)` / `(restaurant_id, branch_id)` for fast tenant-isolated queries.

---

## 1. Entity-Relationship Overview

```mermaid
erDiagram
    USERS ||--o{ USER_BRANCH_ROLES : "assigned"
    RESTAURANTS ||--|{ BRANCHES : "owns"
    BRANCHES ||--|{ KITCHENS : "has"
    BRANCHES ||--o{ USER_BRANCH_ROLES : "scopes"
    RESTAURANTS ||--|{ MENU_CATEGORIES : "defines"
    MENU_CATEGORIES ||--|{ MENU_ITEMS : "groups"
    MENU_ITEMS ||--|| RECIPES : "uses"
    RECIPES ||--|{ RECIPE_INGREDIENTS : "requires"
    INGREDIENTS ||--|{ RECIPE_INGREDIENTS : "used_in"
    BRANCHES ||--|{ INGREDIENT_BATCHES : "stores"
    INGREDIENTS ||--|{ INGREDIENT_BATCHES : "stocked_as"
    INGREDIENT_BATCHES ||--|{ INVENTORY_TRANSACTIONS : "tracks"
    BRANCHES ||--|{ CUSTOMER_ORDERS : "receives"
    CUSTOMER_ORDERS ||--|{ ORDER_ITEMS : "contains"
    MENU_ITEMS ||--|{ ORDER_ITEMS : "ordered_as"
    CUSTOMER_ORDERS ||--o{ KITCHEN_TASKS : "triggers"
    SUPPLIERS ||--|{ SUPPLIER_DELIVERIES : "fulfills"
    BRANCHES ||--|{ PURCHASE_REQUESTS : "requests"
    PURCHASE_REQUESTS ||--o| PURCHASE_ORDERS : "converts"
    PURCHASE_ORDERS ||--|{ PURCHASE_ORDER_ITEMS : "lines"
    BRANCHES ||--|{ WASTE_RECORDS : "logs_actual"
    BRANCHES ||--|{ FORECAST_RECORDS : "stores_predicted"
    ML_MODEL_VERSIONS ||--|{ PREDICTION_HISTORY : "produces"
```

---

## 2. Normalized Table Definitions

### 2.1 Identity & Access (`accounts`)
- **`roles`**: `id (PK)`, `code (UNIQUE: SUPER_ADMIN..ANALYST)`, `name`, `description`, `is_system`
- **`permissions`**: `id (PK)`, `code (UNIQUE)`, `module`, `description`
- **`role_permissions`**: `id (PK)`, `role_id (FK -> roles)`, `permission_id (FK -> permissions)`, `UNIQUE(role_id, permission_id)`
- **`users`**: `id (UUID PK)`, `email (UNIQUE, indexed)`, `password_hash`, `full_name`, `phone`, `role_id (FK -> roles)`, `default_restaurant_id (FK NULL)`, `default_branch_id (FK NULL)`, `is_active`, `is_staff`, `mfa_enabled`, `mfa_secret`, `last_login_at`, `created_at`, `updated_at`
- **`user_branch_access`**: `id (PK)`, `user_id (FK -> users)`, `restaurant_id (FK -> restaurants)`, `branch_id (FK -> branches NULL)`, `role_id (FK -> roles)`, `UNIQUE(user_id, restaurant_id, branch_id)`
- **`user_sessions`**: `id (UUID PK)`, `user_id (FK -> users)`, `refresh_jti (UNIQUE)`, `ip_address`, `user_agent`, `expires_at`, `revoked_at`, `created_at`
- **`login_activities`**: `id (UUID PK)`, `user_id (FK -> users NULL)`, `email_attempted`, `ip_address`, `user_agent`, `success (bool)`, `failure_reason`, `created_at`

### 2.2 Organization & Kitchens (`restaurants`, `branches`)
- **`restaurants`**: `id (UUID PK)`, `name`, `slug (UNIQUE)`, `legal_name`, `cuisine_type`, `currency (default USD)`, `timezone`, `owner_id (FK -> users)`, `is_active`, `settings_json (JSONB)`, `created_at`, `updated_at`
- **`branches`**: `id (UUID PK)`, `restaurant_id (FK -> restaurants)`, `code`, `name`, `address`, `city`, `country`, `phone`, `operating_hours_json (JSONB)`, `settings_json (JSONB)`, `is_active`, `UNIQUE(restaurant_id, code)`
- **`kitchens`**: `id (UUID PK)`, `branch_id (FK -> branches)`, `name`, `stations_json (JSONB: Grill, Prep, Fry, Pastry, Cold)`, `max_concurrent_orders`, `is_active`

### 2.3 Menu & Recipes (`menu`, `recipes`)
- **`menu_categories`**: `id (UUID PK)`, `restaurant_id (FK)`, `name`, `display_order`, `is_active`, `UNIQUE(restaurant_id, name)`
- **`menu_items`**: `id (UUID PK)`, `restaurant_id (FK)`, `branch_id (FK NULL for shared menu)`, `category_id (FK)`, `sku`, `name`, `description`, `selling_price (NUMERIC(10,2) >= 0)`, `prep_time_minutes (INT >= 0)`, `station_name`, `is_available`, `is_vegetarian`, `created_at`, `updated_at`
- **`recipes`**: `id (UUID PK)`, `menu_item_id (FK -> menu_items)`, `version (INT)`, `yield_servings (NUMERIC(8,2) > 0)`, `instructions`, `is_active`, `UNIQUE(menu_item_id, version)`
- **`recipe_ingredients`**: `id (UUID PK)`, `recipe_id (FK -> recipes)`, `ingredient_id (FK -> ingredients)`, `quantity (NUMERIC(12,4) > 0)`, `unit`, `waste_factor_pct (NUMERIC(5,2) DEFAULT 0)`, `is_optional`
- **`ingredient_substitutions`**: `id (UUID PK)`, `ingredient_id (FK)`, `substitute_ingredient_id (FK)`, `conversion_ratio (NUMERIC(10,4) > 0)`, `notes`, `CHECK(ingredient_id <> substitute_ingredient_id)`

### 2.4 Ingredients, Batches & Inventory (`ingredients`, `inventory`, `freshness`)
- **`ingredients`**: `id (UUID PK)`, `restaurant_id (FK)`, `sku`, `name`, `category`, `base_unit (g, ml, pcs)`, `min_stock_level (NUMERIC(12,3) >= 0)`, `max_stock_level (NUMERIC(12,3) >= 0)`, `reorder_point (NUMERIC(12,3) >= 0)`, `shelf_life_days (INT)`, `storage_type (AMBIENT, CHILLED, FROZEN)`, `standard_unit_cost (NUMERIC(12,4) >= 0)`, `UNIQUE(restaurant_id, sku)`
- **`ingredient_batches`**: `id (UUID PK)`, `branch_id (FK)`, `ingredient_id (FK)`, `batch_number`, `supplier_id (FK NULL)`, `received_quantity (NUMERIC(12,3) > 0)`, `remaining_quantity (NUMERIC(12,3) >= 0)`, `unit_cost (NUMERIC(12,4) >= 0)`, `received_at`, `expiry_date (DATE, indexed)`, `storage_temp_c (NUMERIC(5,2) NULL)`, `storage_humidity_pct (NUMERIC(5,2) NULL)`, `freshness_status (FRESH, USE_FIRST, AT_RISK, EXPIRED, SPOILED)`, `UNIQUE(branch_id, ingredient_id, batch_number)`
- **`inventory_transactions`**: `id (UUID PK)`, `branch_id (FK)`, `ingredient_id (FK)`, `batch_id (FK NULL)`, `txn_type (STOCK_IN, STOCK_OUT, ADJUSTMENT, WASTE, TRANSFER_IN, TRANSFER_OUT, PREP_CONSUMPTION)`, `quantity_delta (NUMERIC(12,3))`, `unit`, `unit_cost (NUMERIC(12,4))`, `reference_type`, `reference_id`, `notes`, `performed_by (FK -> users)`, `created_at (indexed)`
- **`stock_transfers`**: `id (UUID PK)`, `from_branch_id (FK -> branches)`, `to_branch_id (FK -> branches)`, `ingredient_id (FK)`, `quantity (NUMERIC(12,3) > 0)`, `status (REQUESTED, APPROVED, IN_TRANSIT, RECEIVED, REJECTED)`, `requested_by (FK)`, `approved_by (FK NULL)`, `created_at`

### 2.5 Suppliers & Procurement (`suppliers`, `procurement`)
- **`suppliers`**: `id (UUID PK)`, `restaurant_id (FK)`, `name`, `contact_name`, `email`, `phone`, `address`, `lead_time_days (INT >= 0)`, `verified_rating (NUMERIC(3,2) NULL)`, `calculated_reliability_score (NUMERIC(5,2) NULL)`, `is_active`
- **`supplier_prices`**: `id (UUID PK)`, `supplier_id (FK)`, `ingredient_id (FK)`, `unit_price (NUMERIC(12,4) >= 0)`, `unit`, `effective_from (DATE)`, `is_current`
- **`purchase_requests`**: `id (UUID PK)`, `branch_id (FK)`, `ingredient_id (FK)`, `requested_qty (NUMERIC(12,3) > 0)`, `ml_recommended_qty (NUMERIC(12,3) NULL)`, `reason`, `status (PENDING, APPROVED, REJECTED, ORDERED)`, `requested_by (FK)`, `approved_by (FK NULL)`, `created_at`
- **`purchase_orders`**: `id (UUID PK)`, `po_number (UNIQUE)`, `branch_id (FK)`, `supplier_id (FK)`, `status (DRAFT, SENT, PARTIAL, RECEIVED, CANCELLED)`, `expected_delivery_date (DATE)`, `total_amount (NUMERIC(12,2) >= 0)`, `created_by (FK)`, `approved_by (FK NULL)`, `created_at`
- **`purchase_order_items`**: `id (UUID PK)`, `purchase_order_id (FK)`, `ingredient_id (FK)`, `ordered_qty (NUMERIC(12,3) > 0)`, `received_qty (NUMERIC(12,3) DEFAULT 0)`, `unit_price (NUMERIC(12,4) >= 0)`
- **`supplier_deliveries`**: `id (UUID PK)`, `purchase_order_id (FK)`, `supplier_id (FK)`, `branch_id (FK)`, `promised_date (DATE)`, `actual_delivered_at`, `delay_hours (NUMERIC(8,2))`, `quality_score (NUMERIC(3,2))`, `rejected_qty (NUMERIC(12,3) DEFAULT 0)`, `notes`

### 2.6 Orders, Kitchen & Preparation (`kitchen`, `preparation`, `staff`)
- **`customer_orders`**: `id (UUID PK)`, `branch_id (FK)`, `order_number`, `channel (DINE_IN, TAKEAWAY, DELIVERY)`, `status (QUEUED, PREPARING, READY, COMPLETED, CANCELLED)`, `total_amount (NUMERIC(10,2))`, `ordered_at (indexed)`, `completed_at`
- **`order_items`**: `id (UUID PK)`, `order_id (FK)`, `menu_item_id (FK)`, `quantity (INT > 0)`, `unit_price (NUMERIC(10,2))`, `notes`
- **`kitchen_tasks`**: `id (UUID PK)`, `branch_id (FK)`, `kitchen_id (FK)`, `order_item_id (FK NULL)`, `menu_item_id (FK)`, `station_name`, `assigned_staff_id (FK -> users NULL)`, `priority (LOW, NORMAL, HIGH, URGENT)`, `status (PENDING, IN_PROGRESS, DELAYED, COMPLETED)`, `expected_minutes (INT)`, `started_at`, `completed_at`, `created_at`
- **`preparation_records`**: `id (UUID PK)`, `branch_id (FK)`, `prep_date (DATE)`, `menu_item_id (FK)`, `recommended_qty (NUMERIC(10,2))`, `planned_qty (NUMERIC(10,2))`, `actual_prepared_qty (NUMERIC(10,2) NULL)`, `station_name`, `status (PLANNED, IN_PROGRESS, DONE)`, `notes`, `created_by (FK)`
- **`staff_schedules`**: `id (UUID PK)`, `branch_id (FK)`, `user_id (FK)`, `shift_date (DATE)`, `start_time (TIME)`, `end_time (TIME)`, `station_name`, `attendance_status (SCHEDULED, PRESENT, LATE, ABSENT)`, `workload_score (NUMERIC(5,2) NULL)`

### 2.7 Waste, ML Forecasting, Notifications & Audit (`waste_prediction`, `forecasting`, `notifications`, `audit`)
- **`waste_records`** *(Measured Actuals Only)*: `id (UUID PK)`, `branch_id (FK)`, `waste_date (DATE, indexed)`, `waste_scope (INGREDIENT, PREPARED_DISH)`, `ingredient_id (FK NULL)`, `menu_item_id (FK NULL)`, `batch_id (FK NULL)`, `quantity (NUMERIC(12,3) > 0)`, `unit`, `estimated_cost (NUMERIC(12,2))`, `waste_category (SPOILAGE, OVERPREP, PLATE_WASTE, PREP_TRIM, DAMAGED)`, `notes`, `recorded_by (FK)`, `created_at`
- **`ml_model_versions`**: `id (UUID PK)`, `model_name (indexed)`, `version`, `algorithm`, `artifact_path`, `dataset_source (SYNTHETIC, HISTORICAL_CSV, LIVE_DB)`, `metrics_json (JSONB)`, `feature_columns_json (JSONB)`, `trained_at`, `is_active`, `UNIQUE(model_name, version)`
- **`forecast_records`** *(Predicted Outputs Only)*: `id (UUID PK)`, `branch_id (FK)`, `forecast_type (DISH_DEMAND, INGREDIENT_CONSUMPTION, FOOD_WASTE, REORDER_QTY)`, `target_date (DATE, indexed)`, `menu_item_id (FK NULL)`, `ingredient_id (FK NULL)`, `predicted_value (NUMERIC(12,3))`, `confidence_lower (NUMERIC(12,3) NULL)`, `confidence_upper (NUMERIC(12,3) NULL)`, `actual_value (NUMERIC(12,3) NULL)`, `model_version_id (FK -> ml_model_versions)`, `created_at`
- **`prediction_history`**: `id (UUID PK)`, `model_version_id (FK)`, `branch_id (FK NULL)`, `input_summary_json (JSONB)`, `output_json (JSONB)`, `latency_ms (INT)`, `requested_by (FK NULL)`, `created_at`
- **`notifications`**: `id (UUID PK)`, `branch_id (FK NULL)`, `user_id (FK NULL)`, `category (LOW_STOCK, EXPIRY, WASTE_WARNING, DELAY, APPROVAL, FORECAST)`, `severity (INFO, WARNING, CRITICAL)`, `title`, `message`, `action_url`, `is_read`, `created_at (indexed)`
- **`audit_logs`**: `id (UUID PK)`, `user_id (FK NULL)`, `branch_id (FK NULL)`, `action (CREATE, UPDATE, DELETE, LOGIN, EXPORT, RETRAIN)`, `entity_type`, `entity_id`, `changes_json (JSONB)`, `ip_address`, `created_at (indexed)`

---

## 3. Indexing Strategy
- Composite indexes on `(branch_id, ordered_at)`, `(branch_id, waste_date)`, `(branch_id, expiry_date)`, `(branch_id, target_date, forecast_type)`, and `(branch_id, is_read, created_at)`.
- Partial index on `ml_model_versions (model_name) WHERE is_active = TRUE`.
- Row-level locking (`SELECT ... FOR UPDATE`) on `ingredient_batches` during stock deduction and FEFO allocation.
