package config

import (
	"strings"
	"testing"
)

func TestLoad(t *testing.T) {
	longSecret := strings.Repeat("x", 32)

	tests := []struct {
		name    string
		env     map[string]string
		wantErr bool
	}{
		{name: "local needs only a database", env: map[string]string{"DATABASE_URL": "postgres://x"}},
		{name: "missing database", env: map[string]string{}, wantErr: true},
		{name: "production without proxy secret", env: map[string]string{"DATABASE_URL": "postgres://x", "APP_ENV": "production"}, wantErr: true},
		{name: "production with short proxy secret", env: map[string]string{"DATABASE_URL": "postgres://x", "APP_ENV": "production", "PROXY_SECRET": "short"}, wantErr: true},
		{name: "production with proxy secret", env: map[string]string{"DATABASE_URL": "postgres://x", "APP_ENV": "production", "PROXY_SECRET": longSecret}},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			for _, key := range []string{"DATABASE_URL", "APP_ENV", "PROXY_SECRET", "PORT"} {
				t.Setenv(key, tt.env[key]) // t.Setenv restores the old value after the test
			}

			_, err := Load()
			if (err != nil) != tt.wantErr {
				t.Fatalf("Load() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}
