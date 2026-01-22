import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { projectId, publicAnonKey } from '/utils/supabase/info.tsx';
import { Copy, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';

export function DiagnosticoSupabase() {
  const [diagnostico, setDiagnostico] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const ejecutarDiagnostico = async () => {
    setLoading(true);
    const resultado: any = {
      timestamp: new Date().toLocaleString(),
      config: {
        projectId: projectId,
        supabaseUrl: `https://${projectId}.supabase.co`,
        hasApiKey: !!publicAnonKey,
        apiKeyLength: publicAnonKey?.length || 0,
      },
      tests: {},
    };

    // Test 1: Verificar URL
    resultado.tests.urlAccesible = {
      nombre: '🌐 URL de Supabase accesible',
      status: 'pending',
    };

    try {
      const response = await fetch(`https://${projectId}.supabase.co/rest/v1/`, {
        method: 'HEAD',
      });
      resultado.tests.urlAccesible.status = response.ok ? 'success' : 'error';
      resultado.tests.urlAccesible.detalles = `Status: ${response.status}`;
    } catch (error: any) {
      resultado.tests.urlAccesible.status = 'error';
      resultado.tests.urlAccesible.detalles = error.message;
      resultado.tests.urlAccesible.solucion = 'Verifica que tu Project ID sea correcto en Supabase';
    }

    // Test 2: Verificar tabla roles
    resultado.tests.tablaRoles = {
      nombre: '📋 Tabla "roles" existe y es accesible',
      status: 'pending',
    };

    try {
      const { data, error } = await supabase.from('roles').select('*').limit(1);
      if (error) {
        resultado.tests.tablaRoles.status = 'error';
        resultado.tests.tablaRoles.detalles = error.message;
        resultado.tests.tablaRoles.code = error.code;
        resultado.tests.tablaRoles.hint = error.hint;
        
        // Detectar si es problema de RLS
        if (error.code === 'PGRST116' || error.message.includes('permission denied') || error.message.includes('row-level security')) {
          resultado.tests.tablaRoles.solucion = '⚠️ RLS está bloqueando el acceso. Ve a la pestaña "Scripts SQL" y ejecuta el Script 2 (Desactivar RLS)';
        } else if (error.code === '42P01' || error.message.includes('does not exist')) {
          resultado.tests.tablaRoles.solucion = '⚠️ La tabla no existe. Ve a la pestaña "Scripts SQL" y ejecuta el Script 1 (Crear Tablas)';
        } else {
          resultado.tests.tablaRoles.solucion = 'Ve a la pestaña "Scripts SQL" y ejecuta ambos scripts en orden';
        }
      } else {
        resultado.tests.tablaRoles.status = 'success';
        resultado.tests.tablaRoles.detalles = `✅ Tabla accesible. Registros encontrados: ${data?.length || 0}`;
      }
    } catch (error: any) {
      resultado.tests.tablaRoles.status = 'error';
      resultado.tests.tablaRoles.detalles = error.message || 'Error desconocido';
      
      if (error.message === 'Failed to fetch' || error.message.includes('fetch')) {
        resultado.tests.tablaRoles.solucion = '🔴 Error de conexión. Posibles causas:\n1. Las tablas no existen (ejecuta Script 1)\n2. RLS está activado (ejecuta Script 2)\n3. Problema de red o CORS';
      }
    }

    // Test 3: Verificar tabla usuarios
    resultado.tests.tablaUsuarios = {
      nombre: '👤 Tabla "usuarios" existe y es accesible',
      status: 'pending',
    };

    try {
      const { data, error } = await supabase.from('usuarios').select('*').limit(1);
      if (error) {
        resultado.tests.tablaUsuarios.status = 'error';
        resultado.tests.tablaUsuarios.detalles = error.message;
        resultado.tests.tablaUsuarios.code = error.code;
        
        if (error.code === 'PGRST116' || error.message.includes('permission denied') || error.message.includes('row-level security')) {
          resultado.tests.tablaUsuarios.solucion = '⚠️ RLS está bloqueando el acceso. Ejecuta el Script 2';
        } else if (error.code === '42P01' || error.message.includes('does not exist')) {
          resultado.tests.tablaUsuarios.solucion = '⚠️ La tabla no existe. Ejecuta el Script 1';
        }
      } else {
        resultado.tests.tablaUsuarios.status = 'success';
        resultado.tests.tablaUsuarios.detalles = `✅ Tabla accesible. Registros encontrados: ${data?.length || 0}`;
      }
    } catch (error: any) {
      resultado.tests.tablaUsuarios.status = 'error';
      resultado.tests.tablaUsuarios.detalles = error.message || 'Error desconocido';
      
      if (error.message === 'Failed to fetch' || error.message.includes('fetch')) {
        resultado.tests.tablaUsuarios.solucion = 'Ejecuta los Scripts SQL en la pestaña correspondiente';
      }
    }

    // Test 4: Verificar tabla productores
    resultado.tests.tablaProductores = {
      nombre: '🌾 Tabla "productores" existe y es accesible',
      status: 'pending',
    };

    try {
      const { data, error } = await supabase.from('productores').select('*').limit(1);
      if (error) {
        resultado.tests.tablaProductores.status = 'error';
        resultado.tests.tablaProductores.detalles = error.message;
        
        if (error.code === 'PGRST116' || error.message.includes('permission denied')) {
          resultado.tests.tablaProductores.solucion = 'Ejecuta el Script 2 para desactivar RLS';
        } else if (error.code === '42P01') {
          resultado.tests.tablaProductores.solucion = 'Ejecuta el Script 1 para crear las tablas';
        }
      } else {
        resultado.tests.tablaProductores.status = 'success';
        resultado.tests.tablaProductores.detalles = `✅ Tabla accesible. Registros: ${data?.length || 0}`;
      }
    } catch (error: any) {
      resultado.tests.tablaProductores.status = 'error';
      resultado.tests.tablaProductores.detalles = error.message || 'Error desconocido';
    }

    // Test 5: Verificar tabla bascula_recepciones
    resultado.tests.tablaBascula = {
      nombre: '⚖️ Tabla "bascula_recepciones" existe',
      status: 'pending',
    };

    try {
      const { data, error } = await supabase.from('bascula_recepciones').select('*').limit(1);
      if (error) {
        resultado.tests.tablaBascula.status = 'error';
        resultado.tests.tablaBascula.detalles = error.message;
      } else {
        resultado.tests.tablaBascula.status = 'success';
        resultado.tests.tablaBascula.detalles = `✅ Tabla accesible`;
      }
    } catch (error: any) {
      resultado.tests.tablaBascula.status = 'error';
      resultado.tests.tablaBascula.detalles = error.message || 'Error desconocido';
    }

    setDiagnostico(resultado);
    setLoading(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return '✅';
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      default:
        return '⏳';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'bg-green-50 border-green-200';
      case 'error':
        return 'bg-red-50 border-red-200';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          🔍 Diagnóstico de Conexión Supabase
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          Ejecuta este diagnóstico para verificar que la conexión a Supabase funciona correctamente.
        </p>

        <button
          onClick={ejecutarDiagnostico}
          disabled={loading}
          className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? '🔄 Ejecutando diagnóstico...' : '▶️ Ejecutar Diagnóstico'}
        </button>
      </div>

      {/* Instrucciones iniciales - Mostrar siempre */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-6 mb-6">
        <h4 className="font-semibold text-purple-900 mb-3 flex items-center gap-2">
          <span className="text-2xl">📚</span>
          Guía Rápida de Configuración
        </h4>
        
        <div className="space-y-4">
          <div className="bg-white rounded-lg p-4 border border-purple-100">
            <h5 className="font-semibold text-purple-800 mb-2">
              🔗 Paso 1: Abrir Supabase SQL Editor
            </h5>
            <p className="text-sm text-gray-700 mb-3">
              Abre el SQL Editor de tu proyecto de Supabase:
            </p>
            <a
              href={`https://supabase.com/dashboard/project/${projectId}/sql/new`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors text-sm"
            >
              <ExternalLink className="w-4 h-4" />
              Abrir SQL Editor en Supabase
            </a>
          </div>

          <div className="bg-white rounded-lg p-4 border border-purple-100">
            <h5 className="font-semibold text-purple-800 mb-2">
              📝 Paso 2: Ejecutar Scripts
            </h5>
            <p className="text-sm text-gray-700 mb-3">
              Ve a la pestaña <strong>\"Scripts SQL\"</strong> en el menú de Configuración y ejecuta los scripts en orden.
            </p>
            <div className="space-y-2 text-sm text-gray-700">
              <div className="flex items-center gap-2">
                <span className="bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">1</span>
                <strong>Script 1: Crear Tablas</strong> - Ejecutar PRIMERO
              </div>
              <div className="flex items-center gap-2">
                <span className="bg-orange-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">2</span>
                <strong>Script 2: Desactivar RLS</strong> - Ejecutar SEGUNDO
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 border border-purple-100">
            <h5 className="font-semibold text-purple-800 mb-2">
              ✅ Paso 3: Verificar
            </h5>
            <p className="text-sm text-gray-700">
              Después de ejecutar los scripts, haz click en "▶️ Ejecutar Diagnóstico" arriba para verificar que todo funcione.
            </p>
          </div>
        </div>
      </div>

      {diagnostico && (
        <div className="space-y-4">
          {/* Configuración */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2">📊 Configuración</h4>
            <div className="space-y-1 text-sm">
              <p>
                <strong>Project ID:</strong>{' '}
                <code className="bg-white px-2 py-1 rounded text-xs">
                  {diagnostico.config.projectId}
                </code>
              </p>
              <p>
                <strong>URL:</strong>{' '}
                <code className="bg-white px-2 py-1 rounded text-xs">
                  {diagnostico.config.supabaseUrl}
                </code>
              </p>
              <p>
                <strong>API Key:</strong>{' '}
                {diagnostico.config.hasApiKey ? (
                  <span className="text-green-600">
                    ✅ Configurada ({diagnostico.config.apiKeyLength} caracteres)
                  </span>
                ) : (
                  <span className="text-red-600">❌ No configurada</span>
                )}
              </p>
              <p className="text-xs text-gray-500 mt-2">
                Ejecutado: {diagnostico.timestamp}
              </p>
            </div>
          </div>

          {/* Tests */}
          <div className="space-y-3">
            {Object.entries(diagnostico.tests).map(([key, test]: [string, any]) => (
              <div
                key={key}
                className={`border rounded-lg p-4 ${getStatusColor(test.status)}`}
              >
                <div className="flex items-start gap-2">
                  <span className="text-xl">{getStatusIcon(test.status)}</span>
                  <div className="flex-1">
                    <h5 className="font-semibold text-gray-800 mb-1">{test.nombre}</h5>
                    {test.detalles && (
                      <p className="text-sm text-gray-700">{test.detalles}</p>
                    )}
                    {test.code && (
                      <p className="text-xs text-gray-600 mt-1">Código: {test.code}</p>
                    )}
                    {test.hint && (
                      <p className="text-xs text-gray-600 mt-1">Sugerencia: {test.hint}</p>
                    )}
                    {test.solucion && (
                      <div className="mt-2 bg-white border border-gray-300 rounded p-2">
                        <p className="text-sm font-semibold text-gray-800">
                          💡 Solución:
                        </p>
                        <p className="text-sm text-gray-700">{test.solucion}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Resumen */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <h4 className="font-semibold text-gray-800 mb-2">📝 Resumen</h4>
            <div className="space-y-2 text-sm">
              {Object.values(diagnostico.tests).every(
                (t: any) => t.status === 'success'
              ) ? (
                <div className="flex items-center gap-2 text-green-700">
                  <span className="text-2xl">🎉</span>
                  <p>
                    <strong>¡Todo funciona correctamente!</strong> La conexión a Supabase
                    está configurada y las tablas son accesibles.
                  </p>
                </div>
              ) : (
                <div className="flex items-start gap-2 text-red-700">
                  <span className="text-2xl">⚠️</span>
                  <div>
                    <p className="font-semibold mb-2">
                      Hay problemas que necesitan resolverse:
                    </p>
                    <ol className="list-decimal list-inside space-y-1 text-sm">
                      {Object.values(diagnostico.tests)
                        .filter((t: any) => t.status === 'error')
                        .map((test: any, index) => (
                          <li key={index}>{test.nombre}</li>
                        ))}
                    </ol>
                    <div className="mt-3 bg-yellow-50 border border-yellow-300 rounded p-3">
                      <p className="font-semibold text-yellow-900 mb-2">
                        🔧 Pasos sugeridos:
                      </p>
                      <ol className="list-decimal list-inside space-y-1 text-sm text-yellow-800">
                        <li>
                          Ejecuta el script{' '}
                          <code className="bg-white px-1 rounded">
                            /database/quick_init.sql
                          </code>{' '}
                          para crear las tablas
                        </li>
                        <li>
                          Ejecuta el script{' '}
                          <code className="bg-white px-1 rounded">
                            /database/EJECUTAR_PRIMERO.sql
                          </code>{' '}
                          para desactivar RLS
                        </li>
                        <li>Recarga esta página y ejecuta el diagnóstico de nuevo</li>
                      </ol>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}