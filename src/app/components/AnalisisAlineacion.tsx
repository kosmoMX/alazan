import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { CheckCircle2, XCircle, AlertTriangle, RefreshCw, Database } from 'lucide-react';

interface ResultadoAnalisis {
  catalogo: string;
  tabla: string;
  estado: 'ok' | 'error' | 'warning';
  mensaje: string;
  registros_bd: number;
  campos_verificados: string[];
  datos_ejemplo: any[];
}

export function AnalisisAlineacion() {
  const [resultados, setResultados] = useState<ResultadoAnalisis[]>([]);
  const [analizando, setAnalizando] = useState(false);
  const [ultimoAnalisis, setUltimoAnalisis] = useState<Date | null>(null);

  const analizarAlineacion = async () => {
    setAnalizando(true);
    const nuevosResultados: ResultadoAnalisis[] = [];

    try {
      // 1. Analizar Granos
      const { data: granos, error: granosError } = await supabase
        .from('granos_catalogo')
        .select('*');

      if (granosError) {
        nuevosResultados.push({
          catalogo: '🌾 Granos',
          tabla: 'granos_catalogo',
          estado: 'error',
          mensaje: `Error al conectar: ${granosError.message}`,
          registros_bd: 0,
          campos_verificados: [],
          datos_ejemplo: []
        });
      } else {
        const camposEsperados = ['id', 'nombre', 'requiere_analisis', 'activo'];
        const camposActuales = granos.length > 0 ? Object.keys(granos[0]) : [];
        const camposCorrectos = camposEsperados.every(campo => camposActuales.includes(campo));

        nuevosResultados.push({
          catalogo: '🌾 Granos',
          tabla: 'granos_catalogo',
          estado: camposCorrectos ? 'ok' : 'warning',
          mensaje: camposCorrectos 
            ? `✅ Estructura correcta | ${granos.length} registros encontrados`
            : `⚠️ Faltan campos: ${camposEsperados.filter(c => !camposActuales.includes(c)).join(', ')}`,
          registros_bd: granos.length,
          campos_verificados: camposEsperados,
          datos_ejemplo: granos.slice(0, 3)
        });
      }

      // 2. Analizar Calibres
      const { data: calibres, error: calibresError } = await supabase
        .from('calibres_catalogo')
        .select('*');

      if (calibresError) {
        nuevosResultados.push({
          catalogo: '📏 Calibres',
          tabla: 'calibres_catalogo',
          estado: 'error',
          mensaje: `Error al conectar: ${calibresError.message}`,
          registros_bd: 0,
          campos_verificados: [],
          datos_ejemplo: []
        });
      } else {
        const camposEsperados = ['id', 'calibre', 'activo'];
        const camposActuales = calibres.length > 0 ? Object.keys(calibres[0]) : [];
        const camposCorrectos = camposEsperados.every(campo => camposActuales.includes(campo));

        nuevosResultados.push({
          catalogo: '📏 Calibres',
          tabla: 'calibres_catalogo',
          estado: camposCorrectos ? 'ok' : 'warning',
          mensaje: camposCorrectos 
            ? `✅ Estructura correcta | ${calibres.length} registros encontrados`
            : `⚠️ Estructura incorrecta`,
          registros_bd: calibres.length,
          campos_verificados: camposEsperados,
          datos_ejemplo: calibres.slice(0, 6)
        });
      }

      // 3. Analizar Compradores
      const { data: compradores, error: compradoresError } = await supabase
        .from('compradores_catalogo')
        .select('*');

      if (compradoresError) {
        nuevosResultados.push({
          catalogo: '🏢 Compradores',
          tabla: 'compradores_catalogo',
          estado: 'error',
          mensaje: `Error al conectar: ${compradoresError.message}`,
          registros_bd: 0,
          campos_verificados: [],
          datos_ejemplo: []
        });
      } else {
        const camposEsperados = ['id', 'nombre', 'telefono', 'activo'];
        const camposActuales = compradores.length > 0 ? Object.keys(compradores[0]) : [];
        const camposCorrectos = camposEsperados.every(campo => camposActuales.includes(campo));

        nuevosResultados.push({
          catalogo: '🏢 Compradores',
          tabla: 'compradores_catalogo',
          estado: camposCorrectos ? 'ok' : 'warning',
          mensaje: camposCorrectos 
            ? `✅ Estructura correcta | ${compradores.length} registros encontrados`
            : `⚠️ Estructura incorrecta`,
          registros_bd: compradores.length,
          campos_verificados: camposEsperados,
          datos_ejemplo: compradores.slice(0, 3)
        });
      }

      // 4. Analizar Orígenes
      const { data: origenes, error: origenesError } = await supabase
        .from('origenes_catalogo')
        .select('*');

      if (origenesError) {
        nuevosResultados.push({
          catalogo: '📍 Orígenes',
          tabla: 'origenes_catalogo',
          estado: 'error',
          mensaje: `Error al conectar: ${origenesError.message}`,
          registros_bd: 0,
          campos_verificados: [],
          datos_ejemplo: []
        });
      } else {
        const camposEsperados = ['id', 'municipio', 'estado', 'region', 'activo'];
        const camposActuales = origenes.length > 0 ? Object.keys(origenes[0]) : [];
        const camposCorrectos = camposEsperados.every(campo => camposActuales.includes(campo));

        nuevosResultados.push({
          catalogo: '📍 Orígenes',
          tabla: 'origenes_catalogo',
          estado: camposCorrectos ? 'ok' : 'warning',
          mensaje: camposCorrectos 
            ? `✅ Estructura correcta | ${origenes.length} registros encontrados`
            : `⚠️ Estructura incorrecta`,
          registros_bd: origenes.length,
          campos_verificados: camposEsperados,
          datos_ejemplo: origenes.slice(0, 3)
        });
      }

      // 5. Analizar Bancos
      const { data: bancos, error: bancosError } = await supabase
        .from('bancos_catalogo')
        .select('*');

      if (bancosError) {
        nuevosResultados.push({
          catalogo: '🏦 Bancos',
          tabla: 'bancos_catalogo',
          estado: 'error',
          mensaje: `Error al conectar: ${bancosError.message}`,
          registros_bd: 0,
          campos_verificados: [],
          datos_ejemplo: []
        });
      } else {
        const camposEsperados = ['id', 'nombre_banco', 'codigo_banco', 'activo'];
        const camposActuales = bancos.length > 0 ? Object.keys(bancos[0]) : [];
        const camposCorrectos = camposEsperados.every(campo => camposActuales.includes(campo));

        nuevosResultados.push({
          catalogo: '🏦 Bancos',
          tabla: 'bancos_catalogo',
          estado: camposCorrectos ? 'ok' : 'warning',
          mensaje: camposCorrectos 
            ? `✅ Estructura correcta | ${bancos.length} registros encontrados`
            : `⚠️ Estructura incorrecta`,
          registros_bd: bancos.length,
          campos_verificados: camposEsperados,
          datos_ejemplo: bancos.slice(0, 5)
        });
      }

    } catch (error) {
      console.error('Error general en análisis:', error);
    }

    setResultados(nuevosResultados);
    setUltimoAnalisis(new Date());
    setAnalizando(false);
  };

  useEffect(() => {
    analizarAlineacion();
  }, []);

  const catalogosOk = resultados.filter(r => r.estado === 'ok').length;
  const catalogosError = resultados.filter(r => r.estado === 'error').length;
  const catalogosWarning = resultados.filter(r => r.estado === 'warning').length;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Database className="w-8 h-8" />
            <div>
              <h2 className="text-2xl font-bold">Análisis de Alineación</h2>
              <p className="text-indigo-100 text-sm">
                Verificación de estructura y datos entre Supabase y la aplicación
              </p>
            </div>
          </div>
          <button
            onClick={analizarAlineacion}
            disabled={analizando}
            className="flex items-center gap-2 bg-white text-indigo-600 px-4 py-2 rounded-lg font-semibold hover:bg-indigo-50 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${analizando ? 'animate-spin' : ''}`} />
            {analizando ? 'Analizando...' : 'Analizar'}
          </button>
        </div>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
            <div>
              <p className="text-2xl font-bold text-green-700">{catalogosOk}</p>
              <p className="text-sm text-green-600">Catálogos OK</p>
            </div>
          </div>
        </div>

        <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-8 h-8 text-yellow-600" />
            <div>
              <p className="text-2xl font-bold text-yellow-700">{catalogosWarning}</p>
              <p className="text-sm text-yellow-600">Advertencias</p>
            </div>
          </div>
        </div>

        <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <XCircle className="w-8 h-8 text-red-600" />
            <div>
              <p className="text-2xl font-bold text-red-700">{catalogosError}</p>
              <p className="text-sm text-red-600">Errores</p>
            </div>
          </div>
        </div>
      </div>

      {/* Resultados Detallados */}
      <div className="space-y-4">
        {resultados.map((resultado, index) => (
          <div
            key={index}
            className={`border-2 rounded-lg p-5 ${
              resultado.estado === 'ok'
                ? 'bg-green-50 border-green-300'
                : resultado.estado === 'warning'
                ? 'bg-yellow-50 border-yellow-300'
                : 'bg-red-50 border-red-300'
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                {resultado.estado === 'ok' && <CheckCircle2 className="w-6 h-6 text-green-600" />}
                {resultado.estado === 'warning' && <AlertTriangle className="w-6 h-6 text-yellow-600" />}
                {resultado.estado === 'error' && <XCircle className="w-6 h-6 text-red-600" />}
                <div>
                  <h3 className="font-bold text-lg">{resultado.catalogo}</h3>
                  <p className="text-sm text-gray-600">Tabla: {resultado.tabla}</p>
                </div>
              </div>
              <span className="text-sm font-mono bg-white px-3 py-1 rounded border">
                {resultado.registros_bd} registros
              </span>
            </div>

            <p className={`text-sm mb-3 ${
              resultado.estado === 'ok'
                ? 'text-green-700'
                : resultado.estado === 'warning'
                ? 'text-yellow-700'
                : 'text-red-700'
            }`}>
              {resultado.mensaje}
            </p>

            {resultado.campos_verificados.length > 0 && (
              <div className="mb-3">
                <p className="text-xs font-semibold text-gray-700 mb-2">Campos verificados:</p>
                <div className="flex flex-wrap gap-2">
                  {resultado.campos_verificados.map((campo) => (
                    <span
                      key={campo}
                      className="text-xs bg-white border border-gray-300 rounded px-2 py-1 font-mono"
                    >
                      {campo}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {resultado.datos_ejemplo.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-700 mb-2">Datos de ejemplo:</p>
                <div className="bg-white border border-gray-300 rounded p-3 overflow-x-auto">
                  <pre className="text-xs font-mono">
                    {JSON.stringify(resultado.datos_ejemplo, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Último análisis */}
      {ultimoAnalisis && (
        <div className="text-center text-sm text-gray-500">
          Último análisis: {ultimoAnalisis.toLocaleString('es-MX')}
        </div>
      )}
    </div>
  );
}
