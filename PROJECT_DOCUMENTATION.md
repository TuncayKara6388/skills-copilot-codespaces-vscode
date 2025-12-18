# Perakende Üretim & Sipariş Yönetim Sistemi

## Proje Özeti

Bu uygulama, perakende işletmeleri için geliştirilmiş küçük ölçekli bir üretim ve sipariş yönetim sistemidir. ERP sisteminden veri okuyarak çalışır ve manuel sipariş alma süreçlerini dijitalleştirir.

## Teknoloji Stack

### Frontend
- **Electron.js** - Masaüstü uygulama
- **React 18** - UI framework
- **TypeScript** - Tip güvenliği
- **Vite** - Build tool
- **Ant Design** - ERP tarzı UI komponenleri
- **Tailwind CSS** - Utility-first CSS
- **React Router** - Sayfa yönlendirme
- **Zustand** - State yönetimi (opsiyonel)
- **dayjs** - Tarih formatlaması

### Backend/Data
- **SQLite** - Yerel veritabanı
- **better-sqlite3** - Node.js SQLite driver

### Raporlama
- **jsPDF** - PDF oluşturma
- **jspdf-autotable** - PDF tablolar
- **ExcelJS** - Excel dosya işleme

## Veri Modeli

### Tablolar

#### stores (Mağazalar)
- id (PRIMARY KEY)
- code (UNIQUE) - Mağaza kodu
- name - Mağaza adı
- location - Lokasyon
- is_active - Aktif/Pasif durumu
- created_at - Oluşturma tarihi

#### users (Kullanıcılar)
- id (PRIMARY KEY)
- username (UNIQUE) - Kullanıcı adı
- password - Şifre
- full_name - Ad Soyad
- role - Rol (admin/merkez/magaza)
- store_id (FK) - Bağlı olduğu mağaza
- is_active - Aktif/Pasif durumu
- created_at - Oluşturma tarihi

#### raw_materials (Hammaddeler)
- id (PRIMARY KEY)
- erp_code (UNIQUE) - ERP kodu
- name - Hammadde adı
- unit - Birim (KG)
- current_stock - Mevcut stok
- created_at - Oluşturma tarihi

#### products (Ürünler)
- id (PRIMARY KEY)
- erp_code (UNIQUE) - ERP kodu
- barcode - Barkod
- name - Ürün adı
- package_size - Gramaj (GR)
- unit - Birim
- raw_material_id (FK) - Bağlı hammadde
- production_line - Üretim bandı (Yaka1/Yaka2/El işçiliği)
- coefficient - KG dönüşüm katsayısı
- is_active - Aktif/Pasif durumu
- created_at - Oluşturma tarihi

#### orders (Siparişler)
- id (PRIMARY KEY)
- order_number (UNIQUE) - Sipariş numarası
- user_id (FK) - Sipariş veren kullanıcı
- store_id (FK) - Mağaza
- status - Durum (beklemede/onaylandi/uretimde/tamamlandi)
- order_date - Sipariş tarihi
- approved_by (FK) - Onaylayan kullanıcı
- approved_at - Onay tarihi
- notes - Notlar

#### order_items (Sipariş Kalemleri)
- id (PRIMARY KEY)
- order_id (FK) - Sipariş
- product_id (FK) - Ürün
- quantity - Miktar
- last_week_sales - Son hafta satış
- current_stock - Mevcut stok

#### production_summaries (Üretim İcmalleri)
- id (PRIMARY KEY)
- summary_number (UNIQUE) - İcmal numarası
- production_date - Üretim tarihi
- created_by (FK) - Oluşturan kullanıcı
- status - Durum (planlandı/üretimde/tamamlandı)
- created_at - Oluşturma tarihi

#### production_summary_items (Üretim İcmal Kalemleri)
- id (PRIMARY KEY)
- summary_id (FK) - İcmal
- raw_material_id (FK) - Hammadde
- production_line - Üretim bandı
- total_kg - Toplam KG

## Modüller

### 1. Ürün & Hammadde Eşleştirme
- Paketli ürünleri KG hammadde kartlarına bağlama
- Üretim bandı tanımlama (Yaka1, Yaka2, El işçiliği)
- Gramaj/katsayı bilgisi girişi
- Hammadde kartı ekleme/düzenleme

**Ekran:** `/product-mapping`

### 2. Kullanıcı & Mağaza Yönetimi
- Kullanıcı tanımlama (Admin/Merkez/Mağaza rolleri)
- Mağaza tanımlama
- Kullanıcı-mağaza ilişkilendirme
- Aktif/pasif durum yönetimi

**Ekranlar:** `/users`, `/stores`

### 3. Sipariş Girişi (Mağaza)
- Mağaza kullanıcıları için sipariş ekranı
- Basit, anlaşılır arayüz
- Görüntülenen bilgiler:
  - Stok Barkod
  - Stok Adı
  - Son Hafta Satış
  - Kalan Stok
  - Sipariş Miktarı
