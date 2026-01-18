SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/*
SP_MAGAZA_SAATLIK_CIRO
Mağazaların saatlik ciro analizi

ÖZELLIKLER:
- Mağaza bazında saatlik satış performansı
- Satış/İade ayrımı
- Net ciro hesaplaması
- Fiş sayısı ve ürün adedi
- Performans optimizasyonlu
- Saat bilgisi TIME formatında doğru hesaplanıyor
*/

CREATE OR ALTER PROCEDURE [kd].[SP_MAGAZA_SAATLIK_CIRO]
    @MagazaNo INT = NULL,
    @Tarih DATE = NULL,
    @BaslangicSaat TIME = NULL,
    @BitisSaat TIME = NULL
AS
BEGIN
    SET NOCOUNT ON;

    -- ============================================
    -- 1. PARAMETRE AYARLAMASI
    -- ============================================
    DECLARE @Bugun DATE = ISNULL(@Tarih, CAST(GETDATE() AS DATE));
    DECLARE @BasSaat TIME = ISNULL(@BaslangicSaat, '00:00:00');
    DECLARE @BitSaat TIME = ISNULL(@BitisSaat, '23:59:59');

    -- ============================================
    -- 2. HAM SATIŞ VERİSİ - SAAT BİLGİSİ İLE
    -- ============================================
    CREATE TABLE #HamSatis (
        MAGNO INT,
        STKKOD VARCHAR(50),
        KASANO INT,
        PFISNO INT,
        SAAT VARCHAR(10),
        SaatTime TIME,
        SaatDilim TINYINT, -- 0-23 arası saat dilimi
        ISLEM CHAR(1),
        DGRACK CHAR(2),
        MIKTAR DECIMAL(18,4),
        TUTAR DECIMAL(18,4),
        KDVTUT DECIMAL(18,4),
        SATIRIND DECIMAL(18,4),
        GENIND DECIMAL(18,4),
        INDEX IX_HAM_CLUSTERED CLUSTERED (MAGNO, SaatDilim)
    );

    INSERT INTO #HamSatis
    SELECT
        A.MAGNO,
        A.STKKOD,
        A.KASANO,
        A.PFISNO,
        A.SAAT,
        TRY_CAST(A.SAAT AS TIME) AS SaatTime,
        DATEPART(HOUR, TRY_CAST(A.SAAT AS TIME)) AS SaatDilim,
        A.ISLEM,
        D.DGRACK,
        A.MIKTAR,
        A.TUTAR,
        A.KDVTUT,
        ISNULL(A.SATIRIND, 0),
        ISNULL(A.GENIND, 0)
    FROM Posback.dbo.SATTD011 A WITH(NOLOCK)
    INNER JOIN Posback.dbo.GENTM02 D WITH(NOLOCK)
        ON A.BELGETIP = D.DEGER AND D.ID = 5 AND D.DGRACK <> '0'
    WHERE A.TARIH = @Bugun
      AND A.ISLEMB = '0'
      AND (@MagazaNo IS NULL OR A.MAGNO = @MagazaNo)
      AND TRY_CAST(A.SAAT AS TIME) IS NOT NULL
      AND TRY_CAST(A.SAAT AS TIME) BETWEEN @BasSaat AND @BitSaat;

    -- ============================================
    -- 3. SAATLİK ÖZET HESAPLAMA
    -- ============================================
    ;WITH SaatlikHesaplama AS (
        SELECT
            H.MAGNO,
            H.SaatDilim,
            -- İşlem katsayısı: Satış=1, İade=-1
            (CASE WHEN H.ISLEM = '0' THEN 1 ELSE -1 END) AS IslemKatsayi,
            H.DGRACK,
            -- Fiş key
            CAST(H.MAGNO AS VARCHAR(10)) + '-' +
            CAST(H.KASANO AS VARCHAR(10)) + '-' +
            CAST(H.PFISNO AS VARCHAR(10)) AS FisKey,
            -- Hesaplamalar
            H.MIKTAR,
            H.TUTAR - H.SATIRIND - H.GENIND AS NetTutar,
            H.TUTAR - H.KDVTUT - H.SATIRIND - H.GENIND AS NetTutarVergisiz,
            H.SATIRIND,
            H.GENIND
        FROM #HamSatis H
    )
    SELECT
        MAGNO,
        SaatDilim,
        -- Satış toplamları
        SUM(CASE WHEN DGRACK = '1' THEN IslemKatsayi * MIKTAR ELSE 0 END) AS SATIS_MIKTAR,
        SUM(CASE WHEN DGRACK = '1' THEN IslemKatsayi * NetTutar ELSE 0 END) AS SATIS_TUTAR,
        SUM(CASE WHEN DGRACK = '1' THEN IslemKatsayi * NetTutarVergisiz ELSE 0 END) AS SATIS_TUTAR_VERGISIZ,
        SUM(CASE WHEN DGRACK = '1' THEN IslemKatsayi * SATIRIND ELSE 0 END) AS SATIS_SATIRIND,
        SUM(CASE WHEN DGRACK = '1' THEN IslemKatsayi * GENIND ELSE 0 END) AS SATIS_GENIND,
        -- İade toplamları
        SUM(CASE WHEN DGRACK = '-1' THEN IslemKatsayi * MIKTAR ELSE 0 END) AS IADE_MIKTAR,
        SUM(CASE WHEN DGRACK = '-1' THEN IslemKatsayi * NetTutar ELSE 0 END) AS IADE_TUTAR,
        SUM(CASE WHEN DGRACK = '-1' THEN IslemKatsayi * NetTutarVergisiz ELSE 0 END) AS IADE_TUTAR_VERGISIZ,
        -- Net ciro (Satış - İade)
        SUM(IslemKatsayi * NetTutar) AS NET_CIRO,
        SUM(IslemKatsayi * NetTutarVergisiz) AS NET_CIRO_VERGISIZ,
        -- Fiş sayıları
        COUNT(DISTINCT CASE
            WHEN DGRACK = '1' AND (IslemKatsayi * MIKTAR) <> 0
            THEN FisKey
        END) AS SATIS_FIS_SAYISI,
        COUNT(DISTINCT CASE
            WHEN DGRACK = '-1' AND (IslemKatsayi * MIKTAR) <> 0
            THEN FisKey
        END) AS IADE_FIS_SAYISI,
        -- Toplam işlem sayısı
        COUNT(*) AS TOPLAM_ISLEM_SAYISI
    INTO #SaatlikOzet
    FROM SaatlikHesaplama
    GROUP BY MAGNO, SaatDilim;

    -- ============================================
    -- 4. FİNAL SONUÇ - TAMAMLANMIŞ SAATLER İLE
    -- ============================================
    -- Tüm saatleri göstermek için (0-23) bir saat tablosu oluştur
    ;WITH Saatler AS (
        SELECT 0 AS SaatNo UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL
        SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL
        SELECT 8 UNION ALL SELECT 9 UNION ALL SELECT 10 UNION ALL SELECT 11 UNION ALL
        SELECT 12 UNION ALL SELECT 13 UNION ALL SELECT 14 UNION ALL SELECT 15 UNION ALL
        SELECT 16 UNION ALL SELECT 17 UNION ALL SELECT 18 UNION ALL SELECT 19 UNION ALL
        SELECT 20 UNION ALL SELECT 21 UNION ALL SELECT 22 UNION ALL SELECT 23
    ),
    Magazalar AS (
        SELECT DISTINCT MAGNO FROM #SaatlikOzet
    )
    SELECT
        @Bugun AS TARIH,
        M.MAGNO,
        C.AD AS MAGAZA_ADI,
        S.SaatNo AS SAAT_DILIM,
        RIGHT('0' + CAST(S.SaatNo AS VARCHAR(2)), 2) + ':00' AS SAAT_ARALIGI,
        -- Satış bilgileri
        ISNULL(SO.SATIS_MIKTAR, 0) AS SATIS_MIKTAR,
        ISNULL(SO.SATIS_TUTAR, 0) AS SATIS_TUTAR,
        ISNULL(SO.SATIS_TUTAR_VERGISIZ, 0) AS SATIS_TUTAR_VERGISIZ,
        ISNULL(SO.SATIS_SATIRIND, 0) AS SATIS_SATIRIND,
        ISNULL(SO.SATIS_GENIND, 0) AS SATIS_GENIND,
        ISNULL(SO.SATIS_FIS_SAYISI, 0) AS SATIS_FIS_SAYISI,
        -- İade bilgileri
        ISNULL(SO.IADE_MIKTAR, 0) AS IADE_MIKTAR,
        ISNULL(SO.IADE_TUTAR, 0) AS IADE_TUTAR,
        ISNULL(SO.IADE_TUTAR_VERGISIZ, 0) AS IADE_TUTAR_VERGISIZ,
        ISNULL(SO.IADE_FIS_SAYISI, 0) AS IADE_FIS_SAYISI,
        -- Net ciro
        ISNULL(SO.NET_CIRO, 0) AS NET_CIRO,
        ISNULL(SO.NET_CIRO_VERGISIZ, 0) AS NET_CIRO_VERGISIZ,
        -- Ortalama fiş tutarı
        CASE
            WHEN ISNULL(SO.SATIS_FIS_SAYISI, 0) > 0
            THEN ISNULL(SO.SATIS_TUTAR, 0) / SO.SATIS_FIS_SAYISI
            ELSE 0
        END AS ORTALAMA_FIS_TUTARI,
        -- Toplam işlem
        ISNULL(SO.TOPLAM_ISLEM_SAYISI, 0) AS TOPLAM_ISLEM_SAYISI
    FROM Magazalar M
    CROSS JOIN Saatler S
    LEFT JOIN #SaatlikOzet SO
        ON M.MAGNO = SO.MAGNO AND S.SaatNo = SO.SaatDilim
    INNER JOIN Posback.dbo.GENTM05 C WITH(NOLOCK)
        ON M.MAGNO = C.DMBNO
    ORDER BY M.MAGNO, S.SaatNo;

    -- ============================================
    -- 5. TEMİZLİK
    -- ============================================
    DROP TABLE IF EXISTS #HamSatis;
    DROP TABLE IF EXISTS #SaatlikOzet;

END
GO
