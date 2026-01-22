<!-- DisenoDePantalla-343-392.vue -->
<template>
  <q-layout view="hHh Lpr fFf" class="bg-grey-2">
    <!-- HEADER (naranja) -->
    <q-header elevated class="bg-orange-7 text-white">
      <q-toolbar class="q-px-md">
        <q-btn flat round dense icon="menu" @click="drawerOpen = !drawerOpen" />
        <q-img
          :src="imgImageAlazan"
          alt="Alazán"
          width="60px"
          height="32px"
          fit="cover"
          class="q-ml-md"
          no-spinner
        />

        <q-space />

        <q-btn flat round dense icon="person" />
        <q-btn flat round dense icon="notifications" />
        <q-btn flat dense no-caps label="🗄️ BD" class="q-ml-sm" />
      </q-toolbar>
    </q-header>

    <!-- NAV (izquierda) -->
    <q-drawer v-model="drawerOpen" show-if-above bordered :width="176" class="bg-indigo-10 text-white">
      <q-list padding>
        <q-item clickable v-ripple>
          <q-item-section>Inicio</q-item-section>
        </q-item>

        <q-item clickable v-ripple class="bg-white text-indigo-10">
          <q-item-section class="text-weight-medium">Recepción de Granos</q-item-section>
        </q-item>

        <q-list dense class="bg-indigo-9">
          <q-item clickable v-ripple class="bg-white text-indigo-10">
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
          <q-item clickable v-ripple>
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
      <q-page class="q-pa-md">
        <!-- TOP BAR: back + titulo + BOLETA -->
        <div class="row items-center justify-between q-mb-md">
          <div class="row items-center q-gutter-sm">
            <q-btn flat round dense icon="arrow_back" @click="onBack" />
            <div class="text-h5 text-grey-9">Báscula - Recepción de Granos</div>
          </div>

          <q-btn color="orange-7" unelevated label="BOLETA" no-caps class="q-px-lg" @click="onBoleta" />
        </div>

        <div class="text-subtitle1 text-grey-7 q-mb-md">Nuevo Registro</div>

        <!-- CARD: datos generales -->
        <q-card flat bordered class="q-pa-md bg-white" style="border-radius: 10px">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-input v-model="form.ticket" filled dense label="No. Ticket" />
            </div>

            <div class="col-12 col-md-6">
              <q-select
                v-model="form.productor"
                filled
                dense
                label="Productor"
                :options="productores"
                emit-value
                map-options
                use-input
                input-debounce="0"
              >
                <template #append>
                  <q-btn round dense flat icon="add" @click="onAddProductor" />
                </template>
              </q-select>
            </div>

            <div class="col-12 col-md-6">
              <q-input v-model="form.fechaHora" filled dense label="Fecha y Hora" />
            </div>

            <div class="col-12 col-md-6">
              <q-select
                v-model="form.tipoProductor"
                filled
                dense
                label="T. Productor"
                :options="tiposProductor"
                emit-value
                map-options
              />
            </div>

            <div class="col-12 col-md-6">
              <q-input v-model="form.celular" filled dense label="Celular" placeholder="10 dígitos" />
            </div>

            <div class="col-12 col-md-6">
              <q-select
                v-model="form.origen"
                filled
                dense
                label="Origen"
                :options="origenes"
                emit-value
                map-options
              />
            </div>

            <div class="col-12 col-md-6">
              <q-input v-model="form.chofer" filled dense label="Chofer" />
            </div>

            <div class="col-12 col-md-6">
              <q-input v-model="form.placas" filled dense label="Placas" />
            </div>

            <div class="col-12 col-md-6">
              <q-input v-model="form.tonAprox" filled dense label="Ton. Aprox" />
            </div>

            <div class="col-12 col-md-6">
              <q-input v-model="form.has" filled dense label="HAS" placeholder="Hectáreas sembradas" />
            </div>
          </div>
        </q-card>

        <!-- CARD: bascula conectada + peso bruto -->
        <q-card flat bordered class="q-pa-md bg-white q-mt-md" style="border-radius: 10px">
          <div class="row items-center q-mb-sm">
            <q-badge rounded color="positive" class="q-mr-sm" style="width: 12px; height: 12px" />
            <div class="text-caption text-positive text-weight-medium">Báscula Conectada</div>
          </div>

          <div class="row items-center q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-input
                v-model="form.pesoBrutoKg"
                filled
                dense
                label="Peso Bruto (kg)"
                placeholder="Peso en kilogramos"
              />
            </div>

            <div class="col-12 col-md-6">
              <div class="row justify-end q-gutter-sm">
                <q-btn color="grey-6" text-color="white" unelevated no-caps label="Captura Manual" @click="onCapturaManual" />
                <q-btn color="orange-7" unelevated no-caps label="Leer Báscula" @click="onLeerBascula" />
              </div>
            </div>
          </div>
        </q-card>

        <!-- CTA guardar -->
        <div class="row justify-center q-mt-lg">
          <q-btn color="orange-7" unelevated no-caps label="Guardar" class="q-px-xl" @click="onGuardar" />
        </div>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { reactive, ref } from "vue";
import imgImageAlazan from "figma:asset/4d571f3c1a3db83856c354a41b6337ffefb817a9.png";

/**
 * Nota: El TSX original usa svgPaths para íconos custom.
 * Aquí se sustituyó por QIcon (Material Icons) para mantener Quasar puro.
 * Si quieres conservar los SVG 1:1, dime dónde quedará el archivo `svg-bmif3og4nt`.
 */

const drawerOpen = ref(true);

const productores = [
  { label: "Ángel Adolfo Castro Acosta", value: "angel" },
  { label: "Juan Andrez Luque Zavala", value: "juan" },
  { label: "Pepe Chuy Soto Avilez", value: "pepe" },
  { label: "Agricola San Jose", value: "agricola" },
  { label: "María García López", value: "maria" },
  { label: "Carlos Martínez Ruiz", value: "carlos" },
  { label: "Agroindustrias del Norte SA de CV", value: "agronorte" },
  { label: "Productores Unidos de Sinaloa", value: "unidos" },
] as const;

const tiposProductor = [
  { label: "Ejidal", value: "Ejidal" },
  { label: "Pequeña Propiedad", value: "Pequeña Propiedad" },
] as const;

const origenes = [
  { label: "Mocorito", value: "Mocorito" },
  { label: "Salvador Alvarado", value: "Salvador Alvarado" },
  { label: "Angostura", value: "Angostura" },
  { label: "La Noria, Moc", value: "La Noria, Moc" },
] as const;

const form = reactive({
  ticket: "1000",
  productor: "angel",
  fechaHora: "12/01/2026 12:02",
  tipoProductor: "Ejidal",
  celular: "",
  origen: "Angostura",
  chofer: "",
  placas: "",
  tonAprox: "",
  has: "",
  pesoBrutoKg: "",
});

function onBack() {
  // router.back()
}

function onBoleta() {
  // navegación / acción
}

function onAddProductor() {
  // abrir modal de alta productor
}

function onCapturaManual() {
  // habilitar captura manual / lógica de dispositivo
}

function onLeerBascula() {
  // integración real con báscula: placeholder
}

function onGuardar() {
  // persistir datos
}
</script>

<style scoped>
/* Mantener mínimo; Quasar maneja la mayoría del estilo */
</style>
