import { X, Check } from 'lucide-react';

interface ModalAutorizacionPrecioProps {
  selectedBoleta: any;
  selectedPrecio: string;
  setSelectedPrecio: (precio: string) => void;
  justificacion: string;
  setJustificacion: (justificacion: string) => void;
  onClose: () => void;
  onAutorizar: () => void;
  onRechazar: () => void;
  calcularPreciosDisponibles: (calibre: string) => any[];
  precioBaseUSD: string;
  tipoCambioFIX: string;
  tablaCalibre: any[];
}

export function ModalAutorizacionPrecio({
  selectedBoleta,
  selectedPrecio,
  setSelectedPrecio,
  justificacion,
  setJustificacion,
  onClose,
  onAutorizar,
  onRechazar,
  calcularPreciosDisponibles,
  precioBaseUSD,
  tipoCambioFIX,
  tablaCalibre
}: ModalAutorizacionPrecioProps) {
  // Calcular precio base y descuentos para mostrar el desglose
  const precioBaseUSD_num = parseFloat(precioBaseUSD.replace(/,/g, '')) || 0;
  const tipoCambio_num = parseFloat(tipoCambioFIX.replace(/,/g, '')) || 0;
  const precioBaseMXN = precioBaseUSD_num * tipoCambio_num;
  
  // Obtener descuento por calibre
  const itemCalibre = tablaCalibre.find(item => item.calibre === selectedBoleta.calibre);
  const descuentoCalibre = itemCalibre ? itemCalibre.descuento : 0;
  
  // Calcular Total Daños
  const totalDanos = (Number(selectedBoleta.impurezas || 0) + Number(selectedBoleta.r1 || 0) + Number(selectedBoleta.sumaR2 || 0)).toFixed(2);
  
  // Verificar si el precio fue modificado
  const precioModificado = selectedPrecio !== selectedBoleta.precioSugeridoCodigo;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-auto">
        {/* Header */}
        <div className="bg-orange-500 px-6 py-4 rounded-t-lg flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">
              Autorización de Precio - Boleta #{selectedBoleta.noBoleta}
            </h2>
            <p className="text-orange-100 text-sm mt-1">
              Ticket: {selectedBoleta.ticket} | Productor: {selectedBoleta.productor}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-orange-600 p-2 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido */}
        <div className="p-6 space-y-6">
          {/* SECCIÓN 1: RESUMEN DE PRECIO - MUY DESTACADO */}
          <div className="bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-300 rounded-lg p-6">
            <div className="text-center mb-4">
              <h3 className="text-lg font-bold text-gray-700 mb-2">💰 PRECIO CALCULADO</h3>
            </div>
            <div className="grid grid-cols-3 gap-6">
              <div className="text-center">
                <label className="block text-sm font-semibold text-gray-600 mb-1">Nivel de Precio</label>
                <div className="bg-orange-500 text-white px-4 py-2 rounded-lg inline-block font-bold text-xl">
                  {selectedBoleta.precioSugeridoCodigo}
                </div>
              </div>
              <div className="text-center">
                <label className="block text-sm font-semibold text-gray-600 mb-1">Precio Sugerido</label>
                <div className="text-green-700 font-bold text-3xl">
                  ${selectedBoleta.precioSugerido?.toFixed(2)}
                </div>
                <div className="text-gray-600 text-sm">por kilogramo (MXN)</div>
              </div>
              <div className="text-center">
                <label className="block text-sm font-semibold text-gray-600 mb-1">Descuento Aplicado</label>
                <div className="text-red-700 font-bold text-2xl">
                  ${selectedBoleta.descuento?.toFixed(2)}
                </div>
                <div className="text-gray-600 text-sm">MXN/TON</div>
              </div>
            </div>
            
            {/* Desglose de Precio */}
            <div className="mt-4 pt-4 border-t border-green-300">
              <p className="text-xs text-gray-600 text-center font-medium">
                Cálculo: Precio Base ({precioBaseMXN.toFixed(2)} MXN/TON) - Descuento Calibre ({descuentoCalibre.toFixed(2)} MXN/TON) - Descuento Calidad ({(selectedBoleta.descuento - descuentoCalibre).toFixed(2)} MXN/TON) = {(selectedBoleta.precioSugerido * 1000).toFixed(2)} MXN/TON
              </p>
            </div>
          </div>

          {/* SECCIÓN 2: Datos de Báscula y Toneladas */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
              <h3 className="text-md font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <span>⚖️</span> Información de Peso
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Toneladas Aprox:</span>
                  <span className="font-bold text-gray-900">{selectedBoleta.tonsAprox} TON</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Peso Estimado:</span>
                  <span className="font-semibold text-gray-900">{(selectedBoleta.tonsAprox * 1000).toFixed(0)} kg</span>
                </div>
              </div>
            </div>
            
            <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-4">
              <h3 className="text-md font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <span>📊</span> Valor Total Estimado
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Valor Bruto:</span>
                  <span className="font-bold text-green-700">
                    ${((selectedBoleta.tonsAprox * 1000) * selectedBoleta.precioSugerido).toLocaleString('en-US', {minimumFractionDigits: 2})} MXN
                  </span>
                </div>
                <div className="text-xs text-gray-500 text-right">
                  ({selectedBoleta.tonsAprox} TON × ${selectedBoleta.precioSugerido}/kg)
                </div>
              </div>
            </div>
          </div>

          {/* SECCIÓN 3: Análisis de Calidad */}
          <div className="bg-gray-50 rounded-lg p-4 border-2 border-gray-200">
            <h3 className="text-md font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span>🔬</span> Análisis de Calidad
            </h3>
            <div className="grid grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600">Calibre</label>
                <p className="text-gray-900 font-bold text-lg">{selectedBoleta.calibre}</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600">Humedad</label>
                <p className="text-gray-900 font-semibold">{selectedBoleta.humedad}%</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600">Exportación</label>
                <p className="text-green-600 font-bold text-lg">{selectedBoleta.exportacion}%</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600">Total Daños</label>
                <p className="text-red-600 font-bold">{totalDanos}%</p>
              </div>
            </div>
            
            {/* Desglose de daños */}
            <div className="mt-3 pt-3 border-t border-gray-300">
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-600">Impurezas:</span>
                  <span className="font-semibold">{selectedBoleta.impurezas || 0}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">R1:</span>
                  <span className="font-semibold">{selectedBoleta.r1 || 0}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Suma R2:</span>
                  <span className="font-semibold">{selectedBoleta.sumaR2 || 0}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* SECCIÓN 4: Información General */}
          <div className="bg-gray-50 rounded-lg p-4 border-2 border-gray-200">
            <h3 className="text-md font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <span>ℹ️</span> Información General
            </h3>
            <div className="grid grid-cols-3 gap-3 text-sm">
              <div>
                <label className="block text-xs font-medium text-gray-600">Comprador</label>
                <p className="text-gray-900 font-medium">{selectedBoleta.comprador}</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600">Origen</label>
                <p className="text-gray-900 font-medium">{selectedBoleta.origen || 'N/A'}</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600">Fecha</label>
                <p className="text-gray-900 font-medium">{selectedBoleta.fecha}</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600">Teléfono</label>
                <p className="text-gray-900 font-medium">{selectedBoleta.telefono || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Seleccionar Precio Alternativo */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              🔄 Modificar Precio (opcional)
            </label>
            <select
              value={selectedPrecio}
              onChange={(e) => setSelectedPrecio(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 font-medium"
            >
              {calcularPreciosDisponibles(selectedBoleta.calibre).map((precio) => (
                <option key={precio.codigo} value={precio.codigo}>
                  {precio.codigo} - ${precio.valor.toFixed(2)}/kg {precio.codigo === selectedBoleta.precioSugeridoCodigo && '(Sugerido)'}
                </option>
              ))}
            </select>
            {precioModificado && (
              <p className="text-sm text-orange-600 mt-2 flex items-center gap-1">
                ⚠️ Has modificado el precio sugerido. Por favor, proporciona una justificación.
              </p>
            )}
          </div>

          {/* Justificación */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              📝 Justificación {precioModificado && <span className="text-red-600">*</span>}
            </label>
            <textarea
              value={justificacion}
              onChange={(e) => setJustificacion(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              rows={3}
              placeholder={precioModificado ? "Justificación requerida al modificar precio..." : "Justificación opcional..."}
            />
          </div>

          {/* Botones de Acción */}
          <div className="flex gap-4 pt-4 border-t-2 border-gray-200">
            <button
              onClick={() => {
                // Validar justificación si se modificó el precio
                if (precioModificado && !justificacion.trim()) {
                  alert('⚠️ Por favor, proporciona una justificación al modificar el precio sugerido.');
                  return;
                }
                onAutorizar();
              }}
              className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-semibold text-lg flex items-center justify-center gap-2"
            >
              <Check className="w-5 h-5" />
              ✅ Autorizar Precio
            </button>
            <button
              onClick={onRechazar}
              className="flex-1 bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors font-semibold text-lg flex items-center justify-center gap-2"
            >
              <X className="w-5 h-5" />
              ❌ Rechazar y Renegociar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}