# Perakende Üretim & Sipariş Yönetim Sistemi

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)](https://www.typescriptlang.org/)
[![Electron](https://img.shields.io/badge/Electron-28-purple)](https://www.electronjs.org/)
[![React](https://img.shields.io/badge/React-18-blue)](https://reactjs.org/)

Electron.js tabanlı masaüstü ERP uygulaması - Üretim planlama ve sipariş yönetimi için compact çözüm.

## 🎯 Proje Amacı

Bu uygulama, perakende işletmeleri için geliştirilmiş küçük ölçekli bir üretim ve sipariş yönetim sistemidir. Manuel WhatsApp/mail sipariş süreçlerini dijitalleştirerek:

- ✅ Mağazalardan siparişleri standart bir ekranda toplar
- ✅ Siparişleri otomatik olarak üretim bantlarına göre hesaplar
- ✅ Üretime sade, hatasız, net PDF/Excel icmaller verir

## 🚀 Özellikler

### Ana Modüller

1. **Ürün & Hammadde Eşleştirme**
   - Paketli ürünleri KG hammadde kartlarına bağlama
   - Üretim bandı tanımlama (Yaka1, Yaka2, El işçiliği)
   - Gramaj/katsayı yönetimi

2. **Kullanıcı & Mağaza Yönetimi**
   - Rol bazlı yetkilendirme (Admin, Merkez, Mağaza)
   - Mağaza-kullanıcı ilişkilendirme

3. **Sipariş Girişi (Mağaza)**
   - Basit, anlaşılır arayüz
   - Son hafta satış ve stok bilgisi
   - Toplu sipariş girişi

4. **Sipariş Havuzu (Merkez)**
   - Tüm siparişleri tek havuzda görüntüleme
   - Sipariş onaylama ve kontrol
   - Durum bazlı filtreleme

5. **Üretim İcmali**
   - Otomatik üretim hesaplama
   - Hammadde bazında KG toplama
   - PDF/Excel rapor üretimi
   - Üretim bandı bazlı gruplama

## 🛠️ Teknoloji Stack

- **Electron.js** - Masaüstü uygulama
- **React + TypeScript** - Modern UI geliştirme
- **SQLite** - Offline veritabanı
- **Ant Design** - ERP tarzı UI komponenleri
- **jsPDF + ExcelJS** - Raporlama

## 📦 Kurulum

### Gereksinimler
- Node.js 18+
- npm veya yarn

### Adımlar

```bash
# Bağımlılıkları yükle
npm install

# Geliştirme modunda çalıştır
npm run electron:dev

# Production build
npm run electron:build
```

## 📁 Proje Yapısı

```
├── electron/              # Electron ana süreç
│   ├── main.ts
│   └── preload.ts
├── src/
│   ├── components/       # React bileşenleri
│   ├── pages/            # Sayfa bileşenleri
│   ├── services/         # Servis katmanı
│   │   ├── db.ts         # Veritabanı
│   │   ├── production.ts # Üretim hesaplama
│   │   └── export.ts     # PDF/Excel
│   ├── types/            # TypeScript tipleri
│   └── App.tsx
├── package.json
└── vite.config.ts
```

## 💡 Kullanım

### Yeni Sipariş Girişi
1. Sipariş Girişi ekranına git
2. Kullanıcı ve mağaza seç
3. Ürünler için miktar gir
4. Siparişi kaydet

### Üretim İcmali Oluşturma
1. Üretim İcmali ekranına git
2. Onaylanan siparişleri seç
3. Üretim tarihi belirle
4. Hesapla ve önizle
5. PDF/Excel indir veya kaydet

## 📊 Veri Modeli

- **stores** - Mağaza bilgileri
- **users** - Kullanıcılar ve roller
- **raw_materials** - KG bazlı hammaddeler
- **products** - Paketli ürünler
- **orders** - Siparişler
- **order_items** - Sipariş kalemleri
- **production_summaries** - Üretim icmalleri

Detaylı dokümantasyon için [PROJECT_DOCUMENTATION.md](./PROJECT_DOCUMENTATION.md) dosyasına bakın.

## 🔮 Gelecek Özellikler

- [ ] ERP entegrasyonu (veri okuma)
- [ ] Kullanıcı giriş ve yetkilendirme
- [ ] Gelişmiş raporlama ve dashboard
- [ ] Stok senkronizasyonu
- [ ] Üretim takip ekranı

## 📝 Lisans

MIT License - Detaylar için [LICENSE](./LICENSE) dosyasına bakın.

## 🤝 Katkıda Bulunma

Katkılarınızı bekliyoruz! Issue açabilir veya pull request gönderebilirsiniz.

---

**Not:** Bu proje Electron.js ile geliştirilmiş bir masaüstü uygulamadır ve offline çalışır.
