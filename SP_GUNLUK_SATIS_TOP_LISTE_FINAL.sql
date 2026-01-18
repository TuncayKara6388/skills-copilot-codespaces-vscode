SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/*
SP_GUNLUK_SATIS_TOP_LISTE - FINAL OPTIMIZED VERSION
Günlük satış top listesi - Saat problemi düzeltilmiş versiyon

DEĞİŞİKLİKLER:
- SAAT bilgisi TRY_CAST ile TIME formatına çevriliyor
- En son satış saati doğru hesaplanıyor
- NULL veya geçersiz saat değerleri güvenli şekilde ele alınıyor
- Performance optimizations maintained
*/

CREATE OR ALTER PROCEDURE [kd].[SP_GUNLUK_SATIS_TOP_LISTE]
    @SatinalmaKodu NVARCHAR(50) = NULL,
    @MagazaNo INT = NULL,
    @Tarih DATE = NULL,
    @YoneticiMi BIT = 0
AS
BEGIN
    SET NOCOUNT ON;

    -- ============================================
    -- 1. TARİH AYARLAMASI
    -- ============================================
    DECLARE @Bugun DATE = ISNULL(@Tarih, CAST(GETDATE() AS DATE));

    -- ============================================
    -- 2. HAM SATIŞ VERİSİ - TEK SORGUDA TÜM FİLTRELER
    -- ============================================
    CREATE TABLE #HamSatis (
        MAGNO INT,
        STKKOD VARCHAR(50),
        sto_urun_sorkod NVARCHAR(50),
        KASANO INT,
        PFISNO INT,
        SAAT VARCHAR(10),
        ISLEM CHAR(1),
        DGRACK CHAR(2),
        MIKTAR DECIMAL(18,4),
        TUTAR DECIMAL(18,4),
        KDVTUT DECIMAL(18,4),
        SATIRIND DECIMAL(18,4),
        GENIND DECIMAL(18,4),
        cari_per_adi NVARCHAR(50),
        INDEX IX_HAM_CLUSTERED CLUSTERED (MAGNO, STKKOD)
    );

    INSERT INTO #HamSatis
    SELECT
        A.MAGNO,
        A.STKKOD,
        S.sto_urun_sorkod,
        A.KASANO,
        A.PFISNO,
        A.SAAT,
        A.ISLEM,
        D.DGRACK,
        A.MIKTAR,
        A.TUTAR,
        A.KDVTUT,
        ISNULL(A.SATIRIND, 0),
        ISNULL(A.GENIND, 0),
        S.cari_per_adi
    FROM Posback.dbo.SATTD011 A WITH(NOLOCK)
    INNER JOIN Posback.dbo.GENTM02 D WITH(NOLOCK)
        ON A.BELGETIP = D.DEGER AND D.ID = 5 AND D.DGRACK <> '0'
    INNER JOIN PERSONEL_PUAN.dbo.MD_Stok_Agac_Yapisi_VW S WITH(NOLOCK)
        ON A.STKKOD = S.sto_kod
        AND (@YoneticiMi = 1 OR @SatinalmaKodu IS NULL OR S.sto_urun_sorkod = @SatinalmaKodu)
    WHERE A.TARIH = @Bugun
      AND A.ISLEMB = '0'
      AND (@MagazaNo IS NULL OR A.MAGNO = @MagazaNo);

    -- ============================================
    -- 3. AGGREGATION VE FİŞ SAYISI - SAAT DÜZELTMESİ İLE
    -- ============================================
    ;WITH SatisHesaplama AS (
        SELECT
            H.MAGNO,
            H.STKKOD,
            H.sto_urun_sorkod,
            H.cari_per_adi,
            -- İşlem katsayısı: Satış=1, İade=-1
            (CASE WHEN H.ISLEM = '0' THEN 1 ELSE -1 END) AS IslemKatsayi,
            -- Satış/İade ayırıcı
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
            H.GENIND,
            -- SAAT bilgisi - TIME formatına çeviriyoruz (NULL safe)
            CASE
                WHEN H.ISLEM = '0' AND H.DGRACK = '1'
                AND H.SAAT IS NOT NULL AND LTRIM(RTRIM(H.SAAT)) <> ''
                THEN TRY_CAST(H.SAAT AS TIME)
                ELSE NULL
            END AS SatisSaatiTime,
            -- Orijinal saat string'i de saklıyoruz (gösterim için)
            CASE
                WHEN H.ISLEM = '0' AND H.DGRACK = '1'
                AND H.SAAT IS NOT NULL AND LTRIM(RTRIM(H.SAAT)) <> ''
                THEN H.SAAT
                ELSE NULL
            END AS SatisSaatiStr
        FROM #HamSatis H
    )
    SELECT
        MAGNO,
        STKKOD,
        sto_urun_sorkod,
        cari_per_adi,
        -- Satış toplamları
        SUM(CASE WHEN DGRACK = '1' THEN IslemKatsayi * MIKTAR ELSE 0 END) AS MIKTAR,
        SUM(CASE WHEN DGRACK = '1' THEN IslemKatsayi * NetTutar ELSE 0 END) AS TUTAR,
        SUM(CASE WHEN DGRACK = '1' THEN IslemKatsayi * NetTutarVergisiz ELSE 0 END) AS TUTAR_VERGISIZ,
        SUM(CASE WHEN DGRACK = '1' THEN IslemKatsayi * SATIRIND ELSE 0 END) AS SATIRIND,
        SUM(CASE WHEN DGRACK = '1' THEN IslemKatsayi * GENIND ELSE 0 END) AS GENIND,
        -- İade toplamları
        SUM(CASE WHEN DGRACK = '-1' THEN IslemKatsayi * MIKTAR ELSE 0 END) AS IADE_MIKTAR,
        SUM(CASE WHEN DGRACK = '-1' THEN IslemKatsayi * NetTutar ELSE 0 END) AS IADE_TUTAR,
        SUM(CASE WHEN DGRACK = '-1' THEN IslemKatsayi * NetTutarVergisiz ELSE 0 END) AS IADE_TUTAR_VERGISIZ,
        -- Son satış saati - TIME formatında doğru MAX alınıyor
        CAST(MAX(SatisSaatiTime) AS VARCHAR(8)) AS SonSatisSaati,
        -- Fiş sayısı
        COUNT(DISTINCT CASE
            WHEN DGRACK = '1' AND (IslemKatsayi * MIKTAR) <> 0
            THEN FisKey
        END) AS GectigiFisSayisi
    INTO #SatisOzet
    FROM SatisHesaplama
    GROUP BY MAGNO, STKKOD, sto_urun_sorkod, cari_per_adi;

    -- ============================================
    -- 4. FİNAL SONUÇ
    -- ============================================
    SELECT
        @Bugun AS TARIH,
        DAY(@Bugun) AS GUN,
        MONTH(@Bugun) AS AY,
        YEAR(@Bugun) AS YIL,
        SO.sto_urun_sorkod AS SATINALMA_KODU,
        SO.cari_per_adi AS SATINALMA_ADI,
        SO.MAGNO,
        C.AD AS MAGAZA_ADI,
        SO.STKKOD,
        B.STOKAD,
        Posback.dbo.ONDEGER1(2, B.BIRIM) AS BIRIM,
        Posback.dbo.GRUP_AD(B.GRPNO) AS GRUP,
        Posback.dbo.ONDEGER1(3, B.REYON) AS REYON,
        CASE WHEN SO.MIKTAR > 0 THEN SO.TUTAR / SO.MIKTAR ELSE 0 END AS ORTFIYAT,
        SO.MIKTAR,
        SO.TUTAR,
        SO.TUTAR_VERGISIZ,
        SO.SATIRIND,
        SO.GENIND,
        SO.IADE_MIKTAR,
        SO.IADE_TUTAR,
        SO.IADE_TUTAR_VERGISIZ,
        SO.SonSatisSaati,
        SO.GectigiFisSayisi
    FROM #SatisOzet SO
    INNER JOIN Posback.dbo.STKTM010 B WITH(NOLOCK)
        ON SO.STKKOD = B.STKKOD
    INNER JOIN Posback.dbo.GENTM05 C WITH(NOLOCK)
        ON SO.MAGNO = C.DMBNO
    WHERE SO.MIKTAR <> 0 OR SO.IADE_MIKTAR <> 0
    ORDER BY SO.TUTAR DESC, SO.MIKTAR DESC;

    -- ============================================
    -- 5. TEMİZLİK
    -- ============================================
    DROP TABLE IF EXISTS #HamSatis;
    DROP TABLE IF EXISTS #SatisOzet;

END
GO
