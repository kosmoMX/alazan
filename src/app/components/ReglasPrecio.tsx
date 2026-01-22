import { useState } from 'react';
import { Plus, Trash2, Save, Calendar, Edit2, RefreshCw } from 'lucide-react';

interface TablaCalibre {
  codigo: string;
  calibre: string;
  descuento: number;
}

interface TablaPrecio {
  codigo: string;
  descuento: number;
}

interface TablaExportacion {
  nivel: string;
  porcentaje: number | string;
  descuento: string; // Código de descuento (DP1, DP2, etc.) o "0" para P1
  precioTope: string;
  vigente: string;
}

interface ReglasPrecioProps {
  precioBaseUSD: string;
  setPrecioBaseUSD: (precio: string) => void;
  tipoCambioFIX: string;
  setTipoCambioFIX: (tc: string) => void;
  fechaFIX: string;
  setFechaFIX: (fecha: string) => void;
  urlTipoCambio: string;
  setUrlTipoCambio: (url: string) => void;
  tablaCalibre: TablaCalibre[];
  setTablaCalibre: (tabla: TablaCalibre[]) => void;
  tablaPrecio: TablaPrecio[];
  setTablaPrecio: (tabla: TablaPrecio[]) => void;
  tablaExportacion: TablaExportacion[];
  setTablaExportacion: (tabla: TablaExportacion[]) => void;
}

