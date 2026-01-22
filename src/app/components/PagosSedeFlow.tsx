import { useState, useEffect } from 'react';
import { ArrowLeft, FileSpreadsheet, Eye, CheckCircle, Clock, X } from 'lucide-react';

interface PagosSedeFlowProps {
  onBack?: () => void;
  topesPagosSede?: Array<{
    id: number;
    sede: string;
    topeDiario: number;
    activo: boolean;
  }>;
}

interface PagoSedeRecord {
  id: number;
  ticket: string;
  fechaEntrega: string;
  fechaSolicitud: string;
  centroAcopio: string;
  rfc: string;
  productor: string;
  toneladas: number;
  aPagar: number;
  statusPago: 'PAGO SOLICITADO' | 'AUTORIZADO' | 'PAGADO';
  fechaAutorizacion?: string;
  fechaPago?: string;
  folioPago?: string;
  banco: string;
}

export function PagosSedeFlow({ onBack = () => {}, topesPagosSede = [] }: PagosSedeFlowProps = {}) {
  const [selectedRecords, setSelectedRecords] = useState<number[]>([]);
  const [showDetallePago, setShowDetallePago] = useState(false);
  const [pagoSeleccionado, setPagoSeleccionado] = useState<PagoSedeRecord | null>(null);
  const [detallePagoForm, setDetallePagoForm] = useState({
    fechaAutorizacion: '',
    fechaPago: '',
    importePago: '',
    formaPago: '',
    banco: '',
    cuenta: '',
    folioPago: ''
  });
  const [filtros, setFiltros] = useState({
    ticket: '',
    productor: '',
    rfc: '',
    centroAcopio: '',
    fecha: '',
    statusPago: '',
    hoy: false,
    fechaInicio: '',
    fechaFin: ''
  });

  // Manejar tecla ESC para cerrar modal
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showDetallePago) {
        handleCerrarDetallePago();
      }
    };
    
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [showDetallePago]);

  // Datos de ejemplo - pagos enviados desde centros de acopio
  const pagos: PagoSedeRecord[] = [
    {
      id: 1,
      ticket: '4174',
      fechaEntrega: '06/01/2026',
      fechaSolicitud: '07/01/2026',
      centroAcopio: 'Navojoa',
      rfc: 'AGR140525KP8',
      productor: 'Agrícola San José S.P.R. de R.L.',
      toneladas: 15,
      aPagar: 294431.63,
      statusPago: 'PAGO SOLICITADO',
      banco: 'HSBC'
    },
    {
      id: 2,
      ticket: '4164',
      fechaEntrega: '04/01/2026',
      fechaSolicitud: '06/01/2026',
      centroAcopio: 'Hermosillo',
      rfc: 'LAAA9283920',
      productor: 'Agustín Lara',
      toneladas: 10,
      aPagar: 169959.67,
      statusPago: 'PAGO SOLICITADO',
      banco: 'Banorte'
    },
    {
      id: 3,
      ticket: '4160',
      fechaEntrega: '04/01/2026',
      fechaSolicitud: '06/01/2026',
      centroAcopio: 'Guaymas',
      rfc: 'CAMA901125',
      productor: 'Manuel Camacho',
      toneladas: 6,
      aPagar: 107175.28,
      statusPago: 'AUTORIZADO',
      fechaAutorizacion: '08/01/2026',
      banco: 'Banorte'
    },
    {
      id: 4,
      ticket: '4168',
      fechaEntrega: '06/01/2026',
      fechaSolicitud: '07/01/2026',
      centroAcopio: 'Navojoa',
      rfc: 'GOMM298392',
      productor: 'Mariano Gómez',
      toneladas: 2.5,
      aPagar: 48873.03,
      statusPago: 'AUTORIZADO',
      fechaAutorizacion: '08/01/2026',
      banco: 'BBVA Bancomer'
    },
    {
      id: 5,
      ticket: '4159',
      fechaEntrega: '03/01/2026',
      fechaSolicitud: '05/01/2026',
      centroAcopio: 'Hermosillo',
      rfc: 'VALE920820',
      productor: 'Laura Valenzuela',
      toneladas: 4.5,
      aPagar: 82535.16,
      statusPago: 'PAGADO',
      fechaAutorizacion: '07/01/2026',
      fechaPago: '09/01/2026',
      folioPago: 'FP-2026-001250',
      banco: 'BBVA Bancomer'
    },
    {
      id: 6,
      ticket: '4162',
      fechaEntrega: '06/01/2026',
      fechaSolicitud: '07/01/2026',
      centroAcopio: 'Navojoa',
      rfc: 'GOMM298392',
      productor: 'Mariano Gómez',
      toneladas: 3.195,
      aPagar: 63059.58,
      statusPago: 'PAGADO',
      fechaAutorizacion: '08/01/2026',
      fechaPago: '09/01/2026',
      folioPago: 'FP-2026-001234',
      banco: 'BBVA Bancomer'
    }
  ];

  // Función para obtener el estilo del status de pago
  const obtenerStatusPago = (statusPago: string) => {
    switch (statusPago) {
      case 'PAGO SOLICITADO':
        return { texto: 'PAGO SOLICITADO', clase: 'text-orange-600 font-semibold', icon: Clock };
      case 'AUTORIZADO':
        return { texto: 'AUTORIZADO', clase: 'text-blue-600 font-semibold', icon: CheckCircle };
      case 'PAGADO':
        return { texto: 'PAGADO', clase: 'text-green-600 font-semibold', icon: CheckCircle };
      default:
        return { texto: statusPago, clase: 'text-gray-600', icon: Clock };
    }
  };

  // Filtrar pagos
  const pagosFiltrados = pagos.filter(pago => {
    if (filtros.ticket && !pago.ticket.toLowerCase().includes(filtros.ticket.toLowerCase())) {
      return false;
    }
    if (filtros.productor && !pago.productor.toLowerCase().includes(filtros.productor.toLowerCase())) {
      return false;
    }
    if (filtros.rfc && !pago.rfc.toLowerCase().includes(filtros.rfc.toLowerCase())) {
      return false;
    }
    if (filtros.centroAcopio && !pago.centroAcopio.toLowerCase().includes(filtros.centroAcopio.toLowerCase())) {
      return false;
    }
    if (filtros.statusPago && pago.statusPago !== filtros.statusPago) {
      return false;
    }
    if (filtros.hoy && pago.fechaSolicitud !== '07/01/2026') {
      return false;
    }
    return true;
  });

  // Calcular métricas de status - SOLO DEL DÍA DE HOY
  const fechaHoy = '07/01/2026'; // En producción sería new Date().toLocaleDateString()
  
  // Filtrar solo pagos de hoy
  const pagosHoy = pagos.filter(p => p.fechaSolicitud === fechaHoy);
  
  const totalSolicitados = pagosHoy.filter(p => p.statusPago === 'PAGO SOLICITADO').length;
  const totalAutorizados = pagosHoy.filter(p => p.statusPago === 'AUTORIZADO').length;
  const totalPagados = pagosHoy.filter(p => p.statusPago === 'PAGADO').length;

  // Calcular totales monetarios - SOLO DEL DÍA DE HOY
  const totalSolicitadosPago = pagosHoy
    .filter(p => p.statusPago === 'PAGO SOLICITADO')
    .reduce((sum, pago) => sum + pago.aPagar, 0);
  const totalAutorizadosPago = pagosHoy
    .filter(p => p.statusPago === 'AUTORIZADO')
    .reduce((sum, pago) => sum + pago.aPagar, 0);
  const totalPagadosPago = pagosHoy
    .filter(p => p.statusPago === 'PAGADO')
    .reduce((sum, pago) => sum + pago.aPagar, 0);

  // Total de pagos filtrados (para mostrar en la tabla)
  const totalAPagar = pagosFiltrados.reduce((sum, pago) => sum + pago.aPagar, 0);

  // Calcular métricas por sede
  const metricasPorSede = (topesPagosSede || []).map(tope => {
    const solicitadoHoy = pagos
      .filter(p => p.centroAcopio === tope.sede && p.statusPago === 'PAGO SOLICITADO' && p.fechaSolicitud === fechaHoy)
      .reduce((sum, p) => sum + p.aPagar, 0);
    
    const disponible = tope.topeDiario - solicitadoHoy;
    const porcentaje = (solicitadoHoy / tope.topeDiario) * 100;
    
    return {
      ...tope,
      solicitadoHoy,
      disponible,
      porcentaje
    };
  });

  const handleSelectRecord = (id: number) => {
    setSelectedRecords(prev =>
      prev.includes(id)
        ? prev.filter(recordId => recordId !== id)
        : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedRecords.length === pagosFiltrados.length) {
      setSelectedRecords([]);
    } else {
      setSelectedRecords(pagosFiltrados.map(p => p.id));
    }
  };

  const handleExportExcel = () => {
    alert('Exportando a Excel...');
  };

  const handleAutorizarPagos = () => {
    if (selectedRecords.length === 0) {
      alert('Por favor seleccione al menos un pago');
      return;
    }
    
    const solicitados = pagosFiltrados.filter(p => 
      selectedRecords.includes(p.id) && p.statusPago === 'PAGO SOLICITADO'
    );
    
    if (solicitados.length === 0) {
      alert('Los pagos seleccionados ya fueron autorizados');
      return;
    }
    
    alert(`Autorizando ${solicitados.length} pago(s)...`);
    setSelectedRecords([]);
  };

  // Verificar si todos los seleccionados tienen status PAGO SOLICITADO
  const todosSeleccionadosSonSolicitados = selectedRecords.length > 0 && 
    selectedRecords.every(id => {
      const pago = pagosFiltrados.find(p => p.id === id);
      return pago?.statusPago === 'PAGO SOLICITADO';
    });

  const handleVerDetallePago = (pago: PagoSedeRecord) => {
    setPagoSeleccionado(pago);
    setDetallePagoForm({
      fechaAutorizacion: pago.fechaAutorizacion || '',
      fechaPago: pago.fechaPago || '',
      importePago: pago.aPagar.toString(),
      formaPago: '',
      banco: pago.banco,
      cuenta: '',
      folioPago: pago.folioPago || ''
    });
    setShowDetallePago(true);
  };

  const handleCerrarDetallePago = () => {
    setShowDetallePago(false);
    setPagoSeleccionado(null);
    setDetallePagoForm({
      fechaAutorizacion: '',
      fechaPago: '',
      importePago: '',
      formaPago: '',
      banco: '',
      cuenta: '',
      folioPago: ''
    });
  };

  const handleAutorizarPago = () => {
    if (!pagoSeleccionado) return;

    alert(`Pago autorizado exitosamente. Fecha: ${detallePagoForm.fechaAutorizacion}`);
    handleCerrarDetallePago();
  };

  const handleRegistrarPago = () => {
    if (!pagoSeleccionado) return;

    alert(`Pago registrado exitosamente. Folio: ${detallePagoForm.folioPago}`);
    handleCerrarDetallePago();
  };

  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="mb-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={onBack}
            className="text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl text-gray-700">Pagos - Sede Corporativo</h1>
        </div>

        <h2 className="text-xl text-gray-600 mb-3">Autorización y Registro de Pagos</h2>

        {/* Panel de Monitoreo de Topes por Sede - Ultra Compacto */}
        {metricasPorSede.length > 0 && (
          <div className="bg-white rounded-lg border-2 border-purple-300 p-3 mb-3">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-purple-700">Monitor de Topes Diarios por Sede</h3>
              <div className="text-xs">
                <div className="text-center">
                  <div className="text-gray-600">Total Disponible</div>
                  <div className="font-bold text-green-600 text-base">
                    ${(metricasPorSede.reduce((sum, m) => sum + m.disponible, 0) / 1000000).toFixed(2)}M
                  </div>
                </div>
              </div>
            </div>
            
            {/* Tabla ultra compacta de sedes */}
            <div className="bg-white rounded border border-gray-300 overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-gray-100">
                  <tr className="border-b border-gray-300">
                    <th className="px-3 py-1.5 text-left font-semibold w-24">Sede</th>
                    <th className="px-3 py-1.5 text-right font-semibold">Disponible</th>
                    <th className="px-3 py-1.5 text-center font-semibold w-64">Utilización</th>
                    <th className="px-3 py-1.5 text-center font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {metricasPorSede.map((metrica) => (
                    <tr key={metrica.id} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-3 py-1.5 font-medium text-sm">{metrica.sede}</td>
                      <td className={`px-3 py-1.5 text-right font-bold text-lg ${metrica.disponible > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ${(metrica.disponible / 1000000).toFixed(2)}M
                      </td>
                      <td className="px-3 py-1.5">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full transition-all ${
                                metrica.porcentaje >= 100 ? 'bg-red-600' :
                                metrica.porcentaje >= 90 ? 'bg-red-500' :
                                metrica.porcentaje >= 70 ? 'bg-orange-500' :
                                'bg-green-500'
                              }`}
                              style={{ width: `${Math.min(metrica.porcentaje, 100)}%` }}
                            ></div>
                          </div>
                          <span className="text-xs font-semibold w-10 text-right">
                            {metrica.porcentaje.toFixed(0)}%
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-1.5 text-center">
                        {metrica.porcentaje >= 100 ? (
                          <span className="text-[10px] bg-red-100 text-red-700 px-2 py-1 rounded font-semibold">🚫 TOPE</span>
                        ) : metrica.porcentaje >= 90 ? (
                          <span className="text-[10px] bg-orange-100 text-orange-700 px-2 py-1 rounded font-semibold">⚠️ Límite</span>
                        ) : (
                          <span className="text-[10px] bg-green-100 text-green-700 px-2 py-1 rounded font-semibold">✓ OK</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Resumen Ejecutivo - 3 fichas combinadas */}
        <div className="grid grid-cols-3 gap-4 mb-3">
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-2">
            <div className="flex items-center gap-2 mb-1">
              <Clock size={16} className="text-orange-600" />
              <div className="text-xs font-semibold text-gray-700">Pago Solicitado (Hoy)</div>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[9px] text-gray-600">Cantidad</div>
                <div className="text-xl font-bold text-orange-800">{totalSolicitados}</div>
              </div>
              <div className="text-right">
                <div className="text-[9px] text-gray-600">Monto</div>
                <div className="text-base font-bold text-orange-600">
                  ${totalSolicitadosPago.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-2">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle size={16} className="text-blue-600" />
              <div className="text-xs font-semibold text-gray-700">Autorizado (Hoy)</div>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[9px] text-gray-600">Cantidad</div>
                <div className="text-xl font-bold text-blue-800">{totalAutorizados}</div>
              </div>
              <div className="text-right">
                <div className="text-[9px] text-gray-600">Monto</div>
                <div className="text-base font-bold text-blue-600">
                  ${totalAutorizadosPago.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-green-50 border border-green-200 rounded-lg p-2">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle size={16} className="text-green-600" />
              <div className="text-xs font-semibold text-gray-700">Pagado (Hoy)</div>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[9px] text-gray-600">Cantidad</div>
                <div className="text-xl font-bold text-green-800">{totalPagados}</div>
              </div>
              <div className="text-right">
                <div className="text-[9px] text-gray-600">Monto</div>
                <div className="text-base font-bold text-green-600">
                  ${totalPagadosPago.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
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
                value={filtros.ticket}
                onChange={(e) => setFiltros({ ...filtros, ticket: e.target.value })}
                className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 placeholder-gray-400 text-[15px]"
              />
            </div>
            <div>
              <input
                type="text"
                placeholder="Captura Productor"
                value={filtros.productor}
                onChange={(e) => setFiltros({ ...filtros, productor: e.target.value })}
                className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 placeholder-gray-400 text-[15px]"
              />
            </div>
            <div>
              <input
                type="text"
                placeholder="Captura RFC"
                value={filtros.rfc}
                onChange={(e) => setFiltros({ ...filtros, rfc: e.target.value })}
                className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 placeholder-gray-400 text-[15px]"
              />
            </div>
            <div>
              <input
                type="text"
                placeholder="Centro Acopio"
                value={filtros.centroAcopio}
                onChange={(e) => setFiltros({ ...filtros, centroAcopio: e.target.value })}
                className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 placeholder-gray-400 text-[15px]"
              />
            </div>
            <div>
              <select
                value={filtros.statusPago}
                onChange={(e) => setFiltros({ ...filtros, statusPago: e.target.value })}
                className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 text-[15px] bg-white"
              >
                <option value="">Todos los Status</option>
                <option value="PAGO SOLICITADO">PAGO SOLICITADO</option>
                <option value="AUTORIZADO">AUTORIZADO</option>
                <option value="PAGADO">PAGADO</option>
              </select>
            </div>
          </div>
          
          {/* Fila 2 */}
          <div className="grid grid-cols-5 gap-4">
            <div>
              <label className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  className="w-4 h-4"
                  checked={filtros.hoy}
                  onChange={(e) => setFiltros({ ...filtros, hoy: e.target.checked })}
                />
                <span>Hoy</span>
              </label>
            </div>
            <div className="flex items-center gap-2 col-span-2">
              <span>Fecha:</span>
              <input
                type="date"
                value={filtros.fechaInicio}
                onChange={(e) => setFiltros({ ...filtros, fechaInicio: e.target.value })}
                className="border border-gray-400 rounded px-2 py-1 focus:outline-none focus:border-gray-600"
              />
              <span>:</span>
              <input
                type="date"
                value={filtros.fechaFin}
                onChange={(e) => setFiltros({ ...filtros, fechaFin: e.target.value })}
                className="border border-gray-400 rounded px-2 py-1 focus:outline-none focus:border-gray-600"
              />
            </div>
            <div className="col-span-2 flex justify-end">
              <button 
                onClick={handleExportExcel}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors flex items-center gap-2"
              >
                <FileSpreadsheet size={20} />
                Exportar Excel
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          {/* Total a Pagar */}
          <div className="flex justify-end items-center mb-6">
            <div className="border-2 border-gray-400 rounded px-6 py-2">
              <span className="text-sm text-gray-600">TOTAL: </span>
              <span className="font-medium text-lg">
                ${totalAPagar.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Botón Autorizar Pagos */}
          <div className="mb-4 flex justify-between items-center">
            {todosSeleccionadosSonSolicitados && (
              <button 
                onClick={handleAutorizarPagos}
                className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition-colors flex items-center gap-2 font-semibold"
              >
                AUTORIZAR PAGOS ({selectedRecords.length})
              </button>
            )}
          </div>

          {/* Tabla */}
          <div className="bg-white rounded-lg border-2 border-gray-300 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-200">
                <tr className="border-b border-gray-300">
                  <th className="px-4 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedRecords.length === pagosFiltrados.length && pagosFiltrados.length > 0}
                      onChange={handleSelectAll}
                      className="w-4 h-4"
                    />
                  </th>
                  <th className="px-4 py-3 text-left">#</th>
                  <th className="px-4 py-3 text-left">No. Ticket</th>
                  <th className="px-4 py-3 text-left">Centro Acopio</th>
                  <th className="px-4 py-3 text-left">Fecha Entrega</th>
                  <th className="px-4 py-3 text-left">Fecha Solicitud</th>
                  <th className="px-4 py-3 text-left">RFC</th>
                  <th className="px-4 py-3 text-left">Productor</th>
                  <th className="px-4 py-3 text-left">Banco</th>
                  <th className="px-4 py-3 text-left">Toneladas</th>
                  <th className="px-4 py-3 text-left">A Pagar</th>
                  <th className="px-4 py-3 text-left">Status Pago</th>
                  <th className="px-4 py-3 text-left">Fecha Autorización</th>
                  <th className="px-4 py-3 text-left">Fecha Pago</th>
                  <th className="px-4 py-3 text-left">Folio Pago</th>
                  <th className="px-4 py-3 text-left">Ver</th>
                </tr>
              </thead>
              <tbody>
                {pagosFiltrados.map((pago, index) => {
                  const status = obtenerStatusPago(pago.statusPago);
                  return (
                    <tr 
                      key={pago.id} 
                      className="border-b border-gray-300 hover:bg-gray-50"
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedRecords.includes(pago.id)}
                          onChange={() => handleSelectRecord(pago.id)}
                          className="w-4 h-4"
                        />
                      </td>
                      <td className="px-4 py-3">{index + 1}</td>
                      <td className="px-4 py-3">{pago.ticket}</td>
                      <td className="px-4 py-3">{pago.centroAcopio}</td>
                      <td className="px-4 py-3">{pago.fechaEntrega}</td>
                      <td className="px-4 py-3">{pago.fechaSolicitud}</td>
                      <td className="px-4 py-3">{pago.rfc}</td>
                      <td className="px-4 py-3">{pago.productor}</td>
                      <td className="px-4 py-3">{pago.banco}</td>
                      <td className="px-4 py-3">{pago.toneladas}</td>
                      <td className="px-4 py-3">
                        ${pago.aPagar.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-3">
                        <span className={status.clase}>
                          {status.texto}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {pago.fechaAutorizacion || '-'}
                      </td>
                      <td className="px-4 py-3">
                        {pago.fechaPago || '-'}
                      </td>
                      <td className="px-4 py-3">
                        {pago.folioPago || '-'}
                      </td>
                      <td className="px-4 py-3">
                        <button 
                          className="text-blue-600 hover:text-blue-800"
                          onClick={() => handleVerDetallePago(pago)}
                        >
                          <Eye size={20} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal de Detalle de Pago */}
      {showDetallePago && pagoSeleccionado && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={handleCerrarDetallePago}
        >
          <div 
            className="bg-white rounded-lg p-8 w-[700px] max-h-[90vh] overflow-y-auto relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Botón cerrar X */}
            <button
              onClick={handleCerrarDetallePago}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Cerrar"
            >
              <X size={24} />
            </button>

            <h2 className="text-2xl text-gray-700 mb-6">
              {pagoSeleccionado.statusPago === 'PAGO SOLICITADO' ? 'Autorizar Pago' : 
               pagoSeleccionado.statusPago === 'AUTORIZADO' ? 'Registrar Pago' : 
               'Detalle de Pago'}
            </h2>
            
            {/* Información General */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              {/* No. Ticket */}
              <div className="bg-white border-2 border-gray-300 rounded-lg p-4">
                <label className="font-semibold text-gray-700 block mb-2">No. Ticket</label>
                <input
                  type="text"
                  value={pagoSeleccionado.ticket}
                  disabled
                  className="w-full border border-gray-400 rounded px-3 py-2 bg-gray-100 text-gray-600"
                />
              </div>

              {/* Centro de Acopio */}
              <div className="bg-white border-2 border-gray-300 rounded-lg p-4">
                <label className="font-semibold text-gray-700 block mb-2">Centro de Acopio</label>
                <input
                  type="text"
                  value={pagoSeleccionado.centroAcopio}
                  disabled
                  className="w-full border border-gray-400 rounded px-3 py-2 bg-gray-100 text-gray-600"
                />
              </div>

              {/* Productor */}
              <div className="bg-white border-2 border-gray-300 rounded-lg p-4 col-span-2">
                <label className="font-semibold text-gray-700 block mb-2">Nombre Productor</label>
                <input
                  type="text"
                  value={pagoSeleccionado.productor}
                  disabled
                  className="w-full border border-gray-400 rounded px-3 py-2 bg-gray-200 text-gray-600"
                />
              </div>
            </div>

            {/* Sección de Autorización/Pago */}
            <div className="bg-white border-2 border-gray-300 rounded-lg p-6 mb-6">
              {/* A Pagar */}
              <div className="flex items-center justify-between mb-6">
                <label className="font-semibold text-gray-700">A Pagar</label>
                <input
                  type="text"
                  value={`$${pagoSeleccionado.aPagar.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                  disabled
                  className="w-64 border border-gray-400 rounded px-3 py-2 bg-gray-200 text-gray-600 font-semibold"
                />
              </div>

              {/* Fecha de Autorización */}
              {(pagoSeleccionado.statusPago === 'PAGO SOLICITADO' || pagoSeleccionado.statusPago === 'AUTORIZADO' || pagoSeleccionado.statusPago === 'PAGADO') && (
                <div className="flex items-center justify-between mb-6">
                  <label className="font-semibold text-gray-700">Fecha de Autorización</label>
                  <input
                    type="date"
                    value={detallePagoForm.fechaAutorizacion}
                    onChange={(e) => setDetallePagoForm({ ...detallePagoForm, fechaAutorizacion: e.target.value })}
                    disabled={pagoSeleccionado.statusPago !== 'PAGO SOLICITADO'}
                    className={`w-64 border border-gray-400 rounded px-3 py-2 ${
                      pagoSeleccionado.statusPago !== 'PAGO SOLICITADO' ? 'bg-gray-200 text-gray-500' : 'bg-white'
                    }`}
                  />
                </div>
              )}

              {/* Campos de Pago (solo para AUTORIZADO) */}
              {(pagoSeleccionado.statusPago === 'AUTORIZADO' || pagoSeleccionado.statusPago === 'PAGADO') && (
                <>
                  {/* Fecha de Pago */}
                  <div className="flex items-center justify-between mb-6">
                    <label className="font-semibold text-gray-700">Fecha de Pago</label>
                    <input
                      type="date"
                      value={detallePagoForm.fechaPago}
                      onChange={(e) => setDetallePagoForm({ ...detallePagoForm, fechaPago: e.target.value })}
                      disabled={pagoSeleccionado.statusPago === 'PAGADO'}
                      className={`w-64 border border-gray-400 rounded px-3 py-2 ${
                        pagoSeleccionado.statusPago === 'PAGADO' ? 'bg-gray-200 text-gray-500' : 'bg-white'
                      }`}
                    />
                  </div>

                  {/* Forma de Pago */}
                  <div className="flex items-center justify-between mb-6">
                    <label className="font-semibold text-gray-700">Forma de Pago</label>
                    <select
                      value={detallePagoForm.formaPago}
                      onChange={(e) => setDetallePagoForm({ ...detallePagoForm, formaPago: e.target.value })}
                      disabled={pagoSeleccionado.statusPago === 'PAGADO'}
                      className={`w-64 border border-gray-400 rounded px-3 py-2 ${
                        pagoSeleccionado.statusPago === 'PAGADO' ? 'bg-gray-200 text-gray-500' : 'bg-white'
                      }`}
                    >
                      <option value="">Seleccionar</option>
                      <option value="Transferencia">Transferencia</option>
                      <option value="Cheque">Cheque</option>
                    </select>
                  </div>

                  {/* Banco */}
                  <div className="flex items-center justify-between mb-6">
                    <label className="font-semibold text-gray-700">Banco</label>
                    <select
                      value={detallePagoForm.banco}
                      onChange={(e) => setDetallePagoForm({ ...detallePagoForm, banco: e.target.value })}
                      disabled={pagoSeleccionado.statusPago === 'PAGADO'}
                      className={`w-64 border border-gray-400 rounded px-3 py-2 ${
                        pagoSeleccionado.statusPago === 'PAGADO' ? 'bg-gray-200 text-gray-500' : 'bg-white'
                      }`}
                    >
                      <option value="">Seleccionar</option>
                      <option value="BBVA Bancomer">BBVA Bancomer</option>
                      <option value="Banorte">Banorte</option>
                      <option value="Santander">Santander</option>
                      <option value="HSBC">HSBC</option>
                      <option value="Scotiabank">Scotiabank</option>
                      <option value="Banamex">Banamex</option>
                    </select>
                  </div>

                  {/* Cuenta */}
                  <div className="flex items-center justify-between mb-6">
                    <label className="font-semibold text-gray-700">Cuenta</label>
                    <input
                      type="text"
                      value={detallePagoForm.cuenta}
                      onChange={(e) => setDetallePagoForm({ ...detallePagoForm, cuenta: e.target.value })}
                      disabled={pagoSeleccionado.statusPago === 'PAGADO'}
                      className={`w-64 border border-gray-400 rounded px-3 py-2 ${
                        pagoSeleccionado.statusPago === 'PAGADO' ? 'bg-gray-200 text-gray-500' : 'bg-white'
                      }`}
                    />
                  </div>

                  {/* Folio de Pago */}
                  <div className="flex items-center justify-between">
                    <label className="font-semibold text-gray-700">Folio de Pago</label>
                    <input
                      type="text"
                      value={detallePagoForm.folioPago}
                      onChange={(e) => setDetallePagoForm({ ...detallePagoForm, folioPago: e.target.value })}
                      disabled={pagoSeleccionado.statusPago === 'PAGADO'}
                      className={`w-64 border border-gray-400 rounded px-3 py-2 ${
                        pagoSeleccionado.statusPago === 'PAGADO' ? 'bg-gray-200 text-gray-500' : 'bg-white'
                      }`}
                    />
                  </div>
                </>
              )}
            </div>

            {/* Botones de Acción */}
            <div className="flex justify-center gap-4">
              {pagoSeleccionado.statusPago === 'PAGO SOLICITADO' && (
                <button
                  onClick={handleAutorizarPago}
                  className="bg-blue-600 text-white px-20 py-3 rounded hover:bg-blue-700 transition-colors font-semibold"
                >
                  Autorizar
                </button>
              )}
              {pagoSeleccionado.statusPago === 'AUTORIZADO' && (
                <button
                  onClick={handleRegistrarPago}
                  className="bg-green-600 text-white px-20 py-3 rounded hover:bg-green-700 transition-colors font-semibold"
                >
                  Registrar Pago
                </button>
              )}
              {pagoSeleccionado.statusPago === 'PAGADO' && (
                <button
                  onClick={handleCerrarDetallePago}
                  className="bg-gray-400 text-white px-20 py-3 rounded hover:bg-gray-500 transition-colors font-semibold"
                >
                  Cerrar
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}