- Arama/filtreleme
- Toplu sipariş girişi

**Ekran:** `/order-entry`

### 4. Sipariş Havuzu & Kontrol (Merkez)
- Tüm siparişlerin tek havuzda görüntülenmesi
- Sipariş onaylama
- Sipariş detay görüntüleme
- Durum bazlı filtreleme (Bekleyen/Onaylanan/Tümü)
- Sipariş kalemleri detayı

**Ekran:** `/order-pool`

### 5. Üretim Hesaplama & İcmal
- Onaylanan siparişlerden üretim hesaplama
- Hammadde bazında KG toplama
- Üretim bandı bazında gruplama
- PDF/Excel rapor üretme
- Üretim icmali kaydetme
- Siparişleri üretime aktarma

**Ekran:** `/production`

**Hesaplama Formülü:**
```
Toplam KG = (Sipariş Miktarı × Paket Gramajı × Katsayı) / 1000
```

## Kurulum

### Gereksinimler
- Node.js 18+
- npm veya yarn

### Adımlar

1. Bağımlılıkları yükleyin:
```bash
npm install
```

2. Geliştirme modunda çalıştırın:
```bash
npm run electron:dev
```

3. Production build:
```bash
npm run electron:build
```

## Proje Yapısı

```
├── electron/              # Electron ana süreç dosyaları
│   ├── main.ts           # Ana süreç
│   └── preload.ts        # Preload script
├── src/
│   ├── components/       # React bileşenleri
│   │   └── layout/       # Layout bileşenleri
│   ├── pages/            # Sayfa bileşenleri
│   │   ├── Dashboard.tsx
│   │   ├── ProductMapping.tsx
│   │   ├── UserManagement.tsx
│   │   ├── StoreManagement.tsx
│   │   ├── OrderEntry.tsx
│   │   ├── OrderPool.tsx
│   │   └── ProductionSummary.tsx
│   ├── services/         # Servis katmanı
│   │   ├── db.ts         # Veritabanı servisi
│   │   ├── production.ts # Üretim hesaplama
│   │   └── export.ts     # PDF/Excel export
│   ├── types/            # TypeScript tipleri
│   ├── App.tsx           # Ana uygulama
│   ├── main.tsx          # React giriş noktası
│   └── index.css         # Global stiller
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## Özellikler

### Mevcut Özellikler
✅ Offline çalışma (SQLite)
✅ Compact ERP tarzı UI
✅ Türkçe dil desteği
✅ Kullanıcı ve rol yönetimi
✅ Mağaza bazlı sipariş toplama
✅ Otomatik üretim hesaplama
✅ PDF/Excel rapor üretimi
✅ Üretim bandı bazlı gruplama
✅ Sipariş durum yönetimi

### Gelecek Özellikler
- [ ] ERP entegrasyonu (veri okuma)
- [ ] Kullanıcı giriş sistemi
- [ ] Yetkilendirme sistemi
- [ ] Stok senkronizasyonu
- [ ] Gelişmiş raporlama
- [ ] Dashboard istatistikleri
- [ ] Üretim takip ekranı
- [ ] Bildirim sistemi
- [ ] Veri yedekleme

## Kullanım Senaryoları

### Senaryo 1: Yeni Sipariş Girişi
1. Mağaza kullanıcısı `/order-entry` ekranına girer
2. Kullanıcı ve mağaza seçer
3. Ürünler için sipariş miktarı girer
4. "Siparişi Kaydet" butonuna tıklar
5. Sipariş "beklemede" durumunda kaydedilir

### Senaryo 2: Sipariş Onaylama
1. Merkez kullanıcısı `/order-pool` ekranına girer
2. "Bekleyen" sekmesinde siparişleri görür
3. Sipariş detayını kontrol eder
4. "Onayla" butonuna tıklar
5. Sipariş "onaylandi" durumuna geçer

### Senaryo 3: Üretim İcmali Oluşturma
1. Merkez kullanıcısı `/production` ekranına girer
2. "Yeni İcmal Oluştur" butonuna tıklar
3. Onaylanan siparişleri seçer
4. Üretim tarihi belirler
5. "Hesapla" butonuna tıklar
6. Sonuçları önizler
7. PDF/Excel indirebilir veya kaydet
8. "Kaydet & Üretime Aktar" ile icmali kaydeder
9. Seçilen siparişler "uretimde" durumuna geçer

## Önemli Notlar

- Veritabanı dosyası kullanıcının uygulama veri klasöründe (`userData`) saklanır
- Tüm işlemler offline çalışır, internet bağlantısı gerektirmez
- Üretim hesaplamaları gerçek zamanlı yapılır
- PDF ve Excel çıktıları otomatik olarak indirilir
- Compact tasarım sayesinde ekran alanı verimli kullanılır

## Katkıda Bulunma

Proje geliştirilmeye açıktır. Öneriler ve katkılar için issue açabilir veya pull request gönderebilirsiniz.

## Lisans

MIT License
