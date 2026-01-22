import { useState } from 'react';
import { X, Database } from 'lucide-react';
import { InicializarBD } from '@/app/components/InicializarBD';
import { ScriptsSQL } from '@/app/components/ScriptsSQL';
import { DiagnosticoSupabase } from '@/app/components/DiagnosticoSupabase';
import { AnalisisAlineacion } from '@/app/components/AnalisisAlineacion';
import { CorreccionCalibres } from '@/app/components/CorreccionCalibres';

interface GestionBDProps {
  onClose: () => void;
}

export function GestionBD({ onClose }: GestionBDProps) {
  const [activeTab, setActiveTab] = useState('Inicializar BD');

  const bdTabs = [
    'Inicializar BD',
    'Scripts SQL',
    'Diagnóstico BD',
    'Análisis de Alineación',
    'Corrección Calibres'
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-6xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-900 to-blue-800">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg">
              <Database className="text-white" size={24} />
            </div>
            <h2 className="text-2xl font-bold text-white">Gestión de Base de Datos</h2>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Pestañas de Navegación */}
        <div className="flex gap-2 border-b border-gray-300 overflow-x-auto px-6 bg-gray-50">
          {bdTabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 transition-colors whitespace-nowrap font-medium ${
                activeTab === tab
                  ? 'border-b-2 border-blue-600 text-blue-600 bg-white'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Contenido de la Pestaña Activa */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'Inicializar BD' && (
            <div>
              <InicializarBD onClose={() => {}} isEmbedded={true} />
            </div>
          )}

          {activeTab === 'Scripts SQL' && (
            <ScriptsSQL />
          )}

          {activeTab === 'Diagnóstico BD' && (
            <DiagnosticoSupabase />
          )}

          {activeTab === 'Análisis de Alineación' && (
            <AnalisisAlineacion />
          )}

          {activeTab === 'Corrección Calibres' && (
            <CorreccionCalibres />
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-medium"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
