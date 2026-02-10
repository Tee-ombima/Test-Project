package main

import (
	"context"
	"encoding/json"
	"errors"
	"flag"
	"log"
	"net/http"
	"os"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/golang-jwt/jwt/v5"
)

type Claims struct {
	Role     string `json:"role"`
	TenantID string `json:"tenantId"`
	Email    string `json:"email"`
	jwt.RegisteredClaims
}

type contextKey string

const claimsKey contextKey = "claims"

func main() {
	var jwtSecret, issuer, audience, port string

	// Parse command line flags
	flag.StringVar(&jwtSecret, "jwt-secret", "", "JWT secret key")
	flag.StringVar(&issuer, "jwt-issuer", "multitenant-platform", "JWT issuer")
	flag.StringVar(&audience, "jwt-audience", "multitenant-clients", "JWT audience")
	flag.StringVar(&port, "port", "5000", "Server port")
	flag.Parse()

	// Fall back to environment variables if flags not set
	if jwtSecret == "" {
		jwtSecret = os.Getenv("JWT_SECRET")
	}
	if issuer == "" {
		issuer = os.Getenv("JWT_ISSUER")
	}
	if audience == "" {
		audience = os.Getenv("JWT_AUDIENCE")
	}
	if port == "" {
		port = os.Getenv("PORT")
	}

	r := chi.NewRouter()
	r.Use(middleware.RequestID)
	r.Use(middleware.RealIP)
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)

	r.Get("/health", func(w http.ResponseWriter, r *http.Request) {
		respondJSON(w, http.StatusOK, map[string]bool{"ok": true})
	})

	r.Group(func(r chi.Router) {
		r.Use(authMiddleware(jwtSecret, issuer, audience))
		r.Get("/v1/tenants/{tenantId}/summary", tenantSummaryHandler)
	})

	log.Printf("Core service listening on :%s\n", port)
	log.Fatal(http.ListenAndServe(":"+port, r))
}

func authMiddleware(secret, issuer, audience string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			token, err := extractToken(r)
			if err != nil {
				respondJSON(w, http.StatusUnauthorized, map[string]string{"message": "Missing token."})
				return
			}

			claims := &Claims{}
			parsed, err := jwt.ParseWithClaims(token, claims, func(t *jwt.Token) (interface{}, error) {
				if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
					return nil, errors.New("unexpected signing method")
				}
				return []byte(secret), nil
			}, jwt.WithIssuer(issuer), jwt.WithAudience(audience))

			if err != nil || !parsed.Valid {
				respondJSON(w, http.StatusUnauthorized, map[string]string{"message": "Invalid token."})
				return
			}

			ctx := context.WithValue(r.Context(), claimsKey, claims)
			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}

func tenantSummaryHandler(w http.ResponseWriter, r *http.Request) {
	tenantID := chi.URLParam(r, "tenantId")
	claims := claimsFromContext(r)
	if claims == nil {
		respondJSON(w, http.StatusUnauthorized, map[string]string{"message": "Unauthorized."})
		return
	}

	if claims.Role != "tenant" && claims.Role != "admin" {
		respondJSON(w, http.StatusForbidden, map[string]string{"message": "Forbidden."})
		return
	}

	if claims.Role == "tenant" && claims.TenantID != tenantID {
		respondJSON(w, http.StatusForbidden, map[string]string{"message": "Tenant mismatch."})
		return
	}

	respondJSON(w, http.StatusOK, map[string]string{
		"message": "Tenant " + tenantID + " verified in core service.",
	})
}

func extractToken(r *http.Request) (string, error) {
	header := r.Header.Get("Authorization")
	if header == "" {
		return "", errors.New("missing auth header")
	}
	parts := strings.SplitN(header, " ", 2)
	if len(parts) != 2 || strings.ToLower(parts[0]) != "bearer" {
		return "", errors.New("invalid auth header")
	}
	return parts[1], nil
}

func respondJSON(w http.ResponseWriter, status int, payload interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func claimsFromContext(r *http.Request) *Claims {
	value := r.Context().Value(claimsKey)
	if claims, ok := value.(*Claims); ok {
		return claims
	}
	return nil
}
