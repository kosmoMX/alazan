import { ArrowLeft, Printer, Download, ChevronLeft, ChevronRight, FileSpreadsheet, ChevronDown, List, Camera } from 'lucide-react';
import { useState, useEffect } from 'react';
import { TablaAnalisisDesplegable } from './TablaAnalisisDesplegable';
import { BoletaListado } from './BoletaListado';

interface BoletaFlowProps {
  boletaStep?: 'preliminar' | 'confirmacion' | 'final' | null;
  setBoletaStep?: (step: 'preliminar' | 'confirmacion' | 'final' | null) => void;
  setActiveMenu?: (menu: string) => void;
  setPrecioAceptado?: (accepted: boolean | null) => void;
  setShowRenegociar?: (show: boolean) => void;
  setRegistroRenegociar?: (registro: any) => void;
  boletaData?: {
    folio: string;
    productor: string;
    telefono: string;
    comprador: string;
    origen: string;
    fechaHora: string;
    tProductor: string;
    descuento: string;
    humedad: string;
    producto: string;
    precio: string;
    denominacion: string;
    totalGranos: string;
    exportacion: string;
    calidadB2: string;
  };
  setBoletaData?: (data: any) => void;
  precioBaseUSD?: string;
  tipoCambioFIX?: string;
  tablaCalibre?: Array<{ calibre: string; descuento: number }>;
  boletasPrecios?: any[];
  setBoletasPrecios?: (boletas: any[] | ((prev: any[]) => any[])) => void;
}

// Datos de ejemplo de registros del día - simulando la trazabilidad completa
// Estos registros vienen de Báscula → Análisis → Precio

// TODO: BACKEND - Reemplazar con llamada a API
// API: GET /api/recepcion/boletas?fecha={fecha}&status={status}
// BD: Tabla 'boletas' con JOIN a 'bascula', 'analisis', 'precios'
// Campos necesarios: todos los campos del objeto (ticket, boleta, productor, etc.)
// Relaciones: 
//   - bascula.id -> analisis.bascula_id
//   - analisis.id -> precios.analisis_id
//   - precios.id -> boletas.precio_id
// 🔥 DATOS DE EJEMPLO COMENTADOS - Se llenarán con el flujo real del sistema
const registrosDia = [];

