<template>
  <div class="container">
    <div class="row mt-3">
      <div class="col-9">
        <div class="row mb-3">
          <div class="col">
            <FloatLabel>
              <InputText
                id="customer"
                type="text"
                v-model="modelValue.FirmaAdi"
                class="w-100"
              />
              <label for="customer">Customer</label>
            </FloatLabel>
          </div>
          <div class="col">
            <FloatLabel>
              <InputText
                id="mail"
                type="text"
                v-model="modelValue.MailAdresi"
                class="w-100"
              />
              <label for="mail">Mail</label>
            </FloatLabel>
          </div>
        </div>
        <div class="row mb-3">
          <div class="col">
            <FloatLabel>
              <Textarea
                v-model="modelValue.Unvan"
                rows="4"
                cols="30"
                style="width: 100%"
              />
              <label>Company</label>
            </FloatLabel>
          </div>
        </div>
        <div class="row mb-3">
          <div class="col">
            <FloatLabel>
              <Textarea
                v-model="modelValue.Adres"
                rows="4"
                cols="30"
                style="width: 100%"
              />
              <label>Address</label>
            </FloatLabel>
          </div>
        </div>
        <div class="row mb-3">
          <div class="col">
            <FloatLabel>
              <InputText
                id="marketing"
                type="text"
                v-model="modelValue.Marketing"
                class="w-100"
              />
              <label for="marketing">Marketing</label>
            </FloatLabel>
          </div>
          <div class="col">
            <FloatLabel>
              <InputText
                id="phone"
                type="text"
                v-model="modelValue.Telefon"
                class="w-100"
              />
              <label for="phone">Phone</label>
            </FloatLabel>
          </div>
          <div class="col">
            <Select
              v-model="selectedPriority"
              :options="priorities"
              class="w-100"
              optionLabel="priority"
            />
          </div>
          <!--
            Musteri tipi -- bkz. data() -> customerTypes.
            showClear: tip ZORUNLU DEGIL, secimi geri almanin bir yolu
            olmali (mevcut kayitlarin tamami bos geliyor).
          -->
          <div class="col">
            <FloatLabel>
              <Select
                v-model="selectedCustomerType"
                inputId="customertype"
                :options="customerTypes"
                class="w-100"
                optionLabel="label"
                showClear
              />
              <label for="customertype">Type</label>
            </FloatLabel>
          </div>
        </div>
        <div class="row mb-3">
          <div class="col">
            <FloatLabel>
              <AutoComplete
                v-model="selectedRepresentative"
                inputId="representative"
                :suggestions="filteredRepresentative"
                optionLabel="KullaniciAdi"
                @complete="searchRepresentative($event)"
              />
              <label for="representative">Representative</label>
            </FloatLabel>
          </div>
          <div class="col">
            <FloatLabel>
              <AutoComplete
                v-model="selectedOrderer"
                inputId="orderer"
                :suggestions="filteredOrderer"
                optionLabel="KullaniciAdi"
                @complete="searchOrderer($event)"
              />
              <label for="orderer">Seller</label>
            </FloatLabel>
          </div>
          <div class="col">
            <FloatLabel>
              <AutoComplete
                v-model="selectedCountry"
                inputId="country"
                :suggestions="filteredCountry"
                optionLabel="UlkeAdi"
                @complete="searchCountry($event)"
              />
              <label for="country">Country</label>
            </FloatLabel>
          </div>
        </div>
        <div class="row mb-3">
          <div class="col">
            <FloatLabel>
              <Textarea v-model="modelValue.Notlar" rows="5" class="w-100" />
              <label>Description</label>
            </FloatLabel>
          </div>
        </div>
        <div class="row mb-3">
          <div class="col">
            <div class="flex align-items-center">
              <Checkbox v-model="modelValue.Devir" inputId="cycle" :binary="true" />
              <label for="cycle" class="ml-2"> Assigned </label>
            </div>
          </div>
          <div class="col">
            <div class="flex align-items-center">
              <Checkbox v-model="modelValue.Ozel" inputId="special" :binary="true" />
              <label for="special" class="ml-2"> Personal </label>
            </div>
          </div>
          <div class="col">
            <div class="flex align-items-center">
              <Checkbox v-model="modelValue.Takip" inputId="follow" :binary="true" />
              <label for="follow" class="ml-2"> Follow </label>
            </div>
          </div>
          <div class="col">
            <div class="flex align-items-center">
              <Checkbox
                v-model="modelValue.SonKullanici"
                inputId="lastuser"
                :binary="true"
              />
              <label for="lastuser" class="ml-2"> Last Orderer </label>
            </div>
          </div>
        </div>
      </div>
      <div class="col-12 col-lg-3">
        <DataTable
          :value="orders"
          sortField="year"
          :sortOrder="-1"
          v-model:selection="selectedOrderYear"
          selectionMode="single"
          @row-click="orderYearSelected($event)"
        >
          <Column
            field="year"
            header="Year"
            headerClass="tableHeader"
            bodyClass="tableBody"
          ></Column>
          <Column
            field="total"
            header="Total"
            headerClass="tableHeader"
            bodyClass="tableBody"
          >
            <template #body="slotProps">
              {{ formatPriceUsd(slotProps.data.total) }}
            </template>
          </Column>
        </DataTable>
      </div>
    </div>
    <div class="row mt-3">
      <div class="col">
        <button type="button" class="btn btn-success w-100" @click="saveProcess">
          Save
        </button>
      </div>
      <div class="col" v-if="!status">
        <button type="button" class="btn btn-danger w-100" @click="deleteForm">
          Delete
        </button>
      </div>
    </div>
  </div>
