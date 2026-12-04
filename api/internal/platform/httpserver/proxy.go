package httpserver

import (
	"context"
	"crypto/subtle"
	"net"
	"net/http"
)

// Headers set by the Cloudflare Pages proxy (web/proxy/forward.ts).
const (
	headerProxySecret = "X-Proxy-Secret"
	headerClientIP    = "X-Client-IP"
)

type clientIPKey struct{}

// ClientIP returns the caller's IP address for rate limiting and audit logs.
// It is only taken from a header when that header came from our own proxy.
func ClientIP(ctx context.Context) string {
	ip, _ := ctx.Value(clientIPKey{}).(string)
	return ip
}

// requireProxy only lets requests through that came via the Cloudflare Pages
// proxy, proven by the shared secret. Without this, anyone could call the
// Render URL directly and fake the client IP header (the reason chi's
// middleware.RealIP is not used).
//
// An empty secret means local development: every request is allowed and the
// client IP is the TCP peer address.
func requireProxy(secret string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			ip := peerIP(r)

			if secret != "" {
				got := r.Header.Get(headerProxySecret)
				// Constant-time compare so the secret can't be guessed byte by byte from timing.
				if subtle.ConstantTimeCompare([]byte(got), []byte(secret)) != 1 {
					writeJSON(w, http.StatusForbidden, map[string]string{"title": "Forbidden", "detail": "requests must come through the website"})
					return
				}
				if forwarded := net.ParseIP(r.Header.Get(headerClientIP)); forwarded != nil {
					ip = forwarded.String()
				}
			}

			// Don't pass the secret further down (e.g. into logs or handlers).
			r.Header.Del(headerProxySecret)
			next.ServeHTTP(w, r.WithContext(context.WithValue(r.Context(), clientIPKey{}, ip)))
		})
	}
}

func peerIP(r *http.Request) string {
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}
