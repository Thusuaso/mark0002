<template>
  <div class="container">
    <!--
      [!] ORDERS LISTESI DEGISTI: orderStore.getOrderList ->
      sharedStore.getOrderProductionList

      Eski kaynak (/order/production/list) iki yerden kisitliyordu:
        1) `where s.SiparisDurumID = 2 and m.Marketing = 'Mekmar'`
           -> Mekmer / Ic Piyasa / Imperial Homes siparisleri
           autocomplete'te HIC gorunmuyordu.
        2) Sorgu `inner join YeniTeklif_UlkeTB` ve
           `inner join FaturaKesilmeTB` iceriyor; Ulke veya fatura
           kesim turu girilmemis (NULL) bir siparis sessizce
           dusuyordu -- Mekmar PO'larinin bir kismi da bu yuzden
           listede yoktu.

      Yeni kaynak (/orders/production/list) sadece
      `where s.SiparisDurumID in (1,2)` kullanir: pazarlama firmasi
      ayrimi ve join filtresi olmadan TUM sevk edilmemis PO'lar.
      Form zaten secimden yalnizca SiparisNo'yu kullaniyor
      (optionLabel="SiparisNo", @item-select -> SiparisNo), bu yuzden
      hafif liste yeterli.
    -->
    <ShipmentForm :orders="sharedStore.getOrderProductionList" />
  </div>
</template>

<script>
export default {
  computed: {
    sharedStore() {
      return useSharedStore()
    },
  },

  /*
   * [x] created() KALDIRILDI -- veri cekimi asagidaki <script setup>
   * blogunda useAsyncData ile. Gerekcesi orada.
   */
}
</script>

<script setup>
/*
 * Veri cekimi NEDEN created() icinde degil: SSR created() icindeki async
 * isi BEKLEMEZ -- liste bos serialize edilir, client hydration onu
 * devralir ve created() bir daha calismadigi icin "Orders"
 * autocomplete'i bos kalir.
 *
 * server: false ZORUNLU -- legacy Express API'si SSR'in IC fetch yolunda
 * calismiyor (bkz. server/middleware/1.legacy-api.ts).
 *
 * TEDARIKCI LISTESI DE BURADA CEKILIYOR -- bu not ONCE YANLISTI:
 * "onu layouts/default.vue dolduruyor" diyordu. Nuxt 2'de dogruydu,
 * pilotta DEGIL: pilotun layout'u o 25 liste cagrisini bilerek
 * erteledi. Sonuc: ShipmentForm'un __getPriceControl'u
 * `sharedStore.getSupplierList.find(...)` ile tedarikci adini ariyor,
 * bos dizide find() undefined donuyor ve fiyat uyarisinda firma adi
 * yerine "Tedarikçi" yazisi cikiyordu (Form.vue:412).
 */
const shipmentSharedStore = useSharedStore()

await useAsyncData(
  "operation-shipment",
  () => shipmentSharedStore.setOrderProductionList(),
  { server: false },
)

await useReferenceData("operation-shipment-reference", [
  ["supplierList", () => shipmentSharedStore.setSupplierList()],
])
</script>

<!--
  pages/operation/shipment.vue

  Navbar bu yola link veriyordu ama sayfa pilotta YOKTU.

  ELLE YAPILAN ZORUNLU DEGISIKLIKLER:

  [x] mapGetters(["getOrderProductionList"])
         -> sharedStore.getOrderProductionList
  [x] this.$store.dispatch("setOrderProductionList")
         -> sharedStore.setOrderProductionList()

      [!] BU IKI SATIR BIR SURE YANLIS STORE'A BAGLIYDI: Nuxt 2'deki
      `getOrderProductionList` / `setOrderProductionList` cifti SHARED
      modulune ait (/orders/production/list -- tum sevk edilmemis
      PO'lar). Pilotta ayni ada sahip order store eylemine
      (/order/production/list -- yalnizca Mekmar) baglanmisti; bu
      yuzden Mekmer PO'lari ve ulke/fatura turu bos olan Mekmar
      PO'lari Orders listesinde gorunmuyordu. Ad cakismasi
      pages/selection/input.vue:75 notunda da anlatiliyor.
  [x] <shipmentForm> -> <ShipmentForm>
  [x] created() -> <script setup> + useAsyncData({ server: false })

  DIKKAT -- definePageMeta EKLENMEDI:
      Nuxt 2'de bu sayfada `middleware: ["authority"]` satiri YORUM
      ICINDEYDI:
          // middleware: ["authority"],
      Yani kisitlama BILEREK (ya da gecici olarak) kapatilmis. Kardes
      operation sayfalarinin hepsinde etkin, burada degil. Etkinlestirmek
      Nuxt 2'de olmayan bir kisitlama getirmek olurdu, bu yuzden
      yorumdaki hali gibi birakildi -- yani bu sayfa 48/54/56/62 numarali
      kullanicilara da acik.
-->
