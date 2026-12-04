// Package db owns the PostgreSQL connection pool.
package db

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5/pgxpool"
)

// Connect opens a pool. It does not fail if the database is still starting
// (or asleep on Neon's free plan); /healthz reports the database status instead.
func Connect(ctx context.Context, url string) (*pgxpool.Pool, error) {
	cfg, err := pgxpool.ParseConfig(url)
	if err != nil {
		return nil, fmt.Errorf("parse DATABASE_URL: %w", err)
	}
	// Small pool: free-tier Postgres has tight connection limits.
	cfg.MaxConns = 5
	return pgxpool.NewWithConfig(ctx, cfg)
}
