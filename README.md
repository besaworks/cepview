# CepView

[Uygulamayı aç](https://besaworks.github.io/cepview/)

Uzun adresler yazarken otomatik olarak alt satıra geçer. GitHub Pages adresini gir, telefonu, tableti veya masaüstünü ve tarayıcıyı seç. Cihaz ekrana otomatik sığar. Cihazı döndürebilir ve tarayıcı çubuklarını gizleyebilirsin.
Üstteki **Tam ekran** düğmesi seçili cihazı ekran oranını koruyarak büyütür. Sağ üstteki küçültme düğmesiyle çıkabilirsin.

Safari’yi seçtikten sonra tarayıcı menüsünün altındaki düğmelerden Sıkıştırılmış, Alt veya Üst görünümünü seç. Sıkıştırılmış görünümde alttaki iki araç satırı birleşir. iOS Chrome adres çubuğunu da Üst veya Alt konuma taşıyabilirsin. iPhone’larda çubuklar iOS 26’nın koyu görünümüne göre çizilir; yatay Safari’nin tek görünümü vardır, yatay Chrome’un düğmeleri sağda durur.

Cihaz listesinde 29 telefon, 6 tablet ve 2 masaüstü ekranı (üçer boyutla) bulunur. iPhone 16e ve 17e için 390 × 844 çentikli ekran kullanılır. Tablet profillerinin dikey ekran ölçüleri aşağıdadır. Yatayda genişlik ve yükseklik yer değiştirir.

| Tablet | CSS piksel |
| --- | --- |
| iPad mini (A17 Pro) | 744 × 1133 |
| iPad Air 11″ | 820 × 1180 |
| iPad Pro 13″ | 1032 × 1376 |
| Galaxy Tab A9 | 600 × 1005 |
| Pixel Tablet | 800 × 1280 |
| Galaxy Tab S10+ | 876 × 1400 |

| Ekran boyutu | Desktop 16:9 | Desktop 16:10 |
| --- | --- | --- |
| 1080p / 1200p | 1920 × 1080 | 1920 × 1200 |
| 2K | 2560 × 1440 | 2560 × 1600 |
| 4K | 3840 × 2160 | 3840 × 2400 |

Listeden **Desktop 16:9** veya **Desktop 16:10** seçilir, ekran boyutu yanındaki listeden belirlenir. **Windows** düğmesi Chrome çubuklarını ve görev çubuğunu, **macOS** düğmesi menü çubuğunu, Safari çubuğunu ve Dock’u ekler. Araç çubuğundaki çubuk düğmesi bunları gizler ve siteyi tam ekran gösterir. Ölçüler %100 ekran ölçeği içindir.

Masaüstü araç çubuğundaki klavye düğmesi Türkçe Q klavyeyi açar ve kapatır. Adres alanına veya aynı kaynaktaki bir sitenin metin alanına dokunup yazabilirsiniz. Sayısal tuşlar yatay ekranda sağda, dikey ekranda ana klavyenin altında sağda görünür. Dikey düzende gezinme ve yön tuşları sol alttadır. Klavye [bsy_canvas_web](https://github.com/besaworks/bsy_canvas_web) içindeki `data-rc-fit` işleviyle ölçeklenir.

Masaüstü seçiliyken CepView ile aynı adreste (origin) duran siteler bilgisayar tarayıcısında açılmış gibi davranır: Windows’ta Chrome, macOS’ta Safari görür; dokunmatik ekran ve hareket sensörü bulamaz. Tek parmak fare, iki parmak fare tekerleği olur; kaydırmayı tarayıcıya bırakan sayfalar tek parmakla da kayar. Telefon ile masaüstü veya Windows ile macOS arasında geçince site yeniden yüklenir. Başka adresteki siteler değiştirilemez, yalnızca ekran boyutu uygulanır.

- iPhone’da Safari → Paylaş → Ana Ekrana Ekle.
- Android ve Windows’ta Chrome veya Edge menüsünden yükle.
- Yerelde çalıştırmak için proje klasöründe `python3 -m http.server 8080` çalıştır ve http://localhost:8080 adresini aç.

37 cihaz profilindeki CSS ölçüleri ve araç çubukları yaklaşık değerlerdir. S26 FE bir tahmindir. Gerçek tarayıcı motoru değişmez; kullanıcı aracısı yalnızca aynı adresteki sitelerde ve masaüstü seçiliyken değişir. Aynı adresteki sitelerde küçük gösterilen büyük ekranlar, telefonun hafızası dolmasın diye daha az pikselle çizilir. iframe kısıtlamaları olan siteler çalışmayabilir. Yalnızca güvendiğin sayfaları aç. GitHub Pages altında aynı origin üzerinde çalışan projeler birbirlerinin verilerine erişebilir.

`viewport-fit=cover` kullanan ve CepView ile aynı adreste (origin) duran siteler çentiğin ve ana ekran çizgisinin altına kadar uzanır; `env(safe-area-inset-*)` değerleri seçili cihaza göre verilir. Başka adresteki siteler çentiğin yanında kalan alanda gösterilir ve bu değerleri alamaz. [bsy_canvas_web](https://github.com/besaworks/bsy_canvas_web) kullanan siteler telefon, tablet ve masaüstü ekranlarında kendi ölçeğiyle açılır; aynı adreste duranlar bu değerleri de alır.

Bağımlılık ve derleme gerekmez. GitHub Pages kaynağı main dalının kök dizinidir. Arayüz dosyaları değiştiğinde sw.js içindeki önbellek sürümünü güncelle.

Küçültülmüş iPhone SE (2022) önizlemesinde aynı kökenden açılan Flutter Web uygulamaları için dokunma toleransı uygulanır. Parmağın ilk temastan itibaren hareketi ana ekranda 14 CSS pikselin altında kaldığında dokunma ilk noktada tamamlanır. Bu mesafeyi geçen sürüklemeler normal şekilde iletilir.

## Markalar ve bağımsızlık

CepView bağımsız bir cihaz ve tarayıcı önizleme aracıdır. Tüm marka, ürün ve model adları ilgili hak sahiplerine aittir.

CepView, adı geçen markalarla bağlantılı değildir ve bu markalar tarafından desteklenmemektedir. Görünümler simülasyon amaçlıdır.
