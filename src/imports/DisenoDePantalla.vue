<!-- DisenoDePantalla.vue -->
<template>
  <q-layout view="hHh Lpr fFf" class="bg-grey-2">
    <!-- Header -->
    <q-header elevated class="bg-orange">
      <q-toolbar>
        <q-btn flat round dense icon="menu" @click="drawerOpen = !drawerOpen" />
        <q-space />
        <q-btn flat round dense icon="person" />
        <q-btn flat round dense icon="settings" />
      </q-toolbar>
    </q-header>

    <!-- Left Navigation -->
    <q-drawer v-model="drawerOpen" show-if-above :width="176" class="bg-indigo-10 text-white">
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

    <!-- Main -->
    <q-page-container>
      <q-page class="q-pa-md">
        <!-- Top row (Back + Title + actions) -->
        <div class="row items-center justify-between q-mb-md">
          <div class="row items-center q-gutter-sm">
            <q-btn flat round dense icon="arrow_back" />
            <div class="text-h5 text-grey-8">Báscula Recepción</div>
          </div>

          <div class="row items-center q-gutter-sm">
            <q-btn color="orange" unelevated label="BOLETA" class="text-weight-medium" />
            <q-btn color="orange" unelevated label="PRE-LIQUIDACIÓN" class="text-weight-medium" />
          </div>
        </div>

        <!-- Card: Preliquidación -->
        <q-card bordered class="q-pa-md" style="border-radius: 10px">
          <!-- Header fields -->
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-input
                v-model="form.noTicket"
                label="No. Ticket"
                filled
                dense
                readonly
              />
            </div>

            <div class="col-12 col-md-6">
              <div class="row q-col-gutter-sm items-start">
                <div class="col">
                  <q-input
                    v-model="form.productor"
                    label="Productor"
                    filled
                    dense
                    readonly
                  />
                </div>
                <div class="col-auto">
                  <q-btn round color="black" text-color="white" icon="help" />
                </div>
              </div>
            </div>

            <div class="col-12 col-md-6">
              <q-input
                v-model="form.fechaHora"
                label="Fecha y Hora"
                filled
                dense
                readonly
              />
            </div>

            <div class="col-12 col-md-6">
              <q-input
                v-model="form.tipoProductor"
                label="T. Productor"
                filled
                dense
                readonly
              />
            </div>

            <div class="col-12 col-md-6">
              <q-input
                v-model="form.telefono"
                label="Teléfono"
                filled
                dense
                readonly
              />
            </div>

            <div class="col-12 col-md-6">
              <q-input
                v-model="form.origen"
                label="Origen"
                filled
                dense
                readonly
              />
            </div>

            <div class="col-12 col-md-6">
              <q-input
                v-model="form.chofer"
                label="Chofer"
                filled
                dense
                readonly
              />
            </div>

            <div class="col-12 col-md-6">
              <q-input
                v-model="form.placas"
                label="Placas"
                filled
                dense
                readonly
              />
            </div>
          </div>

          <div class="q-mt-lg">
            <q-card bordered class="q-pa-md" style="border-radius: 10px">
              <div class="row items-center q-col-gutter-md">
                <div class="col-12 col-md-4">
                  <q-input v-model="form.pesoBruto" label="Peso Bruto" filled dense readonly />
                </div>
              </div>
            </q-card>

            <q-card bordered class="q-pa-md q-mt-md" style="border-radius: 10px">
              <div class="row items-center q-col-gutter-md">
                <div class="col-12 col-md-4">
                  <q-input v-model="form.pesoTara" label="Peso Tara" filled dense readonly />
                </div>
              </div>
            </q-card>

            <q-card bordered class="q-pa-md q-mt-md" style="border-radius: 10px">
              <div class="row items-center q-col-gutter-md">
                <div class="col-12 col-md-4">
                  <q-input v-model="form.pesoNeto" label="Peso Neto" filled dense readonly />
                </div>
              </div>
            </q-card>
          </div>

          <!-- Row: cálculo -->
          <div class="row q-col-gutter-md q-mt-md">
            <div class="col-12 col-md">
              <q-input v-model="form.impurezas" label="Impurezas (%)" filled dense readonly />
            </div>
            <div class="col-12 col-md">
              <q-input v-model="form.descuentoKg" label="Descuento (Kg)" filled dense readonly />
            </div>
            <div class="col-12 col-md">
              <q-input v-model="form.kgLiquidar" label="Kg a Liquidar" filled dense readonly />
            </div>
            <div class="col-12 col-md">
              <q-input v-model="form.precio" label="Precio" filled dense readonly />
            </div>
            <div class="col-12 col-md">
              <q-input v-model="form.aLiquidar" label="A Liquidar" filled dense readonly />
            </div>
          </div>

          <!-- Datos adicionales -->
          <div class="q-mt-lg">
            <div class="text-subtitle1 text-weight-medium">Datos Adicionales</div>

            <div class="row q-col-gutter-md q-mt-sm">
              <div class="col-12 col-md-6">
                <q-input v-model="form.supHas" label="Sup HAS" filled dense readonly />
              </div>
              <div class="col-12 col-md-6">
                <q-input v-model="form.rt" label="R/T" filled dense readonly />
              </div>
            </div>
          </div>
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { reactive, ref } from "vue";

type PreliquidacionForm = {
  noTicket: string;
  productor: string;
  fechaHora: string;
  tipoProductor: string;
  telefono: string;
  origen: string;
  chofer: string;
  placas: string;

  pesoBruto: string;
  pesoTara: string;
  pesoNeto: string;

  impurezas: string;
  descuentoKg: string;
  kgLiquidar: string;
  precio: string;
  aLiquidar: string;

  supHas: string;
  rt: string;
};

const drawerOpen = ref(true);

/**
 * Nota:
 * En el TSX original hay valores “hardcoded” (ej. 1232, 18/08/2025, etc.).
 * Los dejo como defaults para conservar la maqueta.
 */
const form = reactive<PreliquidacionForm>({
  noTicket: "1232",
  productor: "Ángel Adolfo Castro Acosta",
  fechaHora: "18/08/2025",
  tipoProductor: "Ejidal",
  telefono: "667-123-4567",
  origen: "Mocorito",
  chofer: "José García",
  placas: "ABC-123",

  pesoBruto: "25,430",
  pesoTara: "",
  pesoNeto: "",

  impurezas: "0",
  descuentoKg: "",
  kgLiquidar: "",
  precio: "0.00",
  aLiquidar: "",

  supHas: "",
  rt: "",
});
</script>

<style scoped>
/* Mantén esto mínimo: Quasar ya resuelve casi todo. */
</style>
