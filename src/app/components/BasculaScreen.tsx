import { ArrowLeft, FileSpreadsheet, Eye, Plus, X, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { BasculaFormulario } from './BasculaFormulario';

interface BasculaScreenProps {
  onBack?: () => void;
  onNuevoRegistro?: () => void;
  onVerDetalle?: (registro: any) => void;
  onGuardarRegistro?: (registro: any) => void;
  registros?: any[];
  camposConfig?: Record<string, { habilitado: boolean; nombre: string; obligatorio: boolean }>;
  listaProductores?: Array<{ nombre: string; tipo: string; telefono: string; atiende?: string }>;
  catalogoOrigenes?: string[];
  catalogoCompradores?: string[];
  catalogoGranos?: string[];
}

// Configuración por defecto de campos
const DEFAULT_CAMPOS_CONFIG = {
  productor: { habilitado: true, nombre: 'Productor', obligatorio: true },
  tProductor: { habilitado: true, nombre: 'T. Productor', obligatorio: false },
  atienda: { habilitado: true, nombre: 'Atiende', obligatorio: false },
  celular: { habilitado: true, nombre: 'Celular', obligatorio: false },
  origen: { habilitado: true, nombre: 'Origen', obligatorio: false },
  chofer: { habilitado: true, nombre: 'Chofer', obligatorio: false },
  placas: { habilitado: true, nombre: 'Placas', obligatorio: false },
  tonAprox: { habilitado: true, nombre: 'Ton. Aprox', obligatorio: false },
  has: { habilitado: true, nombre: 'HAS', obligatorio: false },
  comprador: { habilitado: false, nombre: 'Comprador', obligatorio: false },
  observaciones: { habilitado: false, nombre: 'Observaciones', obligatorio: false },
  pesoBruto: { habilitado: true, nombre: 'Peso Bruto', obligatorio: true }
};

// Lista de productores por defecto
const DEFAULT_PRODUCTORES = [
  { nombre: 'Juan Pérez Martínez', tipo: 'fisica', telefono: '6441234567' },
  { nombre: 'María García López', tipo: 'fisica', telefono: '6447654321' },
  { nombre: 'Agronegocios del Norte SA de CV', tipo: 'moral', telefono: '6449876543', atiende: 'Ing. Carlos Ramírez López' },
  { nombre: 'Productores Unidos de Sonora SPR', tipo: 'moral', telefono: '6445556789', atiende: 'Lic. Ana Martínez Ruiz' }
];

export function BasculaScreen({ 
  onBack = () => {}, 
  onNuevoRegistro = () => {}, 
  onVerDetalle = () => {}, 
  onGuardarRegistro = () => {},
  registros = [],
  camposConfig = DEFAULT_CAMPOS_CONFIG,
  listaProductores = DEFAULT_PRODUCTORES,
  catalogoOrigenes = [],
  catalogoCompradores = [],
  catalogoGranos = []
}: BasculaScreenProps = {}) {
  const [showDetail, setShowDetail] = useState(false);
  const [selectedRegistro, setSelectedRegistro] = useState<any>(null);
  const [showFormulario, setShowFormulario] = useState(false);
  const [registrosBascula, setRegistrosBascula] = useState(registros || []);
  const [mostrarFiltros, setMostrarFiltros] = useState(true); // Estado para mostrar/ocultar filtros

  const handleNuevoRegistro = () => {
    setShowFormulario(true);
  };

  const handleGuardarRegistro = (registro: any) => {
    setRegistrosBascula([...registrosBascula, registro]);
    setShowFormulario(false);
    onGuardarRegistro(registro);
  };

  const handleCancelarFormulario = () => {
    setShowFormulario(false);
  };

  // Obtener el último ticket para el formulario
  const ultimoTicket = registrosBascula.length > 0
    ? Math.max(...registrosBascula.map(r => parseInt(r.ticket) || 0))
    : 999;

  // Si está mostrando el formulario
  if (showFormulario) {
    return (
      <BasculaFormulario
        onBack={handleCancelarFormulario}
        onGuardar={handleGuardarRegistro}
        camposConfig={camposConfig}
        listaProductores={listaProductores}
        ultimoTicket={ultimoTicket}
        catalogoOrigenes={catalogoOrigenes}
        catalogoCompradores={catalogoCompradores}
        catalogoGranos={catalogoGranos}
      />
    );
  }

  return (
    <>
      {/* Header con título y botón de filtros */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button 
            className="text-gray-600 hover:text-gray-800"
            onClick={onBack}
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-gray-700 text-2xl">Báscula - Recepción de Granos</h1>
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

      {/* Resumen de Status */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">Total del Día</div>
          <div className="text-2xl text-blue-800">
            {registrosBascula.length}
          </div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">Con Peso Neto</div>
          <div className="text-2xl text-green-800">
            {registrosBascula.filter(r => r.pesoNeto && r.pesoNeto !== '-').length}
          </div>
        </div>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">Sin Peso Neto</div>
          <div className="text-2xl text-yellow-800">
            {registrosBascula.filter(r => !r.pesoNeto || r.pesoNeto === '-').length}
          </div>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">Total Toneladas</div>
          <div className="text-2xl text-purple-800">
            {registrosBascula.reduce((sum, r) => {
              const peso = r.pesoBruto ? parseFloat(r.pesoBruto.toString().replace(/,/g, '')) : 0;
              return sum + (isNaN(peso) ? 0 : peso / 1000);
            }, 0).toFixed(2)}
          </div>
        </div>
      </div>

      {/* Recuadro de Filtros */}
      <div className="bg-white rounded-lg border-2 border-gray-300 p-4 mb-4" style={{ display: mostrarFiltros ? 'block' : 'none' }}>
        <h3 className="text-center mb-4">Filtros</h3>
        <div className="grid grid-cols-5 gap-4 mb-3">
          {/* Fila 1 */}
          <div>
            <input
              type="text"
              placeholder="Captura Ticket"
              className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 placeholder-gray-400 text-[15px]"
            />
          </div>
          <div>
            <input
              type="text"
              placeholder="Captura Boleta"
              className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 placeholder-gray-400 text-[15px]"
            />
          </div>
          <div>
            <input
              type="text"
              placeholder="Captura Origen"
              className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 placeholder-gray-400 text-[15px]"
            />
          </div>
          <div>
            <input
              type="text"
              placeholder="Captura Productor"
              className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 placeholder-gray-400 text-[15px]"
            />
          </div>
          <div className="flex items-center gap-4">
            <input
              type="text"
              placeholder="Captura Comprador"
              className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 placeholder-gray-400 text-[15px]"
            />
          </div>
        </div>
        
        {/* Fila 2 */}
        <div className="grid grid-cols-5 gap-4">
          <div>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="w-4 h-4" />
              <span>Hoy</span>
            </label>
          </div>
          <div className="flex items-center gap-2 col-span-2">
            <span>Fecha:</span>
            <input
              type="date"
              className="border border-gray-400 rounded px-2 py-1 focus:outline-none focus:border-gray-600"
            />
            <span>:</span>
            <input
              type="date"
              className="border border-gray-400 rounded px-2 py-1 focus:outline-none focus:border-gray-600"
            />
          </div>
          <div className="col-span-2 flex justify-end">
            <button className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors flex items-center gap-2">
              <FileSpreadsheet size={20} />
              Exportar Excel
            </button>
          </div>
        </div>
      </div>

      {/* Botón + para nuevo registro */}
      <div className="mb-4 flex justify-end">
        <button 
          onClick={handleNuevoRegistro}
          className="bg-black text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-gray-800 transition-colors text-2xl"
        >
          +
        </button>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-lg border-2 border-gray-300 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-200">
            <tr className="border-b border-gray-300">
              <th className="px-4 py-3 text-left">#</th>
              <th className="px-4 py-3 text-left">No. Ticket</th>
              <th className="px-4 py-3 text-left">No. Boleta</th>
              <th className="px-4 py-3 text-left">Fecha</th>
              <th className="px-4 py-3 text-left">Origen (Municipio)</th>
              <th className="px-4 py-3 text-left">Productor</th>
              <th className="px-4 py-3 text-left">Comprador</th>
              <th className="px-4 py-3 text-left">Peso Neto</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {registrosBascula.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center text-gray-500">
                  <div className="flex flex-col items-center gap-2">
                    <p className="text-lg">No hay registros</p>
                    <p className="text-sm">Haz clic en el botón <strong>+</strong> para crear el primer registro</p>
                  </div>
                </td>
              </tr>
            ) : (
              registrosBascula.map((registro, index) => (
                <tr key={registro.id} className="border-b border-gray-300 hover:bg-gray-50">
                  <td className="px-4 py-3">{index + 1}</td>
                  <td className="px-4 py-3">{registro.ticket}</td>
                  <td className="px-4 py-3">{registro.boleta || '-'}</td>
                  <td className="px-4 py-3">{registro.fecha}</td>
                  <td className="px-4 py-3">{registro.origen}</td>
                  <td className="px-4 py-3">{registro.productor}</td>
                  <td className="px-4 py-3">{registro.comprador}</td>
                  <td className="px-4 py-3">{registro.pesoNeto || '-'}</td>
                  <td className="px-4 py-3">
                    <button 
                      className="text-gray-600 hover:text-gray-800"
                      onClick={() => onVerDetalle(registro)}
                    >
                      <Eye size={20} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}