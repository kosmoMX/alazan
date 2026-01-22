import { useState } from 'react';
import { Search, Filter, FileSpreadsheet, Calendar, ChevronDown, ChevronUp, DollarSign, Clock, CheckCircle, AlertCircle } from 'lucide-react';

interface BoletaPrecio {
  noBoleta: string;
  fecha: string;
  comprador: string;
  tonsAprox: number;
  descuento: number;
  precioSugerido: number;
  precioSugeridoCodigo: string;
  estatus: string;
  ticket: string;
  productor?: string;
  telefono?: string;
  origen?: string;
  calibre?: string;
  tiempoRegistro?: Date;
  esDeAnalisis?: boolean;
}

interface PrecioScreenProps {
  boletasPrecios: BoletaPrecio[];
  onSeleccionarBoleta: (boleta: BoletaPrecio) => void;
  tickTiempo: number;
  tiempoAutorizacionAutomatica: number;
}

export function PrecioScreen({ 
  boletasPrecios, 
  onSeleccionarBoleta,
  tickTiempo,
  tiempoAutorizacionAutomatica
}: PrecioScreenProps) {
  const [precioTab, setPrecioTab] = useState<'autorizar' | 'renegociar'>('autorizar');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [filtroComprador, setFiltroComprador] = useState('');
  const [filtroOrigen, setFiltroOrigen] = useState('');
  const [mostrarFiltros, setMostrarFiltros] = useState(true); // Estado para mostrar/ocultar filtros

  // Filtrar boletas según el tab activo
  const boletasFiltradas = boletasPrecios
    .filter(boleta => 
      precioTab === 'autorizar' 
        ? boleta.estatus === 'Pendiente por Autorizar'
        : boleta.estatus === 'Pendiente por Negociar'
    )
    .filter(boleta => {
      // Aplicar filtros adicionales
      if (busqueda && !boleta.noBoleta?.includes(busqueda) && !boleta.productor?.toLowerCase().includes(busqueda.toLowerCase())) {
        return false;
      }
      if (filtroComprador && boleta.comprador !== filtroComprador) {
        return false;
      }
      if (filtroOrigen && boleta.origen !== filtroOrigen) {
        return false;
      }
      // Agregar más filtros si es necesario (fechas, etc.)
      return true;
    });

  const calcularTiempoEspera = (boleta: BoletaPrecio) => {
    if (!boleta.tiempoRegistro) return 0;
    const ahora = new Date().getTime();
    const registro = new Date(boleta.tiempoRegistro).getTime();
    return Math.floor((ahora - registro) / 60000); // Minutos
  };

  // Calcular estadísticas para las tarjetas
  const totalBoletas = boletasFiltradas.length;
  const totalToneladas = boletasFiltradas.reduce((sum, b) => sum + (b.tonsAprox || 0), 0);
  const precioPromedio = boletasFiltradas.length > 0
    ? boletasFiltradas.reduce((sum, b) => sum + (b.precioSugerido || 0), 0) / boletasFiltradas.length
    : 0;
  
  // Boletas críticas (más del 75% del tiempo de autorización)
  const boletasCriticas = precioTab === 'autorizar' 
    ? boletasFiltradas.filter(b => {
        const tiempoEspera = calcularTiempoEspera(b);
        return tiempoEspera >= tiempoAutorizacionAutomatica * 0.75;
      }).length
    : 0;

  const formatearTiempoEspera = (minutos: number) => {
    if (minutos === 0) return 'Recién registrado';
    if (minutos < 60) return `${minutos} min`;
    const horas = Math.floor(minutos / 60);
    const mins = minutos % 60;
    return `${horas}h ${mins}m`;
  };

  const obtenerColorTiempo = (minutos: number) => {
    if (minutos >= tiempoAutorizacionAutomatica) return 'text-red-600 font-semibold';
    if (minutos >= tiempoAutorizacionAutomatica * 0.75) return 'text-orange-500';
    return 'text-green-600';
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header con botón de filtros */}
      <div className="px-6 py-4 border-b flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">GESTIÓN DE PRECIOS</h1>
          <p className="text-gray-600 mt-1">
            {precioTab === 'autorizar' 
              ? 'Autoriza precios de boletas pendientes' 
              : 'Renegociación de precios con productores'}
          </p>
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

      {/* Tarjetas de Estadísticas - ARRIBA DE LOS TABS */}
      <div className="px-6 mt-6 mb-4">
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">Total Boletas</div>
            <div className="text-2xl text-blue-800">
              {totalBoletas}
            </div>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">Precio Promedio</div>
            <div className="text-2xl text-green-800">
              ${precioPromedio.toFixed(2)}
            </div>
          </div>
          {precioTab === 'autorizar' && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-1">Boletas Críticas</div>
              <div className="text-2xl text-yellow-800">
                {boletasCriticas}
              </div>
            </div>
          )}
          {precioTab === 'renegociar' && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-1">En Renegociación</div>
              <div className="text-2xl text-orange-800">
                {totalBoletas}
              </div>
            </div>
          )}
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">Total Toneladas</div>
            <div className="text-2xl text-purple-800">
              {totalToneladas.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-6 mb-4">
        <div className="flex gap-2 border-b border-gray-300">
          <button
            onClick={() => setPrecioTab('autorizar')}
            className={`px-6 py-3 transition-colors ${
              precioTab === 'autorizar'
                ? 'border-b-2 border-orange-500 text-orange-500 font-semibold'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Autorizar Precio
            {boletasPrecios.filter(b => b.estatus === 'Pendiente por Autorizar').length > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-orange-100 text-orange-700 text-xs rounded-full">
                {boletasPrecios.filter(b => b.estatus === 'Pendiente por Autorizar').length}
              </span>
            )}
          </button>
          <button
            onClick={() => setPrecioTab('renegociar')}
            className={`px-6 py-3 transition-colors ${
              precioTab === 'renegociar'
                ? 'border-b-2 border-orange-500 text-orange-500 font-semibold'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Renegociar Precio
            {boletasPrecios.filter(b => b.estatus === 'Pendiente por Negociar').length > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-orange-100 text-orange-700 text-xs rounded-full">
                {boletasPrecios.filter(b => b.estatus === 'Pendiente por Negociar').length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Barra de Filtros */}
      {mostrarFiltros && (
        <div className="px-6 mb-4">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
              {/* Fecha Inicio */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fecha Inicio
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={fechaInicio}
                    onChange={(e) => setFechaInicio(e.target.value)}
                    className="w-full px-3 py-2 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <Calendar className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                </div>
              </div>

              {/* Fecha Fin */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fecha Fin
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={fechaFin}
                    onChange={(e) => setFechaFin(e.target.value)}
                    className="w-full px-3 py-2 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <Calendar className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                </div>
              </div>

              {/* Comprador */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Comprador
                </label>
                <select
                  value={filtroComprador}
                  onChange={(e) => setFiltroComprador(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">Todos</option>
                  {Array.from(new Set(boletasPrecios.map(b => b.comprador))).map((comp, idx) => (
                    <option key={idx} value={comp}>{comp}</option>
                  ))}
                </select>
              </div>

              {/* Origen */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Origen
                </label>
                <select
                  value={filtroOrigen}
                  onChange={(e) => setFiltroOrigen(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">Todos</option>
                  {Array.from(new Set(boletasPrecios.map(b => b.origen).filter(Boolean))).map((origen, idx) => (
                    <option key={idx} value={origen}>{origen}</option>
                  ))}
                </select>
              </div>

              {/* Buscar */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Buscar
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    placeholder="No. Boleta o Productor..."
                    className="w-full px-3 py-2 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                </div>
              </div>

              {/* Botones de Acción */}
              <div className="flex items-end gap-2">
                <button 
                  onClick={() => {
                    setFechaInicio('');
                    setFechaFin('');
                    setBusqueda('');
                    setFiltroComprador('');
                    setFiltroOrigen('');
                  }}
                  className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Filter className="w-4 h-4" />
                  Limpiar
                </button>
                <button className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center justify-center gap-2">
                  <FileSpreadsheet className="w-4 h-4" />
                  Excel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabla de Boletas */}
      <div className="flex-1 px-6 pb-6 overflow-auto">
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    No. Boleta
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fecha
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Comprador
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Peso Bruto
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Descuento (kg/ton)
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Precio Sugerido
                  </th>
                  {precioTab === 'autorizar' && (
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tiempo Espera
                    </th>
                  )}
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Estatus
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {boletasFiltradas.length === 0 ? (
                  <tr>
                    <td colSpan={precioTab === 'autorizar' ? 8 : 7} className="px-6 py-8 text-center text-gray-500">
                      {precioTab === 'autorizar' 
                        ? 'No hay boletas pendientes de autorización' 
                        : 'No hay boletas pendientes de renegociación'}
                    </td>
                  </tr>
                ) : (
                  boletasFiltradas.map((boleta, index) => {
                    const tiempoEspera = calcularTiempoEspera(boleta);
                    return (
                      <tr 
                        key={index} 
                        onClick={() => onSeleccionarBoleta(boleta)}
                        className="hover:bg-orange-50 cursor-pointer transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="font-medium text-gray-900">{boleta.noBoleta}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                          {boleta.fecha}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                          {boleta.comprador}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                          {boleta.pesoBruto ? `${boleta.pesoBruto} kg` : 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                          {boleta.descuento || 0}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-1 text-xs bg-orange-100 text-orange-800 rounded font-medium">
                              {boleta.precioSugeridoCodigo || 'N/A'}
                            </span>
                            <span className="font-semibold text-gray-900">
                              ${!isNaN(boleta.precioSugerido) && boleta.precioSugerido 
                                ? boleta.precioSugerido.toFixed(2) 
                                : '0.00'}
                            </span>
                          </div>
                        </td>
                        {precioTab === 'autorizar' && (
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={obtenerColorTiempo(tiempoEspera)}>
                              {formatearTiempoEspera(tiempoEspera)}
                            </span>
                          </td>
                        )}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 text-xs rounded-full ${
                            boleta.estatus === 'Pendiente por Autorizar'
                              ? 'bg-orange-100 text-orange-800'
                              : 'bg-purple-100 text-purple-800'
                          }`}>
                            {boleta.estatus}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Resumen inferior */}
        <div className="mt-4 flex justify-between items-center text-sm text-gray-600">
          <div>
            Mostrando {boletasFiltradas.length} boletas
            {busqueda && ' (filtrado)'}
          </div>
          {precioTab === 'autorizar' && boletasFiltradas.length > 0 && (
            <div className="flex items-center gap-2 text-blue-600">
              <span className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></span>
              Autorización automática después de {tiempoAutorizacionAutomatica} minutos
            </div>
          )}
        </div>
      </div>
    </div>
  );
}