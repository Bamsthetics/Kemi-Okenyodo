-- Migration: Add amazon_metrics table for auto-tracked outbound Amazon clicks
-- and manually entered confirmed Amazon KDP paperback unit sales.

CREATE TABLE IF NOT EXISTS amazon_metrics (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  amazon_clicks INTEGER NOT NULL DEFAULT 0,
  units_sold INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT OR IGNORE INTO amazon_metrics (id, amazon_clicks, units_sold)
VALUES (1, 0, 0);
