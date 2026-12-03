# 08. ML Datasets, Features, Algorithms & Evaluation Methods

The `ml_engine/` package implements **15 predictive & analytical capabilities**. Every model follows a standardized lifecycle: **Dataset Prep -> Cleaning -> Feature Engineering -> Time-Aware Split -> Training -> Evaluation -> Joblib Versioning -> Inference API -> Prediction History Logging**.

---

## 1. Datasets Strategy

1. **Primary Live Dataset:** Extracted directly from operational PostgreSQL tables (`customer_orders`, `order_items`, `inventory_transactions`, `ingredient_batches`, `waste_records`, `supplier_deliveries`, `kitchen_tasks`, `preparation_records`).
2. **CSV Historical Import:** Validated CSV upload endpoints/CLI (`sales_history.csv`, `waste_history.csv`, `supplier_deliveries.csv`) for onboarding restaurants with existing POS exports.
3. **Labelled Synthetic Generator (`ml_engine/datasets/synthetic_generator.py`):** Generates deterministic, seasonality-aware multi-branch restaurant histories (365+ days) with weekend/holiday spikes, weather/promo flags, shelf-life decay, and supplier delays. Every generated row and trained version carries `dataset_source = "SYNTHETIC"` so synthetic benchmarks are never confused with real restaurant history.

---

## 2. All 15 ML Models — Features, Algorithms & Metrics