export function ReglasPrecio({
  precioBaseUSD,
  setPrecioBaseUSD,
  tipoCambioFIX,
  setTipoCambioFIX,
  fechaFIX,
  setFechaFIX,
  urlTipoCambio,
  setUrlTipoCambio,
  tablaCalibre,
  setTablaCalibre,
  tablaPrecio,
  setTablaPrecio,
  tablaExportacion,
  setTablaExportacion
}: ReglasPrecioProps) {
  const [nuevoCalibre, setNuevoCalibre] = useState('');
  const [nuevoDescuentoCalibre, setNuevoDescuentoCalibre] = useState('');
  const [nuevoPrecioNivel, setNuevoPrecioNivel] = useState('');
  const [nuevoPrecioRango, setNuevoPrecioRango] = useState('');
  const [nuevoDescuentoPrecio, setNuevoDescuentoPrecio] = useState('');
  const [editandoCalibre, setEditandoCalibre] = useState<number | null>(null);
  const [editandoPrecio, setEditandoPrecio] = useState<number | null>(null);
  const [editandoExportacion, setEditandoExportacion] = useState<number | null>(null);
  const [cargandoTC, setCargandoTC] = useState(false);
  const [ultimaActualizacionTC, setUltimaActualizacionTC] = useState<string | null>(null);

  // Obtener tipo de cambio automáticamente
  const obtenerTipoCambio = async () => {
    setCargandoTC(true);
    try {
      // Usar API gratuita de tipo de cambio
      const response = await fetch(urlTipoCambio);
      const data = await response.json();
      
      if (data.rates && data.rates.MXN) {
        const tc = data.rates.MXN;
        setTipoCambioFIX(tc.toFixed(2));
        
        // Guardar fecha y hora de actualización
        const ahora = new Date();
        const horaFormato = ahora.toLocaleString('es-MX', { 
          hour: '2-digit', 
          minute: '2-digit',
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
        });
        setUltimaActualizacionTC(horaFormato);
        
        alert(`✅ Tipo de cambio actualizado: $${tc.toFixed(2)} MXN`);
      } else {
        alert('❌ No se pudo obtener el tipo de cambio. Intente nuevamente.');
      }
    } catch (error) {
      console.error('Error al obtener tipo de cambio:', error);
      alert('❌ Error al consultar el tipo de cambio. Verifique su conexión a internet.');
    } finally {
      setCargandoTC(false);
    }
  };

  // Formatear número con comas
  const formatNumber = (value: string) => {
    const num = parseFloat(value.replace(/,/g, ''));
    if (isNaN(num)) return '';
    return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  // Obtener precio base como número
  const getPrecioBaseNumerico = () => {
    const usd = parseFloat(precioBaseUSD.replace(/,/g, ''));
    const tc = parseFloat(tipoCambioFIX.replace(/,/g, ''));
    
    if (!isNaN(usd) && !isNaN(tc) && usd > 0 && tc > 0) {
      return usd * tc;
    }
    return 0;
  };

  // Calcular precio para un nivel de exportación
  const calcularPrecioNivel = (codigoDescuento: string) => {
    const precioBase = getPrecioBaseNumerico();
    if (precioBase === 0) return 0;

    // Si no hay descuento seleccionado, devolver precio base
    if (!codigoDescuento) return precioBase;

    // Buscar el descuento en la tabla de precios
    const descuentoItem = tablaPrecio.find(p => p.codigo === codigoDescuento);
    if (!descuentoItem) return precioBase;

    // Calcular precio: Precio Base - Descuento
    return precioBase - descuentoItem.descuento;
  };

  // Calcular precio base en MXN
  const calcularPrecioBaseMXN = () => {
    const usd = parseFloat(precioBaseUSD.replace(/,/g, ''));
    const tc = parseFloat(tipoCambioFIX.replace(/,/g, ''));
    
    if (!isNaN(usd) && !isNaN(tc) && usd > 0 && tc > 0) {
      return (usd * tc).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    return '0.00';
  };

  // Agregar nuevo calibre
  const agregarCalibre = () => {
    if (nuevoCalibre.trim() && nuevoDescuentoCalibre) {
      const descuento = parseFloat(nuevoDescuentoCalibre.replace(/,/g, ''));
      if (!isNaN(descuento)) {
        const nextNumero = tablaCalibre.length + 1;
        const codigo = `DC${nextNumero}`;
        setTablaCalibre([...tablaCalibre, { codigo, calibre: nuevoCalibre.trim(), descuento }]);
        setNuevoCalibre('');
        setNuevoDescuentoCalibre('');
      }
    }
  };

  // Eliminar calibre
  const eliminarCalibre = (index: number) => {
    if (confirm('¿Está seguro de eliminar este calibre?')) {
      setTablaCalibre(tablaCalibre.filter((_, i) => i !== index));
    }
  };

  // Actualizar descuento de calibre
  const actualizarDescuentoCalibre = (index: number, nuevoDescuento: string) => {
    const descuento = parseFloat(nuevoDescuento.replace(/,/g, ''));
    if (!isNaN(descuento) && descuento >= 0) {
      const nuevaTabla = [...tablaCalibre];
      nuevaTabla[index] = { ...nuevaTabla[index], descuento };
      setTablaCalibre(nuevaTabla);
    }
  };

  // Agregar nuevo rango de precio
  const agregarPrecio = () => {
    if (nuevoDescuentoPrecio) {
      const descuento = parseFloat(nuevoDescuentoPrecio.replace(/,/g, ''));
      if (!isNaN(descuento)) {
        const nextNumero = tablaPrecio.length + 1;
        const codigo = `DP${nextNumero}`;
        setTablaPrecio([...tablaPrecio, { 
          codigo, 
          descuento 
        }]);
        setNuevoDescuentoPrecio('');
      }
    }
  };

  // Eliminar rango de precio
  const eliminarPrecio = (index: number) => {
    if (confirm('¿Está seguro de eliminar este rango de precio?')) {
      setTablaPrecio(tablaPrecio.filter((_, i) => i !== index));
    }
  };

  // Actualizar descuento de precio
  const actualizarDescuentoPrecio = (index: number, nuevoDescuento: string) => {
    const descuento = parseFloat(nuevoDescuento.replace(/,/g, ''));
    if (!isNaN(descuento) && descuento >= 0) {
      const nuevaTabla = [...tablaPrecio];
      nuevaTabla[index] = { ...nuevaTabla[index], descuento };
      setTablaPrecio(nuevaTabla);
    }
  };

  // Actualizar código de descuento de exportación
  const actualizarCodigoDescuentoExportacion = (index: number, codigoDes: string) => {
    const nuevaTabla = [...tablaExportacion];
    nuevaTabla[index] = { ...nuevaTabla[index], descuento: codigoDes };
    setTablaExportacion(nuevaTabla);
  };

  // Alternar vigencia
  const toggleVigencia = (index: number) => {
    const nuevaTabla = [...tablaExportacion];
    nuevaTabla[index] = { 
      ...nuevaTabla[index], 
      vigente: nuevaTabla[index].vigente === 'SÍ' ? 'NO' : 'SÍ' 
    };
    setTablaExportacion(nuevaTabla);
  };

  return (
    <div className="space-y-4">
      {/* Header compacto */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">Reglas de Precio</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Configura parámetros base, calibres y niveles de exportación
          </p>
        </div>
        <button
          onClick={() => {
            alert('✅ Configuración guardada correctamente.');
          }}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors flex items-center gap-2 text-sm font-medium"
        >
          <Save className="w-4 h-4" />
          Guardar
        </button>
      </div>

      {/* Layout en Grid - 2 columnas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        
        {/* Card 1: Parámetros Base */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            💰 Parámetros Base
          </h3>
          
          <div className="space-y-3">
            {/* Precio USD */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Precio BASE USD/TON
              </label>
              <div className="relative">
                <span className="absolute left-2.5 top-2 text-gray-400 text-sm">$</span>
                <input
                  type="text"
                  value={precioBaseUSD}
                  onChange={(e) => {
                    const value = e.target.value.replace(/,/g, '');
                    if (!isNaN(parseFloat(value)) || value === '') {
                      setPrecioBaseUSD(value);
                    }
                  }}
                  onBlur={(e) => {
                    const formatted = formatNumber(e.target.value);
                    if (formatted) setPrecioBaseUSD(formatted);
                  }}
                  className="w-full pl-7 pr-12 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-orange-500"
                  placeholder="2100.00"
                />
                <span className="absolute right-2.5 top-2 text-gray-400 text-xs">USD</span>
              </div>
            </div>

            {/* Tipo Cambio */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Tipo de Cambio FIX
              </label>
              <div className="relative">
                <span className="absolute left-2.5 top-2 text-gray-400 text-sm">$</span>
                <input
                  type="text"
                  value={tipoCambioFIX}
                  onChange={(e) => {
                    const value = e.target.value.replace(/,/g, '');
                    if (!isNaN(parseFloat(value)) || value === '') {
                      setTipoCambioFIX(value);
                    }
                  }}
                  onBlur={(e) => {
                    const formatted = formatNumber(e.target.value);
                    if (formatted) setTipoCambioFIX(formatted);
                  }}
                  className="w-full pl-7 pr-12 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-orange-500"
                  placeholder="20.50"
                />
                <span className="absolute right-2.5 top-2 text-gray-400 text-xs">MXN</span>
                <button
                  onClick={obtenerTipoCambio}
                  className={`absolute right-10 top-2 text-gray-400 text-xs font-medium transition-colors ${
                    cargandoTC ? 'opacity-50' : 'hover:text-gray-600'
                  }`}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${cargandoTC ? 'animate-spin' : ''}`} />
                </button>
              </div>
              {ultimaActualizacionTC && (
                <p className="text-xs text-gray-500 mt-1">
                  Última actualización: {ultimaActualizacionTC}
                </p>
              )}
            </div>

            {/* URL API Tipo de Cambio */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                URL API de Tipo de Cambio
              </label>
              <input
                type="text"
                value={urlTipoCambio}
                onChange={(e) => setUrlTipoCambio(e.target.value)}
                className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-orange-500"
                placeholder="https://api.example.com/rates"
              />
              <p className="text-xs text-gray-400 mt-1">
                💡 La API debe retornar JSON con formato: {`{ rates: { MXN: 20.50 } }`}
              </p>
            </div>

            {/* Fecha */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Fecha de Vigencia
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={fechaFIX}
                  onChange={(e) => setFechaFIX(e.target.value)}
                  className="w-full pl-8 pr-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
                <Calendar className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2" />
              </div>
            </div>

            {/* Precio MXN Calculado */}
            <div className="bg-green-50 border border-green-200 rounded p-2.5 mt-3">
              <p className="text-xs text-gray-600 mb-0.5">Precio BASE MXN/TON</p>
              <p className="text-2xl font-bold text-green-700">${calcularPrecioBaseMXN()}</p>
              <p className="text-xs text-gray-500">USD × TC FIX</p>
            </div>
          </div>
        </div>

        {/* Card 2: Descuentos por Calibre */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            📏 Descuentos por Calibre
          </h3>

          {/* Tabla compacta */}
          <div className="max-h-64 overflow-y-auto border border-gray-200 rounded mb-3">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="px-3 py-1.5 text-left text-xs font-medium text-gray-500">Código</th>
                  <th className="px-3 py-1.5 text-left text-xs font-medium text-gray-500">Calibre</th>
                  <th className="px-3 py-1.5 text-right text-xs font-medium text-gray-500">Descuento</th>
                  <th className="px-3 py-1.5 w-10"></th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {tablaCalibre.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-3 py-1.5">
                      <span className="px-1.5 py-0.5 text-xs bg-blue-100 text-blue-700 rounded font-medium">
                        {item.codigo}
                      </span>
                    </td>
                    <td className="px-3 py-1.5 font-medium text-gray-900">{item.calibre}</td>
                    <td className="px-3 py-1.5 text-right">
                      {editandoCalibre === index ? (
                        <input
                          type="text"
                          value={item.descuento.toLocaleString('en-US')}
                          onChange={(e) => actualizarDescuentoCalibre(index, e.target.value)}
                          onBlur={() => setEditandoCalibre(null)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') setEditandoCalibre(null);
                          }}
                          className="w-24 px-2 py-0.5 text-sm border border-orange-300 rounded text-right"
                          autoFocus
                        />
                      ) : (
                        <button
                          onClick={() => setEditandoCalibre(index)}
                          className="text-gray-900 hover:text-orange-600 font-medium"
                        >
                          ${item.descuento.toLocaleString('en-US')}
                        </button>
                      )}
                    </td>
                    <td className="px-3 py-1.5 text-center">
                      <button
                        onClick={() => eliminarCalibre(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Agregar calibre */}
          <div className="flex gap-2">
            <input
              type="text"
              value={nuevoCalibre}
              onChange={(e) => setNuevoCalibre(e.target.value)}
              placeholder="54-56"
              className="w-20 px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-orange-500"
            />
            <input
              type="text"
              value={nuevoDescuentoCalibre}
              onChange={(e) => {
                const value = e.target.value.replace(/,/g, '');
                if (!isNaN(parseFloat(value)) || value === '') {
                  setNuevoDescuentoCalibre(value);
                }
              }}
              placeholder="Descuento"
              className="flex-1 px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-orange-500"
            />
            <button
              onClick={agregarCalibre}
              className="bg-orange-500 text-white px-3 py-1.5 rounded hover:bg-orange-600 transition-colors flex items-center gap-1 text-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              Agregar
            </button>
          </div>
        </div>

        {/* Card 3: Descuentos por Precio */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            💵 Descuentos por Precio
          </h3>

          {/* Tabla compacta */}
          <div className="max-h-64 overflow-y-auto border border-gray-200 rounded mb-3">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="px-3 py-1.5 text-left text-xs font-medium text-gray-500">Código</th>
                  <th className="px-3 py-1.5 text-right text-xs font-medium text-gray-500">Descuento</th>
                  <th className="px-3 py-1.5 w-10"></th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {tablaPrecio.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-3 py-1.5">
                      <span className="px-1.5 py-0.5 text-xs bg-purple-100 text-purple-700 rounded font-medium">
                        {item.codigo}
                      </span>
                    </td>
                    <td className="px-3 py-1.5 text-right">
                      {editandoPrecio === index ? (
                        <input
                          type="text"
                          value={item.descuento.toLocaleString('en-US')}
                          onChange={(e) => actualizarDescuentoPrecio(index, e.target.value)}
                          onBlur={() => setEditandoPrecio(null)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') setEditandoPrecio(null);
                          }}
                          className="w-24 px-2 py-0.5 text-sm border border-orange-300 rounded text-right"
                          autoFocus
                        />
                      ) : (
                        <button
                          onClick={() => setEditandoPrecio(index)}
                          className="text-gray-900 hover:text-orange-600 font-medium"
                        >
                          ${item.descuento.toLocaleString('en-US')}
                        </button>
                      )}
                    </td>
                    <td className="px-3 py-1.5 text-center">
                      <button
                        onClick={() => eliminarPrecio(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Agregar rango de precio */}
          <div className="flex gap-2">
            <input
              type="text"
              value={nuevoDescuentoPrecio}
              onChange={(e) => {
                const value = e.target.value.replace(/,/g, '');
                if (!isNaN(parseFloat(value)) || value === '') {
                  setNuevoDescuentoPrecio(value);
                }
              }}
              placeholder="Descuento"
              className="flex-1 px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-orange-500"
            />
            <button
              onClick={agregarPrecio}
              className="bg-orange-500 text-white px-3 py-1.5 rounded hover:bg-orange-600 transition-colors flex items-center gap-1 text-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              Agregar
            </button>
          </div>
        </div>
      </div>

      {/* Tabla de Exportación - Ancho completo */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-700">
            📊 Niveles de Precio por % Exportación
          </h3>
          <span className="text-xs text-gray-500">{tablaExportacion.length} niveles</span>
        </div>

        {/* Tabla compacta con scroll */}
        <div className="max-h-96 overflow-y-auto border border-gray-200 rounded">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Nivel</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">% Export.</th>
                <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">Precio (MXN/TON)</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Fórmula de Precio</th>
                <th className="px-3 py-2 text-center text-xs font-medium text-gray-500">Descuento (MXN)</th>
                <th className="px-3 py-2 text-center text-xs font-medium text-gray-500">P. Tope</th>
                <th className="px-3 py-2 text-center text-xs font-medium text-gray-500">Vigente</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {tablaExportacion.map((item, index) => {
                const precioCalculado = calcularPrecioNivel(item.descuento);
                return (
                  <tr 
                    key={index} 
                    className={`hover:bg-gray-50 ${item.vigente === 'NO' ? 'opacity-40' : ''}`}
                  >
                    <td className="px-3 py-1.5">
                      <span className="px-1.5 py-0.5 text-xs bg-orange-100 text-orange-700 rounded font-medium">
                        {item.nivel}
                      </span>
                    </td>
                    <td className="px-3 py-1.5 font-medium text-gray-900">
                      {typeof item.porcentaje === 'number' ? `${item.porcentaje}%` : item.porcentaje}
                    </td>
                    <td className="px-3 py-1.5 text-right font-semibold text-green-700">
                      ${precioCalculado.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="px-3 py-1.5 text-sm text-gray-700 font-mono">
                      {index === 0 
                        ? 'Precio Base - DC' 
                        : `Precio Base - ${item.descuento || 'DP?'}`
                      }
                    </td>
                    <td className="px-3 py-1.5 text-center">
                      <select
                        value={item.descuento}
                        onChange={(e) => actualizarCodigoDescuentoExportacion(index, e.target.value)}
                        className="px-2 py-0.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white"
                      >
                        <option value="">Seleccionar...</option>
                        {tablaPrecio.map((precio) => (
                          <option key={precio.codigo} value={precio.codigo}>
                            {precio.codigo} (${precio.descuento.toLocaleString('en-US')})
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-1.5 text-center">
                      <span className={`px-2 py-0.5 text-xs rounded ${
                        item.precioTope === 'SÍ' 
                          ? 'bg-blue-100 text-blue-700' 
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {item.precioTope}
                      </span>
                    </td>
                    <td className="px-3 py-1.5 text-center">
                      <button
                        onClick={() => toggleVigencia(index)}
                        className={`px-2 py-0.5 text-xs rounded font-medium transition-colors ${
                          item.vigente === 'SÍ'
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : 'bg-red-100 text-red-700 hover:bg-red-200'
                        }`}
                      >
                        {item.vigente}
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
  );
}