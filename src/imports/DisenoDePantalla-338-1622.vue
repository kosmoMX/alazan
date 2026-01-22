<!-- DisenoDePantalla-338-1622.vue -->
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

        <div class="row q-col-gutter-xl">
          <!-- LEFT: BOLETA -->
          <div class="col-12 col-lg-8">
            <q-card flat bordered class="shadow-1" style="border-radius: 10px">
              <q-card-section class="bg-orange-7 text-white text-center text-h6" style="border-radius: 10px 10px 0 0">
                BOLETA
              </q-card-section>

              <q-card-section>
                <!-- Folio -->
                <div class="row q-col-gutter-md q-mb-md">
                  <div class="col-12 col-md-6">
                    <q-input v-model="boleta.folio" dense outlined label="FOLIO" />
                  </div>
                </div>

                <!-- Grid: two columns -->
                <div class="row q-col-gutter-md">
                  <div class="col-12 col-md-6">
                    <q-input v-model="boleta.productor" dense outlined label="PRODUCTOR" />
                  </div>
                  <div class="col-12 col-md-6">
                    <q-input v-model="boleta.fechaHora" dense outlined label="FECHA Y HORA" />
                  </div>

                  <div class="col-12 col-md-6">
                    <q-input v-model="boleta.telefono" dense outlined label="TELÉFONO" />
                  </div>
                  <div class="col-12 col-md-6">
                    <q-input v-model="boleta.tipoProductor" dense outlined label="T. PRODUCTOR" />
                  </div>

                  <div class="col-12 col-md-6">
                    <q-input v-model="boleta.comprador" dense outlined label="COMPRADOR" />
                  </div>
                  <div class="col-12 col-md-6">
                    <q-input v-model="boleta.precio" dense outlined label="PRECIO" />
                  </div>

                  <div class="col-12 col-md-6">
                    <q-input v-model="boleta.origen" dense outlined label="ORIGEN" />
                  </div>
                  <div class="col-12 col-md-6">
                    <q-input v-model="boleta.descuento" dense outlined label="DESCUENTO" />
                  </div>

                  <div class="col-12 col-md-6">
                    <q-input v-model="boleta.rendimiento" dense outlined label="RENDIMIENTO" />
                  </div>
                  <div class="col-12 col-md-6">
                    <q-input v-model="boleta.humedad" dense outlined label="HUMEDAD" />
                  </div>

                  <div class="col-12 col-md-6">
                    <q-input v-model="boleta.cosecha" dense outlined label="COSECHA" />
                  </div>
                  <div class="col-12 col-md-6">
                    <q-input v-model="boleta.tonsAprox" dense outlined label="TONS APROX" />
                  </div>
                </div>

                <!-- TABLE: TOTAL DAÑOS -->
                <q-card flat bordered class="q-mt-lg" style="border-radius: 6px">
                  <q-table
                    flat
                    :rows="danosRows"
                    :columns="danosCols"
                    row-key="k"
                    hide-pagination
                    :rows-per-page-options="[0]"
                  >
                    <template #top>
                      <div class="bg-grey-3 q-pa-sm full-width text-weight-bold">
                        TOTAL DAÑOS
                      </div>
                    </template>

                    <template #body-cell-label="props">
                      <q-td :props="props" class="bg-grey-2 text-weight-bold">
                        {{ props.row.label }}
                      </q-td>
                    </template>
                  </q-table>
                </q-card>

                <!-- FOOTER ROLES -->
                <div class="row q-mt-md">
                  <div class="col-12">
                    <div class="row text-center">
                      <div class="col-4 q-py-sm" style="border-top: 1px solid #99a1af">ANALISTA</div>
                      <div class="col-4 q-py-sm" style="border-top: 1px solid #99a1af">RECEPCIONISTA</div>
                      <div class="col-4 q-py-sm" style="border-top: 1px solid #99a1af">AUTORIZÓ</div>
                    </div>
                  </div>
                </div>
              </q-card-section>
            </q-card>
          </div>

          <!-- RIGHT: MOTIVOS + CARGA -->
          <div class="col-12 col-lg-4">
            <!-- MOTIVOS DE RECHAZO -->
            <q-card flat bordered class="shadow-1 q-mb-lg" style="border-radius: 10px">
              <q-card-section class="bg-purple-9 text-white text-subtitle1">
                MOTIVOS DE RECHAZO
              </q-card-section>

              <q-card-section class="q-pt-md">
                <q-checkbox v-model="rechazo.plaga" label="Plaga" />
                <q-checkbox v-model="rechazo.humedad" label="Humedad" />

                <div class="row items-center q-gutter-sm q-mt-sm">
                  <q-checkbox v-model="rechazo.otros" />
                  <div class="text-body2">Otros:</div>
                  <q-input
                    v-model="rechazo.otrosTexto"
                    dense
                    borderless
                    placeholder="Especificar motivo"
                    class="col"
                  />
                </div>
              </q-card-section>
            </q-card>

            <!-- DROPZONE -->
            <q-card flat bordered class="shadow-1" style="border-radius: 10px">
              <q-card-section class="q-pb-none" style="border-top: 1px solid #e5e7eb">
                <div class="column items-center justify-center q-py-lg">
                  <q-icon name="upload_file" size="48px" color="grey-5" />
                  <div class="text-subtitle1 q-mt-md">Arrastra la documentación aquí</div>
                  <div class="text-caption text-grey-7 text-center q-mt-xs">
                    Arrastra y suelta el documento que necesitas enviar o búscalo en tu equipo
                    haciendo click en el botón de abajo
                  </div>

                  <div class="row q-gutter-md q-mt-lg">
                    <q-btn
                      color="indigo-10"
                      text-color="white"
                      icon="photo_camera"
                      label="Tomar Foto"
                      no-caps
                      @click="onTomarFoto"
                    />
                    <q-btn
                      color="indigo-10"
                      text-color="white"
                      label="Seleccionar archivo"
                      no-caps
                      @click="onSeleccionarArchivo"
                    />
                  </div>
                </div>
              </q-card-section>
            </q-card>
          </div>
        </div>

        <!-- ACTIONS -->
        <div class="row justify-center q-gutter-md q-mt-xl">
          <q-btn color="orange-7" label="Guardar" no-caps class="q-px-xl" @click="onGuardar" />
          <q-btn color="orange-7" label="Cancelar" no-caps class="q-px-xl" @click="onCancelar" />
        </div>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { ref } from "vue";
