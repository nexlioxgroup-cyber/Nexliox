-- Migration: Optimize auction indexes for performance
-- Date: 2023-01-08
-- Author: Nexliox Engineering

-- Add composite index for faster bid lookups by auction_id ordered by amount
CREATE INDEX CONCURRENTLY idx_bids_auction_id_amount ON bids(auction_id, amount DESC);

-- Add index for faster bid request lookups
CREATE INDEX CONCURRENTLY idx_bid_requests_timestamp ON bid_requests(timestamp);