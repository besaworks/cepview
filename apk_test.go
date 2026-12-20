package main

import (
	"bytes"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestAuth(t *testing.T) {
	a := &api{secret: strings.Repeat("a", 43), origin: "http://127.0.0.1:8765", d: &device{}}
	for _, c := range []struct {
		method, path, origin, key string
		code                      int
	}{
		{"GET", "/", "", "", 200}, {"GET", "/apk.js", "", "", 200}, {"GET", "/apk_main.go", "", "", 404},
		{"POST", "/api/status", "", "", 401}, {"POST", "/api/status", "https://other.example", a.secret, 403},
		{"POST", "/api/status", "https://besaworks.github.io", a.secret, 200},
		{"OPTIONS", "/api/start", "https://besaworks.github.io", "", 204},
		{"POST", "/api/status", a.origin, a.secret, 200},
		{"GET", "/api/frame", a.origin, a.secret, 405},
		{"POST", "/api/install", a.origin, a.secret, 400},
		{"POST", "/api/start", a.origin, a.secret, 400},
	} {
		req := httptest.NewRequest(c.method, a.origin+c.path, bytes.NewBufferString("{}"))
		req.Header.Set("Origin", c.origin)
		req.Header.Set("Authorization", "Bearer "+c.key)
		w := httptest.NewRecorder()
		a.serve(w, req)
		if w.Code != c.code {
			t.Fatalf("%s %s got %d want %d", c.method, c.path, w.Code, c.code)
		}
		if c.origin == "https://besaworks.github.io" && w.Header().Get("Access-Control-Allow-Origin") != c.origin {
			t.Fatal("CORS")
		}
	}
}
func TestPackage(t *testing.T) {
	if !packageName.MatchString("package: name='app.example_demo' versionCode='1'") || packageName.MatchString("package: name='app.bad;name'") {
		t.Fatal("package validation")
	}
}
func TestInput(t *testing.T) {
	d := device{w: 375, h: 667, done: make(chan struct{})}
	if d.ready() {
		t.Fatal("no attached emulator")
	}
	if _, err := d.frame(httptest.NewRequest(http.MethodPost, "/", nil).Context()); err == nil {
		t.Fatal("no preview before boot")
	}
}
