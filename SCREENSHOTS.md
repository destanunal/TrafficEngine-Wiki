# Gerçek oyun görüntüleri

Kullanılan görseller [Traffic Engine galerisinden](https://www.curseforge.com/minecraft/mc-mods/trafficengine/gallery) alınmıştır. Bunlar menülerin daha önce yayımlanmış görüntüleridir. Yerleşimi sürüm değiştiğinde yeniden denetleyin.

- [Kavşak](https://media.forgecdn.net/attachments/2281/625/2026-11-26_21-58-32-png.png) → static/junction.png
- [Boya fırçası](https://media.forgecdn.net/attachments/2174/816/pbm-png.png) → static/brush.png
- [Trafik lambası](https://media.forgecdn.net/attachments/2174/900/2026-11-06_16-39-44-png.png) → static/signals.png

## Eksik ana ekranlar

Kararlı sürümle temiz bir yaratıcı dünya açın. Sohbeti kapatın, arayüz ölçeğini okunur seçin. F2 ile çekin. EN ve TR için oyun dilini değiştirin. Profilin screenshots klasöründen PNG alın. Sunucu adı ve oyuncu bilgilerini kontrol edin.

| Dosya kökü | Görüntüye ulaşma |
| --- | --- |
| construction | Yol yapım aracıyla iki yüzeye, sonra havaya sağ tıklayın. Malzemeler ve önizleme görünsün. |
| controller | Kontrolcüye anahtarla sağ tıklayın. Program düzenleyicisini de iki yönle çekin. |
| stencil | Fırçayla havaya sağ tıklayıp özel çizimi açın. Kalem ve PNG içe aktarımı görünsün. |
| workbench | Levha çalışma masasına katalog yerleştirin. Artı ile şekil seçip çizim ekranını açın. |
| direction | Yön tabelasına anahtarla sağ tıklayın. İki satır ve iki ok girin. |
| displays | LED ekrana anahtarla sağ tıklayın. Palet ve 8 × 8 alanı gösterin. Bilgi ekranı ve hız tabelasını ayrıca çekin. |
| blueprint | Aletle köşeleri seçip havaya sağ tıklayın. Malzeme ve tekrar ayarlarını gösterin. |
| warning | Uyarı ışığına anahtarla sağ tıklayın. Çift lamba ve özel adımları açın. |

Ek çekimler için fırçanın alan, çizgi ve favoriler bölümlerini, lamba sinyal ve kontrol sekmelerini, sokak lambası kartını ve sürgülü durağı kaydedin.

## İşaretleme

PNG dosyasını static içine koyun. src/components/Kit.tsx içindeki maps tablosuna dosya adına göre [yatay yüzde, dikey yüzde, İngilizce, Türkçe] dizileri ekleyin. İki MDX dosyasındaki Kit içe aktarımına Figure ekleyin. Örnek olarak docs/brush.mdx kullanılabilir. Figure bileşeninde file uzantısız dosya adıdır. Her dilde alt yazı ve nokta yerini kontrol edin. Gerçek kare gelene kadar eksik dosyaya bağlantı eklemeyin.
