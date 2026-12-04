package httpserver

import (
	"context"
	"errors"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"testing"
)

type fakeDB struct {
	err   error
	pings int
}

func (f *fakeDB) Ping(context.Context) error {
	f.pings++
	return f.err
}

var discardLogger = slog.New(slog.NewTextHandler(io.Discard, nil))

func TestHealthz(t *testing.T) {
	tests := []struct {
		name       string
		dbErr      error
		wantStatus int
	}{
		{name: "database up", dbErr: nil, wantStatus: http.StatusOK},
		{name: "database down", dbErr: errors.New("connection refused"), wantStatus: http.StatusServiceUnavailable},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			router := NewRouter(&fakeDB{err: tt.dbErr}, discardLogger, "")
			rec := httptest.NewRecorder()
			req := httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/healthz", nil)
			router.ServeHTTP(rec, req)

			if rec.Code != tt.wantStatus {
				t.Fatalf("status = %d, want %d", rec.Code, tt.wantStatus)
			}
		})
	}
}

// /livez must never touch the database, or keep-warm pings stop Neon from sleeping.
func TestLivezDoesNotPingDatabase(t *testing.T) {
	db := &fakeDB{err: errors.New("database asleep")}
	router := NewRouter(db, discardLogger, "")
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/livez", nil))

	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, want 200", rec.Code)
	}
	if db.pings != 0 {
		t.Fatalf("livez pinged the database %d times, want 0", db.pings)
	}
}
