/*
 * Excel sunucusundaki `/customer/mekmar/excel` ucunun Nitro karsiligi
 * (Mekmar musteri listesi).
 *
 * Cagri yeri:
 *   app/pages/customer/mekmar.vue -> excel_output()
 *
 * ---------------------------------------------------------------------
 * KAYNAK (okundu)
 * ---------------------------------------------------------------------
 *   web.py:3098   CustomerMekmerExcelApi
 *   web.py:2816   post -> ExcellCiktiIslem().customer_mekmer_excel(data)
 *                 get  -> send_file('excel/dosyalar/mekmar_customer.xlsx')
 *   web.py:1237   customer_mekmer_excel  <-- govde burada
 *
 * Sablon: excel/sablonlar/mekmar_customer.xlsx, sayfa 'Sayfa1',
 * satir 2'den. Basliklar sablondan.
 *
 * Veri satirlari (Python, col 1..9, HEPSINE thin_border):
 *   1 ID        2 FirmaAdi   3 Unvan     4 Adres    5 UlkeAdi
 *   6 Marketing 7 MailAdresi 8 SatisciAdi 9 Temsilci
 *
 * TOPLAM SATIRI YOK.
 *
 * Veritabanina GITMIYOR; liste govdeden geliyor.
 *
 * NOT -- SINIF ADI 'customer_mekmer_excel' ama rota ve sablon
 * 'mekmar': kaynaktaki bu tutarsizlik yalnizca isimlendirmede, hedef
 * MEKMAR musteri listesi (cagri yeri app/pages/customer/mekmar.vue).
 */

interface CustomerRow {
  ID?: number | string | null
  FirmaAdi?: string | null
  Unvan?: string | null
  Adres?: string | null
  UlkeAdi?: string | null
  Marketing?: string | null
  MailAdresi?: string | null
  SatisciAdi?: string | null
  Temsilci?: string | null

  /* Formdaki dort onay kutusu -- bkz. ONAY KUTUSU SUTUNLARI notu. */
  Devir?: number | boolean | null
  Ozel?: number | boolean | null
  Takip?: number | boolean | null
  SonKullanici?: number | boolean | null

  /* Musteri tipi kisaltmasi -- bkz. TYPE SUTUNU notu. */
  MusteriTipi?: string | null
}

/*
 * ---------------------------------------------------------------------
 * ONAY KUTUSU SUTUNLARI (J-M) -- PYTHON'DA YOKTU, EKLENDI
 * ---------------------------------------------------------------------
 * Python ucu ve sablon yalnizca 9 sutun uretiyordu; formdaki
 * (app/components/customer/mekmar/Form.vue) Assigned / Personal /
 * Follow / Last Orderer kutulari Excel'e HIC dusmuyordu.
 *
 * Sablonda bu sutunlarin BASLIGI DA YOK, bu yuzden basliklar burada
 * yaziliyor; stil I1'den kopyalaniyor (yayarak -- exceljs'te stil
 * nesnesi paylasimli, bkz. server/utils/xlsx-template.ts restyle()
 * notu).
 *
 * Gosterim ekrandaki listeyle ayni: isaretli "✓", degil "X"
 * (app/components/customer/mekmar/List.vue).
 *
 * Veri zaten govdede geliyordu: /customer/mekmar/list `select m.*`
 * yaptigi icin Devir/Ozel/Takip/SonKullanici alanlari listede mevcut
 * (api/index.js).
 */

/*
 * ---------------------------------------------------------------------
 * TYPE SUTUNU (N) -- musteri tipi kisaltmasi
 * ---------------------------------------------------------------------
 * Formdaki "Type" acilir menusunun degeri
 * (app/components/customer/mekmar/Form.vue): EU WS AC CT DV FB.
 *
 * Excel'de TAM AD DEGIL KISALTMA var -- istek kisaltmalar uzerineydi,
 * tam adlar yalnizca formdaki menude duruyor.
 *
 * Bu sutunun basligi da sablonda YOK; onay kutulariyla ayni sekilde
 * kodda uretiliyor. Degeri null olabilir: tip zorunlu degil ve mevcut
 * musterilerin tamami bos (bkz. api/sql/MusterilerTB_MusteriTipi.sql).
 * Onay kutularindaki gibi "X" YAZILMIYOR -- orada "X" isaretlenmemis
 * demek, burada ise bos hucre "henuz girilmemis" demek ve bunu bir
 * harfle gostermek bir tipmis izlenimi verirdi.
 */
const GENERATED_HEADERS = [
  "Assigned",
  "Personal",
  "Follow",
  "Last Orderer",
  "Type",
] as const

/** Sablonda baslik bulunan son sutun; uretilenler bunu izliyor. */
const FIRST_GENERATED_COL = 10

const CHECK_COL_WIDTH = 14

/** DB'den 1/0, true/false ya da NULL gelebiliyor. */
function tick(v: number | boolean | null | undefined): string {
  return v ? "✓" : "X"
}

export default defineEventHandler(async (event) => {
  const rows = requireList<CustomerRow>(await readBody(event))

  const buffer = await fillTemplate(
    { template: "mekmar_customer.xlsx", sheetName: "Sayfa1" },
    (sheet) => {
      /* Basliklar: sablonda 9. sutuna kadar var, J-N burada uretiliyor. */
      const headerStyle = sheet.getCell(1, 9).style
      GENERATED_HEADERS.forEach((label, i) => {
        const col = FIRST_GENERATED_COL + i
        const cell = sheet.getCell(1, col)
        cell.value = label
        cell.style = { ...headerStyle }
        sheet.getColumn(col).width = CHECK_COL_WIDTH
      })

      let satir = 2

      for (const item of rows) {
        const values = [
          item.ID ?? null,
          item.FirmaAdi ?? null,
          item.Unvan ?? null,
          item.Adres ?? null,
          item.UlkeAdi ?? null,
          item.Marketing ?? null,
          item.MailAdresi ?? null,
          item.SatisciAdi ?? null,
          item.Temsilci ?? null,
          tick(item.Devir),
          tick(item.Ozel),
          tick(item.Takip),
          tick(item.SonKullanici),
          item.MusteriTipi ?? null,
        ]

        values.forEach((v, i) => {
          const cell = sheet.getCell(satir, i + 1)
          cell.value = v as never
          borderOnly(cell)
          /* Uretilen sutunlar ortali -- metin sutunlari degismiyor. */
          if (i + 1 >= FIRST_GENERATED_COL) {
            cell.style = { border: THIN, alignment: CENTER }
          }
        })

        satir += 1
      }
    },
  )

  /*
   * Dosya adi istemcinin kullandigi adla AYNI tutuldu: cagri yeri
   * (app/pages/customer/mekmar.vue) indirme linkine "Customers.xlsx"
   * yaziyordu, Python tarafindaki sabit dosya adi ise
   * 'mekmar_customer.xlsx'ti. Kullanicinin GORDUGU ad istemcininkiydi,
   * o korundu -- artik Content-Disposition'dan geliyor.
   */
  return sendXlsxBuffer(event, buffer, "Customers.xlsx")
})
