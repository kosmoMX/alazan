import { ArrowLeft } from 'lucide-react';

interface AutorizarPrecioDetalleProps {
  onVolver: () => void;
}

export function AutorizarPrecioDetalle({ onVolver }: AutorizarPrecioDetalleProps) {
  return (
    <div className="h-full flex flex-col bg-gray-100">
      {/* Header */}
      <div className="bg-white px-6 py-4 border-b flex items-center gap-4">
        <button
          onClick={onVolver}
          className="text-orange-500 hover:text-orange-600 transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-2xl font-semibold text-gray-800">AUTORIZAR PRECIO</h1>
      </div>

      {/* Contenido */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Tarjetas superiores - 3 columnas */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white rounded-lg shadow p-4 text-center">
              <div className="text-3xl font-bold text-gray-800">11.8</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4 text-center">
              <div className="text-3xl font-bold text-gray-800">3.4</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4 text-center">
              <div className="text-3xl font-bold text-gray-800">8.6</div>
            </div>
          </div>

          {/* Total Daños */}
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-sm text-gray-600 mb-1">Total Daños</div>
            <div className="text-2xl font-bold text-red-600">23.8%</div>
          </div>

          {/* PRECIO CALCULADO - Sección principal */}
          <div className="bg-green-50 rounded-lg shadow p-6">
            {/* Título */}
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow-sm">
                <span className="text-yellow-500">💰</span>
                <h2 className="text-lg font-bold text-gray-800">PRECIO CALCULADO</h2>
              </div>
            </div>

            {/* Grid 3 columnas: Nivel, Precio Sugerido, Descuento */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center">
                <div className="text-sm text-gray-600 mb-2">Nivel de Precio</div>
                <div className="bg-orange-500 text-white text-2xl font-bold py-3 rounded-lg">
                  P3
                </div>
              </div>
              <div className="text-center">
                <div className="text-sm text-gray-600 mb-2">Precio Sugerido</div>
                <div className="bg-white rounded-lg p-3 shadow-sm">
                  <div className="text-2xl font-bold text-green-700">$NaN</div>
                  <div className="text-xs text-gray-500">por Kilograma (MXN)</div>
                </div>
              </div>
              <div className="text-center">
                <div className="text-sm text-gray-600 mb-2">Descuento Aplicado</div>
                <div className="bg-white rounded-lg p-3 shadow-sm">
                  <div className="text-2xl font-bold text-red-600">$NaN</div>
                  <div className="text-xs text-gray-500">MXN/TON</div>
                </div>
              </div>
            </div>

            {/* Grid 2 columnas: Toneladas y Valor Total */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <div className="text-sm text-gray-600 mb-2">Toneladas Aproximadas</div>
                <div className="bg-white rounded-lg p-3 shadow-sm">
                  <div className="text-lg font-bold text-gray-800">38.14 TON (38140 kg)</div>
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-2">Valor Total Estimado</div>
                <div className="bg-white rounded-lg p-3 shadow-sm">
                  <div className="text-lg font-bold text-green-700">$NaN MXN</div>
                </div>
              </div>
            </div>

            {/* Seleccionar Precio (opcional) */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Seleccionar Precio (opcional)
              </label>
              <select className="w-full px-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white">
                <option>P5 - $NaN/kg</option>
                <option>P1 - $NaN/kg</option>
                <option>P2 - $NaN/kg</option>
                <option>P3 - $NaN/kg</option>
                <option>P4 - $NaN/kg</option>
                <option>P6 - $NaN/kg</option>
                <option>P7 - $NaN/kg</option>
                <option>P8 - $NaN/kg</option>
                <option>P9 - $NaN/kg</option>
                <option>P10 - $NaN/kg</option>
              </select>
            </div>

            {/* Justificación (opcional) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Justificación (opcional)
              </label>
              <textarea
                rows={4}
                placeholder="Escriba una justificación si modifica el precio sugerido..."
                className="w-full px-4 py-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
              ></textarea>
            </div>
          </div>

          {/* Botón Autorizar */}
          <div className="flex justify-center pb-6">
            <button className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold text-lg transition-colors shadow-md">
              Autorizar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}