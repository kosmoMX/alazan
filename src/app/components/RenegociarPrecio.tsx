import { ArrowLeft } from 'lucide-react';

interface RenegociarPrecioProps {
  registro: any;
  preciosDisponibles: Array<{ codigo: string; valor: number }>;
  onAutorizar: (nuevoPrecio: string, justificacion: string) => void;
  onRechazar: () => void;
  onBack: () => void;
}

export function RenegociarPrecio({ registro, preciosDisponibles, onAutorizar, onRechazar, onBack }: RenegociarPrecioProps) {
  const handleAutorizar = () => {
    const precioSeleccionado = (document.querySelector('input[name="precio"]:checked') as HTMLInputElement)?.value;
    const justificacion = (document.getElementById('justificacion') as HTMLTextAreaElement)?.value;
    
    if (!precioSeleccionado) {
      alert('Por favor seleccione un precio');
      return;
    }
    
    if (!justificacion || justificacion.trim() === '') {
      alert('Por favor ingrese una justificación');
      return;
    }
    
    onAutorizar(precioSeleccionado, justificacion);
  };

  return (
    <>
      <div className="flex items-center gap-3 mb-6 px-6 pt-6">
        <button
          onClick={onBack}
          className="text-gray-600 hover:text-gray-800"
        >
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-2xl">RENEGOCIAR PRECIO</h1>
      </div>

      <div className="px-6 pb-6">
        {/* Tabla superior con información del registro */}
        <div className="bg-white rounded-lg border mb-6 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left">No. Ticket</th>
                  <th className="px-4 py-3 text-left">Fecha</th>
                  <th className="px-4 py-3 text-left">Comprador</th>
                  <th className="px-4 py-3 text-left">Peso Bruto</th>
                  <th className="px-4 py-3 text-left">Descuento (kg/ton)</th>
                  <th className="px-4 py-3 text-left">Precio Sugerido</th>
                  <th className="px-4 py-3 text-left">Estatus</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t">
                  <td className="px-4 py-3">{registro?.ticket || '4165'}</td>
                  <td className="px-4 py-3">{registro?.fechaHora || '29/08/25'}</td>
                  <td className="px-4 py-3">Abelardo</td>
                  <td className="px-4 py-3">{registro?.pesoBruto || '3'}</td>
                  <td className="px-4 py-3">25</td>
                  <td className="px-4 py-3">18.85</td>
                  <td className="px-4 py-3">
                    <span className="text-orange-600">Pendiente por negociar</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Sección principal con Boleta y Precio */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          {/* Boleta */}
          <div className="bg-white rounded-lg border">
            <div className="bg-orange-500 text-white text-center py-3 rounded-t-lg">
              <h2 className="text-xl">BOLETA</h2>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="text-right mb-4">
                <label className="block text-sm mb-1">FOLIO</label>
                <input 
                  type="text" 
                  className="w-32 border border-gray-300 rounded px-3 py-1 bg-gray-50 text-sm ml-auto" 
                  disabled 
                />
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <div>
                  <label className="block text-xs mb-1">PRODUCTOR</label>
                  <input 
                    type="text" 
                    value={registro?.productor || ''}
                    className="w-full border border-gray-300 rounded px-2 py-1 bg-gray-50" 
                    disabled 
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1">FECHA Y HR.</label>
                  <input 
                    type="text" 
                    value={registro?.fechaHora || ''}
                    className="w-full border border-gray-300 rounded px-2 py-1 bg-gray-50" 
                    disabled 
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1">TELÉFONO</label>
                  <input 
                    type="text" 
                    value={registro?.telefono || ''}
                    className="w-full border border-gray-300 rounded px-2 py-1 bg-gray-50" 
                    disabled 
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1">T. PRODUCTOR</label>
                  <input 
                    type="text" 
                    value={registro?.tProductor || ''}
                    className="w-full border border-gray-300 rounded px-2 py-1 bg-gray-50" 
                    disabled 
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1">COMPRADOR</label>
                  <input type="text" className="w-full border border-gray-300 rounded px-2 py-1 bg-gray-50" disabled />
                </div>
                <div>
                  <label className="block text-xs mb-1">PRECIO</label>
                  <input type="text" className="w-full border border-gray-300 rounded px-2 py-1 bg-gray-50" disabled />
                </div>
                <div>
                  <label className="block text-xs mb-1">ORIGEN</label>
                  <input 
                    type="text" 
                    value={registro?.origen || ''}
                    className="w-full border border-gray-300 rounded px-2 py-1 bg-gray-50" 
                    disabled 
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1">DESCUENTO</label>
                  <input type="text" className="w-full border border-gray-300 rounded px-2 py-1 bg-gray-50" disabled />
                </div>
                <div>
                  <label className="block text-xs mb-1">RENDIMIENTO</label>
                  <input type="text" className="w-full border border-gray-300 rounded px-2 py-1 bg-gray-50" disabled />
                </div>
                <div>
                  <label className="block text-xs mb-1">HUMEDAD</label>
                  <input type="text" className="w-full border border-gray-300 rounded px-2 py-1 bg-gray-50" disabled />
                </div>
                <div>
                  <label className="block text-xs mb-1">COSECHA</label>
                  <input type="text" className="w-full border border-gray-300 rounded px-2 py-1 bg-gray-50" disabled />
                </div>
                <div>
                  <label className="block text-xs mb-1">TON. APROX.</label>
                  <input 
                    type="text" 
                    value={registro?.pesoBruto || ''}
                    className="w-full border border-gray-300 rounded px-2 py-1 bg-gray-50" 
                    disabled 
                  />
                </div>
              </div>

              {/* Tabla de análisis */}
              <div className="mt-4">
                <div className="bg-gray-50 border rounded p-3">
                  <h3 className="text-xs mb-2">TOTAL DE GRANOS</h3>
                  <div className="space-y-1 text-xs">
                    {['IMPUREZA', 'R1', 'R2', 'CAFÉS/LISOS', 'MANCHADOS', 'QUEB/MXC/MITD/CAM', 'HELADOS', 'ALIMONADOS', 'REVOCADOS', 'SUMA R2', 'EXPORTACIÓN', 'CALIBRE'].map((item, idx) => (
                      <div key={idx} className="flex justify-between border-b border-gray-200 py-1">
                        <span>{item}</span>
                        <span></span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Precio */}
          <div className="bg-white rounded-lg border">
            <div className="bg-orange-500 text-white text-center py-3 rounded-t-lg">
              <h2 className="text-xl">PRECIO</h2>
            </div>
            
            <div className="p-6">
              {/* Encabezado de la tabla de precios */}
              <div className="grid grid-cols-2 border-b-2 border-gray-300 pb-2 mb-2">
                <span className="px-4 font-semibold text-gray-700">Nivel</span>
                <span className="px-4 font-semibold text-gray-700">Precio Base ($/Kg)</span>
              </div>
              
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {preciosDisponibles.map((precio) => (
                  <label 
                    key={precio.codigo}
                    className="flex items-center justify-between p-3 border border-gray-300 rounded hover:bg-orange-50 cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="precio"
                        value={precio.valor}
                        className="w-4 h-4"
                      />
                      <span>{precio.codigo}</span>
                    </div>
                    {precio.codigo === registro?.precioSugeridoCodigo ? (
                      <span className="bg-orange-500 text-white px-4 py-1 rounded">
                        {precio.codigo === 'Otro' ? '' : precio.valor.toFixed(2)}
                      </span>
                    ) : (
                      <span>{precio.codigo === 'Otro' ? '' : precio.valor.toFixed(2)}</span>
                    )}
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Justificación */}
        <div className="bg-white rounded-lg border p-6 mb-6">
          <label className="block text-sm mb-2">JUSTIFICACIÓN</label>
          <textarea
            id="justificacion"
            rows={4}
            className="w-full border border-gray-300 rounded px-3 py-2 resize-none"
            placeholder="Ingrese la justificación para el cambio de precio..."
          ></textarea>
        </div>

        {/* Botones de acción */}
        <div className="flex justify-center gap-4">
          <button
            onClick={handleAutorizar}
            className="bg-orange-500 text-white px-8 py-2 rounded hover:bg-orange-600"
          >
            Autorizar
          </button>
          <button
            onClick={onRechazar}
            className="bg-orange-500 text-white px-8 py-2 rounded hover:bg-orange-600"
          >
            Rechazar
          </button>
        </div>

        {/* Tabla inferior con registros previos */}
        <div className="bg-white rounded-lg border mt-6 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <tbody>
                <tr className="border-b bg-gray-50">
                  <td className="px-4 py-2">4164</td>
                  <td className="px-4 py-2">27/08/25</td>
                  <td className="px-4 py-2">Abelardo</td>
                  <td className="px-4 py-2">5</td>
                  <td className="px-4 py-2">30</td>
                  <td className="px-4 py-2">17.50</td>
                  <td className="px-4 py-2">Autorizado GC</td>
                </tr>
                <tr className="border-b">
                  <td className="px-4 py-2">4163</td>
                  <td className="px-4 py-2">26/08/25</td>
                  <td className="px-4 py-2">Abelardo</td>
                  <td className="px-4 py-2">10</td>
                  <td className="px-4 py-2">20</td>
                  <td className="px-4 py-2">19</td>
                  <td className="px-4 py-2">Autorizado GC</td>
                </tr>
                <tr className="border-b bg-gray-50">
                  <td className="px-4 py-2">4162</td>
                  <td className="px-4 py-2">26/08/25</td>
                  <td className="px-4 py-2">Abelardo</td>
                  <td className="px-4 py-2">8</td>
                  <td className="px-4 py-2">20</td>
                  <td className="px-4 py-2">18.50</td>
                  <td className="px-4 py-2">Autorizado GC</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}