-- You, Inc. — initial schema

CREATE TABLE reports (
  id               BIGSERIAL PRIMARY KEY,
  slug             TEXT        NOT NULL UNIQUE,
  owner_token_hash TEXT        NOT NULL,
  company_name     TEXT        NOT NULL,
  ticker           TEXT        NOT NULL CHECK (ticker ~ '^[A-Z]{3,4}$'),
  report_json      JSONB       NOT NULL,
  transcript_json  JSONB       NOT NULL DEFAULT '[]'::jsonb,
  listed           BOOLEAN     NOT NULL DEFAULT false,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tickers only need to be unique among reports listed on the Exchange.
CREATE UNIQUE INDEX reports_listed_ticker_key ON reports (ticker) WHERE listed;
CREATE INDEX reports_listed_created_idx ON reports (created_at DESC) WHERE listed;

CREATE TABLE votes (
  id         BIGSERIAL PRIMARY KEY,
  report_id  BIGINT      NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  voter_id   TEXT        NOT NULL,
  vote       TEXT        NOT NULL CHECK (vote IN ('approve', 'against', 'abstain')),
  remark     TEXT        CHECK (remark IS NULL OR char_length(remark) <= 140),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (report_id, voter_id)
);

CREATE INDEX votes_report_created_idx ON votes (report_id, created_at DESC);

-- Simple fixed-window rate limiter, keyed by a salted hash of the client IP.
CREATE TABLE rate_limits (
  ip_hash      TEXT        NOT NULL,
  bucket       TEXT        NOT NULL,
  window_start TIMESTAMPTZ NOT NULL,
  count        INTEGER     NOT NULL DEFAULT 0,
  PRIMARY KEY (ip_hash, bucket, window_start)
);

CREATE INDEX rate_limits_window_idx ON rate_limits (window_start);
