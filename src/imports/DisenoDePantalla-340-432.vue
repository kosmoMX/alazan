<!-- DisenoDePantalla-340-432.vue -->
<template>
  <q-layout view="hHh LpR fFf" class="bg-grey-2">
    <!-- HEADER -->
    <q-header elevated class="bg-orange-7 text-white">
      <q-toolbar class="q-px-md">
        <q-btn flat round dense icon="menu" @click="drawerOpen = !drawerOpen" />

        <q-img
          :src="imgAlazan"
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

        <q-separator dark class="q-my-sm" />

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
          <q-item clickable v-ripple class="bg-white text-indigo-10">
            <q-item-section class="q-pl-md">Volcado</q-item-section>
          </q-item>
          <q-item clickable v-ripple>
            <q-item-section class="q-pl-md">Pre-liquidación</q-item-section>
          </q-item>
        </q-list>

        <q-separator dark class="q-my-sm" />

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
        <!-- Title -->
        <div class="row items-center q-gutter-sm q-mb-md">
          <q-btn flat round dense icon="arrow_back" @click="onBack" />
          <div class="text-h5 text-grey-10">Volcado</div>
        </div>

        <!-- Content card -->
        <q-card flat bordered class="shadow-1" style="border-radius: 10px">
          <q-card-section>
            <div class="text-subtitle1 text-grey-10">Registros</div>

            <!-- KPI cards (4) -->
            <div class="row q-col-gutter-md q-mt-md">
              <div class="col-12 col-sm-6 col-md-3">
                <q-card flat bordered class="bg-blue-1" style="border-radius: 10px">
                  <q-card-section class="q-pa-md">
                    <div class="text-body2 text-grey-7">Total del Día</div>
                    <div class="text-h5 text-primary q-mt-xs">{{ kpis.totalDia }}</div>
                  </q-card-section>
                </q-card>
              </div>

              <div class="col-12 col-sm-6 col-md-3">
                <q-card flat bordered class="bg-green-1" style="border-radius: 10px">
                  <q-card-section class="q-pa-md">
                    <div class="text-body2 text-grey-7">Con Silo Asignado</div>
                    <div class="text-h5 text-positive q-mt-xs">{{ kpis.conSilo }}</div>
                  </q-card-section>
                </q-card>
              </div>

              <div class="col-12 col-sm-6 col-md-3">
                <q-card flat bordered class="bg-yellow-1" style="border-radius: 10px">
                  <q-card-section class="q-pa-md">
                    <div class="text-body2 text-grey-7">Sin Silo Asignado</div>
                    <div class="text-h5 text-amber-9 q-mt-xs">{{ kpis.sinSilo }}</div>
                  </q-card-section>
                </q-card>
              </div>

              <div class="col-12 col-sm-6 col-md-3">
                <q-card flat bordered class="bg-purple-1" style="border-radius: 10px">
                  <q-card-section class="q-pa-md">
                    <div class="text-body2 text-grey-7">Total Toneladas</div>
                    <div class="text-h5 text-purple-9 q-mt-xs">{{ kpis.totalToneladas }}</div>
                  </q-card-section>
                </q-card>
              </div>
            </div>

            <!-- Filters -->
            <q-card flat bordered class="q-mt-lg" style="border-radius: 10px">
              <q-card-section class="q-pa-md">
                <div class="text-subtitle1 text-center text-grey-10 q-mb-md">Filtros</div>

                <div class="row q-col-gutter-md q-mb-md">
                  <div class="col-12 col-sm-6 col-md-2">
                    <q-input v-model="filters.ticket" dense outlined label="Captura Ticket" />
                  </div>
                  <div class="col-12 col-sm-6 col-md-2">
                    <q-input v-model="filters.boleta" dense outlined label="Captura Boleta" />
                  </div>
                  <div class="col-12 col-sm-6 col-md-2">
                    <q-input v-model="filters.placas" dense outlined label="Captura Placas" />
                  </div>
                  <div class="col-12 col-sm-6 col-md-2">
                    <q-select
                      v-model="filters.silo"
                      dense
                      outlined
                      label="Silo"
                      :options="silos"
                      emit-value
                      map-options
                    />
                  </div>
                  <div class="col-12 col-sm-6 col-md-2">
                    <q-input v-model.number="filters.toneladas" dense outlined type="number" label="Toneladas" />
                  </div>
                </div>

                <div class="row items-center q-col-gutter-md">
                  <div class="col-12 col-md-2">
                    <q-checkbox v-model="filters.hoy" label="Hoy" />
                  </div>

                  <div class="col-12 col-md-7">
                    <div class="row items-center q-col-gutter-sm">
                      <div class="col-auto text-body1 text-grey-10">Fecha:</div>

                      <div class="col-12 col-sm">
                        <q-input v-model="filters.fechaInicio" dense outlined label="Inicio" readonly>
                          <template #append>
                            <q-icon name="event" class="cursor-pointer">
                              <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                                <q-date v-model="filters.fechaInicio" mask="DD/MM/YYYY" />
                              </q-popup-proxy>
                            </q-icon>
                          </template>
                        </q-input>
                      </div>

                      <div class="col-auto text-body1 text-grey-10">:</div>

                      <div class="col-12 col-sm">
                        <q-input v-model="filters.fechaFin" dense outlined label="Fin" readonly>
                          <template #append>
                            <q-icon name="event" class="cursor-pointer">
                              <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                                <q-date v-model="filters.fechaFin" mask="DD/MM/YYYY" />
                              </q-popup-proxy>
                            </q-icon>
                          </template>
                        </q-input>
                      </div>
                    </div>
                  </div>

                  <div class="col-12 col-md-3 flex justify-end q-gutter-sm">
                    <q-btn color="positive" icon="download" label="Exportar Excel" no-caps @click="onExportExcel" />
                  </div>
                </div>
              </q-card-section>
            </q-card>

            <!-- Add button -->
            <div class="row items-center q-mt-md">
              <q-space />
              <q-btn round color="black" icon="add" @click="onAdd" />
            </div>

            <!-- Table -->
            <q-card flat bordered class="q-mt-md" style="border-radius: 10px; overflow: hidden">
              <q-table
                :rows="filteredRows"
                :columns="columns"
                row-key="id"
                flat
                :pagination="{ rowsPerPage: 10 }"
              >
                <template #body-cell-accion="props">
                  <q-td :props="props" class="text-center">
                    <q-btn flat round dense icon="edit" @click="onAccion(props.row)" />
                  </q-td>
                </template>
              </q-table>
            </q-card>
          </q-card-section>
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import type { QTableColumn } from "quasar";
import imgAlazan from "figma:asset/4d571f3c1a3db83856c354a41b6337ffefb817a9.png";

