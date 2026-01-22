<template>
  <q-layout view="hHh Lpr fFf" class="bg-grey-2">
    <!-- HEADER -->
    <q-header elevated class="bg-orange-6 text-white" height-hint="56">
      <q-toolbar class="q-px-md">
        <q-btn flat round dense :icon="drawerOpen ? 'menu_open' : 'menu'" @click="drawerOpen = !drawerOpen" />
        <q-img
          :src="imgAlazan"
          alt="Alazán"
          width="60px"
          height="32px"
          class="q-ml-lg"
          fit="contain"
        />

        <q-space />

        <q-btn flat round dense icon="expand_more" />
        <q-btn flat round dense icon="notifications" />
        <q-btn
          flat
          dense
          class="q-px-md"
          label="🗄️ BD"
          style="text-transform: none; font-weight: 700;"
        />
      </q-toolbar>
    </q-header>

    <!-- NAV / DRAWER -->
    <q-drawer v-model="drawerOpen" show-if-above bordered class="bg-indigo-10 text-white" :width="176">
      <q-list padding>
        <q-item clickable v-ripple>
          <q-item-section>Inicio</q-item-section>
        </q-item>

        <q-item clickable v-ripple class="bg-white text-indigo-10">
          <q-item-section>
            <div class="text-body1">Recepción de Granos</div>
          </q-item-section>
        </q-item>

        <div class="bg-indigo-9 q-mt-none">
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
        </div>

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
        <!-- TOP BAR -->
        <div class="row items-center justify-between q-mb-md">
          <div class="row items-center q-gutter-sm">
            <q-btn flat round dense icon="arrow_back" />
            <div class="text-h5 text-grey-9">Báscula - Recepción de Granos</div>
          </div>

          <q-btn color="orange-6" label="BOLETA" unelevated class="q-px-lg" />
        </div>

        <!-- CARD (FORM) -->
        <q-card flat bordered class="q-pa-md q-mb-md bg-white" style="border-radius: 10px;">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-input v-model="form.ticket" label="No. Ticket" filled dense />
            </div>

            <div class="col-12 col-md-6">
              <q-input v-model="form.productor" label="Productor" filled dense>
                <template #append>
                  <q-btn round dense flat icon="help" />
                </template>
              </q-input>
            </div>

            <div class="col-12 col-md-6">
              <q-input v-model="form.fechaHora" label="Fecha y Hora" filled dense />
            </div>

            <div class="col-12 col-md-6">
              <q-input v-model="form.tipoProductor" label="T. Productor" filled dense />
            </div>

            <div class="col-12 col-md-6">
              <q-input v-model="form.telefono" label="Teléfono" filled dense />
            </div>

            <div class="col-12 col-md-6">
              <q-input v-model="form.origen" label="Origen" filled dense />
            </div>

            <div class="col-12 col-md-6">
              <q-input v-model="form.chofer" label="Chofer" filled dense />
            </div>

            <div class="col-12 col-md-6">
              <q-input v-model="form.placas" label="Placas" filled dense />
            </div>
          </div>
        </q-card>

        <!-- PESO BRUTO -->
        <q-card flat bordered class="q-pa-md q-mb-md bg-white" style="border-radius: 10px;">
          <div class="row items-center q-gutter-md">
            <div class="text-subtitle1 text-grey-10" style="min-width: 120px;">Peso Bruto</div>
            <q-input v-model.number="form.pesoBruto" filled dense style="max-width: 220px;" />
          </div>
        </q-card>

        <!-- PESO TARA + BOTONES -->
        <q-card flat bordered class="q-pa-md q-mb-md bg-white" style="border-radius: 10px;">
          <div class="row items-center q-gutter-md">
            <div class="text-subtitle1 text-grey-10" style="min-width: 120px;">Peso Tara</div>
            <q-input v-model.number="form.pesoTara" dense filled style="max-width: 220px;" />

            <q-space />

            <q-btn color="grey-5" text-color="white" label="Captura Manual" unelevated />
            <q-btn color="orange-6" label="Leer Báscula" unelevated />
          </div>
        </q-card>

        <!-- PESO NETO -->
        <q-card flat bordered class="q-pa-md q-mb-md bg-white" style="border-radius: 10px;">
          <div class="row items-center q-gutter-md">
            <div class="text-subtitle1 text-grey-10" style="min-width: 120px;">Peso Neto</div>
            <q-input :model-value="pesoNeto" readonly filled dense style="max-width: 220px;" />
          </div>
        </q-card>

        <!-- CALCULOS -->
        <div class="row q-col-gutter-md q-mb-md">
          <div class="col-12 col-md-2">
            <q-input v-model.number="form.impurezasPct" label="Impurezas (%)" dense outlined />
          </div>
          <div class="col-12 col-md-2">
            <q-input :model-value="descuentoKg" label="Descuento (Kg)" dense outlined readonly />
          </div>
          <div class="col-12 col-md-2">
            <q-input :model-value="kgLiquidar" label="Kg a Liquidar" dense outlined readonly />
          </div>
          <div class="col-12 col-md-2">
            <q-input v-model.number="form.precio" label="Precio" dense outlined prefix="$" />
          </div>
          <div class="col-12 col-md-2">
            <q-input :model-value="aLiquidar" label="A Liquidar" dense outlined readonly prefix="$" />
          </div>
        </div>

        <!-- DATOS ADICIONALES -->
        <q-card flat bordered class="q-pa-md q-mb-lg bg-white" style="border-radius: 10px;">
          <div class="text-subtitle1 text-grey-10 q-mb-md">Datos Adicionales</div>

          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-input v-model="form.supHas" label="Sup HAS" dense outlined />
            </div>
            <div class="col-12 col-md-6">
              <q-select
                v-model="form.rt"
                :options="rtOptions"
                label="R/T"
                dense
                outlined
                emit-value
                map-options
              />
            </div>
          </div>
        </q-card>

        <!-- CTA -->
        <div class="row justify-center">
          <q-btn color="orange-6" label="Generar Pre-Liquidación" unelevated class="q-px-xl" />
        </div>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'

