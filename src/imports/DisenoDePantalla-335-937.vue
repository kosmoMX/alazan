<template>
  <q-layout view="hHh LpR fFf" class="bg-grey-2">
    <!-- HEADER -->
    <q-header elevated class="bg-orange-7 text-white">
      <q-toolbar class="q-px-md">
        <q-btn flat dense round icon="menu" @click="drawerOpen = !drawerOpen" />
        <q-img
          :src="imgAlazan"
          alt="Alazán"
          fit="contain"
          width="60px"
          height="32px"
          class="q-ml-md"
          no-spinner
        />

        <q-space />

        <q-btn flat round dense icon="person" aria-label="Usuario" />
        <q-btn flat round dense icon="notifications" aria-label="Notificaciones" class="q-ml-sm" />
        <q-btn
          flat
          dense
          class="q-ml-sm"
          label="🗄️ BD"
          no-caps
          aria-label="Base de datos"
        />
      </q-toolbar>
    </q-header>

    <!-- LEFT NAV -->
    <q-drawer v-model="drawerOpen" show-if-above bordered class="bg-indigo-10 text-white" :width="220">
      <q-list padding>
        <q-item clickable v-ripple :active="activeMenu === 'inicio'" active-class="bg-indigo-9" @click="activeMenu = 'inicio'">
          <q-item-section>Inicio</q-item-section>
        </q-item>

        <q-separator dark class="q-my-sm" />

        <q-expansion-item
          label="Recepción de Granos"
          expand-separator
          default-opened
          header-class="text-white"
          expand-icon-class="text-white"
        >
          <q-list class="bg-indigo-9">
            <q-item clickable v-ripple :active="activeMenu === 'bascula'" active-class="bg-white text-indigo-10" @click="activeMenu = 'bascula'">
              <q-item-section class="q-pl-md">Báscula</q-item-section>
            </q-item>
            <q-item clickable v-ripple :active="activeMenu === 'analisis'" active-class="bg-white text-indigo-10" @click="activeMenu = 'analisis'">
              <q-item-section class="q-pl-md">Análisis</q-item-section>
            </q-item>
            <q-item clickable v-ripple :active="activeMenu === 'precio'" active-class="bg-white text-indigo-10" @click="activeMenu = 'precio'">
              <q-item-section class="q-pl-md">Precio</q-item-section>
            </q-item>
            <q-item clickable v-ripple :active="activeMenu === 'boleta'" active-class="bg-white text-indigo-10" @click="activeMenu = 'boleta'">
              <q-item-section class="q-pl-md">Boleta</q-item-section>
            </q-item>
            <q-item clickable v-ripple :active="activeMenu === 'volcado'" active-class="bg-white text-indigo-10" @click="activeMenu = 'volcado'">
              <q-item-section class="q-pl-md">Volcado</q-item-section>
            </q-item>
            <q-item clickable v-ripple :active="activeMenu === 'preliquidacion'" active-class="bg-white text-indigo-10" @click="activeMenu = 'preliquidacion'">
              <q-item-section class="q-pl-md">Pre-liquidación</q-item-section>
            </q-item>
          </q-list>
        </q-expansion-item>

        <q-item clickable v-ripple :active="activeMenu === 'facturas'" active-class="bg-indigo-9" @click="activeMenu = 'facturas'">
          <q-item-section>Recepción de Facturas</q-item-section>
        </q-item>
        <q-item clickable v-ripple :active="activeMenu === 'pagos'" active-class="bg-indigo-9" @click="activeMenu = 'pagos'">
          <q-item-section>Pagos</q-item-section>
        </q-item>
        <q-item clickable v-ripple :active="activeMenu === 'produccion'" active-class="bg-indigo-9" @click="activeMenu = 'produccion'">
          <q-item-section>Producción</q-item-section>
        </q-item>
        <q-item clickable v-ripple :active="activeMenu === 'bodega'" active-class="bg-indigo-9" @click="activeMenu = 'bodega'">
          <q-item-section>Bodega</q-item-section>
        </q-item>
        <q-item clickable v-ripple :active="activeMenu === 'embarque'" active-class="bg-indigo-9" @click="activeMenu = 'embarque'">
          <q-item-section>Instrucciones de Embarque</q-item-section>
        </q-item>
        <q-item clickable v-ripple :active="activeMenu === 'bitacoras'" active-class="bg-indigo-9" @click="activeMenu = 'bitacoras'">
          <q-item-section>Bitácoras</q-item-section>
        </q-item>
        <q-item clickable v-ripple :active="activeMenu === 'consultas'" active-class="bg-indigo-9" @click="activeMenu = 'consultas'">
          <q-item-section>Consultas</q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <!-- MAIN -->
    <q-page-container>
      <q-page class="q-pa-lg">
        <!-- Title row -->
        <div class="row items-center q-gutter-sm q-mb-md">
          <q-btn flat round icon="arrow_back" aria-label="Regresar" @click="onBack" />
          <div class="text-h5 text-grey-10">DETALLE DE PRECIO</div>
        </div>

        <!-- Table card -->
        <q-card class="q-mb-md" flat bordered>
          <q-table
            :rows="rows"
            :columns="columns"
            row-key="ticket"
            flat
            :pagination="{ rowsPerPage: 10 }"
          >
            <template #body-cell-estatus="props">
              <q-td :props="props">
                <q-badge
                  rounded
                  outline
                  class="q-px-sm q-py-xs"
                  color="amber-8"
                  text-color="amber-10"
                  label="Pendiente por Autorizar"
                />
              </q-td>
            </template>
          </q-table>
        </q-card>

        <!-- Info banner -->
        <q-banner rounded class="bg-blue-1 text-blue-9 q-mb-lg" bordered>
          <template #avatar>
            <q-icon name="info" color="primary" />
          </template>

          <div class="text-subtitle1 text-primary text-weight-bold q-mb-xs">
            Trazabilidad del Sistema
          </div>

          <div class="text-body2">
            Esta gestión de precio corresponde al <span class="text-weight-bold">No. Ticket: {{ rows[0]?.ticket }}</span>
            registrado en <span class="text-weight-bold">Báscula</span> y analizado en
            <span class="text-weight-bold">Análisis</span>. El productor
            <span class="text-weight-bold">{{ rows[0]?.productor }}</span>
            está vinculado a este registro desde el inicio del proceso.
          </div>
        </q-banner>

        <!-- Two-column cards -->
        <div class="row q-col-gutter-lg">
          <!-- BOLETA -->
          <div class="col-12 col-md-6">
            <q-card flat bordered>
              <q-card-section class="bg-orange-7 text-white text-center text-h6">
                BOLETA
              </q-card-section>

              <q-card-section>
                <div class="row q-col-gutter-md">
                  <div class="col-12 col-sm-6">
                    <div class="text-caption text-grey-7">FOLIO</div>
                    <q-input v-model="boleta.folio" dense outlined bg-color="grey-1" />
                  </div>
                  <div class="col-12 col-sm-6">
                    <div class="text-caption text-grey-7">FECHA Y HR.</div>
                    <q-input v-model="boleta.fechaHr" dense outlined bg-color="grey-1" />
                  </div>

                  <div class="col-12 col-sm-6">
                    <div class="text-caption text-grey-7">PRODUCTOR</div>
                    <q-input v-model="boleta.productor" dense outlined bg-color="grey-1" readonly />
                  </div>
                  <div class="col-12 col-sm-6">
                    <div class="text-caption text-grey-7">T PRODUCTOR</div>
                    <q-input v-model="boleta.tipoProductor" dense outlined bg-color="grey-1" />
                  </div>

                  <div class="col-12 col-sm-6">
                    <div class="text-caption text-grey-7">TELEFONO</div>
                    <q-input v-model="boleta.telefono" dense outlined bg-color="grey-1" readonly />
                  </div>
                  <div class="col-12 col-sm-6">
                    <div class="text-caption text-grey-7">PRECIO</div>
                    <q-input v-model.number="boleta.precio" type="number" dense outlined bg-color="grey-1" />
                  </div>

                  <div class="col-12 col-sm-6">
                    <div class="text-caption text-grey-7">COMPRADOR</div>
                    <q-input v-model="boleta.comprador" dense outlined bg-color="grey-1" readonly />
                  </div>
                  <div class="col-12 col-sm-6">
                    <div class="text-caption text-grey-7">DESCUENTO</div>
                    <q-input v-model.number="boleta.descuento" type="number" dense outlined bg-color="grey-1" readonly />
                  </div>

                  <div class="col-12 col-sm-6">
                    <div class="text-caption text-grey-7">ORIGEN</div>
                    <q-input v-model="boleta.origen" dense outlined bg-color="grey-1" readonly />
                  </div>
                  <div class="col-12 col-sm-6">
                    <div class="text-caption text-grey-7">HUMEDAD</div>
                    <q-input v-model.number="boleta.humedad" type="number" dense outlined bg-color="grey-1" />
                  </div>

                  <div class="col-12">
                    <div class="text-caption text-grey-7">COSECHA</div>
                    <q-input v-model="boleta.cosecha" dense outlined bg-color="grey-1" readonly />
                  </div>
                </div>

                <div class="q-mt-lg">
                  <div class="text-subtitle2 text-grey-10 q-mb-sm">TOTAL DE DAÑOS</div>

                  <q-list bordered separator>
                    <q-item>
                      <q-item-section>IMPUREZA</q-item-section>
                      <q-item-section side>{{ danos.impureza }}</q-item-section>
                    </q-item>
                    <q-item>
                      <q-item-section>R1</q-item-section>
                      <q-item-section side>{{ danos.r1 }}</q-item-section>
                    </q-item>
                    <q-item>
                      <q-item-section>R2</q-item-section>
                      <q-item-section side>{{ danos.r2 }}</q-item-section>
                    </q-item>
                    <q-item>
                      <q-item-section>CAFES/LISOS</q-item-section>
                      <q-item-section side>{{ danos.cafesLisos }}</q-item-section>
                    </q-item>
                    <q-item>
                      <q-item-section>MANCHADOS</q-item-section>
                      <q-item-section side>{{ danos.manchados ?? "-" }}</q-item-section>
                    </q-item>
                    <q-item>
                      <q-item-section>QUEB/MXC/MITD/CAM</q-item-section>
                      <q-item-section side>{{ danos.quebMxcMitdCam }}</q-item-section>
                    </q-item>
                    <q-item>
                      <q-item-section>HELADOS</q-item-section>
                      <q-item-section side>{{ danos.helados ?? "-" }}</q-item-section>
                    </q-item>
                    <q-item>
                      <q-item-section>ALIMONADOS</q-item-section>
                      <q-item-section side>{{ danos.alimonados ?? "-" }}</q-item-section>
                    </q-item>
                    <q-item>
                      <q-item-section>REVOCADOS</q-item-section>
                      <q-item-section side>{{ danos.revocados ?? "-" }}</q-item-section>
                    </q-item>
                    <q-item class="text-weight-bold">
                      <q-item-section>SUMA R2</q-item-section>
                      <q-item-section side>{{ danos.sumaR2 }}</q-item-section>
                    </q-item>
                    <q-item class="text-weight-bold">
                      <q-item-section>EXPORTACIÓN</q-item-section>
                      <q-item-section side>{{ danos.exportacion }}</q-item-section>
                    </q-item>
                    <q-item class="text-weight-bold">
                      <q-item-section>CALIBRE</q-item-section>
                      <q-item-section side>{{ danos.calibre }}</q-item-section>
                    </q-item>
                  </q-list>
                </div>
              </q-card-section>
            </q-card>
          </div>

          <!-- PRECIO -->
          <div class="col-12 col-md-6">
            <q-card flat bordered>
              <q-card-section class="bg-orange-7 text-white text-center text-h6">
                PRECIO
              </q-card-section>

              <q-card-section>
                <div class="row text-grey-8 text-weight-bold q-px-sm q-pb-sm">
                  <div class="col-6">Nivel</div>
                  <div class="col-6">Precio Base ($/Kg)</div>
                </div>
                <q-separator />

                <q-list separator bordered class="q-mt-sm">
                  <q-item v-for="p in precios" :key="p.nivel" :class="{ 'bg-blue-1': p.nivel === selectedNivel }" clickable @click="selectNivel(p.nivel)">
                    <q-item-section class="col-6">{{ p.nivel }}</q-item-section>
                    <q-item-section class="col-6" side>{{ p.precio }}</q-item-section>
                  </q-item>

                  <q-item>
                    <q-item-section class="col-6">Otro</q-item-section>
                    <q-item-section side class="col-6" style="min-width: 180px">
                      <q-input
                        v-model.number="precioOtro"
                        dense
                        outlined
                        type="number"
                        placeholder="Ingrese precio"
                      />
                    </q-item-section>
                  </q-item>
                </q-list>
              </q-card-section>
            </q-card>
          </div>
        </div>

        <!-- Footer action -->
        <div class="row justify-center q-mt-lg">
          <q-btn color="orange-7" label="Autorizar" no-caps class="q-px-xl" @click="onAutorizar" />
        </div>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import imgAlazan from 'assets/alazan.png' // Ajusta a tu ruta real (p.ej. src/assets/...)

