# AdFree Games — iOS uygulaması için ürün özeti

17 Aralık 2026 · Fikir aşaması · Bir sonraki adım ürün tasarımı

AdFree Games, geliştiricinin kendi oyun ve uygulamalarını iPhone’dan tek yerde takip etmesini sağlar. Kullanıcı sabah uygulamayı açtığında hangi sürümün incelemeden çıktığını, son rapor gününde kaç indirme ve satın alma gerçekleştiğini görebilmeli. Bir oyunu seçtiğinde o oyunun performansını ve erişilebiliyorsa Game Center sıralamasını inceleyebilmeli.

## Kesinleşen kararlar

- Uygulama native iOS olacak. Web uygulaması veya PWA yapılmayacak.
- Uygulamaya ait bir backend, bulut veritabanı veya bildirim sunucusu olmayacak. iPhone doğrudan Apple servisleriyle iletişim kuracak.
- Amaç portföyü izlemek. İlk tasarımda yayınlama, fiyat değiştirme veya skor silme gibi yazma işlemleri yok.
- Bu belge ilerideki tasarım görüşmesinin başlangıç noktasıdır. Ekran düzeni ve teknoloji seçimleri henüz kesinleşmedi. Repodaki mevcut destek ve gizlilik sitesi ayrı kalacak.

## Kullanıcının yanıt aradığı sorular

| Soru | Ekranda gösterilecek bilgi | Veri kaynağı ve sınırı |
|---|---|---|
| Hangi uygulamam hangi aşamada? | Uygulama adı, platform, sürüm, yayın ve inceleme durumu | App Store Connect API üzerinden uygulama ve sürüm sorgusu doğrulandı. Açılışta ve elle yenilemede son durum alınabilir. |
| Kaç kişi indirdi? | İlk indirmeler, yeniden indirmeler ve ülke dağılımı | Sales and Trends günlük raporları ertesi gün yayımlanır. İndirme adedi benzersiz kişi sayısı olarak sunulmaz. |
| Neler satın alındı? | Oyun ve ürün bazında adet, iade, satış tutarı ve tahmini geliştirici geliri | Rapor erişimi ve ürün türleri gerçek hesapta doğrulanmalı. Anlık işlem bildirimi bu kapsamda yok. |
| Lider kim, kaç puanı var? | Oyun ve skor tablosu bazında sıra, oyuncu görünen adı ve skor | Ayrı bir iOS uygulamasından mevcut oyunların sıralamalarını okuma imkânı henüz doğrulanmadı. |

Uygulama listesi Apple hesabından gelmeli. Yeni bir oyun eklendiğinde uygulama güncellemesi gerekmemeli. Yayındaki sürümle incelemedeki yeni sürüm aynı anda görünmeli. Örneğin 1.0 yayındayken 1.1 incelemeye gönderilirse kullanıcı her iki durumu da görebilmeli.

## Önerilen kullanım akışı

1. **İlk bağlantı.** Kullanıcı kendi hesabına erişimi cihazda tanımlar. Uygulama, sürüm bilgisi ve satış raporu erişimini ayrı ayrı sınar. Rapor yetkisi eksikse durum takibi çalışmaya devam eder.
2. **Genel bakış.** Üstte son rapor gününün toplam indirme, satın alma ve gelir bilgileri yer alır. Altında uygulamalar ve sürüm durumları listelenir. Kullanıcı yenileyerek son değişiklikleri kontrol eder.
3. **Uygulama detayı.** Seçilen oyunda sürümler, indirme eğilimi, ülke dağılımı ve ürün bazında satışlar incelenir. Günlük, haftalık ve aylık dönemler arasında geçiş yapılır. Sıralama alanı, erişim doğrulanırsa eklenir.
4. **Ayarlar.** Bağlantı durumu, son başarılı güncelleme, erişim bilgilerini değiştirme ve cihazdaki bilgileri silme seçenekleri değerlendirilir.

İlk tasarımda Genel Bakış, Uygulamalar, Analiz, Gelir ve Ayarlar başlıkları düşünülebilir. Analiz ve Gelir ekranlarının ayrı sekmeler olması gerekip gerekmediğini prototipte değerlendir.

### Verinin ne kadar güncel olduğunu göster

