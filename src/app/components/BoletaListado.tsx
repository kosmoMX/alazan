import { useState } from 'react';
import { Search, Filter, FileText, Calendar, User, Eye, ChevronDown, ChevronUp, X, FileSpreadsheet } from 'lucide-react';

interface BoletaListadoProps {
  registros?: any[];
  onVerBoleta: (index: number) => void;
  onVolver: () => void;
}

export function BoletaListado({ 
  registros = [], 
  onVerBoleta,
  onVolver 
}: BoletaListadoProps) {
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstatus, setFiltroEstatus] = useState<string>('todos');
  const [filtroFecha, setFiltroFecha] = useState('');
  const [filtroComprador, setFiltroComprador] = useState('todos');
  const [filtroCalibre, setFiltroCalibre] = useState('todos');
  const [filtroFechaDesde, setFiltroFechaDesde] = useState('');
  const [filtroFechaHasta, setFiltroFechaHasta] = useState('');
  const [mostrarFiltros, setMostrarFiltros] = useState(true); // Mostrar filtros por defecto

  // Filtrar boletas según criterios
  const boletasFiltradas = registros.filter(boleta => {
    // Filtro de búsqueda (por número de boleta, productor, ticket)
    const cumpleBusqueda = busqueda === '' || 
      boleta.boleta?.toLowerCase().includes(busqueda.toLowerCase()) ||
      boleta.productor?.toLowerCase().includes(busqueda.toLowerCase()) ||
      boleta.ticket?.toLowerCase().includes(busqueda.toLowerCase());

    // Filtro de estatus
    const cumpleEstatus = filtroEstatus === 'todos' || 
      (boleta.status === 'sin_precio' && filtroEstatus === 'Sin Precio') ||
      (boleta.status === 'precio_autorizado' && filtroEstatus === 'Precio Autorizado') ||
      (boleta.status === 'precio_aceptado' && filtroEstatus === 'Precio Aceptado') ||
      (boleta.status === 'en_renegociacion' && filtroEstatus === 'En Renegociación');

    // Filtro de fecha
    const cumpleFecha = filtroFecha === '' || boleta.fechaHora?.startsWith(filtroFecha);

    // Filtro de comprador
    const cumpleComprador = filtroComprador === 'todos' || boleta.comprador?.toLowerCase().includes(filtroComprador.toLowerCase());

    // Filtro de calibre
    const cumpleCalibre = filtroCalibre === 'todos' || boleta.calibre === filtroCalibre;

    // Filtro de rango de fechas
    let cumpleRangoFechas = true;
    if (filtroFechaDesde || filtroFechaHasta) {
      const fechaBoleta = boleta.fechaHora?.split(' ')[0];
      if (filtroFechaDesde && fechaBoleta && fechaBoleta < filtroFechaDesde) {
        cumpleRangoFechas = false;
      }
      if (filtroFechaHasta && fechaBoleta && fechaBoleta > filtroFechaHasta) {
        cumpleRangoFechas = false;
      }
    }

    return cumpleBusqueda && cumpleEstatus && cumpleFecha && cumpleComprador && cumpleCalibre && cumpleRangoFechas;
  });

  // Obtener estatus únicos para el filtro
  const estatusUnicos = [
    'todos', 
    'Sin Precio', 
    'Precio Autorizado',
    'Precio Aceptado', 
    'En Renegociación'
  ];

  // Obtener calibres únicos para el filtro
  const calibresUnicos = ['todos', ...Array.from(new Set(registros.map(r => r.calibre).filter(c => c)))];

  // Obtener compradores únicos para el filtro
  const compradoresUnicos = ['todos', ...Array.from(new Set(registros.map(r => r.comprador).filter(c => c)))];

  // Función para obtener color según estatus
  const getEstatusColor = (status: string) => {
    switch (status) {
      case 'precio_aceptado':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'precio_autorizado':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'sin_precio':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'en_renegociacion':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  // Función para obtener icono según estatus
  const getEstatusIcon = (status: string) => {
    switch (status) {
      case 'precio_aceptado':
        return '✅';
      case 'precio_autorizado':
        return '👍';
      case 'sin_precio':
        return '⏳';
      case 'en_renegociacion':
        return '🔄';
      default:
        return '📋';
    }
  };

  // Función para obtener texto del estatus
  const getEstatusTexto = (status: string) => {
    switch (status) {
      case 'precio_aceptado':
        return 'Precio Aceptado';
      case 'precio_autorizado':
        return 'Precio Autorizado';
      case 'sin_precio':
        return 'Sin Precio';
      case 'en_renegociacion':
        return 'En Renegociación';
      default:
        return status;
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Encabezado */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={onVolver}
            className="text-gray-600 hover:text-gray-800"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M19 12H5M5 12L12 19M5 12L12 5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <div>
            <h2 className="text-2xl font-bold">Boleta - Recepción de Granos</h2>
            <p className="text-sm text-gray-600">
              {boletasFiltradas.length} {boletasFiltradas.length === 1 ? 'boleta encontrada' : 'boletas encontradas'}
            </p>
          </div>
        </div>
        
        <button
          onClick={() => setMostrarFiltros(!mostrarFiltros)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Filter className="w-4 h-4" />
          Filtros
          {mostrarFiltros ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Tarjetas de Resumen de Estatus - SIEMPRE VISIBLE */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        {/* Sin Precio (Pendiente Autorización) */}
        <div 
          className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-4 cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => {
            setFiltroEstatus('Sin Precio');
            setMostrarFiltros(true);
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-gray-600 font-semibold">Sin Precio</div>
            <div className="text-2xl">⏳</div>
          </div>
          <div className="text-3xl font-bold text-yellow-800">
            {registros.filter(r => r.status === 'sin_precio').length}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            Pendiente autorización
          </div>
        </div>

        {/* Precio Autorizado */}
        <div 
          className="bg-indigo-50 border-2 border-indigo-200 rounded-lg p-4 cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => {
            setFiltroEstatus('Precio Autorizado');
            setMostrarFiltros(true);
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-gray-600 font-semibold">Precio Autorizado</div>
            <div className="text-2xl">👍</div>
          </div>
          <div className="text-3xl font-bold text-indigo-800">
            {registros.filter(r => r.status === 'precio_autorizado').length}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            Esperando aceptación
          </div>
        </div>

        {/* Precio Aceptado */}
        <div 
          className="bg-green-50 border-2 border-green-200 rounded-lg p-4 cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => {
            setFiltroEstatus('Precio Aceptado');
            setMostrarFiltros(true);
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-gray-600 font-semibold">Precio Aceptado</div>
            <div className="text-2xl">✅</div>
          </div>
          <div className="text-3xl font-bold text-green-800">
            {registros.filter(r => r.status === 'precio_aceptado').length}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            Boletas finalizadas
          </div>
        </div>

        {/* En Renegociación */}
        <div 
          className="bg-orange-50 border-2 border-orange-200 rounded-lg p-4 cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => {
            setFiltroEstatus('En Renegociación');
            setMostrarFiltros(true);
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-gray-600 font-semibold">En Renegociación</div>
            <div className="text-2xl">🔄</div>
          </div>
          <div className="text-3xl font-bold text-orange-800">
            {registros.filter(r => r.status === 'en_renegociacion').length}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            Precio rechazado
          </div>
        </div>

        {/* Total de Boletas */}
        <div 
          className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => {
            setFiltroEstatus('todos');
            setMostrarFiltros(true);
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-gray-600 font-semibold">Total</div>
            <div className="text-2xl">📋</div>
          </div>
          <div className="text-3xl font-bold text-blue-800">
            {registros.length}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            Todas las boletas
          </div>
        </div>
      </div>

      {/* Panel de Filtros */}
      {mostrarFiltros && (
        <div className="bg-white border-2 border-gray-300 rounded-lg p-5 mb-6">
          {/* Fila 1 de filtros */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            {/* Búsqueda */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Buscar
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="No. Boleta, Productor, Ticket..."
                  className="w-full pl-10 pr-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                />
                {busqueda && (
                  <button
                    onClick={() => setBusqueda('')}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Filtro por Estatus */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Estatus
              </label>
              <select
                value={filtroEstatus}
                onChange={(e) => setFiltroEstatus(e.target.value)}
                className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              >
                {estatusUnicos.map(estatus => (
                  <option key={estatus} value={estatus}>
                    {estatus === 'todos' ? 'Todos los estatus' : estatus}
                  </option>
                ))}
              </select>
            </div>

            {/* Filtro por Comprador */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Comprador
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <select
                  value={filtroComprador}
                  onChange={(e) => setFiltroComprador(e.target.value)}
                  className="w-full pl-10 px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                >
                  {compradoresUnicos.map(comprador => (
                    <option key={comprador} value={comprador}>
                      {comprador === 'todos' ? 'Todos los compradores' : comprador}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Filtro por Calibre */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Calibre
              </label>
              <select
                value={filtroCalibre}
                onChange={(e) => setFiltroCalibre(e.target.value)}
                className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              >
                {calibresUnicos.map(calibre => (
                  <option key={calibre} value={calibre}>
                    {calibre === 'todos' ? 'Todos los calibres' : calibre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Fila 2 de filtros */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Filtro por Fecha Específica */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Fecha Específica
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="date"
                  value={filtroFecha}
                  onChange={(e) => setFiltroFecha(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Filtro Fecha Desde */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Fecha Desde
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="date"
                  value={filtroFechaDesde}
                  onChange={(e) => setFiltroFechaDesde(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Filtro Fecha Hasta */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Fecha Hasta
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="date"
                  value={filtroFechaHasta}
                  onChange={(e) => setFiltroFechaHasta(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Botón Exportar Excel */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Exportar
              </label>
              <button 
                onClick={() => alert('Exportando a Excel...\n\nFormato incluirá:\n- Todos los campos de las boletas\n- Filtros aplicados\n- Fecha de generación')}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4" />
                Exportar Excel
              </button>
            </div>
          </div>

          {/* Botón limpiar filtros */}
          {(busqueda || filtroEstatus !== 'todos' || filtroFecha || filtroComprador !== 'todos' || filtroCalibre !== 'todos' || filtroFechaDesde || filtroFechaHasta) && (
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => {
                  setBusqueda('');
                  setFiltroEstatus('todos');
                  setFiltroFecha('');
                  setFiltroComprador('todos');
                  setFiltroCalibre('todos');
                  setFiltroFechaDesde('');
                  setFiltroFechaHasta('');
                }}
                className="text-sm text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1"
              >
                <X className="w-4 h-4" />
                Limpiar todos los filtros
              </button>
            </div>
          )}
        </div>
      )}

      {/* Grid de Tarjetas */}
      {boletasFiltradas.length === 0 ? (
        <div className="bg-white rounded-lg border-2 border-gray-300 overflow-hidden">
          {/* Tabla Vacía con estructura */}
          <table className="w-full">
            <thead>
              <tr className="bg-gray-100 border-b-2 border-gray-300">
                <th className="px-4 py-3 text-left text-sm font-bold">No. Ticket</th>
                <th className="px-4 py-3 text-left text-sm font-bold">No. Boleta</th>
                <th className="px-4 py-3 text-left text-sm font-bold">Fecha</th>
                <th className="px-4 py-3 text-left text-sm font-bold">Productor</th>
                <th className="px-4 py-3 text-left text-sm font-bold">Origen</th>
                <th className="px-4 py-3 text-left text-sm font-bold">Calibre</th>
                <th className="px-4 py-3 text-left text-sm font-bold">Peso Bruto</th>
                <th className="px-4 py-3 text-left text-sm font-bold">Precio/kg</th>
                <th className="px-4 py-3 text-left text-sm font-bold">Estatus</th>
                <th className="px-4 py-3 text-left text-sm font-bold">Acción</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={10} className="px-4 py-12 text-center">
                  <div className="flex flex-col items-center gap-4">
                    <FileText className="w-16 h-16 text-gray-400" />
                    <p className="text-xl text-gray-700 font-semibold">
                      {registros.length === 0 
                        ? 'No hay boletas disponibles'
                        : 'No se encontraron boletas con los filtros seleccionados'
                      }
                    </p>
                    <p className="text-gray-500">
                      {registros.length === 0 
                        ? 'Las boletas aparecerán aquí cuando completes el flujo de \"Precio\"'
                        : 'Intenta modificar los criterios de búsqueda'
                      }
                    </p>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white rounded-lg border-2 border-gray-300 overflow-hidden">
          {/* Tabla con datos */}
          <table className="w-full">
            <thead>
              <tr className="bg-gray-100 border-b-2 border-gray-300">
                <th className="px-4 py-3 text-left text-sm font-bold">No. Ticket</th>
                <th className="px-4 py-3 text-left text-sm font-bold">No. Boleta</th>
                <th className="px-4 py-3 text-left text-sm font-bold">Fecha</th>
                <th className="px-4 py-3 text-left text-sm font-bold">Productor</th>
                <th className="px-4 py-3 text-left text-sm font-bold">Origen</th>
                <th className="px-4 py-3 text-left text-sm font-bold">Calibre</th>
                <th className="px-4 py-3 text-left text-sm font-bold">Peso Bruto</th>
                <th className="px-4 py-3 text-left text-sm font-bold">Precio/kg</th>
                <th className="px-4 py-3 text-left text-sm font-bold">Estatus</th>
                <th className="px-4 py-3 text-left text-sm font-bold">Acción</th>
              </tr>
            </thead>
            <tbody>
              {boletasFiltradas.map((boleta, index) => (
                <tr key={boleta.id || index} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">{boleta.ticket}</td>
                  <td className="px-4 py-3 text-sm font-semibold">{boleta.boleta}</td>
                  <td className="px-4 py-3 text-sm">{boleta.fechaHora?.split(' ')[0] || '-'}</td>
                  <td className="px-4 py-3 text-sm">{boleta.productor}</td>
                  <td className="px-4 py-3 text-sm">{boleta.origen || 'N/A'}</td>
                  <td className="px-4 py-3 text-sm font-mono">{boleta.calibre || 'N/A'}</td>
                  <td className="px-4 py-3 text-sm">{boleta.pesoBruto || 'N/A'}</td>
                  <td className="px-4 py-3 text-sm font-bold text-green-700">
                    {(boleta.status === 'precio_autorizado' || boleta.status === 'precio_aceptado') && boleta.precioPorKilo 
                      ? boleta.precioPorKilo 
                      : '-'
                    }
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${getEstatusColor(boleta.status)}`}>
                      {getEstatusIcon(boleta.status)} {getEstatusTexto(boleta.status)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <button
                      onClick={() => onVerBoleta(index)}
                      className="text-blue-600 hover:text-blue-800 font-semibold hover:underline flex items-center gap-1"
                    >
                      <Eye className="w-4 h-4" />
                      Ver
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}