// Package config loads runtime configuration from environment variables.
// Secrets live only in the host environment, never in the repo (plan §7.1).
package config

import (
	"errors"
	"os"
)

// Config holds the settings the API needs at startup.
type Config struct {
	Env         string // "local", "preview" or "production"
	Port        string
	DatabaseURL string
	// ProxySecret is shared with the Cloudflare Pages proxy. When set, /api
	// requests must carry it, and only then is the forwarded client IP trusted.
	// Empty means local development: no check.
	ProxySecret string
}

// Load reads Config from the environment, applying local-dev defaults.
func Load() (Config, error) {
	cfg := Config{
		Env:         getenv("APP_ENV", "local"),
		Port:        getenv("PORT", "8080"),
		DatabaseURL: os.Getenv("DATABASE_URL"),
		ProxySecret: os.Getenv("PROXY_SECRET"),
	}
	if cfg.DatabaseURL == "" {
		return cfg, errors.New("DATABASE_URL is required")
	}
	if cfg.Env == "production" && len(cfg.ProxySecret) < 32 {
		return cfg, errors.New("PROXY_SECRET of at least 32 characters is required in production")
	}
	return cfg, nil
}

func getenv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
