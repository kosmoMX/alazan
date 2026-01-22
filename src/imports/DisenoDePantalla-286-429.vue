<!-- DisenoDePantalla-286-429.vue -->
<template>
  <q-layout view="hHh Lpr fFf" class="bg-grey-2">
    <!-- HEADER -->
    <q-header elevated class="bg-orange text-white">
      <q-toolbar class="q-px-md">
        <q-btn flat round dense icon="menu" @click="drawerOpen = !drawerOpen" />
        <q-img
          :src="imgAlazan"
          alt="Alazán"
          width="60px"
          height="32px"
          fit="cover"
          class="q-ml-md"
        />
        <q-space />
        <q-btn flat round dense icon="account_circle" />
        <q-btn flat round dense icon="settings" />
      </q-toolbar>
    </q-header>

    <!-- NAV -->
    <q-drawer
      v-model="drawerOpen"
      show-if-above
      :width="176"
      class="bg-indigo-10 text-white"
    >
      <q-list padding>
        <q-item clickable v-ripple>
          <q-item-section>Inicio</q-item-section>
        </q-item>

        <q-separator dark />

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
          <q-item clickable v-ripple class="bg-white text-indigo-10">
            <q-item-section class="q-pl-md">Boleta</q-item-section>
          </q-item>
          <q-item clickable v-ripple>
            <q-item-section class="q-pl-md">Volcado</q-item-section>
          </q-item>
          <q-item clickable v-ripple>
            <q-item-section class="q-pl-md">Pre-liquidación</q-item-section>
          </q-item>
        </q-list>

        <q-separator dark />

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
        <!-- TOP BAR: back + title + pager + ticket -->
        <div class="row items-center justify-between q-mb-sm">
          <div class="row items-center q-gutter-sm">
            <q-btn flat round dense icon="arrow_back" @click="onBack" />
            <div class="text-h5 text-grey-9">Boleta - Recepción de Granos</div>

            <div class="row items-center q-ml-md q-gutter-xs">
              <q-btn flat round dense icon="chevron_left" @click="prevStep" />
              <div class="text-caption text-grey-7">{{ stepText }}</div>
              <q-btn flat round dense icon="chevron_right" @click="nextStep" />
            </div>
          </div>

          <q-badge class="q-pa-sm" color="purple-1" text-color="purple-9" rounded>
            Ticket: {{ data.ticket }}
          </q-badge>
        </div>

        <!-- STATUS BANNER -->
        <q-banner
          rounded
          class="bg-green-1 text-green-9 q-mb-md"
          inline-actions
        >
          <template #avatar>
            <q-icon name="task_alt" />
          </template>
          ✓ Precio Autorizado - Pendiente de Confirmación del Productor
        </q-banner>

        <!-- CARD MAIN -->
        <q-card bordered class="q-mx-auto" style="max-width: 920px; border-radius: 10px">
          <!-- ORANGE HEADER -->
          <div class="bg-orange text-white q-py-md" style="border-radius: 10px 10px 0 0">
            <div class="text-h6 text-center">BOLETA PRELIMINAR</div>
            <div class="text-caption text-center">
              Precio autorizado - Requiere confirmación del productor
            </div>
          </div>

          <!-- ACTIONS (right icons) -->
          <div class="row justify-end q-pa-sm">
            <q-btn flat round dense icon="upload" @click="onUpload" />
            <q-btn flat round dense icon="download" @click="onDownload" />
          </div>

          <q-separator />

          <div class="q-pa-md">
            <!-- FOLIO -->
            <div class="row q-col-gutter-md">
              <div class="col-12 col-md-4">
                <q-input v-model="data.folio" filled dense label="FOLIO / BOLETA" readonly />
              </div>
            </div>

            <!-- FORM GRID -->
            <div class="row q-col-gutter-md q-mt-sm">
              <div class="col-12 col-md-6">
                <q-input v-model="data.productor" filled dense label="PRODUCTOR" readonly />
              </div>
              <div class="col-12 col-md-6">
                <q-input v-model="data.fechaHora" filled dense label="FECHA Y HORA" readonly />
              </div>

              <div class="col-12 col-md-6">
                <q-input v-model="data.telefono" filled dense label="TELÉFONO" readonly />
              </div>
              <div class="col-12 col-md-6">
                <q-input v-model="data.tipoProductor" filled dense label="T. PRODUCTOR" readonly />
              </div>

              <div class="col-12 col-md-6">
                <q-input v-model="data.comprador" filled dense label="COMPRADOR" readonly />
              </div>
              <div class="col-12 col-md-6">
                <q-input v-model="data.origen" filled dense label="ORIGEN" readonly />
              </div>

              <div class="col-12 col-md-6">
                <q-input v-model="data.precio" filled dense label="PRECIO" readonly />
              </div>
              <div class="col-12 col-md-6">
                <q-input v-model="data.descuentoKgTon" filled dense label="DESCUENTO (KG/TON)" readonly />
              </div>

              <div class="col-12 col-md-6">
                <q-input v-model="data.calibre" filled dense label="CALIBRE" readonly />
              </div>
              <div class="col-12 col-md-6">
                <q-input v-model="data.humedad" filled dense label="HUMEDAD" readonly />
              </div>
            </div>

            <!-- RESULTADOS ANALISIS -->
            <q-card bordered class="q-mt-md bg-grey-1" style="border-radius: 10px">
              <q-card-section class="q-pb-xs">
                <div class="text-subtitle2">Resultados de Análisis</div>
              </q-card-section>

              <q-card-section class="q-pt-xs">
                <div class="column q-gutter-sm">
                  <q-item dense class="bg-white" style="border-radius: 6px">
                    <q-item-section avatar>
                      <q-icon name="analytics" />
                    </q-item-section>
                    <q-item-section>
                      <q-item-label class="text-uppercase">Total de Daños</q-item-label>
                    </q-item-section>
                    <q-item-section side>
                      <q-item-label>{{ data.totalDanos }}</q-item-label>
                    </q-item-section>
                  </q-item>

                  <q-item dense class="bg-white" style="border-radius: 6px">
                    <q-item-section>
                      <q-item-label class="text-uppercase">Exportación</q-item-label>
                    </q-item-section>
                    <q-item-section side>
                      <q-item-label>{{ data.exportacion }}</q-item-label>
                    </q-item-section>
                  </q-item>
                </div>
              </q-card-section>
            </q-card>

            <!-- PREGUNTA ACEPTACION -->
            <q-card
              bordered
              class="q-mt-md"
              style="border-radius: 10px; border: 2px solid #60a5fa"
            >
              <q-card-section class="bg-blue-1">
                <div class="text-h6 text-center text-blue-10">¿Productor aceptó precio?</div>
              </q-card-section>

              <q-card-section>
                <div class="row justify-center q-gutter-md">
                  <q-btn
                    unelevated
                    color="positive"
                    icon="check"
                    label="SÍ"
                    class="q-px-xl"
                    @click="onAcepta(true)"
                  />
                  <q-btn
                    unelevated
                    color="negative"
                    icon="close"
                    label="NO"
                    class="q-px-xl"
                    @click="onAcepta(false)"
                  />
                </div>

                <div class="text-caption text-grey-7 text-center q-mt-sm">
                  Si acepta, se genera la boleta y se manda a Volcado. Si rechaza, se manda a Renegociar Precio.
                </div>
              </q-card-section>
            </q-card>

            <!-- FOOTER ROLES -->
            <div class="row q-col-gutter-md q-mt-md">
              <div class="col-12 col-md-4">
                <q-banner dense rounded class="bg-grey-3 text-grey-9 text-center">
                  ANALISTA
                </q-banner>
              </div>
              <div class="col-12 col-md-4">
                <q-banner dense rounded class="bg-grey-3 text-grey-9 text-center">
                  RECEPCIONISTA
                </q-banner>
              </div>
              <div class="col-12 col-md-4">
                <q-banner dense rounded class="bg-grey-3 text-grey-9 text-center">
                  AUTORIZÓ
                </q-banner>
              </div>
            </div>
          </div>
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import imgAlazan from "figma:asset/4d571f3c1a3db83856c354a41b6337ffefb817a9.png";

