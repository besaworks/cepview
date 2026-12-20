package main

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"image/png"
	"io"
	"net"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"runtime"
	"strconv"
	"strings"
	"time"
)

const serial = "emulator-5582"
const avd = "CepView35"

type device struct {
	sdk, pkg  string
	proc      *exec.Cmd
	done      chan struct{}
	w, h      int
	landscape bool
}
type action struct {
	Op                           string
	W, H, X, Y, X2, Y2, Duration int
	Rotate                       bool
}

func sdkPath() string {
	for _, key := range []string{"ANDROID_HOME", "ANDROID_SDK_ROOT"} {
		if root := os.Getenv(key); root != "" {
			return root
		}
	}
	if runtime.GOOS == "windows" {
		return filepath.Join(os.Getenv("LOCALAPPDATA"), "Android", "Sdk")
	}
	home, _ := os.UserHomeDir()
	return filepath.Join(home, "Android", "Sdk")
}
func (d *device) tool(name string) string {
	if runtime.GOOS == "windows" {
		name += ".exe"
	}
	return filepath.Join(d.sdk, filepath.FromSlash(name))
}
func command(ctx context.Context, limit time.Duration, tool string, args ...string) ([]byte, error) {
	ctx, cancel := context.WithTimeout(ctx, limit)
	defer cancel()
	cmd := exec.CommandContext(ctx, tool, args...)
	cmd.WaitDelay = time.Second
	data, err := cmd.Output()
	if ctx.Err() != nil {
		return nil, errors.New("Android yanıt vermedi. Emülatörü durdurup tekrar dene.")
	}
	if err != nil {
		if e, ok := err.(*exec.ExitError); ok {
			data = append(data, e.Stderr...)
		}
		msg := strings.TrimSpace(string(data))
		if len(msg) > 400 {
			msg = msg[:400]
		}
		if msg == "" {
			msg = err.Error()
		}
		return nil, errors.New(msg)
	}
	return data, nil
}
func (d *device) adb(ctx context.Context, args ...string) ([]byte, error) {
	deadline := 10 * time.Second
	if args[0] == "install" {
		deadline = 150 * time.Second
	}
	return command(ctx, deadline, d.tool("platform-tools/adb"), append([]string{"-s", serial}, args...)...)
}
func (d *device) ready() bool {
	if d.proc == nil {
		return false
	}
	select {
	case <-d.done:
		return false
	default:
		return d.w > 0
	}
}
func (d *device) stop() {
	if d.proc != nil {
		select {
		case <-d.done:
		default:
			ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
			d.adb(ctx, "emu", "kill")
			cancel()
			select {
			case <-d.done:
			case <-time.After(4 * time.Second):
				d.proc.Process.Kill()
			}
		}
	}
	*d = device{sdk: d.sdk}
}
func (d *device) start(ctx context.Context, a action) error {
	if a.W < 320 || a.W > 1200 || a.H < 480 || a.H > 1600 || a.W > a.H {
		return errors.New("Cihaz boyutu geçersiz.")
	}
	if !d.ready() {
		d.stop()
		for _, tool := range []string{"platform-tools/adb", "emulator/emulator", "build-tools/35.0.0/aapt2"} {
			if _, err := os.Stat(d.tool(tool)); err != nil {
				return fmt.Errorf("Eksik SDK aracı %s. Önce kurulum betiğini çalıştır.", tool)
			}
		}
		emu := d.tool("emulator/emulator")
		list, err := command(ctx, 10*time.Second, emu, "-list-avds")
		if err != nil {
			return err
		}
		if !strings.Contains("\n"+strings.ReplaceAll(string(list), "\r", "")+"\n", "\n"+avd+"\n") {
			return errors.New("CepView35 sanal cihazı bulunamadı. Kurulumu tamamla.")
		}
		// Only use the dedicated instance launched by this process.
		for _, port := range []string{"5582", "5583"} {
			listener, err := net.Listen("tcp", "127.0.0.1:"+port)
			if err != nil {
				return errors.New("Emülatör portu kullanımda. Diğer CepView oturumunu kapat.")
			}
			listener.Close()
		}
		cmd := exec.Command(emu, "-avd", avd, "-port", "5582", "-read-only", "-no-snapshot", "-no-window", "-no-audio", "-no-boot-anim", "-gpu", "software")
		cmd.Stderr = os.Stderr
		if err := cmd.Start(); err != nil {
			return err
		}
		d.proc = cmd
		done := make(chan struct{})
		d.done = done
		go func() { cmd.Wait(); close(done) }()
		boot, cancel := context.WithTimeout(ctx, 3*time.Minute)
		defer cancel()
		for {
			select {
			case <-done:
				return errors.New("Emülatör açılamadı. Sanallaştırmayı, SDK kurulumunu ve terminal kaydını kontrol et.")
			case <-boot.Done():
				d.stop()
				return errors.New("Android başlatılamadı. Sanallaştırmayı kontrol et.")
			case <-time.After(time.Second):
			}
			out, err := d.adb(boot, "shell", "getprop", "sys.boot_completed")
			if err == nil && strings.TrimSpace(string(out)) == "1" {
				break
			}
		}
		name, err := d.adb(ctx, "emu", "avd", "name")
		if err != nil || strings.TrimSpace(strings.SplitN(string(name), "\n", 2)[0]) != avd {
			cmd.Process.Kill()
			return errors.New("Beklenen CepView35 emülatörü doğrulanamadı.")
		}
		d.adb(ctx, "shell", "wm", "dismiss-keyguard")
	}
	rotation := "0"
	if a.Rotate {
		rotation = "1"
	}
	for _, args := range [][]string{{"size", fmt.Sprintf("%dx%d", a.W, a.H)}, {"density", "160"}, {"user-rotation", "lock", rotation}} {
		out, err := d.adb(ctx, append([]string{"shell", "wm"}, args...)...)
		if err != nil {
			return err
		}
		if strings.Contains(string(out), "Error") {
			return errors.New("Android ekran ayarı uygulanamadı.")
		}
	}
	d.w, d.h, d.landscape = a.W, a.H, a.Rotate
	return nil
}

