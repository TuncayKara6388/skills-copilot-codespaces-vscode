# AI Skills Rehberi - Veritabanı/SQL ve Raporlama

Bu rehber, yüklenen AI yeteneklerinin Türkçe açıklamalarını içerir. Her yetenek belirli bir alanda uzmanlaşmış bilgi ve şablonlar sunar.

---

## BÖLÜM 1: VERİTABANI ve SQL YETENEKLERİ

### 1. `sql-optimization-patterns`
**Klasör:** `.agents/skills/sql-optimization-patterns/`

**Ne İşe Yarar:**
Yavaş SQL sorgularını hızlandırma, index stratejileri ve sorgu planı analizi.

**Kullanım Alanları:**
- Yavaş çalışan sorguları debug etme
- Performanslı veritabanı şeması tasarlama
- Uygulama yanıt sürelerini iyileştirme
- Veritabanı yükünü ve maliyetlerini azaltma
- EXPLAIN sorgu planlarını analiz etme
- Verimli index'ler oluşturma
- N+1 sorgu problemlerini çözme

**Temel Kavramlar:**
```sql
-- Sorgu planı analizi
EXPLAIN ANALYZE
SELECT u.*, o.order_total
FROM users u
JOIN orders o ON u.id = o.user_id
WHERE u.created_at > NOW() - INTERVAL '30 days';
```

**Dikkat Edilecek Metrikler:**
| Metrik | Anlam | İyi/Kötü |
|--------|-------|----------|
| Seq Scan | Tam tablo taraması | ❌ Yavaş |
| Index Scan | Index kullanıyor | ✅ İyi |
| Index Only Scan | Sadece index, tablo yok | ✅ En iyi |
| Nested Loop | Küçük veri için join | ⚠️ Orta |
| Hash Join | Büyük veri için join | ✅ İyi |

**Index Türleri:**
- **B-Tree:** Varsayılan, eşitlik ve aralık sorguları için
- **Hash:** Sadece eşitlik (=) karşılaştırmaları için
- **GIN:** Full-text arama, array sorguları, JSONB için
- **GiST:** Geometrik veri, full-text arama için
- **BRIN:** Çok büyük tablolar için

---

### 2. `postgresql-table-design`
**Klasör:** `.agents/skills/postgresql-table-design/`

**Ne İşe Yarar:**
PostgreSQL'e özel şema tasarımı, veri tipleri, index stratejileri ve performans kalıpları.

