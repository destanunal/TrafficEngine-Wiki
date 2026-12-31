# Gerçek oyun görüntüleri

Aşağıdaki üç görsel [Traffic Engine galerisinden](https://www.curseforge.com/minecraft/mc-mods/trafficengine/gallery) alınmıştır. Bunlar menülerin daha önce yayımlanmış görüntüleridir. Yerleşimi sürüm değiştiğinde yeniden denetleyin.

- [Kavşak](https://media.forgecdn.net/attachments/2281/625/2026-11-26_21-58-32-png.png) → static/junction.png
- [Boya fırçası](https://media.forgecdn.net/attachments/2174/816/pbm-png.png) → static/brush.png
- [Trafik lambası](https://media.forgecdn.net/attachments/2174/900/2026-11-06_16-39-44-png.png) → static/signals.png

## Yeniden çekilecek ekranlar

- 2.8 trafik lambası ayarlarında Genel bölümünü, 3+1 veya 2+2 yerleşimini ve ayrı ID ayarını kaydedin. Önceki arayüz görseli lamba rehberinden kaldırıldı.
- Kavisli bir LED direğin şerit, parlaklık ve senkronizasyon seçeneklerini çekin. Yaya geçidi zemin lambası için modül seçimini ve geçidin bitmiş hâlini ayrıca kaydedin.
- Talep düğmesini bekleme, onay halkası ve geçiş göstergesi durumlarında çekin.

## 2.6 geliştirme istemcisinde çekilen ekranlar

12 Aralık 2026 tarihinde ayrı bir yaratıcı dünyada F2 ile alınan İngilizce ekranlar iki dilde ortak kullanılır. Açıklama noktaları çevrilmiştir. Yol planlayıcısının 2.7 ekranı yeniden çekilecek. Aşağıdaki adımlar yeni çekimler içindir.

Kararlı sürümle temiz bir yaratıcı dünya açın. Sohbeti kapatın, arayüz ölçeğini okunur seçin. F2 ile çekin. EN ve TR için oyun dilini değiştirin. Profilin screenshots klasöründen PNG alın. Sunucu adı ve oyuncu bilgilerini kontrol edin.

| Dosya kökü | Görüntüye ulaşma |
| --- | --- |
| construction | 2.7’de Yol Yapım Aracıyla üç rota noktası seçip Shift + sağ tıkla planlayıcıyı açın. Rota, malzemeler ve çizgi ayarı görünsün. Mevcut 2.6 ekranı rehberden kaldırıldı. |
| controller, schedule | Kontrolcüye anahtarla sağ tıklayın. Program düzenleyicisini de iki yönle çekin. |
| stencil | Fırçayla havaya sağ tıklayıp özel çizimi açın. Kalem ve PNG içe aktarımı görünsün. |
| workbench, parking, catalogue | Levha çalışma masasına katalog yerleştirin. Artı ile şekil seçip çizim ekranını açın. |
| direction | Yön tabelasına anahtarla sağ tıklayın. İki satır ve iki ok girin. |
| displays | LED ekrana anahtarla sağ tıklayın. Palet ve 8 × 8 alanı gösterin. Bilgi ekranı ve hız tabelasını ayrıca çekin. |
| blueprint | Aletle köşeleri seçip havaya sağ tıklayın. Malzeme ve tekrar ayarlarını gösterin. |
| warning | Uyarı ışığına anahtarla sağ tıklayın. Çift lamba ve özel adımları açın. |

Henüz çekilmeyen ek görüntüler için Türkçe arayüzü, bilgi ve hız ekranlarını, uyarı lambasının adım düzenleyicisini, planın dolu önizlemesini, fırçanın alan, çizgi ve favoriler bölümlerini, lamba sinyal ve kontrol sekmelerini, sokak lambası kartını ve sürgülü durağı kaydedin.

## İşaretleme

PNG dosyasını static içine koyun. src/components/Kit.tsx içindeki maps tablosuna dosya adına göre [yatay yüzde, dikey yüzde, İngilizce, Türkçe] dizileri ekleyin. İki MDX dosyasındaki Kit içe aktarımına Figure ekleyin. Örnek olarak docs/brush.mdx kullanılabilir. Figure bileşeninde file uzantısız dosya adıdır. Her dilde alt yazı ve nokta yerini kontrol edin. Gerçek kare gelene kadar eksik dosyaya bağlantı eklemeyin.