- Durum kartında son başarılı sorgunun saatini, satış ve indirme kartlarında raporun ait olduğu tarihi göster. Bugün yapılan yenileme dünkü raporu bugünün verisine dönüştürmez.
- Rapor henüz yayımlanmadıysa “Rapor bekleniyor”, erişim yoksa “Yetki gerekli” göster. Yalnızca doğrulanmış sıfır değerleri 0 olarak yaz.
- Çevrimdışıyken son kayıtları tarihleriyle göster. Yenileme hatasında geçerli kayıtları koru. Aynı rapor tekrar indirildiğinde toplamları iki kez artırma.
- Para birimlerini kur dönüşümü olmadan toplama. Satış tutarını, tahmini geliştirici gelirini ve kesinleşmiş ödemeyi ayrı tut. Geçmiş eksikse toplamın kapsadığı tarih aralığını göster.

## Teknik sınırlar ve güvenlik

**Cihazda erişim.** SwiftUI, Swift Charts, SwiftData, URLSession ve CryptoKit olası araçlar. Apple özel anahtarların istemci koduna eklenmemesini öneriyor. Uygulama paketine, kaynak koda, loglara veya repoya özel anahtar koyma. Kişisel kullanım için ayrı ve en az yetkili bir ekip anahtarını kullanıcının cihazda içeri aktarması, Keychain’de saklaması ve kısa ömürlü JWT üretmesi değerlendirilebilir. Cihazda anahtar tutmanın riskini, iptal sürecini ve dağıtım yöntemini tasarımdan önce değerlendir. Bireysel API anahtarları Sales and Finance erişimi sağlamaz.

**Güncelleme ve bildirimler.** iOS arka plan yenilemesinin zamanını belirler. Başarılı bir yenilemede değişiklik algılanırsa yerel bildirim düşünülebilir. Uygulama kapalıyken anlık inceleme, satın alma veya iade bildirimi garanti edilemez. Apple’ın webhook ve sunucu bildirimleri için gerekli sunucu bu projede kurulmayacak.

**Game Center.** App Store Connect arayüzünde canlı skor tablolarının ilk 100 kaydı görülebilir. Bu, aynı kayıtların API üzerinden okunabildiğini kanıtlamaz. GameKit’in oyun kimliği ve varsa Game Center grup kurallarını gerçek bir oyunla doğrula. Erişim sağlanamazsa ilgili oyunun ASC ekranına yönlendirmeyi değerlendir. Mevcut oyunları değiştirme veya ayrı skor sunucusu kurma.

**Sonraki seçenekler.** Yorumlar, puanlar, build takibi, Face ID, widget ve yerel bildirimler ilk tasarım sonrasında değerlendirilebilir. Anlık aktif oyuncu sayısı ve bölüm telemetrisi mevcut kapsamın dışında.

## Tasarımı devralacak ajan için

Önce yalnızca tasarım üzerinde çalış. Kodlamaya başlamadan kullanıcıyla aşağıdaki konuları netleştir.

1. Uygulama yalnızca geliştiricinin kendi iPhone’unda mı çalışacak? Dağıtım biçimi ve anahtar saklama riski kabul edilebilir mi?
2. Satış raporu için gereken ekip rolü ve satıcı numarası mevcut mu? İzinli bir örnek raporda indirme, satın alma, iade ve para birimi alanlarını doğrula.
3. Game Center sıralaması ayrı uygulamadan okunabiliyor mu? Okunamıyorsa ASC’ye yönlendirme kullanıcı için yeterli mi?
4. Ana ekranda en önemli karşılaştırma hangisi? Son rapor günü, son yedi gün veya aylık eğilim seçeneklerini kullanıcıyla değerlendir.

İlk tasarım çıktısı olarak genel bakış ve oyun detayı için ekran taslakları hazırla. Yayında ve incelemede iki sürümü olan bir oyunu, raporu beklenen bir günü ve çevrimdışı görünümü örnekle. Temsili sayıları açıkça işaretle. Kullanıcı tasarımı onaylayana kadar uygulama geliştirmesine geçme.

## Apple kaynakları

- [API anahtarları, roller ve güvenlik](https://developer.apple.com/documentation/appstoreconnectapi/creating-api-keys-for-app-store-connect-api)
- [Satış raporlarının yayın ve saklama süreleri](https://developer.apple.com/help/app-store-connect/reference/reporting/sales-and-trends-reports-availability)
- [iOS arka plan yenilemesi](https://developer.apple.com/documentation/backgroundtasks/choosing-background-strategies-for-your-app)
- [Game Center skor yönetimi](https://developer.apple.com/help/app-store-connect/configure-game-center/manage-scores-and-players/) ve [GameKit skor tabloları](https://developer.apple.com/documentation/gamekit/gkleaderboard)
- [Uygulama durumu bildirimleri](https://developer.apple.com/help/app-store-connect/manage-your-team/manage-webhooks) ve [satın alma bildirimleri](https://developer.apple.com/documentation/appstoreservernotifications/notificationtype)
