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
}

// Load reads Config from the environment, applying local-dev defaults.
func Load() (Config, error) {
	cfg := Config{
		Env:         getenv("APP_ENV", "local"),
		Port:        getenv("PORT", "8080"),
		DatabaseURL: os.Getenv("DATABASE_URL"),
	}
	if cfg.DatabaseURL == "" {
		return cfg, errors.New("DATABASE_URL is required")
	}
	return cfg, nil
}

func getenv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
