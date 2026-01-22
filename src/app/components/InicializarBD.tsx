import { useState } from 'react';
import { projectId, publicAnonKey } from '/utils/supabase/info';

interface InicializarBDProps {
  onClose?: () => void;
  isEmbedded?: boolean;
}

export function InicializarBD({ onClose, isEmbedded = false }: InicializarBDProps) {
  // Si no está embebido, mostrar como modal
  const content = (
    <div className="p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          📋 Inicialización de Base de Datos
        </h3>
        <p className="text-sm text-gray-600">
          Sigue estos pasos en orden para configurar la base de datos:
        </p>
      </div>

      <div className="space-y-6">
        {/* ALERTA IMPORTANTE */}
        <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4">
          <div className="flex items-start gap-2">
            <span className="text-red-600 text-2xl">⚠️</span>
            <div>
              <h4 className="font-bold text-red-900 mb-1">IMPORTANTE - Lee esto primero</h4>
              <p className="text-sm text-red-800">
                Si ves errores <strong>"Failed to fetch"</strong>, ejecuta primero el <strong>Paso 4</strong> para desactivar RLS.
              </p>
            </div>
          </div>
        </div>

        {/* Paso 1 */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
              1
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-blue-900 mb-2">Ir a Supabase SQL Editor</h4>
              <a 
                href={`https://supabase.com/dashboard/project/${projectId}/sql/new`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                🔗 Abrir SQL Editor
              </a>
            </div>
          </div>
        </div>

        {/* Paso 2 */}
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold">
              2
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-purple-900 mb-2">Copiar el Script SQL</h4>
              <p className="text-sm text-gray-700 mb-3">
                El script está en el archivo: <code className="bg-white px-2 py-1 rounded text-xs">/database/quick_init.sql</code>
              </p>
              <p className="text-sm text-gray-600 mb-3">
                O copia todo el script desde el proyecto en Figma Make.
              </p>
            </div>
          </div>
        </div>

        {/* Paso 3 */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center font-bold">
              3
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-green-900 mb-2">Ejecutar el Script</h4>
              <ol className="text-sm text-gray-700 space-y-1 list-decimal list-inside">
                <li>Pega el script completo en el SQL Editor</li>
                <li>Click en el botón <strong>"Run"</strong> o presiona <kbd className="bg-white px-2 py-1 rounded text-xs">Ctrl + Enter</kbd></li>
                <li>Espera 30-60 segundos a que termine</li>
              </ol>
            </div>
          </div>
        </div>

        {/* Paso 4 */}
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-8 h-8 bg-orange-600 text-white rounded-full flex items-center justify-center font-bold">
              4
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-orange-900 mb-2">Ejecutar Script de Políticas RLS</h4>
              <p className="text-sm text-gray-700 mb-2">
                Ejecuta el script para desactivar RLS (solo para desarrollo):
              </p>
              <p className="text-sm text-gray-600 mb-3">
                Archivo: <code className="bg-white px-2 py-1 rounded text-xs">/database/fix_rls_policies.sql</code>
              </p>
              <a 
                href={`https://supabase.com/dashboard/project/${projectId}/sql/new`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors text-sm font-medium"
              >
                🔗 Ejecutar Script RLS
              </a>
            </div>
          </div>
        </div>

        {/* Paso 5 */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center font-bold">
              5
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-green-900 mb-2">Insertar Datos Iniciales (Superusuario y Roles)</h4>
              <p className="text-sm text-gray-700 mb-2">
                Ejecuta el script para crear el superusuario y roles del sistema:
              </p>
              <p className="text-sm text-gray-600 mb-3">
                Archivo: <code className="bg-white px-2 py-1 rounded text-xs">/database/insert_superusuario.sql</code>
              </p>
              <a 
                href={`https://supabase.com/dashboard/project/${projectId}/sql/new`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
              >
                🔗 Insertar Datos Iniciales
              </a>
            </div>
          </div>
        </div>

        {/* Paso 6 */}
        <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold">
              6
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-indigo-900 mb-2">Verificar las Tablas</h4>
              <p className="text-sm text-gray-700 mb-2">
                Ve al <strong>Table Editor</strong> en Supabase y verifica que se crearon estas tablas:
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                <div className="bg-white p-2 rounded">✓ roles</div>
                <div className="bg-white p-2 rounded">✓ usuarios</div>
                <div className="bg-white p-2 rounded">✓ granos_catalogo</div>
                <div className="bg-white p-2 rounded">✓ calibres_catalogo</div>
                <div className="bg-white p-2 rounded">✓ origenes_catalogo</div>
                <div className="bg-white p-2 rounded">✓ bancos_catalogo</div>
                <div className="bg-white p-2 rounded">✓ bodegas_silos_catalogo</div>
                <div className="bg-white p-2 rounded">✓ productores</div>
                <div className="bg-white p-2 rounded">✓ bascula_recepciones</div>
                <div className="bg-white p-2 rounded">✓ analisis_calidad</div>
                <div className="bg-white p-2 rounded">✓ precios_configuracion</div>
                <div className="bg-white p-2 rounded">✓ boletas</div>
                <div className="bg-white p-2 rounded">✓ preliquidaciones</div>
                <div className="bg-white p-2 rounded">✓ volcado_bodega</div>
                <div className="bg-white p-2 rounded">✓ entregas_agrupadas</div>
                <div className="bg-white p-2 rounded">✓ facturacion_recepciones</div>
                <div className="bg-white p-2 rounded">✓ documentos_expediente</div>
                <div className="bg-white p-2 rounded">✓ solicitudes_pago</div>
              </div>
            </div>
          </div>
        </div>

        {/* Info adicional */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h4 className="font-semibold text-gray-800 mb-2">📊 Información del Proyecto</h4>
          <div className="space-y-1 text-sm text-gray-600">
            <p><strong>Project ID:</strong> <code className="bg-white px-2 py-1 rounded text-xs">{projectId}</code></p>
            <p><strong>Total de Tablas:</strong> 18 tablas principales</p>
            <p><strong>Datos Iniciales:</strong> Incluye roles, calibres, granos y bancos</p>
          </div>
        </div>

        {/* Advertencia */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-start gap-2">
            <span className="text-yellow-600 text-xl">⚠️</span>
            <div className="text-sm text-yellow-800">
              <strong>Importante:</strong> Ejecuta el script solo una vez. Si ya existen las tablas, el script las mantendrá y agregará solo los datos iniciales faltantes.
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (isEmbedded) {
    return content;
  } else {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-lg w-3/4 max-w-4xl">
          <div className="p-4">
            <button
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
              onClick={onClose}
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
            {content}
          </div>
        </div>
      </div>
    );
  }
}