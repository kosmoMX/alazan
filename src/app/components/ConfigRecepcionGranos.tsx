import { Plus, ChevronUp, ChevronDown } from 'lucide-react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';

interface ConfigRecepcionGranosProps {
  camposBascula: any;
  setCamposBascula: (campos: any) => void;
  catalogoOrigenes: string[];
  setCatalogoOrigenes: (origenes: string[]) => void;
  catalogoCompradores: string[];
  setCatalogoCompradores: (compradores: string[]) => void;
  catalogoGranos: string[];
  setCatalogoGranos: (productos: string[]) => void;
}

export function ConfigRecepcionGranos({ 
  camposBascula, 
  setCamposBascula,
  catalogoOrigenes,
  setCatalogoOrigenes,
  catalogoCompradores,
  setCatalogoCompradores,
  catalogoGranos,
  setCatalogoGranos
}: ConfigRecepcionGranosProps) {
  
  // Alias para compatibilidad interna
  const catalogoProductos = catalogoGranos;
  const setCatalogoProductos = setCatalogoGranos;
  
  // Notificar cuando se guarda la configuración
  useEffect(() => {
    const timer = setTimeout(() => {
      toast.success('✅ Configuración guardada automáticamente', {
        duration: 2000,
        position: 'bottom-right'
      });
    }, 500);
    
    return () => clearTimeout(timer);
  }, [camposBascula]);
  
  // Estados locales para inputs de nuevos items
  const [nuevoOrigen, setNuevoOrigen] = useState('');
  const [nuevoComprador, setNuevoComprador] = useState('');
  const [nuevoProducto, setNuevoProducto] = useState('');
  const [mostrarInputOrigen, setMostrarInputOrigen] = useState(false);
  const [mostrarInputComprador, setMostrarInputComprador] = useState(false);
  const [mostrarInputProducto, setMostrarInputProducto] = useState(false);
  
  // Función para mover un campo hacia arriba
  const moverCampoArriba = (key: string) => {
    const campos = Object.entries(camposBascula);
    const campoActual = campos.find(([k]) => k === key);
    if (!campoActual) return;
    
    const [, configActual]: [string, any] = campoActual;
    const ordenActual = configActual.orden;
    
    // Buscar el campo que tiene el orden inmediatamente anterior
    const campoAnterior = campos.find(([, config]: [string, any]) => config.orden === ordenActual - 1);
    
    if (campoAnterior) {
      const [keyAnterior, configAnterior]: [string, any] = campoAnterior;
      
      // Intercambiar órdenes
      setCamposBascula({
        ...camposBascula,
        [key]: { ...configActual, orden: ordenActual - 1 },
        [keyAnterior]: { ...configAnterior, orden: ordenActual }
      });
    }
  };

  // Función para mover un campo hacia abajo
  const moverCampoAbajo = (key: string) => {
    const campos = Object.entries(camposBascula);
    const campoActual = campos.find(([k]) => k === key);
    if (!campoActual) return;
    
    const [, configActual]: [string, any] = campoActual;
    const ordenActual = configActual.orden;
    
    // Buscar el campo que tiene el orden inmediatamente siguiente
    const campoSiguiente = campos.find(([, config]: [string, any]) => config.orden === ordenActual + 1);
    
    if (campoSiguiente) {
      const [keySiguiente, configSiguiente]: [string, any] = campoSiguiente;
      
      // Intercambiar órdenes
      setCamposBascula({
        ...camposBascula,
        [key]: { ...configActual, orden: ordenActual + 1 },
        [keySiguiente]: { ...configSiguiente, orden: ordenActual }
      });
    }
  };

  return (
    <div className="overflow-y-auto max-h-[calc(100vh-240px)]">
      <h2 className="text-xl mb-4">Configuración de Recepción de Granos</h2>
      <p className="text-gray-600 mb-6">
        Gobierna el comportamiento del módulo Recepción de Granos (Báscula, Análisis, Precio, Boleta, Volcado, Pre-liquidación).
      </p>

      <div className="space-y-8">
        {/* 💰 CÁLCULO DE DESCUENTO */}
        <div className="border-b pb-6">
          <h3 className="text-lg mb-4 flex items-center gap-2">
            <span>💰</span>
            <span>Cálculo de Descuento por Impurezas</span>
          </h3>

          <div className="bg-yellow-50 border border-yellow-200 rounded p-4">
            <div className="flex items-center gap-4 mb-3">
              <span className="text-sm text-gray-700 font-medium">Fórmula:</span>
              <code className="bg-white px-3 py-1.5 rounded border border-gray-300 text-sm flex items-center gap-1">
                Descuento (kg/ton) = Impurezas (%) ×{' '}
                <input
                  type="number"
                  defaultValue="10"
                  className="w-16 border-b border-gray-400 text-center mx-1 focus:outline-none focus:border-gray-600"
                />
              </code>
            </div>
            <p className="text-xs text-gray-600">
              Ejemplo: Si Impurezas = 3.2%, entonces Descuento = 3.2 × 10 = 32.00 kg/ton
            </p>
            <p className="text-xs text-gray-500 mt-2">
              Este descuento aparece en el campo DESCUENTO de la boleta marcado como "KG/TON"
            </p>
          </div>
        </div>

        {/* 🚛 VOLCADO Y SILOS */}
        <div className="border-b pb-6">
          <h3 className="text-lg mb-4 flex items-center gap-2">
            <span>🚛</span>
            <span>Volcado y Silos</span>
          </h3>

          <div className="bg-gray-50 rounded p-4">
            <div className="mb-4">
              <label className="flex items-center gap-2 mb-4">
                <input type="checkbox" className="w-4 h-4" defaultChecked />
                <span className="font-medium">Asignación automática de silo</span>
              </label>
            </div>

            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 mb-3">
                Reglas de Asignación (Prioridad de arriba a abajo)
              </h4>
              <div className="space-y-2">
                <label className="flex items-center gap-2 bg-white p-2 rounded border border-gray-200">
                  <input type="checkbox" className="w-4 h-4" defaultChecked />
                  <span className="text-sm">Por tipo de grano (Garbanzo/Frijol)</span>
                </label>
                <label className="flex items-center gap-2 bg-white p-2 rounded border border-gray-200">
                  <input type="checkbox" className="w-4 h-4" defaultChecked />
                  <span className="text-sm">Por calibre</span>
                </label>
                <label className="flex items-center gap-2 bg-white p-2 rounded border border-gray-200">
                  <input type="checkbox" className="w-4 h-4" />
                  <span className="text-sm">Por % exportación</span>
                </label>
                <label className="flex items-center gap-2 bg-white p-2 rounded border border-gray-200">
                  <input type="checkbox" className="w-4 h-4" defaultChecked />
                  <span className="text-sm">Por capacidad disponible</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm mb-2 text-gray-700">Alerta de Capacidad cuando el silo esté al:</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  defaultValue="80"
                  min="50"
                  max="100"
                  className="w-24 border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600"
                />
                <span className="text-gray-600">% de su capacidad</span>
              </div>
            </div>
          </div>
        </div>

        {/* 📝 CAMPOS OBLIGATORIOS POR ETAPA */}
        <div className="border-b pb-6">
          <h3 className="text-lg mb-4 flex items-center gap-2">
            <span>📝</span>
            <span>Configuración de Campos por Pantalla</span>
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            Activa/desactiva campos y define cuáles son obligatorios en cada etapa del flujo.
          </p>

          <div className="space-y-6">
            {/* BÁSCULA */}
            <div className="bg-gray-50 rounded p-4">
              <h4 className="font-medium text-gray-700 mb-4 flex items-center gap-2">
                <span>⚖️</span>
                <span>Báscula - Configuración de Campos</span>
              </h4>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                <p className="text-sm text-blue-800">
                  <strong>💾 Auto-guardado:</strong> Los cambios se guardan automáticamente. Los campos obligatorios (marcados con *) no se pueden deshabilitar.
                </p>
              </div>
              
              <div className="bg-white rounded border border-gray-300 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100 border-b border-gray-300">
                    <tr>
                      <th className="text-center py-2 px-3 font-medium w-24">Orden</th>
                      <th className="text-left py-2 px-3 font-medium">Campo</th>
                      <th className="text-center py-2 px-3 font-medium w-32">Habilitado</th>
                      <th className="text-center py-2 px-3 font-medium w-32">Obligatorio</th>
                      <th className="text-left py-2 px-3 font-medium">Descripción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(camposBascula)
                      .sort(([, a]: [string, any], [, b]: [string, any]) => a.orden - b.orden)
                      .map(([key, config]: [string, any], index, array) => {
                        const esPrimero = index === 0;
                        const esUltimo = index === array.length - 1;
                        
                        return (
                          <tr key={key} className="border-b border-gray-200 hover:bg-gray-50">
                            <td className="text-center py-2 px-3">
                              <div className="flex items-center justify-center gap-1">
                                <span className="font-semibold text-gray-700 min-w-[24px]">{config.orden}</span>
                                <div className="flex flex-col gap-0.5">
                                  <button
                                    onClick={() => moverCampoArriba(key)}
                                    disabled={esPrimero}
                                    className={`p-0.5 rounded ${
                                      esPrimero
                                        ? 'text-gray-300 cursor-not-allowed'
                                        : 'text-gray-600 hover:text-orange-600 hover:bg-orange-50'
                                    }`}
                                    title="Mover arriba"
                                  >
                                    <ChevronUp size={14} />
                                  </button>
                                  <button
                                    onClick={() => moverCampoAbajo(key)}
                                    disabled={esUltimo}
                                    className={`p-0.5 rounded ${
                                      esUltimo
                                        ? 'text-gray-300 cursor-not-allowed'
                                        : 'text-gray-600 hover:text-orange-600 hover:bg-orange-50'
                                    }`}
                                    title="Mover abajo"
                                  >
                                    <ChevronDown size={14} />
                                  </button>
                                </div>
                              </div>
                            </td>
                            <td className="py-2 px-3 font-medium">
                              {config.nombre}
                              {config.obligatorio && <span className="text-red-500 ml-1">*</span>}
                            </td>
                            <td className="text-center py-2 px-3">
                              <input
                                type="checkbox"
                                checked={config.habilitado}
                                disabled={config.obligatorio}
                                onChange={(e) => {
                                  if (!config.obligatorio) {
                                    setCamposBascula({
                                      ...camposBascula,
                                      [key]: { ...config, habilitado: e.target.checked }
                                    });
                                  }
                                }}
                                className={`w-4 h-4 ${config.obligatorio ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                              />
                            </td>
                            <td className="text-center py-2 px-3">
                              {config.obligatorio ? (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                  Sí
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                  No
                                </span>
                              )}
                            </td>
                            <td className="py-2 px-3 text-xs text-gray-600">
                              {key === 'ticket' && 'Número de ticket generado automáticamente'}
                              {key === 'fechaHora' && 'Fecha y hora del registro'}
                              {key === 'grano' && 'Tipo de grano (Garbanzo, Trigo, etc.) - Desde Catálogo'}
                              {key === 'productor' && 'Nombre del productor'}
                              {key === 'tProductor' && 'Tipo de productor (Ejidal/Pequeña Propiedad)'}
                              {key === 'atienda' && 'Contacto para personas morales'}
                              {key === 'celular' && 'Teléfono de contacto (10 dígitos)'}
                              {key === 'origen' && 'Municipio de origen'}
                              {key === 'chofer' && 'Nombre del chofer'}
                              {key === 'placas' && 'Placas del vehículo'}
                              {key === 'tonAprox' && 'Toneladas aproximadas'}
                              {key === 'has' && 'Hectáreas sembradas'}
                              {key === 'comprador' && 'Comprador asignado'}
                              {key === 'observaciones' && 'Notas adicionales'}
                              {key === 'pesoBruto' && 'Peso capturado por la báscula'}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
              
              <div className="mt-3 flex items-center gap-3">
                <button 
                  onClick={() => {
                    const nuevosCampos = { ...camposBascula };
                    Object.keys(nuevosCampos).forEach(key => {
                      if (!nuevosCampos[key].obligatorio) {
                        nuevosCampos[key].habilitado = true;
                      }
                    });
                    setCamposBascula(nuevosCampos);
                  }}
                  className="text-sm bg-green-600 text-white px-4 py-1.5 rounded hover:bg-green-700 transition-colors"
                >
                  Habilitar Todos
                </button>
                <button 
                  onClick={() => {
                    const nuevosCampos = { ...camposBascula };
                    Object.keys(nuevosCampos).forEach(key => {
                      if (!nuevosCampos[key].obligatorio) {
                        nuevosCampos[key].habilitado = false;
                      }
                    });
                    setCamposBascula(nuevosCampos);
                  }}
                  className="text-sm bg-gray-600 text-white px-4 py-1.5 rounded hover:bg-gray-700 transition-colors"
                >
                  Deshabilitar Opcionales
                </button>
              </div>
            </div>

            {/* BOLETA */}
            <div className="bg-gray-50 rounded p-4">
              <h4 className="font-medium text-gray-700 mb-4 flex items-center gap-2">
                <span>📄</span>
                <span>Boleta - Configuración de Campos</span>
              </h4>

              <div className="mb-4">
                <h5 className="text-sm font-medium text-gray-600 mb-2">Grid Superior (10 campos)</h5>
                <div className="bg-white rounded border border-gray-300 overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100 border-b border-gray-300">
                      <tr>
                        <th className="text-left py-2 px-3 font-medium">Campo</th>
                        <th className="text-center py-2 px-3 font-medium w-32">Visible</th>
                        <th className="text-center py-2 px-3 font-medium w-32">Obligatorio</th>
                        <th className="text-center py-2 px-3 font-medium w-24">Orden</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { campo: 'Folio', sistema: true, orden: 1 },
                        { campo: 'Fecha', sistema: true, orden: 2 },
                        { campo: 'Productor', sistema: true, orden: 3 },
                        { campo: 'RFC', sistema: false, orden: 4 },
                        { campo: 'Origen', sistema: true, orden: 5 },
                        { campo: 'Producto', sistema: true, orden: 6 },
                        { campo: 'Calibre', sistema: true, orden: 7 },
                        { campo: 'Humedad', sistema: true, orden: 8 },
                        { campo: 'Peso Neto', sistema: true, orden: 9 },
                        { campo: 'Descuento (kg/ton)', sistema: true, orden: 10 },
                        { campo: 'ATIENDE (Persona Moral)', sistema: false, orden: 11 },
                        { campo: 'Comprador', sistema: false, orden: 12 },
                      ].map((item, idx) => (
                        <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50">
                          <td className="py-2 px-3">
                            {item.campo}
                            {item.sistema && (
                              <span className="ml-2 text-xs text-gray-400">(sistema)</span>
                            )}
                          </td>
                          <td className="text-center py-2 px-3">
                            <input
                              type="checkbox"
                              className="w-4 h-4"
                              defaultChecked={true}
                              disabled={item.sistema}
                            />
                          </td>
                          <td className="text-center py-2 px-3">
                            <input
                              type="checkbox"
                              className="w-4 h-4"
                              defaultChecked={item.sistema}
                              disabled={item.sistema}
                            />
                          </td>
                          <td className="text-center py-2 px-3">
                            <input
                              type="number"
                              value={item.orden}
                              className="w-16 border border-gray-300 rounded px-2 py-1 text-center text-sm"
                              min="1"
                              readOnly
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mb-4">
                <h5 className="text-sm font-medium text-gray-600 mb-2">Tabla de Análisis Desplegable</h5>
                <div className="bg-white rounded border border-gray-300 overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100 border-b border-gray-300">
                      <tr>
                        <th className="text-left py-2 px-3 font-medium">Campo</th>
                        <th className="text-center py-2 px-3 font-medium w-32">Visible</th>
                        <th className="text-center py-2 px-3 font-medium w-32">Obligatorio</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { campo: 'Impurezas', sistema: true },
                        { campo: 'R1', sistema: true },
                        { campo: 'R2 - Partido', sistema: true },
                        { campo: 'R2 - Quebrado', sistema: true },
                        { campo: 'R2 - Cristalizado', sistema: true },
                        { campo: 'R2 - Picado', sistema: true },
                        { campo: 'R2 - Manchado', sistema: true },
                        { campo: 'R2 - Arrugado', sistema: true },
                        { campo: 'R2 - Germinado', sistema: true },
                        { campo: 'Total R2 (suma automática)', sistema: true },
                        { campo: 'Total Daños (Impurezas + R1 + R2)', sistema: true },
                        { campo: 'Exportación (%)', sistema: true },
                      ].map((item, idx) => (
                        <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50">
                          <td className="py-2 px-3">
                            {item.campo}
                            {item.sistema && (
                              <span className="ml-2 text-xs text-gray-400">(sistema)</span>
                            )}
                          </td>
                          <td className="text-center py-2 px-3">
                            <input
                              type="checkbox"
                              className="w-4 h-4"
                              defaultChecked={true}
                              disabled={item.sistema}
                            />
                          </td>
                          <td className="text-center py-2 px-3">
                            <input
                              type="checkbox"
                              className="w-4 h-4"
                              defaultChecked={item.sistema}
                              disabled={item.sistema}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* CONFIGURACIÓN DE CONFIRMACIÓN DEL PRODUCTOR */}
              <div className="mt-6 bg-blue-50 border border-blue-300 rounded p-4">
                <h5 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                  <span>✓</span>
                  <span>Precio Autorizado - Pendiente de Confirmación del Productor</span>
                </h5>
                <div className="space-y-3">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" className="w-4 h-4" defaultChecked />
                    <span className="text-sm font-medium">
                      Solicitar aprobación del productor antes de finalizar boleta
                    </span>
                  </label>
                  <div className="ml-6 space-y-3 bg-white rounded p-3 border border-blue-200">
                    <div>
                      <label className="block text-sm text-gray-700 mb-2">
                        Pregunta a mostrar al productor:
                      </label>
                      <input
                        type="text"
                        defaultValue="¿Acepta los términos de esta boleta?"
                        className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <div className="bg-green-50 border border-green-300 rounded p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-green-600 text-lg">✓</span>
                          <span className="text-sm font-medium text-green-700">Si acepta:</span>
                        </div>
                        <select className="w-full border border-gray-400 rounded px-2 py-1.5 text-sm">
                          <option>Pasar de Boleta Preliminar → Boleta</option>
                          <option>Continuar a Pre-liquidación</option>
                          <option>Continuar a Volcado</option>
                        </select>
                        <p className="text-xs text-gray-600 mt-2">
                          La boleta se marca como aceptada y continúa el flujo
                        </p>
                      </div>
                      <div className="bg-red-50 border border-red-300 rounded p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-red-600 text-lg">✗</span>
                          <span className="text-sm font-medium text-red-700">Si rechaza:</span>
                        </div>
                        <select className="w-full border border-gray-400 rounded px-2 py-1.5 text-sm">
                          <option>Ir a Renegociar (Precio)</option>
                          <option>Volver a Análisis</option>
                          <option>Cancelar operación</option>
                        </select>
                        <p className="text-xs text-gray-600 mt-2">
                          Se registra el rechazo y permite ajustes
                        </p>
                      </div>
                    </div>
                    <div className="pt-2">
                      <label className="flex items-center gap-2">
                        <input type="checkbox" className="w-4 h-4" defaultChecked />
                        <span className="text-sm">Solicitar motivo del rechazo</span>
                      </label>
                      <label className="flex items-center gap-2 mt-2">
                        <input type="checkbox" className="w-4 h-4" />
                        <span className="text-sm">Requerir firma digital del productor al aceptar</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* PRE-LIQUIDACIÓN */}
            <div className="bg-gray-50 rounded p-4">
              <h4 className="font-medium text-gray-700 mb-4 flex items-center gap-2">
                <span>💵</span>
                <span>Pre-liquidación - Configuración de Campos</span>
              </h4>

              <div className="bg-white rounded border border-gray-300 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100 border-b border-gray-300">
                    <tr>
                      <th className="text-left py-2 px-3 font-medium">Campo</th>
                      <th className="text-center py-2 px-3 font-medium w-32">Visible</th>
                      <th className="text-center py-2 px-3 font-medium w-32">Obligatorio</th>
                      <th className="text-center py-2 px-3 font-medium w-24">Orden</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { campo: 'Folio', sistema: true, orden: 1 },
                      { campo: 'Fecha', sistema: true, orden: 2 },
                      { campo: 'Productor', sistema: true, orden: 3 },
                      { campo: 'RFC', sistema: false, orden: 4 },
                      { campo: 'Producto', sistema: true, orden: 5 },
                      { campo: 'Calibre', sistema: true, orden: 6 },
                      { campo: 'Precio Base USD/TON', sistema: true, orden: 7 },
                      { campo: 'Tipo de Cambio', sistema: true, orden: 8 },
                      { campo: 'Precio Base MXN/TON', sistema: true, orden: 9 },
                      { campo: 'Peso Neto', sistema: true, orden: 10 },
                      { campo: 'Descuento (kg/ton)', sistema: true, orden: 11 },
                      { campo: 'Total a Pagar', sistema: true, orden: 12 },
                      { campo: 'ATIENDE (Persona Moral)', sistema: false, orden: 13 },
                      { campo: 'Sup. Has (Superficie)', sistema: false, orden: 14 },
                      { campo: 'R/T (Riego/Temporal)', sistema: false, orden: 15 },
                      { campo: 'Tipo de Productor', sistema: false, orden: 16 },
                      { campo: 'Foto de Documento', sistema: false, orden: 17 },
                      { campo: 'Observaciones', sistema: false, orden: 18 },
                      { campo: 'IMPORTE (de XML)', sistema: false, orden: 19 },
                      { campo: 'DESC. PREDIAL (de XML)', sistema: false, orden: 20 },
                      { campo: 'PAGO PREDIAL (de XML)', sistema: false, orden: 21 },
                      { campo: 'DESC. ISR (de XML)', sistema: false, orden: 22 },
                      { campo: 'A PAGAR (de XML)', sistema: false, orden: 23 },
                      { campo: 'DÍAS HÁBILES DE PAGO', sistema: false, orden: 24 },
                    ].map((item, idx) => (
                      <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="py-2 px-3">
                          {item.campo}
                          {item.sistema && (
                            <span className="ml-2 text-xs text-gray-400">(sistema)</span>
                          )}
                        </td>
                        <td className="text-center py-2 px-3">
                          <input
                            type="checkbox"
                            className="w-4 h-4"
                            defaultChecked={true}
                            disabled={item.sistema}
                          />
                        </td>
                        <td className="text-center py-2 px-3">
                          <input
                            type="checkbox"
                            className="w-4 h-4"
                            defaultChecked={item.sistema}
                            disabled={item.sistema}
                          />
                        </td>
                        <td className="text-center py-2 px-3">
                          <input
                            type="number"
                            value={item.orden}
                            className="w-16 border border-gray-300 rounded px-2 py-1 text-center text-sm"
                            min="1"
                            readOnly
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                * Los campos marcados "de XML" se llenan automáticamente al cargar la factura del productor
              </p>
            </div>

            {/* Botón para agregar nuevos campos personalizados */}
            <div className="bg-blue-50 border border-blue-200 rounded p-4">
              <h5 className="text-sm font-medium text-gray-700 mb-2">Campos Personalizados</h5>
              <p className="text-xs text-gray-600 mb-3">
                Agrega campos adicionales que necesites capturar en cualquier pantalla
              </p>
              <button className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 flex items-center gap-2 text-sm">
                <Plus size={16} />
                Agregar Campo Personalizado
              </button>
            </div>
          </div>
        </div>

        {/* ✅ VALIDACIONES */}
        <div className="border-b pb-6">
          <h3 className="text-lg mb-4 flex items-center gap-2">
            <span>✅</span>
            <span>Validaciones</span>
          </h3>

          <div className="bg-gray-50 rounded p-4">
            <div className="space-y-3">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="w-4 h-4" defaultChecked />
                <span className="text-sm">Habilitar automáticamente campo "ATIENDE" para Personas Morales</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="w-4 h-4" defaultChecked />
                <span className="text-sm">Permitir múltiples entregas del mismo productor en el mismo día</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="w-4 h-4" />
                <span className="text-sm">Bloquear placas duplicadas en el mismo día</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="w-4 h-4" defaultChecked />
                <span className="text-sm">Permitir lectura automática de báscula</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="w-4 h-4" defaultChecked />
                <span className="text-sm">Permitir captura manual de peso</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="w-4 h-4" defaultChecked />
                <span className="text-sm">Solicitar motivo cuando se capture peso manualmente</span>
              </label>
            </div>
          </div>
        </div>

        {/* ✍️ PLANTILLAS DE OBSERVACIONES */}
        <div>
          <h3 className="text-lg mb-4 flex items-center gap-2">
            <span>✍️</span>
            <span>Plantillas de Observaciones para Pre-liquidación</span>
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm mb-2 text-gray-700 font-medium">Para Productor Ejidal:</label>
              <textarea
                defaultValue="En caso de que sea Pequeña Propiedad, el pago a liquidar es de $..."
                rows={2}
                className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 text-sm"
              />
              <p className="text-xs text-gray-500 mt-1">
                Variables disponibles: {'{monto}'}, {'{tipo_productor}'}, {'{fecha}'}
              </p>
            </div>
            <div>
              <label className="block text-sm mb-2 text-gray-700 font-medium">Para Pequeña Propiedad:</label>
              <textarea
                defaultValue="En caso de que sea Ejidal, el pago a liquidar es de $..."
                rows={2}
                className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 text-sm"
              />
              <p className="text-xs text-gray-500 mt-1">
                Variables disponibles: {'{monto}'}, {'{tipo_productor}'}, {'{fecha}'}
              </p>
            </div>
            <div>
              <label className="block text-sm mb-2 text-gray-700 font-medium">Para Persona Moral:</label>
              <textarea
                defaultValue="Liquidación a favor de {razon_social}, representada por {atiende}..."
                rows={2}
                className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 text-sm"
              />
              <p className="text-xs text-gray-500 mt-1">
                Variables disponibles: {'{razon_social}'}, {'{atiende}'}, {'{monto}'}, {'{fecha}'}
              </p>
            </div>
          </div>
        </div>

        {/* Botón Guardar */}
        <div className="pt-6 border-t">
          <button className="bg-orange-500 text-white px-8 py-3 rounded hover:bg-orange-600 transition-colors font-medium">
            Guardar Configuración
          </button>
        </div>
      </div>
    </div>
  );
}