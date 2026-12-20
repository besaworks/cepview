package main

import (
	"context"
	"crypto/subtle"
	"embed"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"io"
	"log"
	"net"
	"net/http"
	"net/url"
	"os"
	"os/signal"
	"strings"
	"sync"
	"time"
)

//go:embed index.html style.css app.js github.js apk.js *.png sw.js manifest.webmanifest
var web embed.FS

type api struct {
	d                          *device
	secret, origin, repository string
	lock                       sync.Mutex
}

func (a *api) serve(w http.ResponseWriter, r *http.Request) {
	h := w.Header()
	h.Set("X-Content-Type-Options", "nosniff")
	h.Set("Cache-Control", "no-store")
	h.Set("Referrer-Policy", "no-referrer")
	h.Set("Content-Security-Policy", "default-src 'self'; connect-src 'self' https://api.github.com; frame-src https: http:; img-src 'self' blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'")
	origin := r.Header.Get("Origin")
	owner, _, _ := strings.Cut(a.repository, "/")
	ownerPages := "https://" + strings.ToLower(owner) + ".github.io"
	pages := (origin == "https://besaworks.github.io" || (owner != "" && origin == ownerPages)) && strings.HasPrefix(r.URL.Path, "/api/")
	if (r.Host != strings.SplitN(a.origin, "://", 2)[1] && !strings.HasPrefix(r.Host, "127.0.0.1:")) || (origin != "" && origin != a.origin && !pages) {
		http.Error(w, "Geçersiz bağlantı adresi", 403)
		return
	}
	if pages {
		h.Set("Access-Control-Allow-Origin", origin)
		h.Set("Access-Control-Allow-Headers", "Authorization, Content-Type")
		h.Set("Access-Control-Allow-Methods", "POST")
		h.Set("Access-Control-Allow-Private-Network", "true")
		if r.Method == "OPTIONS" {
			w.WriteHeader(204)
			return
		}
	}
	if !strings.HasPrefix(r.URL.Path, "/api/") {
		path := r.URL.Path
		if path == "/" {
			path = "/index.html"
		}
		if r.Method != "GET" || strings.Contains(path[1:], "/") {
			http.NotFound(w, r)
			return
		}
		data, err := web.ReadFile(path[1:])
		if err != nil {
			http.NotFound(w, r)
			return
		}
		if strings.HasSuffix(path, ".webmanifest") {
			h.Set("Content-Type", "application/manifest+json")
		}
		http.ServeContent(w, r, path, time.Time{}, strings.NewReader(string(data)))
		return
	}
	if subtle.ConstantTimeCompare([]byte(r.Header.Get("Authorization")), []byte("Bearer "+a.secret)) != 1 {
		http.Error(w, "Bağlantı anahtarını kontrol et.", 401)
		return
	}
	if r.Method != "POST" {
		http.Error(w, "POST gerekli", 405)
		return
	}
	if !a.lock.TryLock() {
		http.Error(w, "Cihaz meşgul.", 409)
		return
	}
	defer a.lock.Unlock()
	if r.URL.Path == "/api/status" {
		json.NewEncoder(w).Encode(map[string]any{"repository": a.repository, "ready": a.d.ready(), "package": a.d.pkg, "width": a.d.w, "height": a.d.h, "rotate": a.d.landscape})
		return
	}
	if r.URL.Path == "/api/frame" {
		data, err := a.d.frame(r.Context())
		if err != nil {
			http.Error(w, err.Error(), 503)
			return
		}
		h.Set("Content-Type", "image/png")
		w.Write(data)
		return
	}
	var err error
	if r.URL.Path == "/api/install" {
		r.Body = http.MaxBytesReader(w, r.Body, 300<<20)
		err = a.d.install(r.Context(), r.Body)
	} else {
		var in action
		if json.NewDecoder(io.LimitReader(r.Body, 2048)).Decode(&in) != nil {
			http.Error(w, "İstek okunamadı.", 400)
			return
		}
		switch r.URL.Path {
		case "/api/start":
			err = a.d.start(r.Context(), in)
		case "/api/action":
			err = a.d.act(r.Context(), in)
		case "/api/stop":
			a.d.stop()
		default:
			http.NotFound(w, r)
			return
		}
	}
	if err != nil {
		http.Error(w, err.Error(), 400)
		return
	}
	json.NewEncoder(w).Encode(map[string]string{"package": a.d.pkg})
}

// Each personal fork runs its own manually dispatched, owner-only workflow.
func ownerSession() bool {
	owner, name, ok := strings.Cut(os.Getenv("GITHUB_REPOSITORY"), "/")
	return ok && owner != "" && name != "" && !strings.Contains(name, "/") &&
		os.Getenv("GITHUB_ACTIONS") == "true" &&
		os.Getenv("GITHUB_EVENT_NAME") == "workflow_dispatch" &&
		os.Getenv("GITHUB_REF") == "refs/heads/main" &&
		strings.EqualFold(owner, os.Getenv("GITHUB_REPOSITORY_OWNER")) &&
		strings.EqualFold(owner, os.Getenv("GITHUB_ACTOR")) &&
		strings.EqualFold(owner, os.Getenv("GITHUB_TRIGGERING_ACTOR"))
}

func run() error {
	if !ownerSession() {
		return errors.New("Bu çalıştırıcı yalnızca CepView GitHub Actions oturumunda başlatılır.")
	}
	public := flag.String("origin", "", "GitHub Actions test oturumunun özel adresi")
	flag.Parse()
	origin := *public
	const addr = "127.0.0.1:8765"
	u, err := url.Parse(origin)
	if err != nil || u.Scheme != "https" || !strings.HasSuffix(u.Hostname(), ".ts.net") || origin != "https://"+u.Host {
		return errors.New("Geçerli test oturumu adresi gerekli.")
	}
	secret := os.Getenv("CEPVIEW_KEY")
	if len(secret) < 32 || strings.ContainsAny(secret, " \r\n\t") {
		return errors.New("CEPVIEW_KEY en az 32 karakter olmalı ve boşluk içermemeli.")
	}
	os.Unsetenv("CEPVIEW_KEY")
	ln, err := net.Listen("tcp", addr)
	if err != nil {
		return fmt.Errorf("Port açılamadı (%s). CepView zaten açık olabilir. %w", addr, err)
	}
	ctx, cancel := signal.NotifyContext(context.Background(), os.Interrupt)
	defer cancel()
	a := &api{d: &device{sdk: os.Getenv("ANDROID_HOME")}, secret: secret, origin: origin, repository: os.Getenv("GITHUB_REPOSITORY")}
	srv := &http.Server{Handler: http.HandlerFunc(a.serve), ReadHeaderTimeout: 8 * time.Second, IdleTimeout: 45 * time.Second, ReadTimeout: 5 * time.Minute, BaseContext: func(net.Listener) context.Context { return ctx }}
	go func() { <-ctx.Done(); srv.Close() }()
	err = srv.Serve(ln)
	cancel()
	a.lock.Lock()
	a.d.stop()
	a.lock.Unlock()
	if errors.Is(err, http.ErrServerClosed) {
		return nil
	}
	return err
}
func main() {
	if err := run(); err != nil {
		log.Println(err)
		os.Exit(1)
	}
}
