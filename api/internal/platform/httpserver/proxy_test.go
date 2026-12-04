package httpserver

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestRequireProxy(t *testing.T) {
	const secret = "0123456789abcdef0123456789abcdef"

	tests := []struct {
		name       string
		secret     string // configured on the API
		header     string // sent by the caller
		clientIP   string // X-Client-IP sent by the caller
		wantStatus int
		wantIP     string
	}{
		{name: "local dev: no secret configured, peer IP used, header ignored", secret: "", clientIP: "203.0.113.9", wantStatus: http.StatusOK, wantIP: "192.0.2.1"},
		{name: "via proxy: forwarded IP trusted", secret: secret, header: secret, clientIP: "203.0.113.9", wantStatus: http.StatusOK, wantIP: "203.0.113.9"},
		{name: "via proxy: invalid forwarded IP falls back to peer", secret: secret, header: secret, clientIP: "not-an-ip", wantStatus: http.StatusOK, wantIP: "192.0.2.1"},
		{name: "direct call without secret is rejected", secret: secret, header: "", clientIP: "203.0.113.9", wantStatus: http.StatusForbidden},
		{name: "wrong secret is rejected", secret: secret, header: "guess", wantStatus: http.StatusForbidden},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			var gotIP, gotSecretHeader string
			next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				gotIP = ClientIP(r.Context())
				gotSecretHeader = r.Header.Get(headerProxySecret)
				w.WriteHeader(http.StatusOK)
			})

			req := httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/api/v1/ping", nil)
			req.RemoteAddr = "192.0.2.1:54321"
			if tt.header != "" {
				req.Header.Set(headerProxySecret, tt.header)
			}
			if tt.clientIP != "" {
				req.Header.Set(headerClientIP, tt.clientIP)
			}

			rec := httptest.NewRecorder()
			requireProxy(tt.secret)(next).ServeHTTP(rec, req)

			if rec.Code != tt.wantStatus {
				t.Fatalf("status = %d, want %d", rec.Code, tt.wantStatus)
			}
			if tt.wantStatus != http.StatusOK {
				return
			}
			if gotIP != tt.wantIP {
				t.Errorf("ClientIP = %q, want %q", gotIP, tt.wantIP)
			}
			if gotSecretHeader != "" {
				t.Errorf("secret header leaked to handler")
			}
		})
	}
}