export function BoletaFlow({
  boletaStep = null,
  setBoletaStep = () => {},
  setActiveMenu = () => {},
  setPrecioAceptado = () => {},
  setShowRenegociar = () => {},
  setRegistroRenegociar = () => {},
  boletaData = {
    folio: '',
    productor: '',
    telefono: '',
    comprador: '',
    origen: '',
    fechaHora: '',
    tProductor: '',
    descuento: '',
    humedad: '',
    producto: '',
    precio: '',
    denominacion: '',
    totalGranos: '',
    exportacion: '',
    calidadB2: ''
  },
  setBoletaData = () => {},
  precioBaseUSD = '0',
  tipoCambioFIX = '0',
  tablaCalibre = [],
  boletasPrecios = [],
  setBoletasPrecios = () => {}
}: BoletaFlowProps = {}) {
  const [currentRegistroIndex, setCurrentRegistroIndex] = useState(0);
  
  // 🔥 Usar solo las boletas que tienen precio ACEPTADO (boletas finalizadas)
  const [registros, setRegistros] = useState(boletasPrecios
    .filter(b => 
      b.estatus === 'Pendiente por Autorizar' ||  // Boletas SIN precio (esperando autorización de Administración)
      b.estatus === 'Autorizado CC' ||             // Boletas CON precio (esperando aceptación del productor)
      b.estatus === 'Pendiente por Negociar' ||    // Boletas rechazadas (en renegociación)
      b.estatus === 'Aceptado por Productor'       // Boletas FINALES (precio aceptado por productor)
    )
    .map((b, index) => ({
      ...b,
      id: b.noBoleta || `boleta-${index}`,
      boleta: b.noBoleta,
      fechaHora: b.fecha || '',
      pesoBruto: `${((b.tonsAprox || 0) * 1000).toFixed(0)} kg`,
      status: b.estatus === 'Pendiente por Autorizar' 
        ? 'sin_precio' 
        : b.estatus === 'Autorizado CC'
        ? 'precio_autorizado'
        : b.estatus === 'Aceptado por Productor'
        ? 'precio_aceptado'
        : 'en_renegociacion',
      precioPorKilo: (b.estatus === 'Autorizado CC' || b.estatus === 'Aceptado por Productor') ? `$${(b.precioSugerido || 0).toFixed(2)}` : null,
      descuento: `${(b.descuento || 0).toFixed(2)}`,
      precioAutorizado: (b.estatus === 'Autorizado CC' || b.estatus === 'Aceptado por Productor'),
      totalDanos: (Number(b.impurezas || 0) + Number(b.r1 || 0) + Number(b.sumaR2 || 0)).toFixed(1),
      humedad: b.humedad || 0,
      tProductor: b.tProductor || ''
    }))
  );
  
  // Estados para controlar la expansión de secciones de análisis
  const [expandidoTotalDanos, setExpandidoTotalDanos] = useState(false);
  const [expandidoSumaR2, setExpandidoSumaR2] = useState(false);
  
  // Actualizar registros cuando cambien las boletas desde Precio
  useEffect(() => {
    const boletasAutorizadas = boletasPrecios
      .filter(b => 
        b.estatus === 'Pendiente por Autorizar' ||  // Boletas SIN precio (esperando autorización de Administración)
        b.estatus === 'Autorizado CC' ||             // Boletas CON precio (esperando aceptación del productor)
        b.estatus === 'Pendiente por Negociar' ||    // Boletas rechazadas (en renegociación)
        b.estatus === 'Aceptado por Productor'       // Boletas FINALES (precio aceptado por productor)
      )
      .map((b, index) => ({
        ...b,
        id: b.noBoleta || `boleta-${index}`,
        boleta: b.noBoleta,
        fechaHora: b.fecha || '',
        pesoBruto: `${((b.tonsAprox || 0) * 1000).toFixed(0)} kg`,
        status: b.estatus === 'Pendiente por Autorizar' 
          ? 'sin_precio' 
          : b.estatus === 'Autorizado CC'
          ? 'precio_autorizado'
          : b.estatus === 'Aceptado por Productor'
          ? 'precio_aceptado'
          : 'en_renegociacion',
        precioPorKilo: (b.estatus === 'Autorizado CC' || b.estatus === 'Aceptado por Productor') ? `$${(b.precioSugerido || 0).toFixed(2)}` : null,
        descuento: `${(b.descuento || 0).toFixed(2)}`,
        precioAutorizado: (b.estatus === 'Autorizado CC' || b.estatus === 'Aceptado por Productor'),
        totalDanos: (Number(b.impurezas || 0) + Number(b.r1 || 0) + Number(b.sumaR2 || 0)).toFixed(1),
        humedad: b.humedad || 0,
        tProductor: b.tProductor || ''
      }));
    setRegistros(boletasAutorizadas);
  }, [boletasPrecios]);
  
  const [showList, setShowList] = useState(true); // Vista de lista por defecto
  
  const currentRegistro = registros[currentRegistroIndex];
  const totalRegistros = registros.length;

  const handlePrevRegistro = () => {
    if (currentRegistroIndex > 0) {
      setCurrentRegistroIndex(currentRegistroIndex - 1);
    }
  };

  const handleNextRegistro = () => {
    if (currentRegistroIndex < totalRegistros - 1) {
      setCurrentRegistroIndex(currentRegistroIndex + 1);
    }
  };

  const handleAceptarPrecio = (acepta: boolean) => {
    // 🔥 Actualizar el estatus en boletasPrecios
    if (acepta) {
      // El productor acepta el precio
      setBoletasPrecios(prev =>
        prev.map(boleta =>
          boleta.noBoleta === currentRegistro.boleta
            ? { ...boleta, estatus: 'Aceptado por Productor' }
            : boleta
        )
      );
      alert(`✅ Precio aceptado por el productor.\n\nBoleta: ${currentRegistro.boleta}\nTicket: ${currentRegistro.ticket}\n\nLa boleta está lista para Volcado.`);
      
      // Actualizar registros locales
      setRegistros(prev =>
        prev.map(r =>
          r.boleta === currentRegistro.boleta
            ? { ...r, status: 'precio_aceptado', precioAceptado: true }
            : r
        )
      );
    } else {
      // El productor rechaza el precio
      setBoletasPrecios(prev =>
        prev.map(boleta =>
          boleta.noBoleta === currentRegistro.boleta
            ? { ...boleta, estatus: 'Pendiente por Negociar' }
            : boleta
        )
      );
      alert(`❌ El productor rechazó el precio.\n\nBoleta: ${currentRegistro.boleta}\nTicket: ${currentRegistro.ticket}\n\nEl registro se enviará a Renegociar Precio.`);
      
      // Actualizar registros locales
      setRegistros(prev =>
        prev.map(r =>
          r.boleta === currentRegistro.boleta
            ? { ...r, status: 'en_renegociacion', precioAceptado: false }
            : r
        )
      );
    }
  };

  const handleIrARenegociar = () => {
    setRegistroRenegociar(currentRegistro);
    setShowRenegociar(true);
  };

  const handleDescargarVolcado = () => {
    alert(`Boleta ${currentRegistro.boleta} enviada a Volcado para su descarga.\n\nTicket: ${currentRegistro.ticket}\nProductor: ${currentRegistro.productor}\nPrecio Final: ${currentRegistro.precioFinal}`);
    // Aquí se enviaría a Volcado
    setActiveMenu('Volcado');
  };

  const currentStatus = currentRegistro?.status;

  // Función para calcular precio dinámicamente basado en la tabla de precios
  const calcularPrecio = (calibre: string, impurezas: number) => {
    // 1. Convertir precio base USD a MXN
    const precioBase = parseFloat(precioBaseUSD) * parseFloat(tipoCambioFIX);
    
    // 2. Buscar descuento por calibre en la tabla
    const itemCalibre = tablaCalibre.find(item => item.calibre === calibre);
    const descuentoCalibre = itemCalibre ? itemCalibre.descuento : 0;
    
    // 3. Calcular precio final por tonelada (precio base - descuento por calibre)
    const precioMXNPorTonelada = precioBase - descuentoCalibre;
    
    // 4. Convertir de tonelada a kilo (este es el PRECIO de la tabla)
    const precioPorKilo = precioMXNPorTonelada / 1000;
    
    // 5. Calcular DESCUENTO por impurezas (impurezas × 10) en kg/ton
    // Nota: El descuento por calibre ya está aplicado en el precio, NO se muestra aquí
    const descuentoImpurezas = impurezas * 10;
    
    return {
      precioPorKilo: `$${precioPorKilo.toFixed(2)}`,
      descuento: `${descuentoImpurezas.toFixed(2)}`
    };
  };

  // Calcular precio y descuento desde el análisis (descuento siempre disponible, precio solo si está autorizado)
  const precioCalculado = currentRegistro?.calibre
    ? calcularPrecio(currentRegistro.calibre, currentRegistro.impurezas)
    : { precioPorKilo: null, descuento: '0.00' };

  // Función para simular autorización de precio (solo para demo)
  const simularAutorizacionPrecio = () => {
    const updatedRegistros = [...registros];
    updatedRegistros[currentRegistroIndex].precioAutorizado = true;
    updatedRegistros[currentRegistroIndex].precioPorKilo = '$38,500.00';
    updatedRegistros[currentRegistroIndex].descuento = '0.00';
    updatedRegistros[currentRegistroIndex].status = 'precio_autorizado';
    setRegistros(updatedRegistros);
  };

  const handleVerBoleta = (index: number) => {
    setCurrentRegistroIndex(index);
    setShowList(false);
  };

  // Función para obtener el texto del estatus
  const getStatusText = (status: string) => {
    switch(status) {
      case 'sin_precio': return 'Sin Precio';
      case 'precio_autorizado': return 'Precio Autorizado';
      case 'precio_aceptado': return 'Precio Aceptado';
      case 'en_renegociacion': return 'En Renegociación';
      default: return status;
    }
  };

  // VISTA DE LISTA - Mostrar filtros y tabla de boletas
  if (showList) {
    return (
      <BoletaListado 
        registros={registros}
        onVerBoleta={handleVerBoleta}
        onVolver={() => setActiveMenu('Recepción de Granos')}
      />
    );
  }

  // PANTALLA 1: BOLETA PRELIMINAR (sin precio autorizado, con precio autorizado, o en renegociación)
  if (currentStatus === 'sin_precio' || currentStatus === 'en_renegociacion') {
    const precioAutorizado = currentRegistro.precioAutorizado && (currentStatus === 'precio_autorizado' || currentStatus === 'en_renegociacion');
    
    return (
      <>
        <div className="flex justify-between items-center mb-6 px-6 pt-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowList(true)}
              className="text-gray-600 hover:text-gray-800"
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-2xl">Boleta - Recepción de Granos</h1>
            
            {/* Navegación entre registros */}
            <div className="flex items-center gap-2 ml-6">
              <button
                onClick={handlePrevRegistro}
                disabled={currentRegistroIndex === 0}
                className={`p-2 rounded ${
                  currentRegistroIndex === 0 
                    ? 'text-gray-300 cursor-not-allowed' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <ChevronLeft size={24} />
              </button>
              <span className="text-sm text-gray-600">
                {currentRegistroIndex + 1} / {totalRegistros}
              </span>
              <button
                onClick={handleNextRegistro}
                disabled={currentRegistroIndex === totalRegistros - 1}
                className={`p-2 rounded ${
                  currentRegistroIndex === totalRegistros - 1 
                    ? 'text-gray-300 cursor-not-allowed' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <ChevronRight size={24} />
              </button>
            </div>
          </div>
          
          {/* Banner de trazabilidad */}
          <div className="flex items-center gap-4">
            <div className="bg-purple-100 text-purple-800 px-4 py-2 rounded font-medium">
              Ticket: {currentRegistro.ticket}
            </div>
          </div>
        </div>

        {/* Indicador de estado */}
        <div className="px-6 mb-4">
          <div className={`inline-block px-4 py-2 rounded ${
            currentStatus === 'en_renegociacion' 
              ? 'bg-red-100 text-red-700' 
              : currentStatus === 'precio_autorizado'
              ? 'bg-green-100 text-green-700'
              : 'bg-yellow-100 text-yellow-700'
          }`}>
            {currentStatus === 'en_renegociacion' 
              ? '⚠️ Pendiente de Renegociación - Precio Rechazado por Productor' 
              : currentStatus === 'precio_autorizado'
              ? '✓ Precio Autorizado - Pendiente de Confirmación del Productor'
              : '⏳ Pendiente de Autorización de Precio'}
          </div>
        </div>

        <div className="px-6 pb-6 flex justify-center">
          <div className="bg-white rounded-lg border w-full max-w-4xl shadow-lg">
            {/* Header Naranja */}
            <div className="bg-orange-500 text-white text-center py-4 rounded-t-lg">
              <h2 className="text-2xl">BOLETA PRELIMINAR</h2>
              <p className="text-sm mt-1">
                {precioAutorizado 
                  ? 'Precio autorizado - Requiere confirmación del productor'
                  : 'En espera de autorización de precio'}
              </p>
            </div>

            {/* Iconos de Imprimir y Descargar */}
            <div className="flex justify-end gap-3 px-6 pt-4">
              <button className={precioAutorizado ? "hover:text-orange-600" : "hover:text-orange-600 text-gray-400"} 
                      title={precioAutorizado ? "" : "Disponible cuando se autorice el precio"}>
                <Printer size={24} />
              </button>
              <button className={precioAutorizado ? "hover:text-orange-600" : "hover:text-orange-600 text-gray-400"}
                      title={precioAutorizado ? "" : "Disponible cuando se autorice el precio"}>
                <Download size={24} />
              </button>
            </div>

            {/* Contenido */}
            <div className="p-6">
              {/* Folio alineado a la derecha */}
              <div className="flex justify-end mb-4">
                <div className="w-1/3">
                  <label className="block text-sm mb-1 font-medium">FOLIO / BOLETA</label>
                  <input
                    type="text"
                    value={currentRegistro.boleta}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
              </div>

              {/* Grid de campos - 10 campos en 2 columnas */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm mb-1 font-medium">PRODUCTOR</label>
                  <input
                    type="text"
                    value={currentRegistro.productor}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">FECHA Y HORA</label>
                  <input
                    type="text"
                    value={currentRegistro.fechaHora}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">TELÉFONO</label>
                  <input
                    type="text"
                    value={currentRegistro.telefono || '-'}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">T. PRODUCTOR</label>
                  <input
                    type="text"
                    value={currentRegistro.tProductor}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">COMPRADOR</label>
                  <input
                    type="text"
                    value={currentRegistro.comprador}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">ORIGEN</label>
                  <input
                    type="text"
                    value={currentRegistro.origen}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">PRECIO</label>
                  <input
                    type="text"
                    value={precioAutorizado ? precioCalculado.precioPorKilo : ''}
                    placeholder="Pendiente de autorización"
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">DESCUENTO (KG/TON)</label>
                  <input
                    type="text"
                    value={`${precioCalculado.descuento} kg/ton`}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">CALIBRE</label>
                  <input
                    type="text"
                    value={currentRegistro.calibre || '-'}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">HUMEDAD</label>
                  <input
                    type="text"
                    value={currentRegistro.humedad ? `${currentRegistro.humedad}%` : '-'}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
              </div>

              {/* Tabla de análisis */}
              <TablaAnalisisDesplegable
                impurezas={currentRegistro.impurezas}
                r1={currentRegistro.r1}
                r2={currentRegistro.r2}
                cafesLisos={currentRegistro.cafesLisos}
                manchados={currentRegistro.manchados}
                quebMxc={currentRegistro.quebMxc}
                helados={currentRegistro.helados}
                alimonados={currentRegistro.alimonados}
                revolcados={currentRegistro.revolcados}
                sumaR2={currentRegistro.sumaR2}
                totalDanos={currentRegistro.totalDanos}
                exportacion={currentRegistro.exportacion}
                readOnly={true}
              />

              {/* Fotos del Análisis */}
              {currentRegistro.fotos && currentRegistro.fotos.length > 0 && (
                <div className="mt-4 bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <div className="bg-gray-100 px-4 py-3 border-b border-gray-300 flex items-center gap-2">
                    <Camera size={18} className="text-gray-700" />
                    <h3 className="text-sm font-bold text-gray-700">FOTOS DEL ANÁLISIS ({currentRegistro.fotos.length})</h3>
                  </div>
                  <div className="p-4">
                    <div className="grid grid-cols-3 gap-3">
                      {currentRegistro.fotos.map((foto: string, index: number) => (
                        <div key={index} className="relative group">
                          <img 
                            src={foto} 
                            alt={`Foto ${index + 1}`}
                            className="w-full h-40 object-cover rounded-lg border-2 border-gray-300 cursor-pointer hover:border-orange-500 transition-all shadow-sm hover:shadow-md"
                            onClick={() => window.open(foto, '_blank')}
                          />
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 rounded-lg transition-all flex items-center justify-center">
                            <span className="text-white text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                              Click para ampliar
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* PREGUNTA DE ACEPTACIÓN */}
              <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-6 mb-6">
                <h3 className="text-xl text-center mb-6 font-medium text-blue-900">
                  ¿Productor Acepto Precio?
                </h3>
                <div className="flex justify-center gap-6">
                  <button
                    onClick={() => handleAceptarPrecio(true)}
                    className="bg-green-500 text-white px-16 py-4 rounded-lg hover:bg-green-600 transition-colors text-xl font-medium shadow-lg"
                  >
                    ✓ SÍ
                  </button>
                  <button
                    onClick={() => handleAceptarPrecio(false)}
                    className="bg-red-500 text-white px-16 py-4 rounded-lg hover:bg-red-600 transition-colors text-xl font-medium shadow-lg"
                  >
                    ✗ NO
                  </button>
                </div>
                <p className="text-center text-sm text-gray-600 mt-4">
                  Si acepta, se genera la boleta y se manda a Volcado. Si rechaza, se manda a Renegociar Precio.
                </p>
              </div>

              {/* Firmas */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t">
                <div className="text-center">
                  <div className="border-t border-gray-400 pt-2 mt-12">
                    <p className="text-sm font-medium">ANALISTA</p>
                  </div>
                </div>
                <div className="text-center">
                  <div className="border-t border-gray-400 pt-2 mt-12">
                    <p className="text-sm font-medium">RECEPCIONISTA</p>
                  </div>
                </div>
                <div className="text-center">
                  <div className="border-t border-gray-400 pt-2 mt-12">
                    <p className="text-sm font-medium">AUTORIZÓ</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // PANTALLA 2: BOLETA CON PRECIO AUTORIZADO - Pregunta de aceptación
  if (currentStatus === 'precio_autorizado') {
    return (
      <>
        <div className="flex justify-between items-center mb-6 px-6 pt-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveMenu('Recepción de Granos')}
              className="text-gray-600 hover:text-gray-800"
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-2xl">Boleta - Confirmación de Precio</h1>
            
            {/* Navegación entre registros */}
            <div className="flex items-center gap-2 ml-6">
              <button
                onClick={handlePrevRegistro}
                disabled={currentRegistroIndex === 0}
                className={`p-2 rounded ${
                  currentRegistroIndex === 0 
                    ? 'text-gray-300 cursor-not-allowed' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <ChevronLeft size={24} />
              </button>
              <span className="text-sm text-gray-600">
                {currentRegistroIndex + 1} / {totalRegistros}
              </span>
              <button
                onClick={handleNextRegistro}
                disabled={currentRegistroIndex === totalRegistros - 1}
                className={`p-2 rounded ${
                  currentRegistroIndex === totalRegistros - 1 
                    ? 'text-gray-300 cursor-not-allowed' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <ChevronRight size={24} />
              </button>
            </div>
          </div>
          
          {/* Banner de trazabilidad */}
          <div className="flex items-center gap-4">
            <div className="bg-purple-100 text-purple-800 px-4 py-2 rounded">
              Ticket: {currentRegistro.ticket}
            </div>
            <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded">
              Productor: {currentRegistro.productor}
            </div>
          </div>
        </div>

        {/* Indicador de estado */}
        <div className="px-6 mb-4">
          <div className="inline-block px-4 py-2 rounded bg-green-100 text-green-700">
            ✓ Precio Autorizado - Pendiente de Confirmación del Productor
          </div>
        </div>

        <div className="px-6 pb-6 flex justify-center">
          <div className="bg-white rounded-lg border w-full max-w-4xl shadow-lg">
            {/* Header Naranja */}
            <div className="bg-orange-500 text-white text-center py-4 rounded-t-lg">
              <h2 className="text-2xl">BOLETA PRELIMINAR</h2>
              <p className="text-sm mt-1">Precio autorizado - Requiere confirmación del productor</p>
            </div>

            {/* Iconos de Imprimir y Descargar */}
            <div className="flex justify-end gap-3 px-6 pt-4">
              <button className="hover:text-orange-600">
                <Printer size={24} />
              </button>
              <button className="hover:text-orange-600">
                <Download size={24} />
              </button>
            </div>

            {/* Contenido */}
            <div className="p-6">
              {/* Folio alineado a la derecha */}
              <div className="flex justify-end mb-4">
                <div className="w-1/3">
                  <label className="block text-sm mb-1 font-medium">FOLIO / BOLETA</label>
                  <input
                    type="text"
                    value={currentRegistro.boleta}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
              </div>

              {/* Grid de campos - 10 campos en 2 columnas */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm mb-1 font-medium">PRODUCTOR</label>
                  <input
                    type="text"
                    value={currentRegistro.productor}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">FECHA Y HORA</label>
                  <input
                    type="text"
                    value={currentRegistro.fechaHora}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">TELÉFONO</label>
                  <input
                    type="text"
                    value={currentRegistro.telefono || '-'}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">T. PRODUCTOR</label>
                  <input
                    type="text"
                    value={currentRegistro.tProductor}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">COMPRADOR</label>
                  <input
                    type="text"
                    value={currentRegistro.comprador}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">ORIGEN</label>
                  <input
                    type="text"
                    value={currentRegistro.origen}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">PRECIO</label>
                  <input
                    type="text"
                    value={currentRegistro.precioPorKilo}
                    className="w-full border border-green-300 rounded px-3 py-2 bg-green-50 font-bold text-green-700"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">DESCUENTO (KG/TON)</label>
                  <input
                    type="text"
                    value={`${currentRegistro.descuento} kg/ton`}
                    className="w-full border border-green-300 rounded px-3 py-2 bg-green-50 font-bold text-green-700"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">CALIBRE</label>
                  <input
                    type="text"
                    value={currentRegistro.calibre || '-'}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">HUMEDAD</label>
                  <input
                    type="text"
                    value={currentRegistro.humedad ? `${currentRegistro.humedad}%` : '-'}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
              </div>

              {/* Tabla de análisis */}
              <TablaAnalisisDesplegable
                impurezas={currentRegistro.impurezas}
                r1={currentRegistro.r1}
                r2={currentRegistro.r2}
                cafesLisos={currentRegistro.cafesLisos}
                manchados={currentRegistro.manchados}
                quebMxc={currentRegistro.quebMxc}
                helados={currentRegistro.helados}
                alimonados={currentRegistro.alimonados}
                revolcados={currentRegistro.revolcados}
                sumaR2={currentRegistro.sumaR2}
                totalDanos={currentRegistro.totalDanos}
                exportacion={currentRegistro.exportacion}
              />

              {/* Fotos del Análisis */}
              {currentRegistro.fotos && currentRegistro.fotos.length > 0 && (
                <div className="mt-4 bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <div className="bg-gray-100 px-4 py-3 border-b border-gray-300 flex items-center gap-2">
                    <Camera size={18} className="text-gray-700" />
                    <h3 className="text-sm font-bold text-gray-700">FOTOS DEL ANÁLISIS ({currentRegistro.fotos.length})</h3>
                  </div>
                  <div className="p-4">
                    <div className="grid grid-cols-3 gap-3">
                      {currentRegistro.fotos.map((foto: string, index: number) => (
                        <div key={index} className="relative group">
                          <img 
                            src={foto} 
                            alt={`Foto ${index + 1}`}
                            className="w-full h-40 object-cover rounded-lg border-2 border-gray-300 cursor-pointer hover:border-orange-500 transition-all shadow-sm hover:shadow-md"
                            onClick={() => window.open(foto, '_blank')}
                          />
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 rounded-lg transition-all flex items-center justify-center">
                            <span className="text-white text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                              Click para ampliar
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* PREGUNTA DE ACEPTACIÓN */}
              <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-6 mb-6 mt-6">
                <h3 className="text-xl text-center mb-6 font-medium text-blue-900">
                  ¿Productor Acepto Precio?
                </h3>
                <div className="flex justify-center gap-6">
                  <button
                    onClick={() => handleAceptarPrecio(true)}
                    className="bg-green-500 text-white px-16 py-4 rounded-lg hover:bg-green-600 transition-colors text-xl font-medium shadow-lg"
                  >
                    ✓ SÍ
                  </button>
                  <button
                    onClick={() => handleAceptarPrecio(false)}
                    className="bg-red-500 text-white px-16 py-4 rounded-lg hover:bg-red-600 transition-colors text-xl font-medium shadow-lg"
                  >
                    ✗ NO
                  </button>
                </div>
                <p className="text-center text-sm text-gray-600 mt-4">
                  Si acepta, se genera la boleta y se manda a Volcado. Si rechaza, se manda a Renegociar Precio.
                </p>
              </div>

              {/* Firmas */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t">
                <div className="text-center">
                  <div className="border-t border-gray-400 pt-2 mt-12">
                    <p className="text-sm font-medium">ANALISTA</p>
                  </div>
                </div>
                <div className="text-center">
                  <div className="border-t border-gray-400 pt-2 mt-12">
                    <p className="text-sm font-medium">RECEPCIONISTA</p>
                  </div>
                </div>
                <div className="text-center">
                  <div className="border-t border-gray-400 pt-2 mt-12">
                    <p className="text-sm font-medium">AUTORIZÓ</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // PANTALLA 3: BOLETA FINAL (precio aceptado)
  if (currentStatus === 'precio_aceptado') {
    return (
      <>
        <div className="flex justify-between items-center mb-6 px-6 pt-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowList(true)}
              className="text-gray-600 hover:text-gray-800"
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-2xl">Boleta - Recepción de Granos</h1>
            
            {/* Navegación entre registros */}
            <div className="flex items-center gap-2 ml-6">
              <button
                onClick={handlePrevRegistro}
                disabled={currentRegistroIndex === 0}
                className={`p-2 rounded ${
                  currentRegistroIndex === 0 
                    ? 'text-gray-300 cursor-not-allowed' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <ChevronLeft size={24} />
              </button>
              <span className="text-sm text-gray-600">
                {currentRegistroIndex + 1} / {totalRegistros}
              </span>
              <button
                onClick={handleNextRegistro}
                disabled={currentRegistroIndex === totalRegistros - 1}
                className={`p-2 rounded ${
                  currentRegistroIndex === totalRegistros - 1 
                    ? 'text-gray-300 cursor-not-allowed' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <ChevronRight size={24} />
              </button>
            </div>
          </div>
          
          {/* Banner de trazabilidad */}
          <div className="flex items-center gap-4">
            <div className="bg-purple-100 text-purple-800 px-4 py-2 rounded font-medium">
              Ticket: {currentRegistro.ticket}
            </div>
          </div>
        </div>

        {/* Indicador de estado */}
        <div className="px-6 mb-4">
          <div className="inline-block px-4 py-2 rounded bg-green-100 text-green-700 font-medium">
            ✓ Precio Aceptado - Boleta Finalizada
          </div>
        </div>

        <div className="px-6 pb-6 flex justify-center">
          <div className="bg-white rounded-lg border w-full max-w-4xl shadow-lg">
            {/* Header Verde (boleta aprobada) */}
            <div className="bg-green-600 text-white text-center py-4 rounded-t-lg">
              <h2 className="text-2xl">BOLETA</h2>
              <p className="text-sm mt-1">Precio aceptado por productor</p>
            </div>

            {/* Iconos de Imprimir y Descargar */}
            <div className="flex justify-end gap-3 px-6 pt-4">
              {/* TODO: BACKEND - Imprimir boleta */}
              {/* Usar window.print() para imprimir (ya implementado) */}
              {/* Opcionalmente, generar PDF en el backend y abrir en nueva ventana */}
              {/* API: GET /api/recepcion/boletas/{id}/imprimir */}
              <button 
                onClick={() => window.print()}
                className="hover:text-green-600 text-gray-700"
              >
                <Printer size={24} />
              </button>
              {/* TODO: BACKEND - Descargar boleta en PDF */}
              {/* API: GET /api/recepcion/boletas/{id}/pdf */}
              {/* El backend debe generar un PDF con el diseño de la boleta */}
              {/* Librerías sugeridas: jsPDF, pdfmake, o generar en servidor con puppeteer/playwright */}
              {/* Respuesta: archivo PDF descargable */}
              <button 
                onClick={() => alert('Descargando boleta en PDF...')}
                className="hover:text-green-600 text-gray-700"
              >
                <Download size={24} />
              </button>
            </div>

            {/* Contenido */}
            <div className="p-6">
              {/* Folio alineado a la derecha */}
              <div className="flex justify-end mb-4">
                <div className="w-1/3">
                  <label className="block text-sm mb-1 font-medium">FOLIO / BOLETA</label>
                  <input
                    type="text"
                    value={currentRegistro.boleta}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
              </div>

              {/* Grid de campos - 10 campos en 2 columnas */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm mb-1 font-medium">PRODUCTOR</label>
                  <input
                    type="text"
                    value={currentRegistro.productor}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">FECHA Y HORA</label>
                  <input
                    type="text"
                    value={currentRegistro.fechaHora}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">TELÉFONO</label>
                  <input
                    type="text"
                    value={currentRegistro.telefono || '-'}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">T. PRODUCTOR</label>
                  <input
                    type="text"
                    value={currentRegistro.tProductor}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">COMPRADOR</label>
                  <input
                    type="text"
                    value={currentRegistro.comprador}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">ORIGEN</label>
                  <input
                    type="text"
                    value={currentRegistro.origen}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">PRECIO</label>
                  <input
                    type="text"
                    value={currentRegistro.precioPorKilo}
                    className="w-full border border-green-300 rounded px-3 py-2 bg-green-50 font-bold text-green-700"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">DESCUENTO (KG/TON)</label>
                  <input
                    type="text"
                    value={`${currentRegistro.descuento} kg/ton`}
                    className="w-full border border-green-300 rounded px-3 py-2 bg-green-50 font-bold text-green-700"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">CALIBRE</label>
                  <input
                    type="text"
                    value={currentRegistro.calibre || '-'}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">HUMEDAD</label>
                  <input
                    type="text"
                    value={currentRegistro.humedad ? `${currentRegistro.humedad}%` : '-'}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
              </div>

              {/* Tabla de análisis */}
              <TablaAnalisisDesplegable
                impurezas={currentRegistro.impurezas}
                r1={currentRegistro.r1}
                r2={currentRegistro.r2}
                cafesLisos={currentRegistro.cafesLisos}
                manchados={currentRegistro.manchados}
                quebMxc={currentRegistro.quebMxc}
                helados={currentRegistro.helados}
                alimonados={currentRegistro.alimonados}
                revolcados={currentRegistro.revolcados}
                sumaR2={currentRegistro.sumaR2}
                totalDanos={currentRegistro.totalDanos}
                exportacion={currentRegistro.exportacion}
              />

              {/* Fotos del Análisis */}
              {currentRegistro.fotos && currentRegistro.fotos.length > 0 && (
                <div className="mt-4 bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <div className="bg-gray-100 px-4 py-3 border-b border-gray-300 flex items-center gap-2">
                    <Camera size={18} className="text-gray-700" />
                    <h3 className="text-sm font-bold text-gray-700">FOTOS DEL ANÁLISIS ({currentRegistro.fotos.length})</h3>
                  </div>
                  <div className="p-4">
                    <div className="grid grid-cols-3 gap-3">
                      {currentRegistro.fotos.map((foto: string, index: number) => (
                        <div key={index} className="relative group">
                          <img 
                            src={foto} 
                            alt={`Foto ${index + 1}`}
                            className="w-full h-40 object-cover rounded-lg border-2 border-gray-300 cursor-pointer hover:border-orange-500 transition-all shadow-sm hover:shadow-md"
                            onClick={() => window.open(foto, '_blank')}
                          />
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 rounded-lg transition-all flex items-center justify-center">
                            <span className="text-white text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                              Click para ampliar
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Firmas */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t">
                <div className="text-center">
                  <div className="border-t border-gray-400 pt-2 mt-12">
                    <p className="text-sm font-medium">ANALISTA</p>
                  </div>
                </div>
                <div className="text-center">
                  <div className="border-t border-gray-400 pt-2 mt-12">
                    <p className="text-sm font-medium">RECEPCIONISTA</p>
                  </div>
                </div>
                <div className="text-center">
                  <div className="border-t border-gray-400 pt-2 mt-12">
                    <p className="text-sm font-medium">AUTORIZÓ</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Fallback
  return (
    <div className="p-6">
      <p>Estado desconocido del registro</p>
    </div>
  );
}