| # | Model Name | Target Variable | Key Engineered Features | Candidate Algorithms | Evaluation Metrics | Split Strategy |
|---|------------|-----------------|-------------------------|----------------------|--------------------|----------------|
| 1 | **Dish Demand Prediction** | Daily `units_sold` per `(branch, menu_item, date)` | `lag_1`, `lag_7`, `lag_14`, `rolling_mean_7`, `rolling_std_7`, `day_of_week`, `is_weekend`, `is_holiday`, `month_sin/cos`, `price`, `promo_flag`, `special_event_flag` | Linear Regression (baseline), Random Forest Regressor, XGBoost Regressor, Holt-Winters / Seasonal Naive benchmark | `MAE`, `RMSE`, `MAPE`, `R2` | Chronological time split (last 20% dates test) |
| 2 | **Ingredient Consumption Prediction** | Daily `qty_consumed` per `(branch, ingredient, date)` | Forecasted dish demands * recipe BOM + historical direct usage lags (`lag_1`, `lag_7`), day-of-week, cover count | Ridge Regression, Random Forest, XGBoost | `MAE`, `RMSE`, `WAPE` | Chronological time split |
| 3 | **Food Waste Prediction** | Daily `waste_qty` & `waste_cost` per `(branch, item/ingredient)` | `prep_excess_ratio`, `lag_7_waste`, `days_to_batch_expiry`, `demand_forecast_error`, `day_of_week`, `storage_temp_delta` | Gradient Boosting / XGBoost Regressor, Random Forest | `MAE`, `RMSE`, `R2` | Chronological time split |
| 4 | **Ingredient Expiry Risk Classification** | Class: `LOW`, `MEDIUM`, `HIGH`, `CRITICAL` | `days_until_expiry`, `remaining_qty / avg_daily_consumption`, `storage_temp_deviation`, `humidity_deviation`, `open_batch_age_days` | Logistic Regression, Random Forest Classifier, XGBoost Classifier | `Macro F1`, `Recall (CRITICAL)`, `ROC-AUC`, Confusion Matrix | Stratified + temporal validation |
| 5 | **Smart Reorder Quantity Prediction** | Optimal `reorder_qty` per `(branch, ingredient)` | `forecasted_demand_lead_time`, `current_usable_stock`, `expiring_soon_qty`, `supplier_lead_time_p90`, `safety_stock_z`, `moq` | Hybrid ML Demand + Newsvendor/Safety-Stock + XGBoost residual adjustment | `Service Level %`, `Stockout Rate`, `Holding Cost MAE` | Rolling window backtest |
| 6 | **Supplier Reliability Prediction** | `on_time_probability` & `expected_delay_hours` | `rolling_on_time_rate_10`, `avg_delay_hours_30d`, `order_size_ratio`, `day_of_week_ordered`, `quality_rejection_rate`, `month` | Logistic / Ridge / Random Forest Classifier & Regressor | `ROC-AUC`, `Brier Score`, `Delay MAE` | Chronological order split |
| 7 | **Menu Profitability Prediction** | Expected 30-day `net_margin` per dish | `predicted_demand`, `ingredient_cost_trend`, `selling_price`, `waste_rate`, `prep_labor_minutes`, `category` | Ridge / Random Forest Regressor | `MAE`, `RMSE`, `Rank Correlation (Spearman)` | Time-aware split |
| 8 | **Kitchen Workload Prediction** | Hourly `active_prep_minutes` & `order_load` | `hour_of_day`, `day_of_week`, `predicted_orders_hour`, `avg_dish_prep_time`, `station_mix_ratios` | Random Forest Regressor, XGBoost | `MAE`, `RMSE`, `Peak-Hour Accuracy` | Chronological split |
| 9 | **Preparation Time Prediction** | Actual `prep_duration_minutes` per kitchen task | `menu_item_base_prep`, `station_queue_depth`, `active_chefs_on_shift`, `order_item_qty`, `hour_of_day` | Linear Regression, XGBoost Regressor | `MAE (minutes)`, `RMSE`, `Within-3-Min %` | Chronological split |
| 10 | **Ingredient Price Trend Analysis** | Next-period `unit_price` & `anomaly_flag` | `price_lag_1..4`, `rolling_mean_30d`, `pct_change`, `supplier_count`, `season_month`, `z_score` | ElasticNet / Exponential Smoothing + Robust Z-Score Anomaly | `MAPE`, `Direction Accuracy`, `Anomaly Precision` | Walk-forward validation |
| 11 | **Overstock Detection** | Binary/Score: `is_overstocked` | `days_of_supply`, `remaining_qty / max_stock`, `days_to_expiry`, `demand_velocity_trend` | Isolation Forest + Rule-calibrated Classifier | `Precision`, `Recall`, `F1` | Cross-validated |
| 12 | **Stockout Risk Prediction** | `stockout_prob_next_72h` | `usable_stock / forecasted_3d_usage`, `open_po_eta`, `supplier_delay_risk`, `demand_volatility` | Logistic Regression, XGBoost Classifier | `ROC-AUC`, `PR-AUC`, `Recall` | Chronological split |
| 13 | **Dish Popularity Classification** | Tier: `STAR`, `STEADY`, `DECLINING`, `NICHE` | `order_share_pct`, `7d_vs_30d_growth`, `margin_pct`, `repeat_order_rate` | Random Forest / Gradient Boosted Classifier | `Weighted F1`, `Accuracy` | Stratified temporal |
| 14 | **Kitchen Delay Prediction** | Binary: `will_exceed_sla` | `station_backlog_count`, `staff_on_station`, `predicted_prep_time`, `priority`, `concurrent_orders` | Logistic Regression, XGBoost Classifier | `ROC-AUC`, `F1`, `Recall (Delayed)` | Chronological split |
| 15 | **Food Waste Pattern Clustering** | Cluster ID (e.g., `Weekend Overprep`, `Cold-Chain Spoilage`, `Trim Loss`) | `waste_cost_share`, `overprep_ratio`, `spoilage_ratio`, `weekend_share`, `prep_error_rate` | K-Means (with Elbow/Silhouette selection), PCA for 2D inspection | `Silhouette Score`, `Davies-Bouldin Index` | Unsupervised fit + stability check |

---

## 3. Versioning, Governance & Retraining
- Models serialize to `ml_engine/models/artifacts/<model_name>/<version>.joblib`.
- Metadata (`algorithm`, `dataset_source`, `metrics_json`, `feature_columns_json`, `trained_at`, `is_active`) persists in PostgreSQL table `ml_model_versions`.
- Retraining triggers manually via Admin/ML API or on schedule via Celery, promoting a new version to `is_active=True` only when validation metrics beat or stay within tolerance of the incumbent model.
