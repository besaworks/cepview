package main

import (
	"bytes"
	"context"
	"image/png"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
	"time"
)

func TestAuth(t *testing.T) {
	a := &api{repository: "Example-User/my-preview", secret: strings.Repeat("a", 43), origin: "http://127.0.0.1:8765", d: &device{}}
	for _, c := range []struct {
		method, path, origin, key string
		code                      int
	}{
		{"GET", "/", "", "", 200}, {"GET", "/apk.js", "", "", 200}, {"GET", "/apk_main.go", "", "", 404},
		{"POST", "/api/status", "", "", 401}, {"POST", "/api/status", "https://other.example", a.secret, 403},
		{"POST", "/api/status", "https://besaworks.github.io", a.secret, 200},
		{"OPTIONS", "/api/start", "https://besaworks.github.io", "", 204},
		{"POST", "/api/status", "https://example-user.github.io", a.secret, 200},
		{"OPTIONS", "/api/start", "https://example-user.github.io", "", 204},
		{"POST", "/api/status", "https://example-user.github.io", "bad", 401},
		{"POST", "/api/status", "https://other.github.io", a.secret, 403},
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
		if c.path == "/api/status" && c.code == 200 && !strings.Contains(w.Body.String(), a.repository) {
			t.Fatal("missing session repository")
		}
		if strings.HasSuffix(c.origin, ".github.io") && c.code != 403 && w.Header().Get("Access-Control-Allow-Origin") != c.origin {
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

func TestEmulator(t *testing.T) {
	path := os.Getenv("CEPV_TEST_APK")
	if path == "" {
		t.Skip("Requires the GitHub Actions emulator check")
	}
	apk, err := os.Open(path)
	if err != nil {
		t.Fatal(err)
	}
	defer apk.Close()
	ctx := context.Background()
	d := device{sdk: os.Getenv("ANDROID_HOME")}
	defer d.stop()
	if err = d.start(ctx, action{W: 375, H: 667}); err != nil {
		t.Fatal(err)
	}
	if err = d.install(ctx, apk); err != nil {
		out, _ := d.adb(ctx, "shell", "pm", "list", "packages", "-3")
		t.Logf("Packages %s", out)
		t.Fatal(err)
	}
	waitForColor := func(green bool) {
		t.Helper()
		for i := 0; i < 20; i++ {
			time.Sleep(500 * time.Millisecond)
			data, err := d.frame(ctx)
			if err != nil {
				t.Fatal(err)
			}
			img, err := png.Decode(bytes.NewReader(data))
			if err != nil {
				t.Fatal(err)
			}
			r, g, _, _ := img.At(img.Bounds().Dx()/2, img.Bounds().Dy()/2).RGBA()
			if i == 0 || i == 19 {
				t.Logf("Screen %v middle R/G %d/%d", img.Bounds(), r, g)
			}
			if (green && g > r+25000) || (!green && r > g+25000) {
				return
			}
		}
		out, _ := d.adb(ctx, "shell", "dumpsys", "window", "windows")
		for _, line := range strings.Split(string(out), "\n") {
			if strings.Contains(line, "Focus") {
				t.Log(line)
			}
		}
		errors, _ := d.adb(ctx, "logcat", "-d", "-t", "15", "AndroidRuntime:E", "*:S")
		t.Log(string(errors))
		t.Fatal("Expected test screen not seen")
	}
	waitForColor(false)
	if err = d.act(ctx, action{Op: "tap", X: 187, Y: 333}); err != nil {
		t.Fatal(err)
	}
	waitForColor(true)
}

func TestOwnerSession(t *testing.T) {
	t.Setenv("GITHUB_ACTIONS", "true")
	t.Setenv("GITHUB_REPOSITORY", "Example-User/my-preview")
	t.Setenv("GITHUB_REPOSITORY_OWNER", "Example-User")
	t.Setenv("GITHUB_EVENT_NAME", "workflow_dispatch")
	t.Setenv("GITHUB_REF", "refs/heads/main")
	t.Setenv("GITHUB_ACTOR", "example-user")
	t.Setenv("GITHUB_TRIGGERING_ACTOR", "Example-User")
	if !ownerSession() {
		t.Fatal("personal fork rejected")
	}
	for key, value := range map[string]string{
		"GITHUB_ACTIONS": "false", "GITHUB_REPOSITORY": "another/cepview",
		"GITHUB_ACTOR": "visitor", "GITHUB_TRIGGERING_ACTOR": "visitor",
		"GITHUB_EVENT_NAME": "push", "GITHUB_REF": "refs/heads/dev",
	} {
		t.Run(key, func(t *testing.T) {
			t.Setenv(key, value)
			if ownerSession() {
				t.Fatal("unexpected session")
			}
		})
	}
}
