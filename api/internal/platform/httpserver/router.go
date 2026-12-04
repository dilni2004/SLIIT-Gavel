// Package httpserver wires the HTTP router and shared middleware.
package httpserver

import (
	"context"
	"encoding/json"
	"log/slog"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
)

// Pinger is satisfied by *pgxpool.Pool; an interface keeps the router testable.
type Pinger interface {
	Ping(ctx context.Context) error
}

// NewRouter builds the HTTP handler with shared middleware and all routes.
// proxySecret is shared with the Cloudflare proxy; empty disables the check (local dev).
func NewRouter(db Pinger, logger *slog.Logger, proxySecret string) http.Handler {
	r := chi.NewRouter()
	r.Use(middleware.RequestID)
	// No middleware.RealIP: it trusts spoofable headers. The client IP comes
	// from requireProxy below, only for requests proven to come via Cloudflare.
	r.Use(requestLogger(logger))
	r.Use(middleware.Recoverer)
	r.Use(middleware.Timeout(30 * time.Second))

	r.Get("/livez", livez)
	r.Get("/healthz", healthz(db))

	r.Route("/api/v1", func(r chi.Router) {
		r.Use(requireProxy(proxySecret))
		r.Get("/ping", func(w http.ResponseWriter, _ *http.Request) {
			writeJSON(w, http.StatusOK, map[string]string{"message": "pong"})
		})
	})

	return r
}

// livez says the process is running, without touching the database. Render's
// health check and the cron-job.org keep-warm ping use it: if they hit /healthz
// instead, the Neon database would never scale to zero and the free 100
// CU-hours/month would run out.
func livez(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

// healthz also checks the database. Use it for humans and the web app's status
// display, not for frequent automated pings (see livez).
func healthz(db Pinger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
		defer cancel()

		if err := db.Ping(ctx); err != nil {
			writeJSON(w, http.StatusServiceUnavailable, map[string]string{"status": "degraded", "database": "unreachable"})
			return
		}
		writeJSON(w, http.StatusOK, map[string]string{"status": "ok", "database": "ok"})
	}
}

func requestLogger(logger *slog.Logger) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			ww := middleware.NewWrapResponseWriter(w, r.ProtoMajor)
			start := time.Now()
			next.ServeHTTP(ww, r)
			logger.Info("request",
				"method", r.Method,
				"path", r.URL.Path,
				"status", ww.Status(),
				"duration_ms", time.Since(start).Milliseconds(),
				"request_id", middleware.GetReqID(r.Context()),
			)
		})
	}
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}
