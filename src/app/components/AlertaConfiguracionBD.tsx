import { AlertTriangle, ExternalLink, CheckCircle, RefreshCw } from 'lucide-react';
import { projectId } from '/utils/supabase/info.tsx';

interface AlertaConfiguracionBDProps {
  error?: string;
  onRetry?: () => void;
}

export function AlertaConfiguracionBD({ error, onRetry }: AlertaConfiguracionBDProps) {
  return (
    <div className="bg-white rounded-lg shadow-2xl border-2 border-red-500">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-600 to-orange-600 text-white p-6 rounded-t-lg">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-10 h-10" />
          <div>
            <h2 className="text-2xl font-bold">⚠️ Base de Datos No Configurada</h2>
            <p className="text-red-100 mt-1">
              No se puede conectar a Supabase. Sigue estos pasos para configurar la base de datos.
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-6">
        {/* Error message */}
        {error && (
          <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4">
            <h3 className="font-bold text-red-900 mb-2 flex items-center gap-2">
              🔴 Error detectado:
            </h3>
            <p className="text-sm text-red-800 font-mono bg-white p-2 rounded">
              {error}
            </p>
          </div>
        )}

        {/* Explicación del problema */}
        <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4">
          <h3 className="font-bold text-red-900 mb-2 flex items-center gap-2">
            🔴 ¿Por qué veo este mensaje?
          </h3>
          <p className="text-sm text-red-800">
            La aplicación no puede acceder a la base de datos porque:
          </p>
          <ul className="list-disc list-inside text-sm text-red-800 mt-2 space-y-1">
            <li>Las tablas aún no han sido creadas en Supabase</li>
            <li>Las políticas de seguridad (RLS) están bloqueando el acceso</li>
          </ul>
        </div>

        {/* Paso 1 */}
        <div className="border-2 border-purple-300 rounded-lg p-5 bg-purple-50">
          <div className="flex items-center gap-2 mb-3">
            <div className="bg-purple-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold">
              1
            </div>
            <h3 className="font-bold text-purple-900 text-lg">
              Abre el SQL Editor de Supabase
            </h3>
          </div>
          <p className="text-sm text-purple-800 mb-3 ml-10">
            Haz clic en este botón para abrir el SQL Editor en una nueva pestaña:
          </p>
          <div className="ml-10">
            <a
              href={`https://supabase.com/dashboard/project/${projectId}/sql/new`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg transition-colors font-semibold shadow-lg"
            >
              <ExternalLink className="w-5 h-5" />
              Abrir SQL Editor en Supabase
            </a>
          </div>
        </div>

        {/* Paso 2 */}
        <div className="border-2 border-green-300 rounded-lg p-5 bg-green-50">
          <div className="flex items-center gap-2 mb-3">
            <div className="bg-green-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold">
              2
            </div>
            <h3 className="font-bold text-green-900 text-lg">
              Copia y ejecuta el Script 1 (Crear Tablas)
            </h3>
          </div>
          <div className="ml-10 space-y-3">
            <p className="text-sm text-green-800">
              En tu aplicación:
            </p>
            <ol className="list-decimal list-inside text-sm text-green-800 space-y-1">
              <li>Ve a <strong>Configuración → Scripts SQL</strong></li>
              <li>Haz clic en <strong>"Copiar Script"</strong> del Script 1</li>
              <li>Pega el script en el SQL Editor de Supabase</li>
              <li>Presiona <strong>"RUN"</strong> o <code className="bg-white px-2 py-1 rounded">Ctrl + Enter</code></li>
              <li>Espera a que termine (verás "Tablas creadas correctamente")</li>
            </ol>
          </div>
        </div>

        {/* Paso 3 */}
        <div className="border-2 border-orange-300 rounded-lg p-5 bg-orange-50">
          <div className="flex items-center gap-2 mb-3">
            <div className="bg-orange-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold">
              3
            </div>
            <h3 className="font-bold text-orange-900 text-lg">
              Copia y ejecuta el Script 2 (Desactivar RLS)
            </h3>
          </div>
          <div className="ml-10 space-y-3">
            <p className="text-sm text-orange-800">
              <strong>MUY IMPORTANTE:</strong> Este paso es OBLIGATORIO
            </p>
            <ol className="list-decimal list-inside text-sm text-orange-800 space-y-1">
              <li>En <strong>Configuración → Scripts SQL</strong></li>
              <li>Haz clic en <strong>"Copiar Script"</strong> del Script 2</li>
              <li>Pega el script en una <strong>nueva query</strong> en Supabase</li>
              <li>Presiona <strong>"RUN"</strong></li>
              <li>Deberías ver "✅ RLS DESACTIVADO" en todas las tablas</li>
            </ol>
          </div>
        </div>

        {/* Paso 4 */}
        <div className="border-2 border-blue-300 rounded-lg p-5 bg-blue-50">
          <div className="flex items-center gap-2 mb-3">
            <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold">
              4
            </div>
            <h3 className="font-bold text-blue-900 text-lg">
              Recarga la aplicación
            </h3>
          </div>
          <div className="ml-10">
            <p className="text-sm text-blue-800 mb-3">
              Después de ejecutar ambos scripts:
            </p>
            <ol className="list-decimal list-inside text-sm text-blue-800 space-y-1">
              <li>Presiona <code className="bg-white px-2 py-1 rounded font-mono">F5</code> para recargar</li>
              <li>Ve a <strong>Configuración → Diagnóstico BD</strong></li>
              <li>Ejecuta el diagnóstico para verificar que todo funcione</li>
            </ol>
          </div>
        </div>

        {/* Video Tutorial (opcional) */}
        <div className="bg-gray-50 border border-gray-300 rounded-lg p-4">
          <h3 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            ¿Necesitas ayuda visual?
          </h3>
          <p className="text-sm text-gray-700">
            Si prefieres, puedes ir a <strong>Configuración → Scripts SQL</strong> donde encontrarás instrucciones detalladas con los scripts listos para copiar.
          </p>
        </div>

        {/* Warning */}
        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-yellow-800 mb-1">
                ⚠️ IMPORTANTE: No omitas el Script 2
              </p>
              <p className="text-xs text-yellow-700">
                Muchos usuarios olvidan ejecutar el Script 2 (Desactivar RLS) y por eso la aplicación no funciona. 
                Asegúrate de ejecutar <strong>AMBOS</strong> scripts en orden.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-100 p-4 flex justify-between items-center">
        <p className="text-sm text-gray-600">
          💡 Tiempo estimado: 2-3 minutos
        </p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="text-gray-600 hover:text-gray-800 text-sm underline"
          >
            Reintentar
          </button>
        )}
      </div>
    </div>
  );
}