</template>
<script>
import { useCustomerStore } from "~/stores/customer"
export default {
  computed: {},

  computed: {
    customerStore() {
      return useCustomerStore()
    },
  },
  props: {
    model: {
      type: Object,
      required: false,
    },
    country: {
      type: Array,
      required: true,
    },
    status: {
      type: Boolean,
      required: true,
    },
    users: {
      type: Array,
      required: true,
    },
    orders: {
      type: Array,
      required: false,
    },
  },
  data() {
    return {
      customerModel: "",
      selectedCountry: null,
      filteredCountry: null,
      selectedRepresentative: null,
      filteredRepresentative: null,
      selectedOrderer: null,
      filteredOrderer: null,
      selectedPriority: null,
      priorities: [{ priority: "A" }, { priority: "B" }, { priority: "C" }],
      selectedCustomerType: null,
      /*
       * MUSTERI TIPI
       *
       * Veritabanina YALNIZCA `code` yaziliyor (MusterilerTB.MusteriTipi,
       * bkz. api/sql/MusterilerTB_MusteriTipi.sql); tam adlar burada
       * duruyor ve Excel ciktisi da kisaltmayi gosteriyor.
       *
       * Etikette kisaltma da yaziyor ("EU - End User"): kullanici
       * Excel'de kisaltmayi gorecek, menude ikisini yan yana gormezse
       * hangi harfin hangi tur oldugunu baska bir yerden ogrenmesi
       * gerekirdi.
       */
      customerTypes: [
        { code: "EU", label: "EU - End User" },
        { code: "WS", label: "WS - Wholeseller" },
        { code: "AC", label: "AC - Architect" },
        { code: "CT", label: "CT - Contractor" },
        { code: "DV", label: "DV - Developer" },
        { code: "FB", label: "FB - Fabricator" },
      ],
      selectedOrderYear: null,
      modelValue: null,
    };
  },
  created() {
    this.modelValue = this.model;
    if (!this.status) {
      this.createdProcess();
    }
  },
  mounted() {},
  methods: {
    /*
     * ---------------------------------------------------------------
     * REPRESENTATIVE / SELLER ZORUNLU DEGIL
     * ---------------------------------------------------------------
     * Eskiden save() ve update() dogrudan
     * `this.selectedRepresentative.KullaniciAdi` okuyordu; iki alan da
     * BOS birakilabildigi icin (yeni kayitta ikisi de null basliyor)
     * Save'e basmak TypeError atiyor, DIALOG ACIK KALIYOR ve musteri
     * HIC kaydedilmiyordu -- ekranda hicbir uyari cikmadan.
     *
     * Bos alan "" DEGIL null gonderiliyor. Kolonlar (MusterilerTB.
     * MusteriTemsilciId ve Satisci) KullaniciTB.ID ile
     * karsilastiriliyor (api/index.js -> /customer/mekmar/list);
     * oraya "" dusurmek listeleme sorgusunu -- yalnizca bu musteriyi
     * degil, TUM listeyi -- bozma riski tasiyor. Uc tarafi da bu
     * yuzden `|| null` yaziyor.
     *
     * AutoComplete'te listeden SECIM YAPILMADAN yazilan metin v-model'e
     * DUZ METIN olarak geliyor (nesne degil). Boyle bir deger de bos
     * sayiliyor: kolonlarda ad degil KULLANICI ID'si tutuluyor, yani
     * eslesmeyen bir metnin saklanabilecegi bir yer yok.
     */
    pickUser(value) {
      if (!value || typeof value !== "object") return { ad: "", id: null };
      return { ad: value.KullaniciAdi ?? "", id: value.ID ?? null };
    },

    /*
     * ---------------------------------------------------------------
     * HICBIR ALAN KAYDI ENGELLEMIYOR -- AMA EKSIKLER BILDIRILIYOR
     * ---------------------------------------------------------------
     * Istek: "herhangi bir sey eksik olsa da kaydetsin ama kayit
     * yaparken eksikleri de bildirsin."
     *
     * Eskiden Priority ve Country de save()/update() icinde DOGRUDAN
     * okunuyordu (`this.selectedPriority.priority`,
     * `this.selectedCountry.UlkeAdi`); Representative/Seller'da
     * duzeltilen cokmenin AYNISI bu iki alanda duruyordu -- bos
     * birakilinca TypeError, dialog acik kaliyor, kayit HIC olmuyor.
     * Artik hepsi bos gecilebiliyor.
     *
     * Onay kutulari (Assigned/Personal/Follow/Last Orderer) listede YOK:
     * isaretsiz olmak bir eksiklik degil, bir DEGER (0).
     */
    eksikAlanlar() {
      const bos = (v) => v === null || v === undefined || String(v).trim() === "";

      const alanlar = [
        ["Customer", bos(this.modelValue.FirmaAdi)],
        ["Mail", bos(this.modelValue.MailAdresi)],
        ["Company", bos(this.modelValue.Unvan)],
        ["Address", bos(this.modelValue.Adres)],
        ["Marketing", bos(this.modelValue.Marketing)],
        ["Phone", bos(this.modelValue.Telefon)],
        ["Priority", !this.selectedPriority],
        ["Type", !this.selectedCustomerType],
        ["Representative", !this.pickUser(this.selectedRepresentative).id],
        ["Seller", !this.pickUser(this.selectedOrderer).id],
        ["Country", !this.pickCountry().id],
        ["Description", bos(this.modelValue.Notlar)],
      ];

      return alanlar.filter(([, eksik]) => eksik).map(([ad]) => ad);
    },

    /*
     * Country de AutoComplete: secim yapilmadan yazilan metin v-model'e
     * DUZ METIN olarak dusuyor, o yuzden pickUser ile ayni kontrol.
     *
     * [!] ULKESIZ KAYDEDILEN MUSTERI LISTEDE GORUNMEZ. Uc tarafi
     *     UlkeId'yi `parseInt(...) || 0` ile yaziyor ve listeleme
     *     sorgusu `from MusterilerTB m, YeniTeklif_UlkeTB u where
     *     u.Id = m.UlkeId` -- yani IC BIRLESIM (api/index.js
     *     /customer/mekmar/list). UlkeId 0 olan satir hicbir ulkeyle
     *     eslesmedigi icin listeden DUSER; musteri kayitli kalir ama
     *     ekranda bulunup duzeltilemez. Kayit yine de engellenmiyor
     *     (istek bu yonde), ama eksik uyarisinda Country bu nedenle
     *     AYRICA vurgulaniyor.
     */
    pickCountry() {
      const value = this.selectedCountry;
      if (!value || typeof value !== "object") return { ad: "", id: 0 };
      return { ad: value.UlkeAdi ?? "", id: value.Id ?? 0 };
    },

    /*
     * Eksikler BILGI olarak bildiriliyor, kayit engellenmiyor.
     *
     * Metin "kaydedildi" DEMIYOR: istegin sonucunu store bildiriyor
     * (setMekmarCustomerSave/Update kendi basari/hata toast'ini atiyor)
     * ve bu uyari istek daha sonuclanmadan gosteriliyor. "Kaydedildi"
     * yazsaydi, kayit 500 donen bir durumda YANLIS bilgi olurdu.
     */
    eksikleriBildir(eksikler) {
      if (!eksikler.length) return;

      const detay = eksikler.join(", ");

      /* Country ayrica vurgulaniyor -- gerekcesi pickCountry()'de. */
      useAppToast().warn(
        eksikler.includes("Country")
          ? `Eksik alanlar: ${detay}. Ülke boş olduğu için bu müşteri listede görünmeyecek.`
          : `Eksik alanlar: ${detay}`
      );
    },
    update() {
      /* Eksikler ONCE toplaniyor: asagidaki atamalar modelValue'yu
         dolduruyor ve sonra bakilsa "bos" alan kalmazdi. */
      const eksikler = this.eksikAlanlar();

      /* Priority de bos gecilebiliyor -- bkz. eksikAlanlar(). */
      this.modelValue.MusteriOncelik = this.selectedPriority
        ? this.selectedPriority.priority
        : "";
      /* Tip zorunlu degil -- secilmediyse null (bos "" DEGIL, gerekcesi
         api/sql/MusterilerTB_MusteriTipi.sql). */
      this.modelValue.MusteriTipi = this.selectedCustomerType
        ? this.selectedCustomerType.code
        : null;
      /* Temsilci/Satisci ZORUNLU DEGIL -- bkz. pickUser(). */
      const temsilci = this.pickUser(this.selectedRepresentative);
      const satisci = this.pickUser(this.selectedOrderer);
      this.modelValue.Temsilci = temsilci.ad;
      this.modelValue.TemsilciId = temsilci.id;
      this.modelValue.Satisci = satisci.ad;
      this.modelValue.SatisciId = satisci.id;
      this.modelValue.Aktif = 1;
      /* Ulke ZORUNLU DEGIL -- bkz. pickCountry() icindeki [!] uyari. */
      const ulke = this.pickCountry();
      this.modelValue.Ulke = ulke.ad;
      this.modelValue.UlkeId = ulke.id;
      this.modelValue.Mt_No = 2;
      if (this.modelValue.Devir) {
        this.modelValue.Devir = 1;
      } else {
        this.modelValue.Devir = 0;
      }
      if (this.modelValue.Ozel) {
        this.modelValue.Ozel = 1;
      } else {
        this.modelValue.Ozel = 0;
      }
      if (this.modelValue.Takip) {
        this.modelValue.Takip = 1;
      } else {
        this.modelValue.Takip = 0;
      }
      if (this.modelValue.SonKullanici) {
        this.modelValue.SonKullanici = 1;
      } else {
        this.modelValue.SonKullanici = 0;
      }
      this.customerStore.setMekmarCustomerUpdate(this.modelValue);
      this.eksikleriBildir(eksikler);
      this.$emit("customer_mekmar_dialog", false);
    },
    save() {
      /* Eksikler ONCE toplaniyor: asagidaki atamalar modelValue'yu
         dolduruyor ve sonra bakilsa "bos" alan kalmazdi. */
      const eksikler = this.eksikAlanlar();

      /* Priority de bos gecilebiliyor -- bkz. eksikAlanlar(). */
      this.modelValue.MusteriOncelik = this.selectedPriority
        ? this.selectedPriority.priority
        : "";
      /* Tip zorunlu degil -- secilmediyse null (bos "" DEGIL, gerekcesi
         api/sql/MusterilerTB_MusteriTipi.sql). */
      this.modelValue.MusteriTipi = this.selectedCustomerType
        ? this.selectedCustomerType.code
        : null;
      /* Temsilci/Satisci ZORUNLU DEGIL -- bkz. pickUser(). */
      const temsilci = this.pickUser(this.selectedRepresentative);
      const satisci = this.pickUser(this.selectedOrderer);
      this.modelValue.Temsilci = temsilci.ad;
      this.modelValue.TemsilciId = temsilci.id;
      this.modelValue.Satisci = satisci.ad;
      this.modelValue.SatisciId = satisci.id;
      this.modelValue.Aktif = 1;
      /* Ulke ZORUNLU DEGIL -- bkz. pickCountry() icindeki [!] uyari. */
      const ulke = this.pickCountry();
      this.modelValue.Ulke = ulke.ad;
      this.modelValue.UlkeId = ulke.id;
      this.modelValue.KayitTarihi = toIsoDate(new Date());
      this.modelValue.Mt_No = 2;
      this.modelValue.KullaniciID = useCookie("userId").value;
      if (this.modelValue.Devir) {
        this.modelValue.Devir = 1;
      } else {
        this.modelValue.Devir = 0;
      }
      if (this.modelValue.Ozel) {
        this.modelValue.Ozel = 1;
      } else {
        this.modelValue.Ozel = 0;
      }
      if (this.modelValue.Takip) {
        this.modelValue.Takip = 1;
      } else {
        this.modelValue.Takip = 0;
      }
      if (this.modelValue.SonKullanici) {
        this.modelValue.SonKullanici = 1;
      } else {
        this.modelValue.SonKullanici = 0;
      }

      this.customerStore.setMekmarCustomerSave(this.modelValue)
        .then(res => {
          if (res) {
            // this.$socket.socketIO.emit('customer_list_emit');
          };
      })
      this.eksikleriBildir(eksikler);
      this.$emit("customer_mekmar_dialog", false);
    },
    deleteForm() {
      this.customerStore.setMekmarCustomerDelete(this.modelValue.ID);
      this.$emit("customer_mekmar_dialog", false);
    },
    saveProcess() {
      if (this.status) {
        this.save();
      } else {
        this.update();
      }
    },
    orderYearSelected(event) {
      this.$emit("customer_mekmar_order_po_emit", event.data);
    },
    searchOrderer(event) {
      let results;
      if (event.query.length == 0) {
        results = this.users;
      } else {
        results = this.users.filter((x) => {
          return x.KullaniciAdi.toLowerCase().startsWith(event.query.toLowerCase());
        });
      }
      this.filteredOrderer = results;
    },
    searchRepresentative(event) {
      let results;
      if (event.query.length == 0) {
        results = this.users;
      } else {
        results = this.users.filter((x) => {
          return x.KullaniciAdi.toLowerCase().startsWith(event.query.toLowerCase());
        });
      }
      this.filteredRepresentative = results;
    },
    createdProcess() {
      this.selectedCountry = this.country.find((x) => x.Id == this.modelValue.UlkeId);
      /* find() bulamazsa undefined doner -- temsilcisi/saticisi olmayan
         musteride AutoComplete'e null gerekiyor (ayni gerekce asagida
         selectedCustomerType icin de yaziyor). */
      this.selectedRepresentative =
        this.users.find((x) => x.ID == this.modelValue.TemsilciId) || null;
      this.selectedOrderer =
        this.users.find((x) => x.ID == this.modelValue.SatisciId) || null;
      this.selectedPriority = this.priorities.find(
        (x) => x.priority == this.modelValue.MusteriOncelik
      );
      /* find() bulamazsa undefined doner; Select'e null gerekiyor
         (undefined'da bileşen "secili yok" durumuna dusmuyor). */
      this.selectedCustomerType =
        this.customerTypes.find((x) => x.code == this.modelValue.MusteriTipi) ||
        null;
    },
    searchCountry(event) {
      let results;
      if (event.query.length == 0) {
        results = this.country;
      } else {
        results = this.country.filter((x) => {
          return x.UlkeAdi.toLowerCase().startsWith(event.query.toLowerCase());
        });
      }
      this.filteredCountry = results;
    },
  },
};
</script>
