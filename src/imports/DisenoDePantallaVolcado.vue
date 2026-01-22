<template>
  <q-layout view="hHh Lpr fFf" class="bg-grey-2">
    <!-- HEADER -->
    <q-header elevated class="bg-orange-6 text-white" height-hint="56">
      <q-toolbar class="q-px-md">
        <q-btn flat round dense :icon="drawerOpen ? 'menu_open' : 'menu'" @click="drawerOpen = !drawerOpen" />
        <q-img :src="imgAlazan" alt="Alazán" width="60px" height="32px" class="q-ml-lg" fit="contain" />
        <q-space />
        <q-btn flat round dense icon="expand_more" />
        <q-btn flat round dense icon="notifications" />
        <q-btn flat dense class="q-px-md" label="🗄️ BD" style="text-transform: none; font-weight: 700;" />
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

        <div class="bg-indigo-9">
          <q-item clickable v-ripple><q-item-section class="q-pl-md">Báscula</q-item-section></q-item>
          <q-item clickable v-ripple><q-item-section class="q-pl-md">Análisis</q-item-section></q-item>
          <q-item clickable v-ripple><q-item-section class="q-pl-md">Precio</q-item-section></q-item>
          <q-item clickable v-ripple><q-item-section class="q-pl-md">Boleta</q-item-section></q-item>
          <q-item clickable v-ripple class="bg-white text-indigo-10">
            <q-item-section class="q-pl-md">Volcado</q-item-section>
          </q-item>
          <q-item clickable v-ripple><q-item-section class="q-pl-md">Pre-liquidación</q-item-section></q-item>
        </div>

        <q-item clickable v-ripple><q-item-section>Recepción de Facturas</q-item-section></q-item>
        <q-item clickable v-ripple><q-item-section>Pagos</q-item-section></q-item>
        <q-item clickable v-ripple><q-item-section>Producción</q-item-section></q-item>
        <q-item clickable v-ripple><q-item-section>Bodega</q-item-section></q-item>
        <q-item clickable v-ripple><q-item-section>Instrucciones de Embarque</q-item-section></q-item>
        <q-item clickable v-ripple><q-item-section>Bitácoras</q-item-section></q-item>
        <q-item clickable v-ripple><q-item-section>Consultas</q-item-section></q-item>
      </q-list>
    </q-drawer>

    <!-- MAIN -->
    <q-page-container>
      <q-page class="q-pa-md">
        <!-- TITLE -->
        <div class="row items-center q-gutter-sm q-mb-md">
          <q-btn flat round dense icon="arrow_back" />
          <div class="text-h5 text-grey-10">Volcado</div>
        </div>

        <q-card flat bordered class="q-pa-md bg-white" style="border-radius: 10px;">
          <div class="text-h6 q-mb-md">Registros</div>

          <!-- METRICS -->
          <div class="row q-col-gutter-md q-mb-md">
            <div class="col-12 col-md-3">
              <q-card flat bordered class="bg-blue-1" style="border-radius: 10px;">
                <q-card-section>
                  <div class="text-caption text-grey-7">Total del Día</div>
                  <div class="text-h5 text-primary">{{ metrics.totalDia }}</div>
                </q-card-section>
              </q-card>
            </div>

            <div class="col-12 col-md-3">
              <q-card flat bordered class="bg-green-1" style="border-radius: 10px;">
                <q-card-section>
                  <div class="text-caption text-grey-7">Con Silo Asignado</div>
                  <div class="text-h5 text-green-9">{{ metrics.conSilo }}</div>
                </q-card-section>
              </q-card>
            </div>

            <div class="col-12 col-md-3">
              <q-card flat bordered class="bg-yellow-1" style="border-radius: 10px;">
                <q-card-section>
                  <div class="text-caption text-grey-7">Sin Silo Asignado</div>
                  <div class="text-h5 text-brown-8">{{ metrics.sinSilo }}</div>
                </q-card-section>
              </q-card>
            </div>

            <div class="col-12 col-md-3">
              <q-card flat bordered class="bg-purple-1" style="border-radius: 10px;">
                <q-card-section>
                  <div class="text-caption text-grey-7">Total Toneladas</div>
                  <div class="text-h5 text-purple-9">{{ metrics.totalToneladas }}</div>
                </q-card-section>
              </q-card>
            </div>
          </div>

          <!-- FILTERS -->
          <q-card flat bordered class="q-pa-md q-mb-md" style="border-radius: 10px;">
            <div class="text-subtitle1 text-center q-mb-md">Filtros</div>

            <div class="row q-col-gutter-md q-mb-md">
              <div class="col-12 col-md-2">
                <q-input v-model="filters.ticket" dense outlined placeholder="Captura Ticket" />
              </div>
              <div class="col-12 col-md-2">
                <q-input v-model="filters.boleta" dense outlined placeholder="Captura Boleta" />
              </div>
              <div class="col-12 col-md-2">
                <q-input v-model="filters.placas" dense outlined placeholder="Captura Placas" />
              </div>
              <div class="col-12 col-md-2">
                <q-select
                  v-model="filters.silo"
                  :options="siloOptions"
                  dense
                  outlined
                  label="Silo"
                  emit-value
                  map-options
                />
              </div>
              <div class="col-12 col-md-2">
                <q-input v-model.number="filters.toneladas" dense outlined placeholder="Toneladas" type="number" />
              </div>
              <div class="col-12 col-md-2 flex items-center justify-end">
                <q-btn color="green-8" label="Exportar Excel" unelevated icon="file_download" />
              </div>
            </div>

            <div class="row items-center q-gutter-md">
              <q-checkbox v-model="filters.hoy" label="Hoy" />
              <div class="row items-center q-gutter-sm">
                <div class="text-body2">Fecha:</div>
                <q-input v-model="filters.fechaInicio" dense outlined type="date" />
                <div class="text-body2">:</div>
                <q-input v-model="filters.fechaFin" dense outlined type="date" />
              </div>
            </div>
          </q-card>

          <!-- ACTION BAR (PLUS) -->
          <div class="row justify-end q-mb-md">
            <q-btn round color="black" icon="add" />
          </div>

          <!-- TABLE -->
          <q-table
            flat
            bordered
            :rows="rows"
            :columns="columns"
            row-key="id"
            class="bg-grey-1"
            style="border-radius: 10px;"
          >
            <template #body-cell-accion="props">
              <q-td :props="props" class="text-center">
                <q-btn dense flat round icon="edit" />
              </q-td>
            </template>
          </q-table>
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { QTableColumn } from 'quasar'
import imgAlazan from 'src/assets/image-alazan.png'