const drawerOpen = ref(true);

const kpis = reactive({
  totalDia: 1,
  conSilo: 1,
  sinSilo: 0,
  totalToneladas: 17.45315,
});

const silos = [
  { label: "Todos los Silos", value: "ALL" },
  { label: "Silo 1", value: "S1" },
  { label: "Silo 2", value: "S2" },
  { label: "Silo 3", value: "S3" },
  { label: "Silo 4", value: "S4" },
  { label: "Silo 5", value: "S5" },
  { label: "Silo 6", value: "S6" },
  { label: "Sin Asignar", value: "NA" },
] as const;

const filters = reactive({
  ticket: "",
  boleta: "",
  placas: "",
  silo: "ALL" as (typeof silos)[number]["value"],
  toneladas: null as number | null,
  hoy: false,
  fechaInicio: "",
  fechaFin: "",
});

type VolcadoRow = {
  id: number;
  ticket: string;
  boleta: string;
  fecha: string;
  tonAprox: number;
  placas: string;
  silo: string; // label
};

const columns: QTableColumn<VolcadoRow>[] = [
  { name: "no", label: "No", field: "id", align: "left", sortable: true },
  { name: "ticket", label: "Ticket", field: "ticket", align: "left", sortable: true },
  { name: "boleta", label: "Boleta", field: "boleta", align: "left", sortable: true },
  { name: "fecha", label: "Fecha", field: "fecha", align: "left", sortable: true },
  {
    name: "tonAprox",
    label: "Ton. Aprox",
    field: "tonAprox",
    align: "right",
    sortable: true,
    format: (v: unknown) => (typeof v === "number" ? v.toFixed(5) : String(v)),
  },
  { name: "placas", label: "Placas", field: "placas", align: "left", sortable: true },
  { name: "silo", label: "Silo", field: "silo", align: "left", sortable: true },
  { name: "accion", label: "Acción", field: "accion", align: "center", sortable: false },
];

const rows = ref<VolcadoRow[]>([
  {
    id: 1,
    ticket: "1000",
    boleta: "1000",
    fecha: "12/1/2026",
    tonAprox: 17.45315,
    placas: "AVF-345-H",
    silo: "",
  },
]);

const filteredRows = computed(() => {
  const f = filters;

  return rows.value.filter((r) => {
    const okTicket = !f.ticket || r.ticket.includes(f.ticket);
    const okBoleta = !f.boleta || r.boleta.includes(f.boleta);
    const okPlacas = !f.placas || r.placas.toLowerCase().includes(f.placas.toLowerCase());

    const okSilo =
      f.silo === "ALL" ||
      (f.silo === "NA" ? !r.silo : r.silo.toLowerCase().includes(f.silo.toLowerCase()));

    const okTon =
      f.toneladas == null ||
      Math.abs(r.tonAprox - f.toneladas) < 0.00001 ||
      String(r.tonAprox).includes(String(f.toneladas));

    return okTicket && okBoleta && okPlacas && okSilo && okTon;
  });
});

function onBack() {
  // router.back()
}

function onExportExcel() {
  // Integración real: export con xlsx / endpoint backend
}

function onAdd() {
  // Crear nuevo registro de volcado (placeholder)
}

function onAccion(row: VolcadoRow) {
  // Editar / asignar silo / abrir detalle (placeholder)
  void row;
}
</script>

<style scoped>
/* Mantener mínimo; Quasar cubre layout y spacing */
</style>
