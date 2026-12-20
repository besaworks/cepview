# CepView ile telefondan APK testi

**APK seç** ile tek bir Android APK’sını seç. Çalıştırıcı adresini ve anahtarı doğrulayıp **Yükle ve aç** düğmesine bas. Kurulum başarılı olduğunda cihaz ekranı Android’e geçer. **Web’e dön** çalışan emülatörü durdurur. Kendi uygulamalarını test etmek için yalnızca güvendiğin APK’ları kullan.

## PC kapalıyken GitHub Actions

Telefondan bir test işi başlatabilirsin. GitHub’ın geçici Ubuntu makinesindeki Android emülatörüne Tailscale üzerinden bağlanırsın. GitHub Pages web arayüzünü sunar. Her test için GitHub Actions kullanım süresi harcanır. Hesap ve depo türüne göre kota veya ücret uygulanabilir. [GitHub ücretleri](https://docs.github.com/en/billing/concepts/product-billing/github-actions) ve [Tailscale planları](https://tailscale.com/pricing) güncel koşulları gösterir. Yalnızca bu projeyle ilgili kısa geliştirme ve test oturumları için kullan.

### Bir kerelik özel ağ kurulumu

1. Telefonuna [Tailscale](https://tailscale.com/download) kur, hesabınla oturum aç. Yalnızca kendi cihazlarının olduğu bir ağ kullan. [DNS ayarları](https://login.tailscale.com/admin/dns) bölümünden MagicDNS ve HTTPS Certificates özelliklerini etkinleştir. HTTPS sertifikasının alan adı genel sertifika günlüklerinde görünebilir.
2. [Access controls](https://login.tailscale.com/admin/acls) ayarlarında mevcut politikanın `tagOwners` alanına `"tag:cepview-test": ["autogroup:admin"]` girdisini ekle. Mevcut politikayı silme. Telefonunun test etiketine TCP 443 üzerinden ulaşabildiğini kontrol et. Paylaşılan ağda erişimi kendi hesabına sınırla. Test cihazına diğer makinelerine erişim izni verme.
3. [Tailscale OAuth clients](https://login.tailscale.com/admin/settings/oauth) sayfasında yalnızca **Auth Keys → Write** kapsamı ve **tag:cepview-test** etiketiyle istemci oluştur. İstemci kimliğini ve sırrını sakla.
4. [CepView Actions secrets](https://github.com/besaworks/cepview/settings/secrets/actions) bölümünde **New repository secret** ile aşağıdaki üç girdiyi ayrı ayrı kaydet. Anahtarları depoya, sohbete veya iş akışı girdilerine yazma.

| Ad | Değer |
|---|---|
| TS_OAUTH_CLIENT_ID | Tailscale istemci kimliği |
| TS_OAUTH_SECRET | Tailscale istemci sırrı |
| CEPVIEW_KEY | Parola yöneticinde oluşturduğun en az 32 karakterlik rastgele, boşluksuz parola. Bu parolayı CepView’a da gireceksin. |

### Her testte

1. Telefonda Tailscale’i bağla. [Canlı APK testi](https://github.com/besaworks/cepview/actions/workflows/cepview-apk.yml) sayfasında **Run workflow** ile **main** ve 10, 20 veya 30 dakika seç. Yalnızca kişisel depo sahibi başlatabilir. Başlatma düğmesi görünmüyorsa GitHub’ı tarayıcıda masaüstü görünümünde aç.
2. “Telefonundan canlı APK testi yap” adımını bekle. [Tailscale cihazları](https://login.tailscale.com/admin/machines) listesindeki güncel **cepview-test** makinesinin tam DNS adını kopyala. Örnek adres `https://cepview-test.ornek.ts.net`. Aynı isimde eski bir kayıt kalmışsa son ek değişebilir.
3. [CepView](https://besaworks.github.io/cepview/) içinde **APK seç** düğmesine bas. Adres ve **CEPVIEW_KEY** için belirlediğin parolayı gir. Tarayıcı özel ağ bağlantısını engellerse test makinesinin HTTPS adresini doğrudan açıp aynı işlemi oradan yap. GitHub Pages sürümü son başarılı adresi hatırlar. Parola sayfa belleğinde tutulur.
4. İlk emülatör açılışı birkaç dakika sürebilir. **Web’e dön** emülatörü kapatır. Süre dolmadan işi bitirmek için GitHub’da **Cancel workflow** seç. Oturumun süresi dolduğunda makine silinir. APK ve ekran görüntüleri iş çıktısına eklenmez.

## Windows üzerinde yerel çalışma

Windows x64, BIOS/UEFI sanallaştırması ve Windows Hypervisor Platform gerekir. Android Studio SDK Manager içinde **Android SDK Command-line Tools (latest)** bileşenini kur. Özel SDK konumun varsa ANDROID_HOME değişkenini ayarla. İlk kurulum internet, Java 17 veya üzeri ve birkaç GB boş alan gerektirir.

1. ZIP paketini aç. `setup.cmd` dosyasını çalıştır. Android SDK lisanslarını incele ve uygunsa kabul et. Betik API 35 x86_64 araçlarını ve yalnızca CepView için ayrılmış **CepView35** cihazını hazırlar.
2. `CepView.exe` çalıştır. Edge uygulama penceresi açılır. Açılmazsa terminaldeki özel bağlantıyı tarayıcıya yapıştır. Anahtarlı bağlantıyı paylaşma.
3. APK seç. İlk kurulum sonrasında yerel APK testi için internet gerekmez. Uygulamanın kendi internet ihtiyacı olabilir. Bitirirken **Web’e dön**, ardından terminalde Ctrl+C kullan.

Kaynak koddan Windows sürümü için Go 1.23 veya daha yeni bir sürümle depo kökünde `go build -trimpath -o CepView.exe .` çalıştır. Kurulum dosyaları `apk-tools` klasöründe.

## Kendi Linux sunucun

x86_64, KVM erişimi, Java 17+, Android SDK Command-line Tools ve Android SDK lisansları gerekir. ANDROID_HOME dizinini ayarla. Bu dizin altında cmdline-tools/latest/bin/sdkmanager bulunmalı. SDK’yı ve emülatörü root olarak çalıştırma.

```sh
bash apk-tools/setup.sh
go build -trimpath -o cepview .
export CEPVIEW_KEY="$(openssl rand -hex 32)"
# Parolayı kendi parola yöneticine kaydet.
./cepview -origin https://cepview-test.ornek.ts.net
```

Hazır Linux paketinde derleme adımını atla ve `bash setup.sh` kullan. Tailscale bağlıyken ayrı bir terminalde `tailscale serve --bg --https=443 http://127.0.0.1:8765` çalıştır. Kendi Tailscale DNS adınla eşleşen HTTPS adresini kullan. Sunucu yalnızca loopback arabirimini dinler. ADB portlarını ve 8765’i internete açma. Durdurmak için `tailscale serve --https=443 off` ve sunucu terminalinde Ctrl+C kullan.

## Sınırlar

- Tek kullanıcı, tek geçici emülatör. Birden fazla sekmeden bağlanırsan aynı ekranı kontrol edersin. APK yüklemeleri çalıştırıcıdaki geçici dizinde işlenir. Sekmeyi kapatmak tek başına çalışan oturumu sonlandırmaz.
- En fazla 300 MiB, başlatılabilir, imzalı tek APK. Evrensel veya x86_64 kullan. AAB, bölünmüş paketler ve yalnızca ARM kitaplıkları içeren uygulamalar desteklenmeyebilir.
- Modeller ekran boyutunu Android’e uygular. iOS, üretici arayüzü veya gerçek donanım emüle edilmez. 160 dpi kullanılır. Bazı APK’lar kendi yönünü sabitler.
- Ekran ADB üzerinden PNG kareleriyle iletilir. Ağ hızına bağlı gecikme vardır. Dokunma, basılı tutma ve tek parmakla kaydırma, parmağını kaldırdığında iletilir. Ses ve çoklu dokunma desteklenmez.
- APK ve parola yalnızca güvendiğin sunucuya gönderilmeli. Aynı GitHub Pages alanındaki başka uygulamalarla tarayıcı kökeni ortak olduğundan hassas testleri doğrudan özel HTTPS adresinde yap.