const drawerOpen = ref(true)

const filters = reactive({
  ticket: '',
  boleta: '',
  placas: '',
  silo: 'ALL' as string,
  toneladas: null as number | null,
  hoy: true,
  fechaInicio: '',
  fechaFin: ''
})

const siloOptions = [
  { label: 'Todos los Silos', value: 'ALL' },
  { label: 'Silo 1', value: 'S1' },
  { label: 'Silo 2', value: 'S2' },
  { label: 'Silo 3', value: 'S3' },
  { label: 'Silo 4', value: 'S4' },
  { label: 'Silo 5', value: 'S5' },
  { label: 'Silo 6', value: 'S6' },
  { label: 'Sin Asignar', value: 'NA' }
]

type Row = {
  id: number
  no: number
  ticket: string
  boleta: string
  fecha: string
  tonAprox: number
  placas: string
  silo: string
}

const baseRows = ref<Row[]>([
  { id: 1, no: 1, ticket: '1000', boleta: '1000', fecha: '12/1/2026', tonAprox: 17.45315, placas: 'AVF-345-H', silo: '' }
])

const rows = computed(() => {
  // Filtro básico (placeholder) para mantener el comportamiento esperado del UI
  return baseRows.value.filter(r => {
    if (filters.ticket && !r.ticket.includes(filters.ticket)) return false
    if (filters.boleta && !r.boleta.includes(filters.boleta)) return false
    if (filters.placas && !r.placas.toUpperCase().includes(filters.placas.toUpperCase())) return false
    if (filters.silo !== 'ALL') {
      if (filters.silo === 'NA' && r.silo) return false
      if (filters.silo !== 'NA' && r.silo !== filters.silo) return false
    }
    return true
  })
})

const metrics = computed(() => {
  const totalDia = rows.value.length
  const conSilo = rows.value.filter(r => !!r.silo).length
  const sinSilo = rows.value.filter(r => !r.silo).length
  const totalToneladas = rows.value.reduce((acc, r) => acc + (r.tonAprox || 0), 0)

  return {
    totalDia,
    conSilo,
    sinSilo,
    totalToneladas: round(totalToneladas, 5)
  }
})

const columns = ref<QTableColumn<Row>[]>([
  { name: 'no', label: 'No', field: 'no', align: 'left' },
  { name: 'ticket', label: 'Ticket', field: 'ticket', align: 'left' },
  { name: 'boleta', label: 'Boleta', field: 'boleta', align: 'left' },
  { name: 'fecha', label: 'Fecha', field: 'fecha', align: 'left' },
  { name: 'tonAprox', label: 'Ton. Aprox', field: 'tonAprox', align: 'left', format: (v) => String(v) },
  { name: 'placas', label: 'Placas', field: 'placas', align: 'left' },
  { name: 'silo', label: 'Silo', field: 'silo', align: 'left' },
  { name: 'accion', label: 'Acción', field: () => '', align: 'center' }
])

function round(n: number, d = 2) {
  const p = 10 ** d
  return Math.round((n + Number.EPSILON) * p) / p
}
</script>
