# Outdoor E-Ticaret Platformu — Proje Paketi

Bu paket, outdoor içerikleri yayımlayan ve outdoor ekipmanları satan tek mağazalı bir e-ticaret platformunun Antigravity ile geliştirilmesi için hazırlanmıştır.

## Dosyalar

1. `01_URUN_GEREKSINIMLERI_VE_MIMARI.md`
   - Ürün vizyonu, kullanıcı rolleri, mağaza ve yönetim paneli gereksinimleri
   - Önerilen teknik mimari, veri modeli, güvenlik ve kalite koşulları
2. `02_XML_ENTEGRASYON_TASARIMI.md`
   - Tedarikçi XML içe aktarma ve entegratör XML dışa aktarma sistemi
   - Alan eşleme, çakışma, önizleme, senkronizasyon, hata ve güvenlik kuralları
3. `03_UYGULAMA_PLANI_VE_KABUL_KRITERLERI.md`
   - Aşamalı geliştirme planı, test kapsamı ve tamamlanma kriterleri
4. `04_ANTIGRAVITY_MASTER_PROMPT.md`
   - Antigravity Agent'a doğrudan verilecek ana uygulama promptu

## Başlangıç varsayımları

- Platform, birden fazla bağımsız satıcının mağaza açtığı pazar yeri değildir; ürünleri işletme ve yetkilendirilmiş personel yönetir.
- Varsayılan dil Türkçe, varsayılan para birimi TRY ve varsayılan operasyon ülkesi Türkiye'dir.
- Marka adı, logo, alan adı, ödeme sağlayıcısı, kargo sağlayıcısı ve e-fatura/ERP entegrasyonu daha sonra seçilebilir.
- Kart verisi uygulamada saklanmaz; ödeme, seçilecek lisanslı sağlayıcının güvenli sayfası veya SDK'sı üzerinden yapılır.
- Tedarikçi XML'lerinden ürün alınabilir. Sistemdeki ürünler de bir veya daha fazla entegratör şemasına göre XML olarak sunulabilir.
- İlk sürüm web tabanlı ve mobil uyumludur. Mobil uygulama, çok satıcılı pazar yeri ve gelişmiş ERP işlevleri ilk sürüm kapsamı dışındadır.

## Antigravity'de kullanım

Bu dört Markdown dosyasını proje kök dizinine ekleyin. Ardından `04_ANTIGRAVITY_MASTER_PROMPT.md` içindeki promptu Antigravity Agent'a verin. Agent'ın önce dokümanları okumasını, mevcut depoyu incelemesini ve aşama kontrol listesini oluşturmasını bekleyin.

## Proje içinde sonradan doldurulacak kararlar

- Marka adı ve alan adı
- Logo ve kurumsal kimlik dosyaları
- Ödeme sağlayıcısı
- Kargo sağlayıcısı veya sabit kargo modeli
- E-posta/SMS sağlayıcısı
- Fatura/e-arşiv/ERP entegrasyonu
- Tedarikçi XML örnekleri ve entegratörlerin beklediği XML şemaları
- İade, teslimat, gizlilik, çerez ve satış sözleşmesi metinleri