**Temel Kurallar:**
1. Referans tablolarında **PRIMARY KEY** tanımla
2. Önce **normalleştir (3NF'e kadar)**, sonra gerekirse denormalize et
3. Her yere **NOT NULL** ekle (anlamlıysa)
4. Sık sorgulanan sütunlar için **index** oluştur
5. Zaman damgaları için **TIMESTAMPTZ** kullan
6. Para için **NUMERIC** kullan (asla float değil!)

**Veri Tipi Rehberi:**
| Kullanım | Doğru Tip | Yanlış Tip |
|----------|-----------|------------|
| ID'ler | `BIGINT GENERATED ALWAYS AS IDENTITY` | `SERIAL` |
| Metinler | `TEXT` | `VARCHAR(n)`, `CHAR(n)` |
| Para | `NUMERIC(p,s)` | `MONEY`, `FLOAT` |
| Tarih/Saat | `TIMESTAMPTZ` | `TIMESTAMP` |
| Boolean | `BOOLEAN NOT NULL` | `INTEGER` |
| JSON | `JSONB` | `JSON` |

**PostgreSQL Tuzakları:**
- FK sütunları otomatik index almaz - manuel ekle!
- `UNIQUE` birden fazla NULL'a izin verir
- Sequence'larda boşluklar normaldir - düzeltmeye çalışma

---

### 3. `database-migration`
**Klasör:** `.agents/skills/database-migration/`

**Ne İşe Yarar:**
Veritabanı şema ve veri migration'ları, rollback stratejileri, sıfır kesinti dağıtımları.

**Kullanım Alanları:**
- ORM'ler arası geçiş (Sequelize, TypeORM, Prisma)
- Şema dönüşümleri
- Veritabanları arası veri taşıma
- Geri alma (rollback) prosedürleri
- Sıfır kesinti dağıtımları
- Veritabanı versiyon yükseltmeleri

**Desteklenen ORM'ler:**
- Sequelize (Node.js)
- TypeORM (TypeScript)
- Prisma (TypeScript)
- Django Migrations (Python)
- Alembic (Python/SQLAlchemy)

**Sıfır Kesinti Stratejisi:**
```
1. Yeni sütun ekle (nullable)
2. Yeni sütuna veri yaz (dual-write)
3. Eski veriyi migrate et
4. Yeni sütunu zorunlu yap
5. Eski sütunu kaldır
```

---

### 4. `data-quality-frameworks`
**Klasör:** `.agents/skills/data-quality-frameworks/`

**Ne İşe Yarar:**
Great Expectations, dbt testleri ve veri sözleşmeleri ile veri kalitesi doğrulama.

**Veri Kalitesi Boyutları:**
| Boyut | Açıklama | Örnek Kontrol |
|-------|----------|---------------|
| **Tamlık** | Eksik değer yok | NULL kontrolü |
| **Teklik** | Tekrar yok | UNIQUE kontrolü |
| **Geçerlilik** | Beklenen aralıkta | Değer seti kontrolü |
| **Doğruluk** | Gerçekle eşleşiyor | Çapraz referans |
| **Tutarlılık** | Çelişki yok | Alan karşılaştırma |
| **Güncellik** | Veri taze | Tarih kontrolü |

**Great Expectations Örneği:**
```python
import great_expectations as gx

# Beklenti paketi oluştur
suite.add_expectation(
    gx.expectations.ExpectColumnValuesToNotBeNull(column="order_id")
)
suite.add_expectation(
    gx.expectations.ExpectColumnValuesToBeUnique(column="order_id")
)
```

---

### 5. `dbt-transformation-patterns`
**Klasör:** `.agents/skills/dbt-transformation-patterns/`

**Ne İşe Yarar:**
dbt (data build tool) ile analitik mühendisliği: model organizasyonu, test stratejileri, dokümantasyon.

**Model Katmanları (Medallion Mimarisi):**
```
sources/          Ham veri tanımları
    ↓
staging/          Kaynak ile 1:1, hafif temizlik
    ↓
intermediate/     İş mantığı, join'ler, agregasyonlar
    ↓
marts/            Final analitik tabloları
```

**İsimlendirme Kuralları:**
| Katman | Prefix | Örnek |
|--------|--------|-------|
| Staging | `stg_` | `stg_stripe__payments` |
| Intermediate | `int_` | `int_payments_pivoted` |
| Marts | `dim_`, `fct_` | `dim_customers`, `fct_orders` |

**Materializasyon Seçenekleri:**
- **view:** Her sorguda çalışır (staging için)
- **table:** Fiziksel tablo (marts için)
- **incremental:** Sadece yeni veriler (büyük tablolar için)
- **ephemeral:** CTE olarak (intermediate için)

---

## BÖLÜM 2: RAPORLAMA YETENEKLERİ

### 6. `xlsx` (Excel)
**Klasör:** `~/.agents/skills/xlsx/`

**Ne İşe Yarar:**
Excel dosyası oluşturma, düzenleme, formül yazma, veri analizi ve görselleştirme.

**Kullanım Alanları:**
- Formüllü yeni Excel dosyası oluşturma
- Mevcut dosyaları okuma/analiz etme
- Formülleri koruyarak düzenleme
- Veri analizi ve görselleştirme
- Formülleri yeniden hesaplama

**Finans Modeli Renk Standartları:**
| Renk | Anlam |
|------|-------|
| 🔵 Mavi metin | Sabit girdiler, kullanıcı değiştirecek |
| ⬛ Siyah metin | Tüm formüller ve hesaplamalar |
| 🟢 Yeşil metin | Aynı dosyadaki diğer sayfalardan bağlantı |
| 🔴 Kırmızı metin | Harici dosya bağlantıları |
| 🟡 Sarı arka plan | Dikkat gereken varsayımlar |

**Sayı Formatları:**
- **Yıllar:** Metin olarak ("2024", "2,024" değil)
- **Para birimi:** $#,##0 formatı, başlıkta birim belirt
- **Sıfırlar:** "-" olarak göster
- **Yüzdeler:** 0.0% formatı
- **Negatifler:** Parantez (123) kullan, eksi (-123) değil

**Python ile Excel:**
```python
import pandas as pd

# Excel oku
df = pd.read_excel('dosya.xlsx')
tum_sayfalar = pd.read_excel('dosya.xlsx', sheet_name=None)

# Analiz
df.head()       # Önizleme
df.info()       # Sütun bilgisi
df.describe()   # İstatistikler

# Excel yaz
df.to_excel('cikti.xlsx', index=False)
```

---

### 7. `pdf`
**Klasör:** `~/.agents/skills/pdf/`

**Ne İşe Yarar:**
PDF işleme: metin çıkarma, tablo okuma, birleştirme, bölme, form doldurma.

**Kullanım Alanları:**
- PDF'den metin çıkarma
- PDF'den tablo okuma
- Birden fazla PDF'i birleştirme
- PDF'i sayfalara bölme
- PDF formlarını doldurma
- Yeni PDF oluşturma

**Temel İşlemler (pypdf):**
```python
from pypdf import PdfReader, PdfWriter

# PDF oku
reader = PdfReader("belge.pdf")
print(f"Sayfa sayısı: {len(reader.pages)}")

# Metin çıkar
metin = ""
for sayfa in reader.pages:
    metin += sayfa.extract_text()

# PDF'leri birleştir
writer = PdfWriter()
for pdf in ["doc1.pdf", "doc2.pdf"]:
    reader = PdfReader(pdf)
    for sayfa in reader.pages:
        writer.add_page(sayfa)

with open("birlesik.pdf", "wb") as output:
    writer.write(output)
```

**Tablo Çıkarma (pdfplumber):**
```python
import pdfplumber

with pdfplumber.open("belge.pdf") as pdf:
    for sayfa in pdf.pages:
        tablolar = sayfa.extract_tables()
        for tablo in tablolar:
            for satir in tablo:
                print(satir)
```

---

### 8. `docx` (Word)
**Klasör:** `~/.agents/skills/docx/`

**Ne İşe Yarar:**
Word belgesi oluşturma, düzenleme, değişiklik takibi, yorum ekleme.

**Kullanım Alanları:**
- Yeni Word belgesi oluşturma
- Mevcut belgeyi düzenleme
- Değişiklik takibi (Track Changes)
- Yorum ekleme
- Metin çıkarma

**Belge Okuma (pandoc):**
```bash
# Word'ü Markdown'a çevir
pandoc belge.docx -o cikti.md

# Değişiklikleri göster
pandoc --track-changes=all belge.docx -o cikti.md
```

**Yeni Belge Oluşturma:** docx-js (JavaScript) kullanılır
**Mevcut Belge Düzenleme:** Document library (Python) kullanılır

---

### 9. `data-storytelling`
**Klasör:** `.agents/skills/data-storytelling/`

**Ne İşe Yarar:**
Veriyi ikna edici hikayeye dönüştürme, görselleştirme ve sunum teknikleri.

**Kullanım Alanları:**
- Yöneticilere analitik sunumu
- Çeyreklik iş değerlendirmeleri
- Yatırımcı sunumları
- Veri odaklı raporlar
- Teknik olmayan kişilere veri anlatımı

**Hikaye Yapısı:**
```
Kurulum → Çatışma → Çözüm

Kurulum: Bağlam ve başlangıç noktası
Çatışma: Problem veya fırsat
Çözüm: İçgörüler ve öneriler
```

**Anlatım Akışı:**
1. **Kanca:** Şaşırtıcı içgörü ile dikkat çek
2. **Bağlam:** Başlangıç noktasını belirle
3. **Yükselen Aksiyon:** Veri noktalarıyla ilerle
4. **Doruk:** Ana içgörü
5. **Çözüm:** Öneriler
6. **Eylem Çağrısı:** Sonraki adımlar

**Üç Sütun:**
| Sütun | Amaç | Bileşenler |
|-------|------|------------|
| **Veri** | Kanıt | Sayılar, trendler, karşılaştırmalar |
| **Anlatı** | Anlam | Bağlam, nedensellik, çıkarımlar |
| **Görseller** | Netlik | Grafikler, diyagramlar, vurgular |

---

### 10. `kpi-dashboard-design`
**Klasör:** `.agents/skills/kpi-dashboard-design/`

**Ne İşe Yarar:**
KPI dashboard tasarımı, metrik seçimi, görselleştirme ve gerçek zamanlı izleme.

**Kullanım Alanları:**
- Yönetici dashboard'ları tasarlama
- Anlamlı KPI'lar seçme
- Gerçek zamanlı izleme ekranları
- Departman bazlı metrik görünümleri
- Mevcut dashboard'ları iyileştirme

**KPI Seviyeleri:**
| Seviye | Odak | Güncelleme | Hedef Kitle |
|--------|------|------------|-------------|
| Stratejik | Uzun vadeli hedefler | Aylık/Çeyreklik | Yöneticiler |
| Taktik | Departman hedefleri | Haftalık/Aylık | Müdürler |
| Operasyonel | Günlük işler | Anlık/Günlük | Takımlar |

**SMART KPI Kriterleri:**
- **S**pecific (Belirli): Net tanım
- **M**easurable (Ölçülebilir): Sayısal
- **A**chievable (Ulaşılabilir): Gerçekçi hedefler
- **R**elevant (İlgili): Hedeflerle uyumlu
- **T**ime-bound (Zamanlı): Tanımlı dönem

**Satış KPI'ları:**
- Aylık Tekrarlayan Gelir (MRR)
- Yıllık Tekrarlayan Gelir (ARR)
- Kullanıcı Başına Ortalama Gelir (ARPU)
- Satış Pipeline Değeri
- Kazanma Oranı
- Ortalama Anlaşma Büyüklüğü

---

### 11. `grafana-dashboards`
**Klasör:** `.agents/skills/grafana-dashboards/`

**Ne İşe Yarar:**
Grafana ile gerçek zamanlı sistem ve uygulama metrikleri görselleştirme.

**Kullanım Alanları:**
- Prometheus metriklerini görselleştirme
- Özel dashboard'lar oluşturma
- SLO dashboard'ları
- Altyapı izleme
- İş KPI'larını takip etme

**Dashboard Bilgi Hiyerarşisi:**
```
┌─────────────────────────────────────┐
│  Kritik Metrikler (Büyük Sayılar)   │
├─────────────────────────────────────┤
│  Ana Trendler (Zaman Serisi)        │
├─────────────────────────────────────┤
│  Detaylı Metrikler (Tablo/Heatmap)  │
└─────────────────────────────────────┘
```

**RED Metodu (Servisler için):**
- **R**ate (Oran): Saniyedeki istek sayısı
- **E**rrors (Hatalar): Hata oranı
- **D**uration (Süre): Gecikme/yanıt süresi

**USE Metodu (Kaynaklar için):**
- **U**tilization (Kullanım): Kaynak meşguliyet %'si
- **S**aturation (Doygunluk): Kuyruk uzunluğu
- **E**rrors (Hatalar): Hata sayısı

---

## HIZLI REFERANS TABLOSU

| Skill | Ana Kullanım | Öncelik |
|-------|--------------|---------|
| `sql-optimization-patterns` | Yavaş sorguları hızlandırma | ⭐⭐⭐ |
| `postgresql-table-design` | Tablo tasarımı | ⭐⭐⭐ |
| `xlsx` | Excel işlemleri | ⭐⭐⭐ |
| `pdf` | PDF işlemleri | ⭐⭐⭐ |
| `data-storytelling` | Veri sunumu | ⭐⭐ |
| `kpi-dashboard-design` | Dashboard tasarımı | ⭐⭐ |
| `database-migration` | Şema değişiklikleri | ⭐⭐ |
| `data-quality-frameworks` | Veri kalitesi | ⭐⭐ |
| `dbt-transformation-patterns` | Veri dönüşümü | ⭐ |
| `docx` | Word işlemleri | ⭐ |
| `grafana-dashboards` | Sistem izleme | ⭐ |

---

## CLAUDE.AI'DA KULLANMAK İÇİN

En önemli skill'leri Claude.ai'ya eklemek için:

1. **Claude.ai > Settings > Capabilities > Skills** bölümüne gidin
2. **"+ Add"** butonuna tıklayın
3. GitHub'dan ilgili SKILL.md dosyasının içeriğini kopyalayın:
   ```
   https://github.com/TuncayKara6388/skills-copilot-codespaces-vscode/blob/claude/add-agents-skill-viEDq/.agents/skills/[skill-adi]/SKILL.md
   ```
4. İçeriği yapıştırın ve kaydedin

**Önerilen sıra:** `sql-optimization-patterns` → `xlsx` → `pdf` → `postgresql-table-design`

---

*Bu rehber otomatik olarak oluşturulmuştur. Son güncelleme: 2026-01-25*