// Nota: en tu TSX viene como `figma:asset/...png`.
// En Quasar/Vite normalmente lo manejas como import directo o como URL de /public.
import imgAlazan from 'src/assets/image-alazan.png'

type RTOption = { label: string; value: 'Riego' | 'Temporal' | '' }

const drawerOpen = ref(true)

const rtOptions: RTOption[] = [
  { label: 'Seleccionar...', value: '' },
  { label: 'Riego', value: 'Riego' },
  { label: 'Temporal', value: 'Temporal' }
]

const form = reactive({
  ticket: '1000',
  productor: 'Ángel Adolfo Castro Acosta',
  fechaHora: '12/1/2026',
  tipoProductor: 'Ejidal',
  telefono: '6671234567',
  origen: 'Angostura',
  chofer: '',
  placas: 'AVF-345-H',

  pesoBruto: 0,
  pesoTara: 0,

  impurezasPct: 0,
  precio: 0,

  supHas: '',
  rt: '' as RTOption['value']
})

const pesoNeto = computed(() => {
  const v = Number(form.pesoBruto) - Number(form.pesoTara)
  return Number.isFinite(v) ? Math.max(0, v) : 0
})

// En tu TSX el “Descuento (Kg)” aparece como input bloqueado.
// Aquí dejo una regla simple (placeholder): descuento = neto * (impurezas% / 100)
const descuentoKg = computed(() => {
  const pct = Number(form.impurezasPct) / 100
  const v = pesoNeto.value * (Number.isFinite(pct) ? Math.max(0, pct) : 0)
  return round(v, 2)
})

const kgLiquidar = computed(() => round(Math.max(0, pesoNeto.value - descuentoKg.value), 2))

// Placeholder: A Liquidar = kgLiquidar * precio
const aLiquidar = computed(() => round(kgLiquidar.value * Number(form.precio || 0), 2))

function round(n: number, d = 2) {
  const p = 10 ** d
  return Math.round((n + Number.EPSILON) * p) / p
}
</script>