var packageName = regexp.MustCompile("(?m)^package: name='([a-zA-Z][a-zA-Z0-9_]*(?:[.][a-zA-Z][a-zA-Z0-9_]*)*)'")
var launchable = regexp.MustCompile("(?m)^launchable-activity: name='([a-zA-Z0-9_.$]+)'")
var offline = errors.New("Emülatör çalışmıyor. APK dosyasını tekrar seç.")

func (d *device) install(ctx context.Context, r io.Reader) error {
	if !d.ready() {
		return offline
	}
	tmp, err := os.CreateTemp("", "cepview-*.apk")
	if err != nil {
		return err
	}
	defer os.Remove(tmp.Name())
	n, err := io.Copy(tmp, r)
	closeErr := tmp.Close()
	if err != nil || closeErr != nil || n == 0 {
		return errors.New("APK okunamadı. Boyut sınırı 300 MiB.")
	}
	meta, err := command(ctx, 25*time.Second, d.tool("build-tools/35.0.0/aapt2"), "dump", "badging", tmp.Name())
	if err != nil {
		return errors.New("APK doğrulanamadı. Tek başına kurulabilen bir Android APK dosyası seç.")
	}
	m := packageName.FindSubmatch(meta)
	if m == nil || !launchable.Match(meta) {
		return errors.New("Başlatılabilir Android uygulaması bulunamadı.")
	}
	out, err := d.adb(ctx, "install", "-r", tmp.Name())
	if err != nil {
		return fmt.Errorf("Kurulum başarısız. Evrensel veya x86_64 APK dene. %w", err)
	}
	if !bytes.Contains(out, []byte("Success")) {
		return errors.New("APK kurulamadı. İmzayı ve x86_64 uyumunu kontrol et.")
	}
	d.pkg = string(m[1])
	return d.launch(ctx)
}
func (d *device) launch(ctx context.Context) error {
	if d.pkg == "" {
		return errors.New("Önce APK seç.")
	}
	out, err := d.adb(ctx, "shell", "am", "start", "-W", "-a", "android.intent.action.MAIN", "-c", "android.intent.category.LAUNCHER", "-p", d.pkg)
	if err != nil {
		return err
	}
	if bytes.Contains(out, []byte("Error:")) {
		return errors.New("Uygulama başlatılamadı.")
	}
	return nil
}
func (d *device) frame(ctx context.Context) ([]byte, error) {
	if !d.ready() {
		return nil, offline
	}
	data, err := d.adb(ctx, "exec-out", "screencap", "-p")
	if err != nil {
		return nil, err
	}
	if _, err := png.DecodeConfig(bytes.NewReader(data)); err != nil {
		return nil, errors.New("Ekran görüntüsü alınamadı.")
	}
	return data, nil
}
func (d *device) act(ctx context.Context, a action) error {
	if !d.ready() {
		return offline
	}
	var args []string
	switch a.Op {
	case "back":
		args = []string{"keyevent", "4"}
	case "home":
		args = []string{"keyevent", "3"}
	case "launch":
		return d.launch(ctx)
	case "tap", "swipe":
		w, h := d.w, d.h
		if d.landscape {
			w, h = h, w
		}
		valid := func(x, y int) bool { return x >= 0 && y >= 0 && x < w && y < h }
		if !valid(a.X, a.Y) || a.Op == "swipe" && (!valid(a.X2, a.Y2) || a.Duration < 30 || a.Duration > 2000) {
			return errors.New("Geçersiz hareket.")
		}
		args = []string{a.Op, strconv.Itoa(a.X), strconv.Itoa(a.Y)}
		if a.Op == "swipe" {
			args = append(args, strconv.Itoa(a.X2), strconv.Itoa(a.Y2), strconv.Itoa(a.Duration))
		}
	default:
		return errors.New("Bilinmeyen işlem.")
	}
	_, err := d.adb(ctx, append([]string{"shell", "input"}, args...)...)
	return err
}
