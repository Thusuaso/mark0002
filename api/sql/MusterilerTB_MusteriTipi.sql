/* ==========================================================================
   MusterilerTB.MusteriTipi - musterinin ne tur bir alici oldugu
   --------------------------------------------------------------------------
   Tek seferde calistirilir, tekrar calistirmak zararsizdir.

     node api/sql/run.cjs api/sql/MusterilerTB_MusteriTipi.sql

   Mekmar musteri formuna (customer/mekmar -> dialog) "Type" acilir
   menusunu ekler; deger Excel ciktisina da dusuyor
   (server/routes/excel-api/reports/customer-mekmar.post.ts, N sutunu).

   KOLON UYGULAMADAN ONCE ACILMALI: /customer/mekmar/save ve
   /customer/mekmar/update kolonu DOGRUDAN yaziyor (api/index.js), yani
   kolon olmayan bir veritabaninda musteri kaydetmek 500 doner. Listeleme
   `select m.*` oldugu icin ETKILENMEZ, sadece yazma islemleri.

   Tasarim notlari
     - KISALTMA saklaniyor, tam ad degil: EU WS AC CT DV FB. Istek
       zaten kisaltma uzerineydi ("kisaltmalari kullanarak"), Excel'de
       gorunen de bu. Tam adlar tek bir yerde, formdaki secenek
       listesinde duruyor (app/components/customer/mekmar/Form.vue ->
       customerTypes); ad degisirse veri satirlarina dokunmak
       gerekmiyor.

         EU  End User        WS  Wholeseller
         AC  Architect       CT  Contractor
         DV  Developer       FB  Fabricator

     - nvarchar(2): kodlar tam iki karakter.
     - null birakilabilir: mevcut musterilerin HICBIRINDE tip yok ve
       "girilmemis" ile bir tip SECILMIS olmasi ayrilmali. Uc, bos
       secimi "" DEGIL null yaziyor -- bu tablodaki diger alanlarin
       safe() ile "" yazma aliskanligi bilerek tekrarlanmadi, yoksa
       "tip girilmemis" musteriler iki ayri degerle ("" ve null)
       temsil edilirdi.

     - CHECK kisiti EKLENMEDI: alanin tek yazicisi formdaki acilir
       menu, dolayisiyla yanlis kod yazilma yolu yok; kisit ise yedinci
       bir tur eklenmek istendiginde veritabani degisikligi gerektirirdi.
   ========================================================================== */

if not exists (
  select 1 from sys.objects
   where object_id = object_id(N'[dbo].[MusterilerTB]')
     and type = N'U'
)
begin
  raiserror('MusterilerTB bulunamadi. Yanlis veritabani olabilir.', 16, 1);
end
go

if not exists (
  select 1 from sys.columns
   where object_id = object_id(N'[dbo].[MusterilerTB]')
     and name = N'MusteriTipi'
)
begin
  alter table [dbo].[MusterilerTB] add
    [MusteriTipi] nvarchar(2) null;  -- EU WS AC CT DV FB
  print 'MusterilerTB.MusteriTipi eklendi.';
end
else
begin
  print 'MusterilerTB.MusteriTipi zaten mevcut.';
end
go

/* --------------------------------------------------------------------------
   Kurulum ozeti
   -------------------------------------------------------------------------- */

declare @dolu bigint = (
  select count(*) from [dbo].[MusterilerTB] where [MusteriTipi] is not null
);
print concat('MusteriTipi dolu satir: ', @dolu);
go
