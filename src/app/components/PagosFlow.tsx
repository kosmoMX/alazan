import { useState, useEffect } from 'react';
import { ArrowLeft, FileSpreadsheet, Eye, CheckCircle, Clock, AlertCircle, X } from 'lucide-react';

interface PagosProductoresFlowProps {
  onBack?: () => void;
  ticketsPendientes?: string[];
  sedeActual?: string;
  topeDiario?: number;
}

interface PagoRecord {
  id: number;
  ticket: string;
  fecha: string;
  fechaSolicitud: string;
  rfc: string;
  productor: string;
  toneladas: number;
  netoAPagar: number;
  precio: number;
  importe: number;
  aPagar: number;
  statusPago: 'SOLICITAR' | 'PAGO SOLICITADO' | 'AUTORIZADO' | 'PAGADO';
  fechaAutorizacion?: string;
  fechaPago?: string;
  folioPago?: string;
  banco: string;
  metodoPago?: string;
  clabe?: string;
}

export function PagosProductoresFlow({ 
  onBack = () => {}, 
  ticketsPendientes = [], 
  sedeActual = 'Navojoa',
  topeDiario = 5000000 
}: PagosProductoresFlowProps = {}) {
  const [selectedRecords, setSelectedRecords] = useState<number[]>([]);
  const [showDetallePago, setShowDetallePago] = useState(false);
  const [pagoSeleccionado, setPagoSeleccionado] = useState<PagoRecord | null>(null);
  const [detallePagoForm, setDetallePagoForm] = useState({
    fechaPago: '',
    importePago: '',
    formaPago: '',
    banco: '',
    cuenta: '',
    metodoPago: '',
    clabe: '',
    fechaSolicitud: ''
  });
  const [filtros, setFiltros] = useState({
    ticket: '',
    productor: '',
    rfc: '',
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

  // Datos de ejemplo - estos vendrían de facturas con status "LISTO PARA SOLICITAR PAGO"
  const pagos: PagoRecord[] = [
    {
      id: 1,
      ticket: '4162',
      fecha: '06/01/2026',
      fechaSolicitud: '07/01/2026',
      rfc: 'GOMM298392',
      productor: 'Mariano Gómez',
      toneladas: 3.195,
      netoAPagar: 3195,
      precio: 20,
      importe: 63900,
      aPagar: 63059.58,
      statusPago: 'PAGADO',
      fechaAutorizacion: '08/01/2026',
      fechaPago: '09/01/2026',
      folioPago: 'FP-2026-001234',
      banco: 'BBVA Bancomer'
    },
    {
      id: 2,
      ticket: '4165',
      fecha: '06/01/2026',
      fechaSolicitud: '07/01/2026',
      rfc: 'GOMM298392',
      productor: 'Mariano Gómez',
      toneladas: 5,
      netoAPagar: 4950,
      precio: 20,
      importe: 99000,
      aPagar: 97746.05,
      statusPago: 'PAGADO',
      fechaAutorizacion: '08/01/2026',
      fechaPago: '09/01/2026',
      folioPago: 'FP-2026-001235',
      banco: 'BBVA Bancomer'
    },
    {
      id: 3,
      ticket: '4168',
      fecha: '06/01/2026',
      fechaSolicitud: '07/01/2026',
      rfc: 'GOMM298392',
      productor: 'Mariano Gómez',
      toneladas: 2.5,
      netoAPagar: 2475,
      precio: 20,
      importe: 49500,
      aPagar: 48873.03,
      statusPago: 'AUTORIZADO',
      fechaAutorizacion: '08/01/2026',
      banco: 'BBVA Bancomer'
    },
    {
      id: 4,
      ticket: '4164',
      fecha: '04/01/2026',
      fechaSolicitud: '06/01/2026',
      rfc: 'LAAA9283920',
      productor: 'Agustín Lara',
      toneladas: 10,
      netoAPagar: 8607,
      precio: 20,
      importe: 172140,
      aPagar: 169959.67,
      statusPago: 'PAGO SOLICITADO',
      banco: 'Banorte'
    },
    {
      id: 5,
      ticket: '4174',
      fecha: '06/01/2026',
      fechaSolicitud: '07/01/2026',
      rfc: 'AGR140525KP8',
      productor: 'Agrícola San José S.P.R. de R.L.',
      toneladas: 15,
      netoAPagar: 14550,
      precio: 20.50,
      importe: 298275,
      aPagar: 294431.63,
      statusPago: 'SOLICITAR',
      banco: 'HSBC'
    },
    {
      id: 6,
      ticket: '4158',
      fecha: '03/01/2026',
      fechaSolicitud: '05/01/2026',
      rfc: 'ROME850615',
      productor: 'Eduardo Romero Méndez',
      toneladas: 8,
      netoAPagar: 7720,
      precio: 19.50,
      importe: 150540,
      aPagar: 148533.30,
      statusPago: 'PAGADO',
      fechaAutorizacion: '06/01/2026',
      fechaPago: '08/01/2026',
      folioPago: 'FP-2026-001220',
      banco: 'Santander'
    },
    {
      id: 7,
      ticket: '4159',
      fecha: '03/01/2026',
      fechaSolicitud: '05/01/2026',
      rfc: 'VALE920820',
      productor: 'Laura Valenzuela',
      toneladas: 4.5,
      netoAPagar: 4342,
      precio: 19.25,
      importe: 83583.50,
      aPagar: 82535.16,
      statusPago: 'AUTORIZADO',
      fechaAutorizacion: '07/01/2026',
      banco: 'BBVA Bancomer'
    },
    {
      id: 8,
      ticket: '4160',
      fecha: '04/01/2026',
      fechaSolicitud: '06/01/2026',
      rfc: 'CAMA901125',
      productor: 'Manuel Camacho',
      toneladas: 6,
      netoAPagar: 5790,
      precio: 18.75,
      importe: 108562.50,
      aPagar: 107175.28,
      statusPago: 'PAGO SOLICITADO',
      banco: 'Banorte'
    }
  ];

  // Función para obtener el estilo del status de pago
  const obtenerStatusPago = (statusPago: string) => {
    switch (statusPago) {
      case 'SOLICITAR':
        return { texto: 'SOLICITAR', clase: 'text-red-600 font-semibold', icon: AlertCircle };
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
    if (filtros.statusPago && pago.statusPago !== filtros.statusPago) {
      return false;
    }
    if (filtros.hoy && pago.fecha !== '07/01/2026') {
      return false;
    }
    return true;
  });

  // Fecha actual para cálculos
  const fechaHoy = '07/01/2026'; // En producción sería new Date().toLocaleDateString()

  // Calcular métricas de status
  const totalPendientes = pagosFiltrados.filter(p => p.statusPago === 'SOLICITAR').length;
  const totalEnviados = pagosFiltrados.filter(p => p.statusPago === 'PAGO SOLICITADO').length;
  const totalAutorizados = pagosFiltrados.filter(p => p.statusPago === 'AUTORIZADO' && p.fechaAutorizacion === fechaHoy).length;
  const totalPagados = pagosFiltrados.filter(p => p.statusPago === 'PAGADO' && p.fechaPago === fechaHoy).length;

  // Calcular totales monetarios
  const totalAPagar = pagosFiltrados.reduce((sum, pago) => sum + pago.aPagar, 0);
  const totalPendientesPago = pagosFiltrados
    .filter(p => p.statusPago === 'SOLICITAR')
    .reduce((sum, pago) => sum + pago.aPagar, 0);
  const totalEnviadosPago = pagosFiltrados
    .filter(p => p.statusPago === 'PAGO SOLICITADO')
    .reduce((sum, pago) => sum + pago.aPagar, 0);
  const totalAutorizadosPago = pagosFiltrados
    .filter(p => p.statusPago === 'AUTORIZADO' && p.fechaAutorizacion === fechaHoy)
    .reduce((sum, pago) => sum + pago.aPagar, 0);
  const totalPagadosPago = pagosFiltrados
    .filter(p => p.statusPago === 'PAGADO' && p.fechaPago === fechaHoy)
    .reduce((sum, pago) => sum + pago.aPagar, 0);

  // Calcular monto solicitado hoy (pagos con status PAGO SOLICITADO de hoy)
  const montoSolicitadoHoy = pagos
    .filter(p => p.statusPago === 'PAGO SOLICITADO' && p.fechaSolicitud === fechaHoy)
    .reduce((sum, pago) => sum + pago.aPagar, 0);
  
  const montoDisponible = topeDiario - montoSolicitadoHoy;
  const porcentajeUtilizado = (montoSolicitadoHoy / topeDiario) * 100;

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

  const handleEnviarACorporativo = () => {
    if (selectedRecords.length === 0) {
      alert('Por favor seleccione al menos un pago');
      return;
    }
    
    const pendientes = pagosFiltrados.filter(p => 
      selectedRecords.includes(p.id) && p.statusPago === 'SOLICITAR'
    );
    
    if (pendientes.length === 0) {
      alert('Los pagos seleccionados ya fueron enviados');
      return;
    }
    
    // Calcular el monto total de los pagos seleccionados
    const montoSeleccionado = pendientes.reduce((sum, pago) => sum + pago.aPagar, 0);
    
    // Validar que no se exceda el tope diario
    const nuevoMontoSolicitado = montoSolicitadoHoy + montoSeleccionado;
    
    if (nuevoMontoSolicitado > topeDiario) {
      const excedente = nuevoMontoSolicitado - topeDiario;
      alert(
        `⚠️ ERROR: TOPE DIARIO EXCEDIDO\n\n` +
        `Monto seleccionado: $${montoSeleccionado.toLocaleString('en-US', { minimumFractionDigits: 2 })}\n` +
        `Ya solicitado hoy: $${montoSolicitadoHoy.toLocaleString('en-US', { minimumFractionDigits: 2 })}\n` +
        `Total: $${nuevoMontoSolicitado.toLocaleString('en-US', { minimumFractionDigits: 2 })}\n\n` +
        `Tope diario: $${topeDiario.toLocaleString('en-US', { minimumFractionDigits: 2 })}\n` +
        `Excedente: $${excedente.toLocaleString('en-US', { minimumFractionDigits: 2 })}\n\n` +
        `Por favor, reduce la selección o espera hasta mañana.`
      );
      return;
    }
    
    // Advertencia si se está cerca del límite
    const porcentajeNuevo = (nuevoMontoSolicitado / topeDiario) * 100;
    if (porcentajeNuevo >= 90) {
      const confirmar = confirm(
        `⚠️ ADVERTENCIA: Utilizarás el ${porcentajeNuevo.toFixed(1)}% del tope diario\n\n` +
        `Monto a solicitar: $${montoSeleccionado.toLocaleString('en-US', { minimumFractionDigits: 2 })}\n` +
        `Total solicitado hoy: $${nuevoMontoSolicitado.toLocaleString('en-US', { minimumFractionDigits: 2 })}\n` +
        `Tope diario: $${topeDiario.toLocaleString('en-US', { minimumFractionDigits: 2 })}\n\n` +
        `¿Deseas continuar?`
      );
      
      if (!confirmar) {
        return;
      }
    }
    
    alert(
      `✅ Solicitud enviada a Corporativo\n\n` +
      `Pagos enviados: ${pendientes.length}\n` +
      `Monto: $${montoSeleccionado.toLocaleString('en-US', { minimumFractionDigits: 2 })}\n\n` +
      `Los pagos quedarán en estado "PAGO SOLICITADO" esperando autorización.`
    );
    setSelectedRecords([]);
  };

  // Verificar si todos los seleccionados tienen status SOLICITAR
  const todosSeleccionadosSonSolicitar = selectedRecords.length > 0 && 
    selectedRecords.every(id => {
      const pago = pagosFiltrados.find(p => p.id === id);
      return pago?.statusPago === 'SOLICITAR';
    });

  const handleVerDetallePago = (pago: PagoRecord) => {
    setPagoSeleccionado(pago);
    setShowDetallePago(true);
  };

  const handleCerrarDetallePago = () => {
    setShowDetallePago(false);
    setPagoSeleccionado(null);
    setDetallePagoForm({
      fechaPago: '',
      importePago: '',
      formaPago: '',
      banco: '',
      cuenta: '',
      metodoPago: '',
      clabe: '',
      fechaSolicitud: ''
    });
  };

  const handleGuardarDetallePago = () => {
    if (!pagoSeleccionado) return;

    const pagoActualizado = {
      ...pagoSeleccionado,
      fechaPago: detallePagoForm.fechaPago,
      folioPago: 'FP-2026-001236', // Generar un folio único
      statusPago: 'PAGADO'
    };

    // Actualizar el pago en la lista
    const nuevosPagos = pagos.map(pago => 
      pago.id === pagoActualizado.id ? pagoActualizado : pago
    );

    // Actualizar el estado de pagos
    pagos.length = 0;
    pagos.push(...nuevosPagos);

    // Cerrar el detalle de pago
    handleCerrarDetallePago();

    alert('Pago guardado exitosamente');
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
          <h1 className="text-2xl text-gray-700">Pagos</h1>
        </div>

        <h2 className="text-xl text-gray-600 mb-3">Control de Pagos a Productores - Sede: {sedeActual}</h2>

        {/* Tope Diario - Compacto */}
        <div className="bg-white rounded-lg border-2 border-purple-300 p-3 mb-3">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-purple-700">Tope Diario de Solicitudes</h3>
            <div className="text-xs">
              <div className="text-center">
                <div className="text-gray-600">Disponible</div>
                <div className={`font-bold text-base ${montoDisponible > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ${montoDisponible.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
            </div>
          </div>
          
          {/* Barra de progreso compacta */}
          <div className="flex items-center gap-3">
            <div className="flex-1 bg-gray-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all ${
                  porcentajeUtilizado >= 100 ? 'bg-red-600' :
                  porcentajeUtilizado >= 90 ? 'bg-red-500' :
                  porcentajeUtilizado >= 70 ? 'bg-orange-500' :
                  'bg-green-500'
                }`}
                style={{ width: `${Math.min(porcentajeUtilizado, 100)}%` }}
              ></div>
            </div>
            <span className="text-xs font-semibold w-10 text-right">
              {porcentajeUtilizado.toFixed(0)}%
            </span>
            {porcentajeUtilizado >= 100 ? (
              <span className="text-[10px] bg-red-100 text-red-700 px-2 py-1 rounded font-semibold">🚫 TOPE</span>
            ) : porcentajeUtilizado >= 90 ? (
              <span className="text-[10px] bg-orange-100 text-orange-700 px-2 py-1 rounded font-semibold">⚠️ Límite</span>
            ) : (
              <span className="text-[10px] bg-green-100 text-green-700 px-2 py-1 rounded font-semibold">✓ OK</span>
            )}
          </div>
        </div>

        {/* Resumen Ejecutivo - 4 fichas combinadas (Cantidad + Monto) */}
        <div className="grid grid-cols-4 gap-4 mb-3">
          <div className="bg-red-50 border border-red-200 rounded-lg p-2">
            <div className="flex items-center gap-2 mb-1">
              <AlertCircle size={16} className="text-red-600" />
              <div className="text-xs font-semibold text-gray-700">Solicitar</div>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[9px] text-gray-600">Cantidad</div>
                <div className="text-xl font-bold text-red-800">{totalPendientes}</div>
              </div>
              <div className="text-right">
                <div className="text-[9px] text-gray-600">Monto</div>
                <div className="text-base font-bold text-red-600">
                  ${totalPendientesPago.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-2">
            <div className="flex items-center gap-2 mb-1">
              <Clock size={16} className="text-orange-600" />
              <div className="text-xs font-semibold text-gray-700">Pago Solicitado</div>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[9px] text-gray-600">Cantidad</div>
                <div className="text-xl font-bold text-orange-800">{totalEnviados}</div>
              </div>
              <div className="text-right">
                <div className="text-[9px] text-gray-600">Monto</div>
                <div className="text-base font-bold text-orange-600">
                  ${totalEnviadosPago.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-2">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle size={16} className="text-blue-600" />
              <div className="text-xs font-semibold text-gray-700">Autorizado</div>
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
              <div className="text-xs font-semibold text-gray-700">Pagado</div>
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
                placeholder="Captura Fecha"
                value={filtros.fecha}
                onChange={(e) => setFiltros({ ...filtros, fecha: e.target.value })}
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
                <option value="SOLICITAR">SOLICITAR</option>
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
              <span className="text-sm text-gray-600">TOTAL A PAGAR: </span>
              <span className="font-medium text-lg">
                ${totalAPagar.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Botón Enviar a Corporativo */}
          <div className="mb-4 flex justify-between items-center">
            {todosSeleccionadosSonSolicitar && (
              <button 
                onClick={handleEnviarACorporativo}
                className="bg-purple-600 text-white px-6 py-2 rounded hover:bg-purple-700 transition-colors flex items-center gap-2 font-semibold"
              >
                ENVIAR A CORPORATIVO ({selectedRecords.length})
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
                  <th className="px-4 py-3 text-left">Fecha Entrega</th>
                  <th className="px-4 py-3 text-left">Fecha Solicitud</th>
                  <th className="px-4 py-3 text-left">RFC</th>
                  <th className="px-4 py-3 text-left">Productor</th>
                  <th className="px-4 py-3 text-left">Banco</th>
                  <th className="px-4 py-3 text-left">Toneladas</th>
                  <th className="px-4 py-3 text-left">A Pagar</th>
                  <th className="px-4 py-3 text-left">Status Pago</th>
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
                      <td className="px-4 py-3">{pago.fecha}</td>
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
            className="bg-white rounded-lg p-8 w-[600px] max-h-[90vh] overflow-y-auto relative"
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

            <h2 className="text-2xl text-gray-700 mb-6">Detalle de Pago</h2>
            
            {/* No. Ticket */}
            <div className="bg-white border-2 border-gray-300 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-gray-700">No. Ticket</label>
                <input
                  type="text"
                  value={pagoSeleccionado.ticket}
                  disabled
                  className="w-64 border border-gray-400 rounded px-3 py-2 bg-gray-100 text-gray-600"
                />
              </div>
            </div>

            {/* Nombre Productor */}
            <div className="bg-white border-2 border-gray-300 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-gray-700">Nombre Productor</label>
                <input
                  type="text"
                  value={pagoSeleccionado.productor}
                  disabled
                  className="w-64 border border-gray-400 rounded px-3 py-2 bg-gray-200 text-gray-600"
                />
              </div>
            </div>

            {/* Sección de Detalles - Condicional según status */}
            {pagoSeleccionado.statusPago === 'SOLICITAR' ? (
              // Vista para SOLICITAR - Captura de datos bancarios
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

                {/* Fecha de Solicitud */}
                <div className="flex items-center justify-between mb-6">
                  <label className="font-semibold text-gray-700">Fecha de Solicitud</label>
                  <input
                    type="date"
                    value={detallePagoForm.fechaSolicitud || pagoSeleccionado.fechaSolicitud}
                    onChange={(e) => setDetallePagoForm({ ...detallePagoForm, fechaSolicitud: e.target.value })}
                    className="w-64 border border-gray-400 rounded px-3 py-2 bg-white"
                  />
                </div>

                {/* Banco */}
                <div className="flex items-center justify-between mb-6">
                  <label className="font-semibold text-gray-700">Banco</label>
                  <select
                    value={detallePagoForm.banco || pagoSeleccionado.banco}
                    onChange={(e) => setDetallePagoForm({ ...detallePagoForm, banco: e.target.value })}
                    className="w-64 border border-gray-400 rounded px-3 py-2 bg-white"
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

                {/* Método de Pago */}
                <div className="flex items-center justify-between mb-6">
                  <label className="font-semibold text-gray-700">Método de Pago</label>
                  <select
                    value={detallePagoForm.metodoPago || pagoSeleccionado.metodoPago || ''}
                    onChange={(e) => setDetallePagoForm({ ...detallePagoForm, metodoPago: e.target.value })}
                    className="w-64 border border-gray-400 rounded px-3 py-2 bg-white"
                  >
                    <option value="">Seleccionar</option>
                    <option value="Transferencia">Transferencia</option>
                    <option value="Cheque">Cheque</option>
                    <option value="Efectivo">Efectivo</option>
                  </select>
                </div>

                {/* CLABE */}
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-gray-700">CLABE</label>
                  <input
                    type="text"
                    placeholder="Ingresa CLABE (18 dígitos)"
                    value={detallePagoForm.clabe || pagoSeleccionado.clabe || ''}
                    onChange={(e) => setDetallePagoForm({ ...detallePagoForm, clabe: e.target.value })}
                    maxLength={18}
                    className="w-64 border border-gray-400 rounded px-3 py-2 bg-white"
                  />
                </div>

                <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-700 text-center">
                    📝 Captura los datos bancarios antes de enviar a Corporativo
                  </p>
                </div>
              </div>
            ) : pagoSeleccionado.statusPago === 'PAGO SOLICITADO' ? (
              // Vista para PAGO SOLICITADO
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

                {/* Fecha de Solicitud */}
                <div className="flex items-center justify-between mb-6">
                  <label className="font-semibold text-gray-700">Fecha de Solicitud</label>
                  <input
                    type="text"
                    value={pagoSeleccionado.fechaSolicitud}
                    disabled
                    className="w-64 border border-gray-400 rounded px-3 py-2 bg-gray-200 text-gray-600"
                  />
                </div>

                {/* Banco */}
                <div className="flex items-center justify-between mb-6">
                  <label className="font-semibold text-gray-700">Banco</label>
                  <input
                    type="text"
                    value={pagoSeleccionado.banco}
                    disabled
                    className="w-64 border border-gray-400 rounded px-3 py-2 bg-gray-200 text-gray-600"
                  />
                </div>

                {/* Método de Pago */}
                <div className="flex items-center justify-between mb-6">
                  <label className="font-semibold text-gray-700">Método de Pago</label>
                  <input
                    type="text"
                    value={pagoSeleccionado.metodoPago || '-'}
                    disabled
                    className="w-64 border border-gray-400 rounded px-3 py-2 bg-gray-200 text-gray-600"
                  />
                </div>

                {/* CLABE */}
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-gray-700">CLABE</label>
                  <input
                    type="text"
                    value={pagoSeleccionado.clabe || '-'}
                    disabled
                    className="w-64 border border-gray-400 rounded px-3 py-2 bg-gray-200 text-gray-600"
                  />
                </div>

                <div className="mt-6 p-4 bg-orange-50 border border-orange-200 rounded-lg">
                  <p className="text-sm text-orange-700 text-center">
                    ⏳ Este pago está esperando autorización de Corporativo
                  </p>
                </div>
              </div>
            ) : (
              // Vista para AUTORIZADO y PAGADO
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
                {pagoSeleccionado.fechaAutorizacion && (
                  <div className="flex items-center justify-between mb-6">
                    <label className="font-semibold text-gray-700">Fecha de Autorización</label>
                    <input
                      type="text"
                      value={pagoSeleccionado.fechaAutorizacion}
                      disabled
                      className="w-64 border border-gray-400 rounded px-3 py-2 bg-gray-200 text-gray-600"
                    />
                  </div>
                )}

                {/* Fecha de Pago */}
                <div className="flex items-center justify-between mb-6">
                  <label className="font-semibold text-gray-700">Fecha de Pago</label>
                  <input
                    type="date"
                    value={detallePagoForm.fechaPago || pagoSeleccionado.fechaPago || ''}
                    onChange={(e) => setDetallePagoForm({ ...detallePagoForm, fechaPago: e.target.value })}
                    disabled={pagoSeleccionado.statusPago === 'PAGADO'}
                    className={`w-64 border border-gray-400 rounded px-3 py-2 ${
                      pagoSeleccionado.statusPago === 'PAGADO' ? 'bg-gray-200 text-gray-500' : 'bg-white'
                    }`}
                  />
                </div>

                {/* Importe de Pago */}
                <div className="flex items-center justify-between mb-6">
                  <label className="font-semibold text-gray-700">Importe de Pago</label>
                  <input
                    type="text"
                    value={detallePagoForm.importePago || `$${pagoSeleccionado.aPagar.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
                    onChange={(e) => setDetallePagoForm({ ...detallePagoForm, importePago: e.target.value })}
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
                    <option value="Efectivo">Efectivo</option>
                  </select>
                </div>

                {/* Banco */}
                <div className="flex items-center justify-between mb-6">
                  <label className="font-semibold text-gray-700">Banco</label>
                  <select
                    value={detallePagoForm.banco || pagoSeleccionado.banco}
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
                {pagoSeleccionado.folioPago && (
                  <div className="flex items-center justify-between">
                    <label className="font-semibold text-gray-700">Folio de Pago</label>
                    <input
                      type="text"
                      value={pagoSeleccionado.folioPago}
                      disabled
                      className="w-64 border border-gray-400 rounded px-3 py-2 bg-gray-200 text-gray-600"
                    />
                  </div>
                )}

                {pagoSeleccionado.statusPago === 'AUTORIZADO' && (
                  <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-700 text-center">
                      ✅ Este pago está autorizado. Captura los datos de ejecución del pago.
                    </p>
                  </div>
                )}

                {pagoSeleccionado.statusPago === 'PAGADO' && (
                  <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-700 text-center">
                      ✅ Este pago ya fue ejecutado exitosamente.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Botones */}
            <div className="flex justify-center">
              {pagoSeleccionado.statusPago === 'AUTORIZADO' ? (
                <button
                  onClick={handleGuardarDetallePago}
                  className="bg-orange-500 text-white px-20 py-3 rounded hover:bg-orange-600 transition-colors font-semibold"
                >
                  Ejecutar Pago
                </button>
              ) : (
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