import { useState } from "react";
import {
  Eye,
  Search,
  FileSpreadsheet,
  ArrowLeft,
  Plus,
  Camera,
  Upload,
} from "lucide-react";
import { TablaAnalisisDesplegable } from "./TablaAnalisisDesplegable";

interface VolcadoRecord {
  no: number;
  ticket: string;
  boleta: string;
  fecha: string;
  tonAprox: number;
  chofer: string;
  placas: string;
  silo: string;
}

interface VolcadoFlowProps {
  onBack?: () => void;
  boletasPrecios?: any[];
  silosPulmon?: string[];
  boletasConSilo?: Array<{
    noBoleta: string;
    siloAsignado: string;
    tipoSilo: "normal" | "pulmon";
    fechaAsignacion: string;
  }>;
  setBoletasConSilo?: React.Dispatch<
    React.SetStateAction<
      Array<{
        noBoleta: string;
        siloAsignado: string;
        tipoSilo: "normal" | "pulmon";
        fechaAsignacion: string;
      }>
    >
  >;
}

export function VolcadoFlow({
  onBack = () => {},
  boletasPrecios = [],
  silosPulmon = [],
  boletasConSilo = [],
  setBoletasConSilo = () => {},
}: VolcadoFlowProps = {}) {
  const [currentView, setCurrentView] = useState<
    "list" | "detail" | "reject"
  >("list");
  const [selectedRecord, setSelectedRecord] =
    useState<VolcadoRecord | null>(null);
  const [selectedSilo, setSelectedSilo] = useState("");
  const [selectedProduccion, setSelectedProduccion] =
    useState("");
  const [siloSugerido, setSiloSugerido] = useState("");
  const [tamano, setTamano] = useState("");
  const [color, setColor] = useState("");
  const [motivoPlaga, setMotivoPlaga] = useState(false);
  const [motivoHongos, setMotivoHongos] = useState(false);
  const [motivoOtros, setMotivoOtros] = useState("");
  const [uploadedPhoto, setUploadedPhoto] = useState<
    string | null
  >(null);
  const [analisisSaved, setAnalisisSaved] = useState(false);

  // 🔥 FILTRAR: Solo boletas con estatus "Aceptado por Productor"
  const boletasAceptadas = boletasPrecios.filter(
    (b) => b.estatus === "Aceptado por Productor",
  );

  // Mapear las boletas aceptadas al formato esperado por VolcadoRecord
  const records: VolcadoRecord[] = boletasAceptadas.map(
    (boleta, index) => {
      // 🔥 Buscar si esta boleta tiene silo asignado
      const boletaConSilo = boletasConSilo.find(
        (bc) => bc.noBoleta === boleta.noBoleta,
      );

      return {
        no: index + 1,
        ticket: boleta.ticket || "",
        boleta: boleta.noBoleta || "",
        fecha: boleta.fecha ? boleta.fecha.split(" ")[0] : "", // Solo la fecha, sin hora
        tonAprox: boleta.tonsAprox || 0,
        chofer: boleta.chofer || "", // 🔥 Chofer desde la boleta
        placas: boleta.placas || "", // 🔥 Placas desde la boleta
        silo: boletaConSilo ? boletaConSilo.siloAsignado : "-", // 🔥 Mostrar silo asignado o "-"
      };
    },
  );

  // 🔥 Función para sugerir silo basado en calibre
  const sugerirSilo = (calibre: string): string => {
    // Lógica de sugerencia según el calibre
    switch (calibre) {
      case "7":
        return "Silo 1";
      case "8":
        return "Silo 2";
      case "9":
        return "Silo 3";
      case "10":
        return "Silo 4";
      case "11":
        return "Silo 5";
      case "12":
        return "Silo 6";
      default:
        return ""; // Sin sugerencia
    }
  };

  const handleViewDetails = (record: VolcadoRecord) => {
    setSelectedRecord(record);

    // 🔥 Buscar la boleta completa para obtener el calibre
    const boletaCompleta = boletasPrecios.find(
      (b) => b.noBoleta === record.boleta,
    );
    const calibre = boletaCompleta?.calibre || "";

    // 🔥 Sugerir silo basado en calibre
    const sugerencia = sugerirSilo(calibre);
    setSiloSugerido(sugerencia);
    setSelectedSilo(sugerencia); // Pre-seleccionar el silo sugerido

    setCurrentView("detail");
  };

  const handleAceptar = () => {
    // 🔥 Validar que se haya seleccionado un silo (normal o pulmón)
    const siloAsignado = selectedSilo || selectedProduccion;
    const tipoSilo = selectedSilo ? "normal" : "pulmon";

    if (!siloAsignado) {
      alert(
        "Debe seleccionar un silo (SILO o PRODUCCIÓN) antes de aceptar",
      );
      return;
    }

    // 🔥 Guardar la boleta con silo asignado
    const fechaActual = new Date().toISOString();
    setBoletasConSilo((prev) => [
      ...prev,
      {
        noBoleta: selectedRecord!.boleta,
        siloAsignado: siloAsignado,
        tipoSilo: tipoSilo,
        fechaAsignacion: fechaActual,
      },
    ]);

    alert(`Volcado aceptado. Asignado a: ${siloAsignado}`);
    setCurrentView("list");
    setSelectedRecord(null);
    setSelectedSilo("");
    setSelectedProduccion("");
  };

  const handleRechazar = () => {
    setCurrentView("reject");
  };

  const handleGuardarRechazo = () => {
    // Lógica para guardar el rechazo
    alert(
      `Rechazo guardado. Motivos: ${motivoPlaga ? "Plaga " : ""}${motivoHongos ? "Hongos " : ""}${motivoOtros ? "Otros: " + motivoOtros : ""}`,
    );
    setCurrentView("list");
    setSelectedRecord(null);
    // Limpiar formulario
    setMotivoPlaga(false);
    setMotivoHongos(false);
    setMotivoOtros("");
  };

  const handleCancelar = () => {
    setCurrentView("list");
    setSelectedRecord(null);
    // Limpiar formulario
    setMotivoPlaga(false);
    setMotivoHongos(false);
    setMotivoOtros("");
  };

  // Vista principal de la tabla (Volcado1)
  if (currentView === "list") {
    return (
      <div className="flex-1 overflow-auto p-6">
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={onBack}
              className="text-gray-600 hover:text-gray-800"
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-2xl">Volcado</h1>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl mb-6">Registros</h2>

            {/* Resumen de Status */}
            <div className="grid grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">
                  Total del Día
                </div>
                <div className="text-2xl text-blue-800">
                  {records.length}
                </div>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">
                  Con Silo Asignado
                </div>
                <div className="text-2xl text-green-800">
                  {records.filter((r) => r.silo !== "-").length}
                </div>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">
                  Sin Silo Asignado
                </div>
                <div className="text-2xl text-yellow-800">
                  {records.filter((r) => r.silo === "-").length}
                </div>
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">
                  Total Toneladas
                </div>
                <div className="text-2xl text-purple-800">
                  {records.reduce(
                    (sum, r) => sum + r.tonAprox,
                    0,
                  )}
                </div>
              </div>
            </div>

            {/* Recuadro de Filtros */}
            <div className="bg-white rounded-lg border-2 border-gray-300 p-4 mb-4">
              <h3 className="text-center mb-4">Filtros</h3>
              <div className="grid grid-cols-5 gap-4 mb-3">
                {/* Fila 1 */}
                <div>
                  <input
                    type="text"
                    placeholder="Captura Ticket"
                    className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 placeholder-gray-400 text-[15px]"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Captura Boleta"
                    className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 placeholder-gray-400 text-[15px]"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Captura Placas"
                    className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 placeholder-gray-400 text-[15px]"
                  />
                </div>
                <div>
                  <select className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 text-[15px]">
                    <option value="">Todos los Silos</option>
                    <option value="1">Silo 1</option>
                    <option value="2">Silo 2</option>
                    <option value="3">Silo 3</option>
                    <option value="4">Silo 4</option>
                    <option value="5">Silo 5</option>
                    <option value="6">Silo 6</option>
                    <option value="-">Sin Asignar</option>
                  </select>
                </div>
                <div>
                  <input
                    type="number"
                    placeholder="Toneladas"
                    className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 placeholder-gray-400 text-[15px]"
                  />
                </div>
              </div>

              {/* Fila 2 */}
              <div className="grid grid-cols-5 gap-4">
                <div>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      className="w-4 h-4"
                    />
                    <span>Hoy</span>
                  </label>
                </div>
                <div className="flex items-center gap-2 col-span-2">
                  <span>Fecha:</span>
                  <input
                    type="date"
                    className="border border-gray-400 rounded px-2 py-1 focus:outline-none focus:border-gray-600"
                  />
                  <span>:</span>
                  <input
                    type="date"
                    className="border border-gray-400 rounded px-2 py-1 focus:outline-none focus:border-gray-600"
                  />
                </div>
                <div className="flex items-center justify-end col-span-2">
                  <button
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors flex items-center gap-2"
                    title="Exportar a Excel"
                  >
                    <FileSpreadsheet size={20} />
                    Exportar Excel
                  </button>
                </div>
              </div>
            </div>

            {/* Barra de búsqueda y botón + */}
            <div className="mb-4 flex items-center gap-3">
              <div className="flex-1 relative"></div>
              <button className="bg-black text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-gray-800">
                <Plus size={20} />
              </button>
            </div>

            {/* Tabla */}
            <div className="bg-gray-50 rounded-lg overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-200">
                    <th className="px-4 py-3 text-left">No</th>
                    <th className="px-4 py-3 text-left">
                      Ticket
                    </th>
                    <th className="px-4 py-3 text-left">
                      Boleta
                    </th>
                    <th className="px-4 py-3 text-left">
                      Fecha
                    </th>
                    <th className="px-4 py-3 text-left">
                      Ton. Aprox
                    </th>
                    <th className="px-4 py-3 text-left">
                      Chofer
                    </th>
                    <th className="px-4 py-3 text-left">
                      Placas
                    </th>
                    <th className="px-4 py-3 text-left">
                      Silo
                    </th>
                    <th className="px-4 py-3 text-center">
                      Acción
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {records.length === 0 ? (
                    <tr>
                      <td
                        colSpan={9}
                        className="px-4 py-8 text-center text-gray-500"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <p className="text-lg">
                            No hay boletas aceptadas para
                            volcado
                          </p>
                          <p className="text-sm">
                            Las boletas aparecerán aquí cuando
                            el productor acepte el precio en la
                            opción "Boleta"
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    records.map((record) => {
                      return (
                        <tr
                          key={record.no}
                          className="border-t border-gray-300"
                        >
                          <td className="px-4 py-3">
                            {record.no}
                          </td>
                          <td className="px-4 py-3">
                            {record.ticket}
                          </td>
                          <td className="px-4 py-3">
                            {record.boleta}
                          </td>
                          <td className="px-4 py-3">
                            {record.fecha}
                          </td>
                          <td className="px-4 py-3">
                            {record.tonAprox}
                          </td>
                          <td className="px-4 py-3">
                            {record.chofer || "-"}
                          </td>
                          <td className="px-4 py-3">
                            {record.placas || "-"}
                          </td>
                          <td className="px-4 py-3">
                            {record.silo}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={() =>
                                handleViewDetails(record)
                              }
                              className="inline-flex items-center justify-center hover:bg-gray-200 rounded p-1"
                            >
                              <Eye size={20} />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Vista de detalle (Volcado2)
  if (currentView === "detail") {
    // 🔥 Buscar la boleta completa en boletasPrecios usando el número de boleta
    const boletaCompleta = boletasPrecios.find(
      (b) => b.noBoleta === selectedRecord?.boleta,
    );

    // 🔥 Calcular totalDanos: Impurezas + R1 + Suma R2
    const totalDanosCalculado = boletaCompleta
      ? (
          Number(boletaCompleta.impurezas || 0) +
          Number(boletaCompleta.r1 || 0) +
          Number(boletaCompleta.sumaR2 || 0)
        ).toFixed(1)
      : "0.0";

    return (
      <div className="flex-1 overflow-auto p-6">
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={() => setCurrentView("list")}
              className="text-gray-600 hover:text-gray-800"
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-2xl">Volcado</h1>
          </div>

          <div className="max-w-3xl mx-auto">
            {/* Sección BOLETA */}
            <div className="bg-white rounded-lg shadow-sm mb-6">
              <div className="bg-orange-500 text-white text-center py-3 rounded-t-lg">
                <h2 className="text-xl">BOLETA</h2>
              </div>
              <div className="p-6">
                {/* Folio alineado a la derecha */}
                <div className="flex justify-end mb-4">
                  <div className="w-1/3">
                    <label className="block text-sm mb-1 font-medium">
                      FOLIO / BOLETA
                    </label>
                    <input
                      type="text"
                      value={selectedRecord?.boleta || ""}
                      className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                      disabled
                    />
                  </div>
                </div>

                {/* Grid de campos - 10 campos en 2 columnas */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-sm mb-1 font-medium">
                      PRODUCTOR
                    </label>
                    <input
                      type="text"
                      value={boletaCompleta?.productor || "-"}
                      className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1 font-medium">
                      FECHA Y HORA
                    </label>
                    <input
                      type="text"
                      value={boletaCompleta?.fecha || "-"}
                      className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1 font-medium">
                      TELÉFONO
                    </label>
                    <input
                      type="text"
                      value={boletaCompleta?.telefono || "-"}
                      className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1 font-medium">
                      T. PRODUCTOR
                    </label>
                    <input
                      type="text"
                      value={boletaCompleta?.tProductor || "-"}
                      className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1 font-medium">
                      COMPRADOR
                    </label>
                    <input
                      type="text"
                      value={boletaCompleta?.comprador || "-"}
                      className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1 font-medium">
                      ORIGEN
                    </label>
                    <input
                      type="text"
                      value={boletaCompleta?.origen || "-"}
                      className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1 font-medium">
                      PRECIO
                    </label>
                    <input
                      type="text"
                      value={
                        boletaCompleta?.precioSugerido
                          ? `$${boletaCompleta.precioSugerido}`
                          : "-"
                      }
                      className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1 font-medium">
                      DESCUENTO (KG/TON)
                    </label>
                    <input
                      type="text"
                      value={
                        boletaCompleta?.descuento
                          ? `${boletaCompleta.descuento} kg/ton`
                          : "-"
                      }
                      className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1 font-medium">
                      CALIBRE
                    </label>
                    <input
                      type="text"
                      value={boletaCompleta?.calibre || "-"}
                      className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1 font-medium">
                      HUMEDAD
                    </label>
                    <input
                      type="text"
                      value={
                        boletaCompleta?.humedad
                          ? `${boletaCompleta.humedad}%`
                          : "-"
                      }
                      className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                      disabled
                    />
                  </div>
                </div>

                {/* Tabla de análisis desplegable */}
                {boletaCompleta && (
                  <TablaAnalisisDesplegable
                    impurezas={boletaCompleta.impurezas || 0}
                    r1={boletaCompleta.r1 || 0}
                    r2={boletaCompleta.r2 || 0}
                    cafesLisos={boletaCompleta.cafesLisos || 0}
                    manchados={boletaCompleta.manchados || 0}
                    quebMxc={boletaCompleta.quebMxc || 0}
                    helados={boletaCompleta.helados || 0}
                    alimonados={boletaCompleta.alimonados || 0}
                    revolcados={boletaCompleta.revolcados || 0}
                    sumaR2={boletaCompleta.sumaR2 || 0}
                    totalDanos={parseFloat(totalDanosCalculado)}
                    exportacion={
                      boletaCompleta.exportacion || 0
                    }
                  />
                )}

                {/* Firmas */}
                <div className="grid grid-cols-3 gap-4 pt-6 border-t mt-6">
                  <div className="text-center">
                    <div className="border-t border-gray-400 pt-2 mt-12">
                      <p className="text-sm font-medium">
                        ANALISTA
                      </p>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="border-t border-gray-400 pt-2 mt-12">
                      <p className="text-sm font-medium">
                        RECEPCIONISTA
                      </p>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="border-t border-gray-400 pt-2 mt-12">
                      <p className="text-sm font-medium">
                        AUTORIZÓ
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sección SILO */}
            <div className="bg-white rounded-lg shadow-sm mb-6">
              <div className="bg-purple-900 text-white px-4 py-3">
                <h3 className="text-lg">SILO</h3>
              </div>
              <div className="p-4 space-y-3">
                {/* Mostrar silo sugerido si existe */}
                {siloSugerido && (
                  <div className="bg-blue-50 border border-blue-300 rounded p-3 mb-3">
                    <p className="text-sm text-blue-800">
                      <strong>💡 Silo Sugerido:</strong>{" "}
                      {siloSugerido}
                      <span className="ml-2 text-xs text-blue-600">
                        (basado en calibre{" "}
                        {boletaCompleta?.calibre})
                      </span>
                    </p>
                    <p className="text-xs text-blue-600 mt-1">
                      El supervisor puede cambiar el silo si es
                      necesario
                    </p>
                  </div>
                )}

                <label className="block text-sm font-medium mb-2">
                  Seleccionar Silo (Por Calibre):
                </label>
                <select
                  value={selectedSilo}
                  onChange={(e) =>
                    setSelectedSilo(e.target.value)
                  }
                  className="w-full border border-gray-400 rounded px-3 py-2"
                >
                  <option value="">
                    Seleccione un silo...
                  </option>
                  <option value="Silo 1">
                    Silo 1 - Calibre 7
                  </option>
                  <option value="Silo 2">
                    Silo 2 - Calibre 8
                  </option>
                  <option value="Silo 3">
                    Silo 3 - Calibre 9
                  </option>
                  <option value="Silo 4">
                    Silo 4 - Calibre 10
                  </option>
                  <option value="Silo 5">
                    Silo 5 - Calibre 11
                  </option>
                  <option value="Silo 6">
                    Silo 6 - Calibre 12
                  </option>
                </select>
              </div>
            </div>

            {/* Sección PRODUCCIÓN */}
            <div className="bg-white rounded-lg shadow-sm mb-6">
              <div className="bg-purple-900 text-white px-4 py-3">
                <h3 className="text-lg">PRODUCCIÓN</h3>
              </div>
              <div className="p-4 space-y-3">
                <label className="block text-sm font-medium mb-2">
                  Seleccionar Silo Pulmón (Trenes de Limpia):
                </label>
                <select
                  value={selectedProduccion}
                  onChange={(e) =>
                    setSelectedProduccion(e.target.value)
                  }
                  className="w-full border border-gray-400 rounded px-3 py-2"
                >
                  <option value="">
                    Seleccione un silo pulmón...
                  </option>
                  {silosPulmon && silosPulmon.length > 0 ? (
                    silosPulmon.map((silo, index) => (
                      <option key={index} value={silo}>
                        {silo}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="Silo Pulmón TL1">
                        Silo Pulmón TL1 - Tren de Limpia 1
                      </option>
                      <option value="Silo Pulmón TL2">
                        Silo Pulmón TL2 - Tren de Limpia 2
                      </option>
                      <option value="Silo Pulmón TL3">
                        Silo Pulmón TL3 - Tren de Limpia 3
                      </option>
                    </>
                  )}
                </select>

                {/* Nota informativa */}
                <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mt-3">
                  <p className="text-xs text-yellow-800">
                    <strong>ℹ️ Nota:</strong> Los Silos Pulmón
                    se usan cuando el grano es de muy buena
                    calidad o cuando se necesita grano de cierto
                    calibre para procesamiento inmediato en los
                    trenes de limpia.
                  </p>
                </div>
              </div>
            </div>

            {/* Botones */}
            <div className="flex justify-center gap-4">
              <button
                onClick={handleAceptar}
                className="bg-orange-500 text-white px-8 py-2 rounded hover:bg-orange-600 transition-colors"
              >
                Aceptar
              </button>
              <button
                onClick={handleRechazar}
                className="bg-orange-500 text-white px-8 py-2 rounded hover:bg-orange-600 transition-colors"
              >
                Rechazar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Vista de rechazo (Volcado3)
  if (currentView === "reject") {
    // 🔥 Buscar la boleta completa en boletasPrecios usando el número de boleta
    const boletaCompleta = boletasPrecios.find(
      (b) => b.noBoleta === selectedRecord?.boleta,
    );

    // 🔥 Calcular totalDanos: Impurezas + R1 + Suma R2
    const totalDanosCalculado = boletaCompleta
      ? (
          Number(boletaCompleta.impurezas || 0) +
          Number(boletaCompleta.r1 || 0) +
          Number(boletaCompleta.sumaR2 || 0)
        ).toFixed(1)
      : "0.0";

    return (
      <div className="flex-1 overflow-auto p-6">
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={() => setCurrentView("detail")}
              className="text-gray-600 hover:text-gray-800"
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-2xl">Volcado</h1>
          </div>

          <div className="max-w-3xl mx-auto">
            {/* Sección BOLETA */}
            <div className="bg-white rounded-lg shadow-sm mb-6">
              <div className="bg-orange-500 text-white text-center py-3 rounded-t-lg">
                <h2 className="text-xl">BOLETA</h2>
              </div>
              <div className="p-6">
                {/* Folio alineado a la derecha */}
                <div className="flex justify-end mb-4">
                  <div className="w-1/3">
                    <label className="block text-sm mb-1 font-medium">
                      FOLIO / BOLETA
                    </label>
                    <input
                      type="text"
                      value={selectedRecord?.boleta || ""}
                      className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                      disabled
                    />
                  </div>
                </div>

                {/* Grid de campos - 10 campos en 2 columnas */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-sm mb-1 font-medium">
                      PRODUCTOR
                    </label>
                    <input
                      type="text"
                      value={boletaCompleta?.productor || "-"}
                      className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1 font-medium">
                      FECHA Y HORA
                    </label>
                    <input
                      type="text"
                      value={boletaCompleta?.fecha || "-"}
                      className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1 font-medium">
                      TELÉFONO
                    </label>
                    <input
                      type="text"
                      value={boletaCompleta?.telefono || "-"}
                      className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1 font-medium">
                      T. PRODUCTOR
                    </label>
                    <input
                      type="text"
                      value={boletaCompleta?.tProductor || "-"}
                      className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1 font-medium">
                      COMPRADOR
                    </label>
                    <input
                      type="text"
                      value={boletaCompleta?.comprador || "-"}
                      className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1 font-medium">
                      ORIGEN
                    </label>
                    <input
                      type="text"
                      value={boletaCompleta?.origen || "-"}
                      className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1 font-medium">
                      PRECIO
                    </label>
                    <input
                      type="text"
                      value={
                        boletaCompleta?.precioSugerido
                          ? `$${boletaCompleta.precioSugerido}`
                          : "-"
                      }
                      className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1 font-medium">
                      DESCUENTO (KG/TON)
                    </label>
                    <input
                      type="text"
                      value={
                        boletaCompleta?.descuento
                          ? `${boletaCompleta.descuento} kg/ton`
                          : "-"
                      }
                      className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1 font-medium">
                      CALIBRE
                    </label>
                    <input
                      type="text"
                      value={boletaCompleta?.calibre || "-"}
                      className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1 font-medium">
                      HUMEDAD
                    </label>
                    <input
                      type="text"
                      value={
                        boletaCompleta?.humedad
                          ? `${boletaCompleta.humedad}%`
                          : "-"
                      }
                      className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                      disabled
                    />
                  </div>
                </div>

                {/* Tabla de análisis desplegable con datos reales */}
                {boletaCompleta && (
                  <TablaAnalisisDesplegable
                    impurezas={boletaCompleta.impurezas || 0}
                    r1={boletaCompleta.r1 || 0}
                    r2={boletaCompleta.r2 || 0}
                    cafesLisos={boletaCompleta.cafesLisos || 0}
                    manchados={boletaCompleta.manchados || 0}
                    quebMxc={boletaCompleta.quebMxc || 0}
                    helados={boletaCompleta.helados || 0}
                    alimonados={boletaCompleta.alimonados || 0}
                    revolcados={boletaCompleta.revolcados || 0}
                    sumaR2={boletaCompleta.sumaR2 || 0}
                    totalDanos={parseFloat(totalDanosCalculado)}
                    exportacion={
                      boletaCompleta.exportacion || 0
                    }
                  />
                )}

                {/* Firmas */}
                <div className="grid grid-cols-3 gap-4 pt-6 border-t mt-6">
                  <div className="text-center">
                    <div className="border-t border-gray-400 pt-2 mt-12">
                      <p className="text-sm font-medium">
                        ANALISTA
                      </p>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="border-t border-gray-400 pt-2 mt-12">
                      <p className="text-sm font-medium">
                        RECEPCIONISTA
                      </p>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="border-t border-gray-400 pt-2 mt-12">
                      <p className="text-sm font-medium">
                        AUTORIZÓ
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sección MOTIVOS DE RECHAZO */}
            <div className="bg-white rounded-lg shadow-sm mb-6">
              <div className="bg-purple-900 text-white px-4 py-3">
                <h3 className="text-lg">MOTIVOS DE RECHAZO</h3>
              </div>
              <div className="p-4 space-y-3">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={motivoPlaga}
                    onChange={(e) =>
                      setMotivoPlaga(e.target.checked)
                    }
                    className="w-4 h-4"
                  />
                  <span>Plaga</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={motivoHongos}
                    onChange={(e) =>
                      setMotivoHongos(e.target.checked)
                    }
                    className="w-4 h-4"
                  />
                  <span>Humedad</span>
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={motivoOtros !== ""}
                    onChange={(e) => {
                      if (!e.target.checked) {
                        setMotivoOtros("");
                      }
                    }}
                    className="w-4 h-4"
                  />
                  <label>Otros:</label>
                  <input
                    type="text"
                    value={motivoOtros}
                    onChange={(e) =>
                      setMotivoOtros(e.target.value)
                    }
                    className="flex-1 border-b border-gray-400 px-2 py-1 focus:outline-none focus:border-gray-600"
                    placeholder="Especificar motivo"
                  />
                </div>
              </div>
            </div>
            {/* Sección de Subida de Foto */}
            <div className="border-t-2 border-gray-200 pt-6 mt-6">
              <div className="flex flex-col items-center justify-center py-8">
                {uploadedPhoto ? (
                  <div className="relative">
                    <img
                      src={uploadedPhoto}
                      alt="Análisis"
                      className="max-w-md rounded-lg border-2 border-gray-300"
                    />
                    {!analisisSaved && (
                      <button
                        onClick={() => setUploadedPhoto(null)}
                        className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="text-center mb-4">
                      <Upload
                        size={48}
                        className="mx-auto text-gray-400 mb-2"
                      />
                      <h3 className="text-lg mb-1">
                        Arrastra la documentación aquí
                      </h3>
                      <p className="text-sm text-gray-500">
                        Arrastra y suelta el documento que
                        necesitas enviar o búscalo
                        <br />
                        en tu equipo haciendo click en el botón
                        de abajo
                      </p>
                    </div>
                    <div className="flex gap-4">
                      <button
                        className="bg-[#1e1548] text-white px-6 py-2.5 rounded hover:bg-[#2a1f5f] transition-colors flex items-center gap-2"
                        disabled={analisisSaved}
                      >
                        <Camera size={20} />
                        Tomar Foto
                      </button>
                      <button
                        className="bg-[#1e1548] text-white px-6 py-2.5 rounded hover:bg-[#2a1f5f] transition-colors"
                        disabled={analisisSaved}
                      >
                        Seleccionar archivo
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Botones */}
            <div className="flex justify-center gap-4">
              <button
                onClick={handleGuardarRechazo}
                className="bg-orange-500 text-white px-8 py-2 rounded hover:bg-orange-600 transition-colors"
              >
                Guardar
              </button>
              <button
                onClick={handleCancelar}
                className="bg-orange-500 text-white px-8 py-2 rounded hover:bg-orange-600 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}