# CepView ile telefondan APK testi

[CepView](https://besaworks.github.io/cepview/) herkese açık bir arayüzdür. **APK seç** düğmesi önce kendi GitHub Actions deponu hazırlamana, ardından Tailscale ile özel bağlantı kurmana yardımcı olur. Dosya seçimi oturum doğrulanınca açılır. Web önizlemesi için bu ayarlara gerek yoktur.

### 1. GitHub Actions’ı kendi hesabında hazırla

1. CepView’da **APK seç** düğmesine bas. İlk kullanımda **Kodu kopyala** düğmesine dokun ve [GitHub Gist](https://gist.github.com/) sayfasına kendi GitHub hesabınla giriş yap.
2. Yeni Gist’in içerik alanına yalnızca kopyaladığın kodu yapıştır. **Create secret gist** ile kaydet ve oluşturulan sayfanın adresini kopyala. Bağlantıyı bilen herkes içeriği okuyabilir. Buraya hiçbir parola, anahtar veya kişisel veri ekleme.
3. CepView’a dön, adresi **Gist bağlantın** alanına yapıştır ve **Hesabımı doğrula** düğmesine bas. Kod 10 dakika geçerlidir. Doğrulama bitince Gist’i silebilirsin.
4. CepView ana depoyu veya hesabındaki mevcut kopyayı otomatik seçer. Yalnızca kopyan yoksa **CepView’ı hesabıma kopyala** bağlantısı görünür. GitHub’da kişisel hesabını seç, **Create fork** ile kopyala ve geri dönüp **Tekrar kontrol et** düğmesine dokun. Eski bir kopyada **Sync fork** ile güncellemeleri inceleyip al. Kendi GitHub Pages siteni yayımlamana gerek yok.
5. **Depomda Actions’ı aç** bağlantısına dokun. Kopyalarda iş akışları kapalı olabilir. Çalıştıracağın kodu incele ve GitHub isterse **I understand my workflows, go ahead and enable them** ile etkinleştir. CepView’a dönüp **Tailscale’e geç** düğmesine bas.

GitHub Pages tarayıcındaki GitHub oturumunu okuyamaz. Bu nedenle ilk eşleştirme, Gist içeriğini ve sahibini GitHub API üzerinden kontrol eder. CepView, sonraki ziyaretlerde deponu bulmak için bu tarayıcıda yalnızca GitHub kullanıcı adını ve hesap numaranı hatırlar. Gist bağlantını saklamaz. **Hesabı değiştir** ile bu seçimi silebilirsin. Bu işlem GitHub’da oturum açma veya Actions başlatma yetkisi vermez.

İş akışını yalnızca kişisel deponun sahibi `main` dalında elle başlatabilir. Kuruluş depoları desteklenmez. APK, GitHub’ın senin depon için ayırdığı geçici Ubuntu makinesinde çalışır. Özel anahtarlar diğer kopyalara aktarılmaz. Her test kendi hesabının GitHub Actions kullanımına dahildir. Hesap ve depo türüne göre kota veya ücret uygulanabilir. [GitHub ücretleri](https://docs.github.com/en/billing/concepts/product-billing/github-actions) ve [Tailscale planları](https://tailscale.com/pricing) güncel koşulları gösterir. Yalnızca projeyle ilgili kısa geliştirme ve test oturumları için kullan.

### 2. Tailscale’i bir kez kur

1. Telefonuna [Tailscale](https://tailscale.com/download) kur, hesabınla oturum aç. Yalnızca kendi cihazlarının olduğu bir ağ kullan. [DNS ayarları](https://login.tailscale.com/admin/dns) bölümünden MagicDNS ve HTTPS Certificates özelliklerini etkinleştir. HTTPS sertifikasının alan adı genel sertifika günlüklerinde görünebilir.
2. [Access controls](https://login.tailscale.com/admin/acls) ayarlarında mevcut politikanın `tagOwners` alanına `"tag:cepview-test": ["autogroup:admin"]` girdisini ekle. Mevcut politikayı silme. Telefonunun test etiketine TCP 443 üzerinden ulaşabildiğini kontrol et. Paylaşılan ağda erişimi kendi hesabına sınırla. Test cihazına diğer makinelerine erişim izni verme.
3. [Tailscale OAuth clients](https://login.tailscale.com/admin/settings/oauth) sayfasında yalnızca **Auth Keys → Write** kapsamı ve **tag:cepview-test** etiketiyle istemci oluştur. İstemci kimliğini ve sırrını sakla.
4. CepView’daki **depona üç gizli anahtarı ekle** bağlantısını aç. Kendi GitHub deponun **Settings → Secrets and variables → Actions** bölümünde **New repository secret** ile aşağıdaki üç girdiyi ayrı ayrı kaydet. Anahtarları depoya, sohbete veya iş akışı girdilerine yazma.

| Ad | Değer |
|---|---|
| TS_OAUTH_CLIENT_ID | Tailscale istemci kimliği |
| TS_OAUTH_SECRET | Tailscale istemci sırrı |
| CEPVIEW_KEY | Parola yöneticinde oluşturduğun en az 32 karakterlik rastgele, boşluksuz parola. Bu parolayı CepView’a da gireceksin. |

İstersen kendi deponun **Actions → Android emülatörü doğrulama** iş akışı ile anahtar gerektirmeyen örnek APK testini çalıştırabilirsin. Bu test yalnızca Android kurulumunu, ekranı ve dokunmayı denetler.

### 3. Her testte oturumu başlat ve APK’yı seç

1. Telefonda Tailscale’i bağla. [CepView](https://besaworks.github.io/cepview/) içinde **APK seç** ile deponu kontrol edip **Tailscale’e geç**. **Kendi test oturumumu başlat** bağlantısı senin deponun **Actions → CepView APK testi** sayfasını açar. **Run workflow** ile **main** ve 10, 20 veya 30 dakika seç. Başlatma düğmesi görünmüyorsa GitHub’ı tarayıcıda masaüstü görünümünde aç.
2. “Telefonundan canlı APK testi yap” adımını bekle. [Tailscale cihazları](https://login.tailscale.com/admin/machines) listesindeki güncel **cepview-test** makinesinin tam DNS adını kopyala. Örnek adres `https://cepview-test.ornek.ts.net`. Aynı isimde eski bir kayıt kalmışsa son ek değişebilir.
3. CepView’a dön. Kendi test makinenin adresini doğrula ve **CEPVIEW_KEY** için belirlediğin parolayı gir. **Bağlantıyı doğrula** ile oturumun seçtiğin depoya ait olduğunu kontrol et. GitHub parolanı veya Tailscale OAuth sırrını CepView’a girme. Tarayıcı özel ağ bağlantısını engellerse test makinesinin HTTPS adresini doğrudan açıp aynı işlemi oradan yap. CepView son doğrulanan depo ve adresi hatırlar. Anahtar yalnızca sayfa belleğinde tutulur.
4. **APK dosyası seç → Yükle ve aç** ile güvendiğin bir APK yükle. İlk açılış birkaç dakika sürebilir. **Web’e dön** emülatörü kapatır. Süre dolmadan işi bitirmek için GitHub’da **Cancel workflow** seç. Oturumun süresi dolduğunda makine silinir. APK ve ekran görüntüleri iş çıktısına eklenmez.

## Sınırlar

- Tek kullanıcı, tek geçici emülatör. Birden fazla sekmeden bağlanırsan aynı ekranı kontrol edersin. APK yüklemeleri çalıştırıcıdaki geçici dizinde işlenir. Sekmeyi kapatmak tek başına çalışan oturumu sonlandırmaz.
- En fazla 300 MiB, başlatılabilir, imzalı tek APK. Evrensel veya x86_64 kullan. AAB, bölünmüş paketler ve yalnızca ARM kitaplıkları içeren uygulamalar desteklenmeyebilir.
- Modeller ekran boyutunu Android’e uygular. iOS, üretici arayüzü veya gerçek donanım emüle edilmez. 160 dpi kullanılır. Bazı APK’lar kendi yönünü sabitler.
- Ekran ADB üzerinden PNG kareleriyle iletilir. Ağ hızına bağlı gecikme vardır. Dokunma, basılı tutma ve tek parmakla kaydırma, parmağını kaldırdığında iletilir. Ses ve çoklu dokunma desteklenmez.
- APK ve parola yalnızca güvendiğin sunucuya gönderilmeli. Aynı GitHub Pages alanındaki başka uygulamalarla tarayıcı kökeni ortak olduğundan hassas testleri doğrudan özel HTTPS adresinde yap.