// Drawer / menu
const drawerOpen = ref(true)
const activeMenu = ref<
  | 'inicio'
  | 'bascula'
  | 'analisis'
  | 'precio'
  | 'boleta'
  | 'volcado'
  | 'preliquidacion'
  | 'facturas'
  | 'pagos'
  | 'produccion'
  | 'bodega'
  | 'embarque'
  | 'bitacoras'
  | 'consultas'
>('precio')

// Table (DETALLE DE PRECIO)
type Row = {
  ticket: string
  boleta: string
  fecha: string
  productor: string
  comprador: string
  tonsAprox: number
  descuento: number
  precioSugerido: number
  estatus: 'pendiente'
}

const columns = [
  { name: 'ticket', label: 'No. Ticket', field: 'ticket', align: 'left', sortable: true },
  { name: 'boleta', label: 'No. Boleta', field: 'boleta', align: 'left', sortable: true },
  { name: 'fecha', label: 'Fecha', field: 'fecha', align: 'left', sortable: true },
  { name: 'productor', label: 'Productor', field: 'productor', align: 'left', sortable: true },
  { name: 'comprador', label: 'Comprador', field: 'comprador', align: 'left' },
  { name: 'tonsAprox', label: 'Tons. Aprox.', field: 'tonsAprox', align: 'right' },
  { name: 'descuento', label: 'Descuento', field: 'descuento', align: 'right' },
  { name: 'precioSugerido', label: 'Precio Sugerido', field: 'precioSugerido', align: 'right' },
  { name: 'estatus', label: 'Estatus', field: 'estatus', align: 'left' }
] as const

