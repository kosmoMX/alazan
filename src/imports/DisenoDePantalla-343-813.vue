<!-- DisenoDePantalla-343-813.vue -->
<template>
  <q-layout view="hHh Lpr fFf" class="bg-grey-2">
    <!-- HEADER -->
    <q-header elevated class="bg-orange-7 text-white">
      <q-toolbar class="q-px-md">
        <q-btn flat round dense icon="menu" @click="drawerOpen = !drawerOpen" />

        <q-img
          :src="imgImageAlazan"
          alt="Alazán"
          fit="cover"
          width="60px"
          height="32px"
          class="q-ml-md"
          no-spinner
        />

        <q-space />

        <q-btn flat round dense icon="person" aria-label="Usuario" />
        <q-btn flat round dense icon="notifications" aria-label="Notificaciones" class="q-ml-sm" />
        <q-btn flat dense class="q-ml-sm" label="🗄️ BD" no-caps aria-label="Base de datos" />
      </q-toolbar>
    </q-header>

    <!-- NAV -->
    <q-drawer v-model="drawerOpen" show-if-above bordered :width="176" class="bg-indigo-10 text-white">
      <q-list padding>
        <q-item clickable v-ripple>
          <q-item-section>Inicio</q-item-section>
        </q-item>

        <q-item clickable v-ripple class="bg-white text-indigo-10">
          <q-item-section class="text-weight-medium">Recepción de Granos</q-item-section>
        </q-item>

        <q-list dense class="bg-indigo-9">
          <q-item clickable v-ripple>
            <q-item-section class="q-pl-md">Báscula</q-item-section>
          </q-item>
          <q-item clickable v-ripple>
            <q-item-section class="q-pl-md">Análisis</q-item-section>
          </q-item>
          <q-item clickable v-ripple>
            <q-item-section class="q-pl-md">Precio</q-item-section>
          </q-item>
          <q-item clickable v-ripple>
            <q-item-section class="q-pl-md">Boleta</q-item-section>
          </q-item>
          <q-item clickable v-ripple>
            <q-item-section class="q-pl-md">Volcado</q-item-section>
          </q-item>
          <q-item clickable v-ripple class="bg-white text-indigo-10">
            <q-item-section class="q-pl-md">Pre-liquidación</q-item-section>
          </q-item>
        </q-list>

        <q-item clickable v-ripple>
          <q-item-section>Recepción de Facturas</q-item-section>
        </q-item>
        <q-item clickable v-ripple>
          <q-item-section>Pagos</q-item-section>
        </q-item>
        <q-item clickable v-ripple>
          <q-item-section>Producción</q-item-section>
        </q-item>
        <q-item clickable v-ripple>
          <q-item-section>Bodega</q-item-section>
        </q-item>
        <q-item clickable v-ripple>
          <q-item-section>Instrucciones de Embarque</q-item-section>
        </q-item>
        <q-item clickable v-ripple>
          <q-item-section>Bitácoras</q-item-section>
        </q-item>
        <q-item clickable v-ripple>
          <q-item-section>Consultas</q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <!-- MAIN -->
    <q-page-container>
      <q-page class="q-pa-lg">
        <!-- TOP BAR -->
        <div class="row items-center justify-between q-mb-md">
          <div class="row items-center q-gutter-sm">
            <q-btn flat round dense icon="arrow_back" @click="onBack" />
            <div class="text-h5 text-grey-9">Báscula - Recepción de Granos</div>
          </div>

          <q-btn color="orange-7" unelevated no-caps label="BOLETA" class="q-px-lg" @click="onBoleta" />
        </div>

        <!-- CARD CONTENEDOR (blanco grande) -->
        <q-card flat bordered class="bg-white shadow-1 q-pa-lg" style="border-radius: 10px">
          <!-- GRID de campos (2 columnas) -->
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-input v-model="form.ticket" dense filled label="No. Ticket" />
            </div>

            <div class="col-12 col-md-6">
              <q-input v-model="form.productor" dense filled label="Productor">
                <template #append>
                  <q-btn round dense flat icon="help" @click="onHelpProductor" />
                </template>
              </q-input>
            </div>

            <div class="col-12 col-md-6">
              <q-input v-model="form.fechaHora" dense filled label="Fecha y Hora" />
            </div>

            <div class="col-12 col-md-6">
              <q-input v-model="form.tipoProductor" dense filled label="T. Productor" />
            </div>

            <div class="col-12 col-md-6">
              <q-input v-model="form.telefono" dense filled label="Teléfono" />
            </div>

            <div class="col-12 col-md-6">
              <q-input v-model="form.origen" dense filled label="Origen" />
            </div>

            <div class="col-12 col-md-6">
              <q-input v-model="form.chofer" dense filled label="Chofer" />
            </div>

            <div class="col-12 col-md-6">
              <q-input v-model="form.placas" dense filled label="Placas" />
            </div>
          </div>

          <!-- PESO BRUTO -->
          <q-card flat bordered class="q-mt-lg q-pa-md" style="border-radius: 10px">
            <div class="row items-center q-gutter-md">
              <div class="text-subtitle1 text-grey-10" style="min-width: 130px">Peso Bruto</div>
              <q-input v-model="form.pesoBruto" dense filled style="max-width: 220px" />
            </div>
          </q-card>

          <!-- PESO TARA + BOTONES -->
          <q-card flat bordered class="q-mt-md q-pa-md" style="border-radius: 10px">
            <div class="row items-center q-gutter-md">
              <div class="text-subtitle1 text-grey-10" style="min-width: 130px">Peso Tara</div>
              <q-input v-model="form.pesoTara" dense outlined style="max-width: 220px" />

              <q-space />

              <q-btn color="grey-5" text-color="white" unelevated no-caps label="Captura Manual" @click="onCapturaManual" />
              <q-btn color="orange-7" unelevated no-caps label="Leer Báscula" @click="onLeerBascula" />
            </div>
          </q-card>

          <!-- PESO NETO -->
          <q-card flat bordered class="q-mt-md q-pa-md" style="border-radius: 10px">
            <div class="row items-center q-gutter-md">
              <div class="text-subtitle1 text-grey-10" style="min-width: 130px">Peso Neto</div>
              <q-input :model-value="pesoNeto" dense filled readonly style="max-width: 220px" />
            </div>
          </q-card>

          <!-- IMPUREZAS / DESCUENTOS / PRECIO / A LIQUIDAR -->
          <div class="row q-col-gutter-md q-mt-lg">
            <div class="col-12 col-md">
              <q-input v-model.number="form.impurezasPct" dense outlined label="Impurezas (%)" />
            </div>
            <div class="col-12 col-md">
              <q-input :model-value="descuentoKg" dense outlined label="Descuento (Kg)" readonly />
            </div>
            <div class="col-12 col-md">
              <q-input :model-value="kgALiquidar" dense outlined label="Kg a Liquidar" readonly />
            </div>
            <div class="col-12 col-md">
              <q-input v-model.number="form.precio" dense outlined label="Precio" />
            </div>
            <div class="col-12 col-md">
              <q-input :model-value="aLiquidar" dense outlined label="A Liquidar" readonly />
            </div>
          </div>

          <!-- DATOS ADICIONALES -->
          <div class="q-mt-lg">
            <div class="text-h6 text-grey-10 q-mb-md">Datos Adicionales</div>

            <div class="row q-col-gutter-md">
              <div class="col-12 col-md-6">
                <q-input v-model="form.supHas" dense outlined label="Sup HAS" />
              </div>
              <div class="col-12 col-md-6">
                <q-select
                  v-model="form.rt"
                  dense
                  outlined
                  label="R/T"
                  :options="rtOptions"
                  emit-value
                  map-options
                />
              </div>
            </div>
          </div>

          <!-- CTA -->
          <div class="row justify-center q-mt-xl">
            <q-btn color="orange-7" unelevated no-caps label="Generar Pre-Liquidación" class="q-px-xl" @click="onGenerar" />
          </div>
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import imgImageAlazan from "figma:asset/4d571f3c1a3db83856c354a41b6337ffefb817a9.png";