import imgAlazan from "figma:asset/4d571f3c1a3db83856c354a41b6337ffefb817a9.png";

const drawerOpen = ref(true);

const boleta = ref({
  folio: "1000",
  productor: "Juan Pérez",
  telefono: "555-1234",
  comprador: "María López",
  origen: "Sinaloa",
  rendimiento: "85%",
  cosecha: "2024/2025",
  fechaHora: "12/1/2026 14:30",
  tipoProductor: "Maíz Amarillo",
  precio: "$5,500.00",
  descuento: "5%",
  humedad: "14%",
  tonsAprox: "21.78769",
});

type DanosRow = { k: string; label: string; value: string };

const danosCols = [
  { name: "label", label: "", field: "label", align: "left" },
  { name: "value", label: "", field: "value", align: "right" },
] as const;

const danosRows = ref<DanosRow[]>([
  { k: "impureza", label: "IMPUREZA", value: "" },
  { k: "r1", label: "R1", value: "" },
  { k: "r2", label: "R2", value: "" },
  { k: "cafes", label: "CAFES/LISOS", value: "" },
  { k: "manchados", label: "MANCHADOS", value: "" },
  { k: "quebra", label: "QUEBRA/MXC/MITD/CAM", value: "" },
  { k: "helados", label: "HELADOS", value: "" },
  { k: "almidonados", label: "ALMIDONADOS", value: "" },
  { k: "revolcados", label: "REVOL/CADOS", value: "" },
  { k: "sumaR2", label: "SUMA R2", value: "" },
  { k: "exportacion", label: "EXPORTACION", value: "" },
  { k: "calibre", label: "CALIBRE", value: "" },
]);

const rechazo = ref({
  plaga: false,
  humedad: false,
  otros: false,
  otrosTexto: "",
});

function onBack() {
  // router.back()
}

function onTomarFoto() {
  // Integración real: cámara / input capture
}

function onSeleccionarArchivo() {
  // Integración real: input type="file"
}

function onGuardar() {
  // Persistir datos
}

function onCancelar() {
  // Reset o navegación
}
</script>

<style scoped>
/* Mantener mínimo; Quasar cubre layout y spacing */
</style>
