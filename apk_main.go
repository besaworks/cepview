package main

import (
	"context"
	"crypto/rand"
	"crypto/subtle"
	"embed"
	"encoding/base64"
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
	"os/exec"
	"os/signal"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"time"
)

//go:embed index.html style.css app.js apk.js *.png sw.js manifest.webmanifest
var web embed.FS

type api struct {
	d              *device
	secret, origin string
	quit           context.CancelFunc
	lock           sync.Mutex
	local          bool
}

func (a *api) serve(w http.ResponseWriter, r *http.Request) {
	h := w.Header()
	h.Set("X-Content-Type-Options", "nosniff")
	h.Set("Cache-Control", "no-store")
	h.Set("Referrer-Policy", "no-referrer")
	h.Set("Content-Security-Policy", "default-src 'self'; frame-src https: http:; img-src 'self' blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'")
	origin := r.Header.Get("Origin")
	pages := origin == "https://besaworks.github.io" && strings.HasPrefix(r.URL.Path, "/api/")
	if (r.Host != strings.SplitN(a.origin, "://", 2)[1] && (a.local || !strings.HasPrefix(r.Host, "127.0.0.1:"))) || (origin != "" && origin != a.origin && !pages) {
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
	if r.URL.Path == "/api/quit" && a.local {
		io.WriteString(w, "{}")
		a.quit()
		return
	}
	if !a.lock.TryLock() {
		http.Error(w, "Cihaz meşgul.", 409)
		return
	}
	defer a.lock.Unlock()
	if r.URL.Path == "/api/status" {
		json.NewEncoder(w).Encode(map[string]any{"local": a.local, "ready": a.d.ready(), "package": a.d.pkg, "width": a.d.w, "height": a.d.h, "rotate": a.d.landscape})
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

func openApp(link string) {
	for _, key := range []string{"ProgramFiles(x86)", "ProgramFiles", "LOCALAPPDATA"} {
		root := os.Getenv(key)
		if root == "" {
			continue
		}
		edge := filepath.Join(root, "Microsoft", "Edge", "Application", "msedge.exe")
		if _, err := os.Stat(edge); err == nil {
			if exec.Command(edge, "--app="+link).Start() == nil {
				return
			}
		}
	}
	exec.Command("rundll32.exe", "url.dll,FileProtocolHandler", link).Start()
}

func run() error {
	port := flag.Int("port", 8765, "Yerel HTTP portu")
	public := flag.String("origin", "", "Özel sunucunun HTTPS adresi")
	sdk := flag.String("sdk", sdkPath(), "Android SDK dizini")
	flag.Parse()
	local := *public == ""
	origin := *public
	addr := fmt.Sprintf("127.0.0.1:%d", *port)
	if local {
		origin = "http://" + addr
	} else {
		u, err := url.Parse(origin)
		if err != nil || u.Scheme != "https" || u.Hostname() == "" || origin != "https://"+u.Host {
			return errors.New("-origin için örnek https://cepview.example.com")
		}
	}
	secret := os.Getenv("CEPVIEW_KEY")
	if !local && secret == "" {
		return errors.New("Özel sunucu için CEPVIEW_KEY gerekli.")
	}
	if local {
		key := make([]byte, 32)
		if _, err := rand.Read(key); err != nil {
			return err
		}
		secret = base64.RawURLEncoding.EncodeToString(key)
	}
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
	a := &api{d: &device{sdk: *sdk}, secret: secret, origin: origin, local: local, quit: cancel}
	srv := &http.Server{Handler: http.HandlerFunc(a.serve), ReadHeaderTimeout: 8 * time.Second, IdleTimeout: 45 * time.Second, ReadTimeout: 5 * time.Minute, BaseContext: func(net.Listener) context.Context { return ctx }}
	fmt.Println("CepView APK •", origin, " • Kapatmak için Ctrl+C")
	if local {
		link := origin + "/#" + secret
		fmt.Println("Özel bağlantı (paylaşma)", link)
		if runtime.GOOS == "windows" {
			openApp(link)
		}
	}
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