const drawerOpen = ref(true);

const rtOptions = [
  { label: "Seleccionar...", value: "" },
  { label: "Riego", value: "Riego" },
  { label: "Temporal", value: "Temporal" },
] as const;

const form = reactive({
  ticket: "1000",
  productor: "Carlos Martínez Ruiz",
  fechaHora: "12/1/2026",
  tipoProductor: "Pequeña Propiedad",
  telefono: "6676789012",
  origen: "La Noria, Moc",
  chofer: "",
  placas: "AVG-123-G",

  pesoBruto: "",
  pesoTara: "",

  impurezasPct: 0,
  precio: 0,

  supHas: "",
  rt: "" as (typeof rtOptions)[number]["value"],
});

const pesoNeto = computed(() => {
  const bruto = Number(form.pesoBruto || 0);
  const tara = Number(form.pesoTara || 0);
  const v = bruto - tara;
  return Number.isFinite(v) ? Math.max(0, v) : 0;
});

// Placeholder: descuento = pesoNeto * impurezas%
// (En el TSX, el descuento es un campo “calculado/solo lectura”, pero no trae lógica)
const descuentoKg = computed(() => {
  const pct = Math.max(0, Number(form.impurezasPct || 0)) / 100;
  const v = pesoNeto.value * pct;
  return round(v, 2);
});

const kgALiquidar = computed(() => round(Math.max(0, pesoNeto.value - descuentoKg.value), 2));

// Placeholder: aLiquidar = kgALiquidar * precio
const aLiquidar = computed(() => round(kgALiquidar.value * Math.max(0, Number(form.precio || 0)), 2));

function round(n: number, d = 2) {
  const p = 10 ** d;
  return Math.round((n + Number.EPSILON) * p) / p;
}

function onBack() {
  // router.back()
}

function onBoleta() {
  // navegación a boleta / modal
}

function onHelpProductor() {
  // ayuda / modal
}

function onCapturaManual() {
  // habilitar captura manual
}

function onLeerBascula() {
  // integración real con báscula
}

function onGenerar() {
  // generar pre-liquidación
}
</script>

<style scoped>
/* Mantener mínimo: Quasar ya aporta layout/spacing */
</style>
