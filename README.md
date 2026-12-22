# CepView

[Uygulamayı aç](https://besaworks.github.io/cepview/)

Uzun adresler yazarken otomatik olarak alt satıra geçer. GitHub Pages adresini gir, telefonu veya tableti ve tarayıcıyı seç. Cihaz ekrana otomatik sığar. Cihazı döndürebilir ve tarayıcı çubuklarını gizleyebilirsin.
Üstteki **Tam ekran** düğmesi seçili cihazı ekran oranını koruyarak büyütür. Sağ üstteki küçültme düğmesiyle çıkabilirsin.

Safari’yi seçtikten sonra tarayıcı menüsünün altındaki düğmelerden Sıkıştırılmış, Alt veya Üst görünümünü seç. Sıkıştırılmış görünümde alttaki iki araç satırı birleşir. iOS Chrome adres çubuğunu da Üst veya Alt konuma taşıyabilirsin.

Cihaz listesinde 29 telefon ve 6 tablet bulunur. iPhone 16e ve 17e için 390 × 844 çentikli ekran kullanılır. Tablet profillerinin dikey ekran ölçüleri aşağıdadır. Yatayda genişlik ve yükseklik yer değiştirir.

| Tablet | CSS piksel |
| --- | --- |
| iPad mini (A17 Pro) | 744 × 1133 |
| iPad Air 11″ | 820 × 1180 |
| iPad Pro 13″ | 1032 × 1376 |
| Galaxy Tab A9 | 600 × 1005 |
| Pixel Tablet | 800 × 1280 |
| Galaxy Tab S10+ | 876 × 1400 |

- iPhone’da Safari → Paylaş → Ana Ekrana Ekle.
- Android ve Windows’ta Chrome veya Edge menüsünden yükle.
- Yerelde çalıştırmak için proje klasöründe `python3 -m http.server 8080` çalıştır ve http://localhost:8080 adresini aç.

35 cihaz profilindeki CSS ölçüleri ve araç çubukları yaklaşık değerlerdir. S26 FE bir tahmindir. Gerçek tarayıcı motoru, kullanıcı aracısı ve ekran yoğunluğu değişmez. iframe kısıtlamaları olan siteler çalışmayabilir. Yalnızca güvendiğin sayfaları aç. GitHub Pages altında aynı origin üzerinde çalışan projeler birbirlerinin verilerine erişebilir.

`viewport-fit=cover` kullanan ve CepView ile aynı adreste (origin) duran siteler çentiğin ve ana ekran çizgisinin altına kadar uzanır; `env(safe-area-inset-*)` değerleri seçili cihaza göre verilir. Başka adresteki siteler çentiğin yanında kalan alanda gösterilir ve bu değerleri alamaz.

Bağımlılık ve derleme gerekmez. GitHub Pages kaynağı main dalının kök dizinidir. Arayüz dosyaları değiştiğinde sw.js içindeki önbellek sürümünü güncelle.

Küçültülmüş iPhone SE (2022) önizlemesinde aynı kökenden açılan Flutter Web uygulamaları için dokunma toleransı uygulanır. Parmağın ilk temastan itibaren hareketi ana ekranda 14 CSS pikselin altında kaldığında dokunma ilk noktada tamamlanır. Bu mesafeyi geçen sürüklemeler normal şekilde iletilir.