type BoletaData = {
  ticket: string;
  folio: string;
  productor: string;
  fechaHora: string;
  telefono: string;
  tipoProductor: string;
  comprador: string;
  origen: string;
  precio: string;
  descuentoKgTon: string;
  calibre: string;
  humedad: string;
  totalDanos: string;
  exportacion: string;
};

const drawerOpen = ref(true);

const step = ref(2);
const totalSteps = 4;

const stepText = computed(() => `${step.value} / ${totalSteps}`);

const data = reactive<BoletaData>({
  ticket: "1233",
  folio: "4164",
  productor: "Juan Andrez Luque Zavala",
  fechaHora: "20/04/2025 09:15",
  telefono: "667-234-5678",
  tipoProductor: "Ejidal",
  comprador: "Edgar",
  origen: "Est. Naranjo",
  precio: "$42.55",
  descuentoKgTon: "32.00 kg/ton",
  calibre: "46-48",
  humedad: "13.2%",
  totalDanos: "14.1%",
  exportacion: "85.9%",
});

function onBack() {
  // placeholder navegación
}

function prevStep() {
  step.value = Math.max(1, step.value - 1);
}

function nextStep() {
  step.value = Math.min(totalSteps, step.value + 1);
}

function onUpload() {
  // placeholder
}

function onDownload() {
  // placeholder
}

function onAcepta(acepta: boolean) {
  // placeholder de flujo:
  // true -> generar boleta y enviar a Volcado
  // false -> enviar a Renegociar Precio
  void acepta;
}
</script>

<style scoped>
/* Mantener mínimo: Quasar cubre la mayor parte del estilo */
</style>
