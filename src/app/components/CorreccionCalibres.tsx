import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Copy, Database } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export function CorreccionCalibres() {
  const [ejecutando, setEjecutando] = useState(false);
  const [resultado, setResultado] = useState<{ exito: boolean; mensaje: string } | null>(null);

  const scriptSQL = `-- Eliminar calibres incorrectos
DELETE FROM calibres_catalogo;

-- Insertar calibres CORRECTOS para garbanzo (GRANOS POR ONZA)
INSERT INTO calibres_catalogo (calibre, activo) VALUES
('44.01-46.00', true),
('46.01-48.00', true),
('48.01-50.00', true),
('50.01-52.00', true),
('52.01-54.00', true);`;

  const calibresCorrectos = [
    { calibre: '44.01-46.00', descripcion: 'Extra Grande', descuento: 0 },
    { calibre: '46.01-48.00', descripcion: 'Grande', descuento: 500 },
    { calibre: '48.01-50.00', descripcion: 'Mediano-Grande', descuento: 2000 },
    { calibre: '50.01-52.00', descripcion: 'Mediano', descuento: 3000 },
    { calibre: '52.01-54.00', descripcion: 'Chico', descuento: 3500 }
  ];

  const copiarScript = () => {
    try {
      navigator.clipboard.writeText(scriptSQL);
      toast.success('Script copiado al portapapeles');
    } catch (error) {
      // Si falla el portapapeles, seleccionar el texto manualmente
      const scriptElement = document.getElementById('sql-script-text');
      if (scriptElement) {
        const range = document.createRange();
        range.selectNodeContents(scriptElement);
        const selection = window.getSelection();
        if (selection) {
          selection.removeAllRanges();
          selection.addRange(range);
          toast.info('Texto seleccionado - Usa Ctrl+C para copiar');
        }
      } else {
        toast.error('No se pudo copiar. Por favor selecciona el texto manualmente.');
      }
    }
  };

  const ejecutarCorreccion = async () => {
    setEjecutando(true);
    try {
      // 1. Eliminar calibres existentes
      const { error: deleteError } = await supabase
        .from('calibres_catalogo')
        .delete()
        .neq('id', 0); // Eliminar todos

      if (deleteError) {
        setResultado({
          exito: false,
          mensaje: `Error al eliminar calibres: ${deleteError.message}`
        });
        return;
      }

      // 2. Insertar calibres correctos
      const { data, error: insertError } = await supabase
        .from('calibres_catalogo')
        .insert(calibresCorrectos.map(c => ({ calibre: c.calibre, activo: true })))
        .select();

      if (insertError) {
        setResultado({
          exito: false,
          mensaje: `Error al insertar calibres: ${insertError.message}`
        });
        return;
      }

      setResultado({
        exito: true,
        mensaje: `✅ Calibres actualizados correctamente. Se insertaron ${data.length} registros.`
      });

      toast.success('Calibres corregidos exitosamente');
    } catch (error: any) {
      setResultado({
        exito: false,
        mensaje: `Error inesperado: ${error.message}`
      });
    } finally {
      setEjecutando(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-lg p-6">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-8 h-8" />
          <div>
            <h3 className="text-xl font-bold">Corrección de Calibres de Garbanzo</h3>
            <p className="text-amber-100 text-sm">
              Los calibres deben usar el formato de GRANOS POR ONZA (g/oz)
            </p>
          </div>
        </div>
      </div>

      {/* Explicación */}
      <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-5">
        <h4 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
          <Database className="w-5 h-5" />
          ¿Por qué esta corrección?
        </h4>
        <div className="text-sm text-blue-800 space-y-2">
          <p>
            ❌ <strong>Formato incorrecto:</strong> 12mm, 11mm, 10mm, 9mm, 8mm, 7mm
          </p>
          <p>
            ✅ <strong>Formato correcto:</strong> 44.01-46.00, 46.01-48.00, 48.01-50.00, 50.01-52.00, 52.01-54.00
          </p>
          <p className="mt-3 bg-white p-3 rounded border border-blue-300">
            <strong>Nota técnica:</strong> Los calibres representan cuántos granos de garbanzo entran en una onza (peso).
            A menor número = granos más grandes = mejor calidad = menos descuento.
          </p>
        </div>
      </div>

      {/* Tabla de Calibres Correctos */}
      <div className="bg-white border-2 border-gray-300 rounded-lg p-5">
        <h4 className="font-bold text-gray-800 mb-3">📏 Calibres Correctos (GRANOS POR ONZA)</h4>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-green-600 text-white">
                <th className="border border-gray-300 px-4 py-2 text-left">Calibre</th>
                <th className="border border-gray-300 px-4 py-2 text-left">Descripción</th>
                <th className="border border-gray-300 px-4 py-2 text-right">Descuento (kg/ton)</th>
                <th className="border border-gray-300 px-4 py-2 text-center">Código</th>
              </tr>
            </thead>
            <tbody>
              {calibresCorrectos.map((calibre, index) => (
                <tr key={index} className="hover:bg-green-50">
                  <td className="border border-gray-300 px-4 py-2 font-bold text-green-800">
                    {calibre.calibre}
                  </td>
                  <td className="border border-gray-300 px-4 py-2">{calibre.descripcion}</td>
                  <td className="border border-gray-300 px-4 py-2 text-right font-mono">
                    {calibre.descuento.toLocaleString('es-MX')}
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-center">
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-mono">
                      DC{index + 1}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Script SQL */}
      <div className="bg-gray-900 text-gray-100 rounded-lg p-5">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-bold text-white">📜 Script SQL de Corrección</h4>
          <button
            onClick={copiarScript}
            className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-white px-3 py-1.5 rounded text-sm transition-colors"
          >
            <Copy className="w-4 h-4" />
            Copiar
          </button>
        </div>
        <pre className="text-xs font-mono bg-black rounded p-4 overflow-x-auto border border-gray-700" id="sql-script-text">
          {scriptSQL}
        </pre>
      </div>

      {/* Botón de Ejecución */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg p-6">
        <h4 className="font-bold text-lg mb-2">🚀 Ejecutar Corrección Automática</h4>
        <p className="text-green-100 text-sm mb-4">
          Esto eliminará los calibres incorrectos e insertará los correctos directamente en Supabase
        </p>
        <button
          onClick={ejecutarCorreccion}
          disabled={ejecutando}
          className="bg-white text-green-700 px-6 py-3 rounded-lg font-bold hover:bg-green-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <Database className="w-5 h-5" />
          {ejecutando ? 'Ejecutando...' : 'Ejecutar Corrección Ahora'}
        </button>
      </div>

      {/* Resultado */}
      {resultado && (
        <div
          className={`border-2 rounded-lg p-5 ${
            resultado.exito
              ? 'bg-green-50 border-green-300'
              : 'bg-red-50 border-red-300'
          }`}
        >
          <div className="flex items-start gap-3">
            {resultado.exito ? (
              <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <h4
                className={`font-bold mb-1 ${
                  resultado.exito ? 'text-green-800' : 'text-red-800'
                }`}
              >
                {resultado.exito ? 'Corrección Exitosa' : 'Error en la Corrección'}
              </h4>
              <p
                className={`text-sm ${
                  resultado.exito ? 'text-green-700' : 'text-red-700'
                }`}
              >
                {resultado.mensaje}
              </p>
              {resultado.exito && (
                <div className="mt-3 bg-white border border-green-300 rounded p-3">
                  <p className="text-sm text-gray-700">
                    <strong>Próximos pasos:</strong>
                  </p>
                  <ul className="text-sm text-gray-600 mt-2 space-y-1 list-disc list-inside">
                    <li>Ve a "Análisis de Alineación" para verificar</li>
                    <li>Revisa "Parámetros Generales → Calibres"</li>
                    <li>Los nuevos calibres ya están disponibles en toda la aplicación</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}