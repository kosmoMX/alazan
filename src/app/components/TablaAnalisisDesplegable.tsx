import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface TablaAnalisisDesplegableProps {
  impurezas: number;
  r1: number;
  r2: number;
  cafesLisos: number;
  manchados: number;
  quebMxc: number;
  helados: number;
  alimonados: number;
  revolcados: number;
  sumaR2: number;
  totalDanos: number | string;
  exportacion: number;
  calibre?: string;
  onInputChange?: (campo: string, valor: string) => void;
  readOnly?: boolean;
}

export function TablaAnalisisDesplegable({ 
  impurezas,
  r1,
  r2,
  cafesLisos,
  manchados,
  quebMxc,
  helados,
  alimonados,
  revolcados,
  sumaR2,
  totalDanos,
  exportacion,
  calibre,
  onInputChange = () => {},
  readOnly = false
}: TablaAnalisisDesplegableProps) {
  const [expandidoTotalDanos, setExpandidoTotalDanos] = useState(true);
  const [expandidoSumaR2, setExpandidoSumaR2] = useState(true);

  // Convertir totalDanos a número si es string
  const totalDanosNum = typeof totalDanos === 'string' ? parseFloat(totalDanos) : totalDanos;
  
  return (
    <div className="space-y-3">
      {/* TOTAL DE DAÑOS - Desplegable */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <button
          onClick={() => setExpandidoTotalDanos(!expandidoTotalDanos)}
          className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center gap-2">
            {expandidoTotalDanos ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
            <span className="font-medium text-gray-800">TOTAL DE DAÑOS</span>
          </div>
          <span className="font-semibold text-lg text-gray-800">{totalDanosNum.toFixed(2)}%</span>
        </button>
        
        {expandidoTotalDanos && (
          <div className="border-t bg-gray-50 p-4 space-y-3">
            {/* Impurezas */}
            <div className="flex items-center justify-between gap-4">
              <label className="text-sm font-medium text-gray-700 min-w-[120px]">
                Impurezas <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.01"
                  value={impurezas || ''}
                  onChange={(e) => onInputChange('impurezas', e.target.value)}
                  className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-right"
                  placeholder="0.00"
                  readOnly={readOnly}
                />
                <span className="text-sm text-gray-600 w-4">%</span>
              </div>
            </div>

            {/* R1 */}
            <div className="flex items-center justify-between gap-4">
              <label className="text-sm font-medium text-gray-700 min-w-[120px]">
                R1
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.01"
                  value={r1 || ''}
                  onChange={(e) => onInputChange('r1', e.target.value)}
                  className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-right"
                  placeholder="0.00"
                  readOnly={readOnly}
                />
                <span className="text-sm text-gray-600 w-4">%</span>
              </div>
            </div>

            {/* Suma de R2 - Desplegable */}
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => setExpandidoSumaR2(!expandidoSumaR2)}
                className="w-full flex items-center justify-between px-3 py-2 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-2">
                  {expandidoSumaR2 ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  <span className="text-sm font-medium text-gray-800">Suma de R2</span>
                </div>
                <span className="text-sm font-semibold text-gray-800">{sumaR2.toFixed(2)}%</span>
              </button>
              
              {expandidoSumaR2 && (
                <div className="border-t bg-gray-100 p-3 space-y-2">
                  {/* R2 */}
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs text-gray-700">R2</label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.01"
                        value={r2 || ''}
                        onChange={(e) => onInputChange('r2', e.target.value)}
                        className="w-20 px-2 py-1 border border-gray-300 rounded text-xs text-right focus:outline-none focus:ring-1 focus:ring-orange-500"
                        placeholder="0.00"
                        readOnly={readOnly}
                      />
                      <span className="text-xs text-gray-600">%</span>
                    </div>
                  </div>

                  {/* Cafes y Lisos */}
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs text-gray-700">Cafes y Lisos</label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.01"
                        value={cafesLisos || ''}
                        onChange={(e) => onInputChange('cafesLisos', e.target.value)}
                        className="w-20 px-2 py-1 border border-gray-300 rounded text-xs text-right focus:outline-none focus:ring-1 focus:ring-orange-500"
                        placeholder="0.00"
                        readOnly={readOnly}
                      />
                      <span className="text-xs text-gray-600">%</span>
                    </div>
                  </div>

                  {/* Manchados */}
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs text-gray-700">Manchados</label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.01"
                        value={manchados || ''}
                        onChange={(e) => onInputChange('manchados', e.target.value)}
                        className="w-20 px-2 py-1 border border-gray-300 rounded text-xs text-right focus:outline-none focus:ring-1 focus:ring-orange-500"
                        placeholder="0.00"
                        readOnly={readOnly}
                      />
                      <span className="text-xs text-gray-600">%</span>
                    </div>
                  </div>

                  {/* Queb/Mxc/Mitd/Cam */}
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs text-gray-700">Queb/Mxc</label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.01"
                        value={quebMxc || ''}
                        onChange={(e) => onInputChange('quebMxc', e.target.value)}
                        className="w-20 px-2 py-1 border border-gray-300 rounded text-xs text-right focus:outline-none focus:ring-1 focus:ring-orange-500"
                        placeholder="0.00"
                        readOnly={readOnly}
                      />
                      <span className="text-xs text-gray-600">%</span>
                    </div>
                  </div>

                  {/* Helados */}
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs text-gray-700">Helados</label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.01"
                        value={helados || ''}
                        onChange={(e) => onInputChange('helados', e.target.value)}
                        className="w-20 px-2 py-1 border border-gray-300 rounded text-xs text-right focus:outline-none focus:ring-1 focus:ring-orange-500"
                        placeholder="0.00"
                        readOnly={readOnly}
                      />
                      <span className="text-xs text-gray-600">%</span>
                    </div>
                  </div>

                  {/* Alimonados */}
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs text-gray-700">Alimonados</label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.01"
                        value={alimonados || ''}
                        onChange={(e) => onInputChange('alimonados', e.target.value)}
                        className="w-20 px-2 py-1 border border-gray-300 rounded text-xs text-right focus:outline-none focus:ring-1 focus:ring-orange-500"
                        placeholder="0.00"
                        readOnly={readOnly}
                      />
                      <span className="text-xs text-gray-600">%</span>
                    </div>
                  </div>

                  {/* Revolcados */}
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs text-gray-700">Revolcados</label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.01"
                        value={revolcados || ''}
                        onChange={(e) => onInputChange('revolcados', e.target.value)}
                        className="w-20 px-2 py-1 border border-gray-300 rounded text-xs text-right focus:outline-none focus:ring-1 focus:ring-orange-500"
                        placeholder="0.00"
                        readOnly={readOnly}
                      />
                      <span className="text-xs text-gray-600">%</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* EXPORTACIÓN (Solo Lectura - Calculado) */}
      <div className="bg-green-50 border-2 border-green-200 rounded-lg px-4 py-3 flex items-center justify-between">
        <span className="font-semibold text-green-800 text-lg">EXPORTACIÓN</span>
        <span className="font-bold text-2xl text-green-700">{exportacion.toFixed(2)}%</span>
      </div>

      {/* CALIBRE (Opcional - Solo si se proporciona) */}
      {calibre && (
        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg px-4 py-3 flex items-center justify-between">
          <span className="font-semibold text-blue-800 text-lg">CALIBRE</span>
          <span className="font-bold text-xl text-blue-700">{calibre}</span>
        </div>
      )}
    </div>
  );
}