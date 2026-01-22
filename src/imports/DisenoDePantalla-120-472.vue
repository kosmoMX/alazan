<!-- DisenoDePantalla-120-472.vue -->
<template>
  <q-layout view="hHh Lpr fFf" class="bg-grey-2">
    <!-- Header (naranja) -->
    <q-header elevated class="bg-orange">
      <q-toolbar class="q-px-md">
        <q-btn flat round dense icon="menu" @click="drawerOpen = !drawerOpen" />

        <q-space />

        <q-btn flat round dense icon="person" />
        <q-btn flat round dense icon="settings" />
      </q-toolbar>
    </q-header>

    <!-- Navigation (izquierda) -->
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

    <!-- Main content -->
    <q-page-container>
      <q-page class="q-pa-md">
        <!-- Título -->
        <div class="row items-center q-gutter-sm q-mb-md">
          <q-btn flat round dense icon="arrow_back" />
          <div class="text-h5 text-grey-8">Recepción de Granos</div>
        </div>

        <div class="text-subtitle1 text-grey-7 q-mb-md">Historial</div>

        <!-- Card: Filtros -->
        <q-card bordered class="q-pa-md q-mb-md" style="border-radius: 10px">
          <div class="text-subtitle1 text-weight-medium text-center q-mb-md">Filtros</div>

          <div class="row q-col-gutter-md q-mb-md">
            <div class="col-12 col-md">
              <q-input v-model="filters.ticket" filled dense label="Captura Ticket" />
            </div>
            <div class="col-12 col-md">
              <q-input v-model="filters.boleta" filled dense label="Captura Boleta" />
            </div>
            <div class="col-12 col-md">
              <q-input v-model="filters.origen" filled dense label="Captura Origen" />
            </div>
            <div class="col-12 col-md">
              <q-input v-model="filters.productor" filled dense label="Captura Productor" />
            </div>
            <div class="col-12 col-md">
              <q-input v-model="filters.comprador" filled dense label="Captura Comprador" />
            </div>
          </div>

          <div class="row items-center q-col-gutter-md">
            <div class="col-12 col-md-3">
              <q-checkbox v-model="filters.hoy" label="Hoy" />
            </div>

            <div class="col-12 col-md-7">
              <div class="row items-center q-col-gutter-sm">
                <div class="col-auto text-body1 text-grey-10">Fecha:</div>

                <div class="col">
                  <q-input
                    v-model="filters.fechaInicio"
                    filled
                    dense
                    label="Inicio"
                    readonly
                  >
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

                <div class="col">
                  <q-input
                    v-model="filters.fechaFin"
                    filled
                    dense
                    label="Fin"
                    readonly
                  >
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

            <div class="col-12 col-md-2 flex justify-end">
              <q-btn flat round icon="task_alt" text-color="positive" @click="applyFilters" />
            </div>
          </div>
        </q-card>

        <!-- Acciones arriba de la tabla -->
        <div class="row items-center q-mb-md">
          <q-space />
          <q-btn round color="black" icon="add" @click="onAdd" />
          <q-btn flat round icon="search" class="q-ml-sm" @click="onSearch" />
        </div>

        <!-- Tabla -->
        <q-card class="q-pa-none" style="border-radius: 10px">
          <q-table
            :rows="rows"
            :columns="columns"
            row-key="id"
            flat
            bordered
            class="shadow-1"
          >
            <template #body-cell-actions="props">
              <q-td :props="props" class="text-right">
                <q-btn flat round dense icon="visibility" @click="onView(props.row)" />
              </q-td>
            </template>
          </q-table>
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import type { QTableColumn } from "quasar";

type RowItem = {
  id: number;
  ticket: string;
  boleta: string;
  fecha: string;
  origen: string;
  productor: string;
  comprador: string;
  pesoNeto: string;
};

const drawerOpen = ref(true);

const filters = reactive({
  ticket: "",
  boleta: "",
  origen: "",
  productor: "",
  comprador: "",
  hoy: false,
  fechaInicio: "",
  fechaFin: "",
});

const columns: QTableColumn<RowItem>[] = [
  { name: "id", label: "", field: "id", align: "left", sortable: false },
  { name: "ticket", label: "No. Ticket", field: "ticket", align: "left", sortable: true },
  { name: "boleta", label: "No. Boleta", field: "boleta", align: "left", sortable: true },
  { name: "fecha", label: "Fecha", field: "fecha", align: "left", sortable: true },
  { name: "origen", label: "Origen (Municipio)", field: "origen", align: "left", sortable: true },
  { name: "productor", label: "Productor", field: "productor", align: "left", sortable: true },
  { name: "comprador", label: "Comprador", field: "comprador", align: "left", sortable: true },
  { name: "pesoNeto", label: "Peso Neto", field: "pesoNeto", align: "left", sortable: true },
  { name: "actions", label: "", field: "actions", align: "right", sortable: false },
];

const baseRows = ref<RowItem[]>([
  {
    id: 1,
    ticket: "1232",
    boleta: "1954",
    fecha: "18/08/2025",
    origen: "Mocorito",
    productor: "Ángel Adolfo Castro Acosta",
    comprador: "Abelardo",
    pesoNeto: "-",
  },
  {
    id: 2,
    ticket: "1233",
    boleta: "1955",
    fecha: "20/04/2025",
    origen: "Est. Naranjo",
    productor: "Juan Andrez Luque Zavala",
    comprador: "Edgar",
    pesoNeto: "5,120",
  },
  {
    id: 3,
    ticket: "1234",
    boleta: "1956",
    fecha: "31/03/2025",
    origen: "La Noría Moc",
    productor: "Pepe Chuy Soto Avilez",
    comprador: "Edgar",
    pesoNeto: "2,410",
  },
]);

const rows = computed(() => {
  // Filtro simple (string includes). Puedes sustituir por lógica real.
  const f = filters;
  return baseRows.value.filter((r) => {
    const okTicket = !f.ticket || r.ticket.includes(f.ticket);
    const okBoleta = !f.boleta || r.boleta.includes(f.boleta);
    const okOrigen = !f.origen || r.origen.toLowerCase().includes(f.origen.toLowerCase());
    const okProductor = !f.productor || r.productor.toLowerCase().includes(f.productor.toLowerCase());
    const okComprador = !f.comprador || r.comprador.toLowerCase().includes(f.comprador.toLowerCase());
    return okTicket && okBoleta && okOrigen && okProductor && okComprador;
  });
});

function applyFilters() {
  // Aquí normalmente disparas la consulta al backend.
  // Se deja intencionalmente vacío porque el computed ya aplica filtros básicos.
}

function onAdd() {
  // Acción del botón "+"
  // placeholder
}

function onSearch() {
  // Acción del icono lupa
  // placeholder
}

function onView(row: RowItem) {
  // Acción ver/detalle
  // placeholder
}
</script>

<style scoped>
/* Quasar resuelve casi todo. Mantener mínimo. */
</style>