const rows = ref<Row[]>([
  {
    ticket: '1000',
    boleta: '1000',
    fecha: '12/1/2026',
    productor: 'Pepe Chuy Soto Avilez',
    comprador: '-',
    tonsAprox: 19.56142,
    descuento: 98,
    precioSugerido: 42.45,
    estatus: 'pendiente'
  }
])

// BOLETA form (lado izquierdo)
const boleta = ref({
  folio: '',
  fechaHr: '',
  productor: rows.value[0]?.productor ?? '',
  tipoProductor: '',
  telefono: '6673456789',
  precio: null as number | null,
  comprador: '-',
  descuento: rows.value[0]?.descuento ?? 0,
  origen: 'origen1',
  humedad: null as number | null,
  cosecha: '2025'
})

const danos = ref({
  impureza: 9.8,
  r1: 6.5,
  r2: 2.3,
  cafesLisos: 0.8,
  manchados: null as number | null,
  quebMxcMitdCam: 3.2,
  helados: null as number | null,
  alimonados: null as number | null,
  revocados: null as number | null,
  sumaR2: 6.3,
  exportacion: 77.4,
  calibre: '44-46'
})

// PRECIO list (lado derecho)
type PrecioItem = { nivel: string; precio: number }

const precios = ref<PrecioItem[]>([
  { nivel: 'P1', precio: 43.05 },
  { nivel: 'P2', precio: 42.85 },
  { nivel: 'P3', precio: 42.65 },
  { nivel: 'P4', precio: 42.45 },
  { nivel: 'P5', precio: 42.25 },
  { nivel: 'P6', precio: 42.05 },
  { nivel: 'P7', precio: 41.35 },
  { nivel: 'P8', precio: 41.15 },
  { nivel: 'P9', precio: 40.95 },
  { nivel: 'P10', precio: 40.75 },
  { nivel: 'P11', precio: 40.6 },
  { nivel: 'P12', precio: 40.45 },
  { nivel: 'P13', precio: 40.3 },
  { nivel: 'P14', precio: 40.15 },
  { nivel: 'P15', precio: 40.0 },
  { nivel: 'P16', precio: 39.85 },
  { nivel: 'P17', precio: 39.7 },
  { nivel: 'P18', precio: 39.55 },
  { nivel: 'P19', precio: 39.4 },
  { nivel: 'P20', precio: 39.25 },
  { nivel: 'P21', precio: 39.1 },
  { nivel: 'P22', precio: 37.55 },
  { nivel: 'P23', precio: 37.55 },
  { nivel: 'P24', precio: 37.55 },
  { nivel: 'P25', precio: 37.55 },
  { nivel: 'P26', precio: 37.55 },
  { nivel: 'P27', precio: 37.55 }
])

const selectedNivel = ref<string>('P4')
const precioOtro = ref<number | null>(null)

const precioSeleccionado = computed<number | null>(() => {
  if (precioOtro.value != null) return precioOtro.value
  const found = precios.value.find(p => p.nivel === selectedNivel.value)
  return found?.precio ?? null
})

function selectNivel(nivel: string) {
  selectedNivel.value = nivel
  precioOtro.value = null
  boleta.value.precio = precioSeleccionado.value
}

function onBack() {
  // Navegación real: usa vue-router si aplica
  // router.back()
  console.log('back')
}

function onAutorizar() {
  // Aquí conectarías tu lógica (API / store) para autorizar el precio
  const payload = {
    ticket: rows.value[0]?.ticket,
    nivel: precioOtro.value != null ? 'Otro' : selectedNivel.value,
    precio: precioSeleccionado.value,
    boleta: boleta.value
  }
  console.log('autorizar', payload)
}
</script>

<style scoped>
/* Ajustes finos (si ocupas acercarte más al Figma) */
</style>
