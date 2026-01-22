import { useState } from 'react';
import { Save, ChevronDown, ChevronRight, FileText, Shield, DollarSign, CheckCircle2, AlertCircle, Plus, Trash2, Edit2 } from 'lucide-react';

export function ConfiguracionRecepcionFacturas() {
  const [seccionExpandida, setSeccionExpandida] = useState<string>('documentos');

  // 📄 CONFIGURACIÓN DE DOCUMENTOS REQUERIDOS
  const [documentos, setDocumentos] = useState([
    {
      id: 1,
      nombre: 'Identificación Oficial',
      formato: '.PDF',
      obligatorio: true,
      requiereVigencia: false,
      diasVigencia: 0,
      aplicaPersonaFisica: true,
      aplicaPersonaMoral: true,
      activo: true
    },
    {
      id: 2,
      nombre: 'Constancia de Situación Fiscal',
      formato: '.PDF',
      obligatorio: true,
      requiereVigencia: true,
      diasVigencia: 30,
      aplicaPersonaFisica: true,
      aplicaPersonaMoral: true,
      activo: true
    },
    {
      id: 3,
      nombre: 'Opinión de Cumplimiento de Obligaciones Fiscales',
      formato: '.PDF',
      obligatorio: true,
      requiereVigencia: true,
      diasVigencia: 30,
      aplicaPersonaFisica: true,
      aplicaPersonaMoral: true,
      activo: true
    },
    {
      id: 4,
      nombre: 'Acta Constitutiva',
      formato: '.PDF',
      obligatorio: true,
      requiereVigencia: false,
      diasVigencia: 0,
      aplicaPersonaFisica: false,
      aplicaPersonaMoral: true,
      activo: true
    },
    {
      id: 5,
      nombre: 'Factura XML del Productor',
      formato: '.XML',
      obligatorio: true,
      requiereVigencia: false,
      diasVigencia: 0,
      aplicaPersonaFisica: true,
      aplicaPersonaMoral: true,
      activo: true
    }
  ]);

  // 🔐 VALIDACIONES AUTOMÁTICAS
  const [validarRfcEnSAT, setValidarRfcEnSAT] = useState(false);
  const [diasAlertaVencimiento, setDiasAlertaVencimiento] = useState(7);
  const [permitirDocumentosVencidos, setPermitirDocumentosVencidos] = useState(false);
  const [validarFormatoArchivos, setValidarFormatoArchivos] = useState(true);
  const [tamanoMaximoMB, setTamanoMaximoMB] = useState(10);

  // 💰 PARÁMETROS FINANCIEROS
  const [retencionFederal, setRetencionFederal] = useState(1.3);
  const [retencionISR, setRetencionISR] = useState(0);
  const [retencionIVA, setRetencionIVA] = useState(0);
  const [aplicarRetencionAutomatica, setAplicarRetencionAutomatica] = useState(true);

  // 📊 STATUS DEL FLUJO
  const [statusFlujo, setStatusFlujo] = useState([
    {
      id: 1,
      nombre: 'PENDIENTE RFC',
      color: '#DC2626',
      descripcion: 'Productor nuevo sin RFC capturado',
      orden: 1,
      activo: true,
      bloqueaPago: true
    },
    {
      id: 2,
      nombre: 'PENDIENTE DOCUMENTOS',
      color: '#D97706',
      descripcion: 'RFC capturado, faltan documentos del expediente',
      orden: 2,
      activo: true,
      bloqueaPago: true
    },
    {
      id: 3,
      nombre: 'PENDIENTE FACTURA XML',
      color: '#F59E0B',
      descripcion: 'Documentos completos, falta XML de factura',
      orden: 3,
      activo: true,
      bloqueaPago: true
    },
    {
      id: 4,
      nombre: 'LISTO PARA SOLICITAR PAGO',
      color: '#16A34A',
      descripcion: 'Todo completo (RFC + Documentos + XML)',
      orden: 4,
      activo: true,
      bloqueaPago: false
    }
  ]);

  // 👤 REGLAS POR TIPO DE PERSONA
  const [longitudRFCFisica, setLongitudRFCFisica] = useState(13);
  const [longitudRFCMoral, setLongitudRFCMoral] = useState(12);
  const [requiereActaMoral, setRequiereActaMoral] = useState(true);

  // 📝 FORMATOS DE ARCHIVO
  const [formatosPermitidos, setFormatosPermitidos] = useState([
    { id: 1, extension: '.PDF', descripcion: 'Documentos del expediente', activo: true },
    { id: 2, extension: '.XML', descripcion: 'Factura electrónica', activo: true },
    { id: 3, extension: '.JPG', descripcion: 'Imágenes de documentos', activo: false },
    { id: 4, extension: '.PNG', descripcion: 'Imágenes de documentos', activo: false }
  ]);

  // 🔄 ESTADO DE EDICIÓN
  const [editandoStatus, setEditandoStatus] = useState<number | null>(null);
  const [editandoDocumento, setEditandoDocumento] = useState<number | null>(null);

  const toggleSeccion = (seccion: string) => {
    setSeccionExpandida(seccionExpandida === seccion ? '' : seccion);
  };

  const guardarConfiguracion = () => {
    console.log('Guardando configuración de Recepción de Facturas:', {
      documentos,
      validaciones: {
        validarRfcEnSAT,
        diasAlertaVencimiento,
        permitirDocumentosVencidos,
        validarFormatoArchivos,
        tamanoMaximoMB
      },
      parametrosFinancieros: {
        retencionFederal,
        retencionISR,
        retencionIVA,
        aplicarRetencionAutomatica
      },
      statusFlujo,
      reglasPersona: {
        longitudRFCFisica,
        longitudRFCMoral,
        requiereActaMoral
      },
      formatosPermitidos
    });
    alert('✅ Configuración de Recepción de Facturas guardada correctamente');
  };

  const toggleDocumentoActivo = (id: number) => {
    setDocumentos(documentos.map(doc => 
      doc.id === id ? { ...doc, activo: !doc.activo } : doc
    ));
  };

  const toggleFormatoActivo = (id: number) => {
    setFormatosPermitidos(formatosPermitidos.map(formato => 
      formato.id === id ? { ...formato, activo: !formato.activo } : formato
    ));
  };

  const toggleStatusActivo = (id: number) => {
    setStatusFlujo(statusFlujo.map(status => 
      status.id === id ? { ...status, activo: !status.activo } : status
    ));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl mb-2 flex items-center gap-2">
          <span>📄</span>
          <span>Configuración de Recepción de Facturas</span>
        </h2>
        <p className="text-gray-600 mb-4">
          Define documentos requeridos, validaciones automáticas, parámetros financieros y status del flujo de facturación.
        </p>
      </div>

      {/* SECCIÓN 1: DOCUMENTOS REQUERIDOS */}
      <div className="border border-gray-300 rounded-lg overflow-hidden">
        <button
          onClick={() => toggleSeccion('documentos')}
          className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <FileText className="text-orange-600" size={20} />
            <h3 className="text-lg font-medium text-gray-900">Documentos Requeridos del Expediente</h3>
          </div>
          {seccionExpandida === 'documentos' ? (
            <ChevronDown className="text-gray-600" size={20} />
          ) : (
            <ChevronRight className="text-gray-600" size={20} />
          )}
        </button>

        {seccionExpandida === 'documentos' && (
          <div className="p-6 bg-white">
            <p className="text-sm text-gray-600 mb-4">
              Configura los documentos que se solicitarán a los productores según su tipo de persona.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-100 border-b-2 border-gray-300">
                    <th className="px-4 py-3 text-left text-sm font-semibold">Activo</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Documento</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Formato</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold">Obligatorio</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold">Vigencia (días)</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold">P. Física</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold">P. Moral</th>
                  </tr>
                </thead>
                <tbody>
                  {documentos.map((doc) => (
                    <tr key={doc.id} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-4 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={doc.activo}
                          onChange={() => toggleDocumentoActivo(doc.id)}
                          className="w-4 h-4 cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <span className={doc.activo ? 'text-gray-900' : 'text-gray-400'}>
                          {doc.nombre}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">
                          {doc.formato}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {doc.obligatorio ? (
                          <span className="text-red-600 font-semibold">SÍ</span>
                        ) : (
                          <span className="text-gray-400">NO</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {doc.requiereVigencia ? (
                          <input
                            type="number"
                            value={doc.diasVigencia}
                            onChange={(e) => {
                              const newValue = parseInt(e.target.value) || 0;
                              setDocumentos(documentos.map(d => 
                                d.id === doc.id ? { ...d, diasVigencia: newValue } : d
                              ));
                            }}
                            className="w-16 border border-gray-300 rounded px-2 py-1 text-center text-sm"
                            disabled={!doc.activo}
                          />
                        ) : (
                          <span className="text-gray-400">N/A</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={doc.aplicaPersonaFisica}
                          onChange={() => {
                            setDocumentos(documentos.map(d => 
                              d.id === doc.id ? { ...d, aplicaPersonaFisica: !d.aplicaPersonaFisica } : d
                            ));
                          }}
                          className="w-4 h-4 cursor-pointer"
                          disabled={!doc.activo}
                        />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={doc.aplicaPersonaMoral}
                          onChange={() => {
                            setDocumentos(documentos.map(d => 
                              d.id === doc.id ? { ...d, aplicaPersonaMoral: !d.aplicaPersonaMoral } : d
                            ));
                          }}
                          className="w-4 h-4 cursor-pointer"
                          disabled={!doc.activo}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded">
              <p className="text-sm text-blue-800">
                <strong>💡 Nota:</strong> Los documentos marcados como obligatorios bloquearán el avance del flujo hasta que sean adjuntados.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* SECCIÓN 2: VALIDACIONES AUTOMÁTICAS */}
      <div className="border border-gray-300 rounded-lg overflow-hidden">
        <button
          onClick={() => toggleSeccion('validaciones')}
          className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Shield className="text-blue-600" size={20} />
            <h3 className="text-lg font-medium text-gray-900">Validaciones Automáticas</h3>
          </div>
          {seccionExpandida === 'validaciones' ? (
            <ChevronDown className="text-gray-600" size={20} />
          ) : (
            <ChevronRight className="text-gray-600" size={20} />
          )}
        </button>

        {seccionExpandida === 'validaciones' && (
          <div className="p-6 bg-white space-y-4">
            {/* Validar RFC en SAT */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="font-medium text-gray-900 block mb-1">Validar RFC en Portal del SAT</label>
                <p className="text-sm text-gray-600">
                  Verifica automáticamente que el RFC exista en el padrón del SAT
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={validarRfcEnSAT}
                  onChange={(e) => setValidarRfcEnSAT(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {/* Días de alerta por vencimiento */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <label className="font-medium text-gray-900 block mb-1">Días de Alerta por Vencimiento</label>
                <p className="text-sm text-gray-600">
                  Alertar cuando un documento esté próximo a vencer (días antes)
                </p>
              </div>
              <input
                type="number"
                value={diasAlertaVencimiento}
                onChange={(e) => setDiasAlertaVencimiento(parseInt(e.target.value) || 0)}
                className="w-20 border border-gray-300 rounded px-3 py-2 text-center"
                min="1"
                max="30"
              />
            </div>

            {/* Permitir documentos vencidos */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="font-medium text-gray-900 block mb-1">Permitir Documentos Vencidos</label>
                <p className="text-sm text-gray-600">
                  Permite guardar el expediente aunque los documentos estén vencidos (no recomendado)
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={permitirDocumentosVencidos}
                  onChange={(e) => setPermitirDocumentosVencidos(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {/* Validar formato de archivos */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="font-medium text-gray-900 block mb-1">Validar Formato de Archivos</label>
                <p className="text-sm text-gray-600">
                  Rechaza archivos que no cumplan con las extensiones permitidas
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={validarFormatoArchivos}
                  onChange={(e) => setValidarFormatoArchivos(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {/* Tamaño máximo de archivos */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <label className="font-medium text-gray-900 block mb-1">Tamaño Máximo de Archivos (MB)</label>
                <p className="text-sm text-gray-600">
                  Límite de peso por archivo adjunto
                </p>
              </div>
              <input
                type="number"
                value={tamanoMaximoMB}
                onChange={(e) => setTamanoMaximoMB(parseInt(e.target.value) || 1)}
                className="w-20 border border-gray-300 rounded px-3 py-2 text-center"
                min="1"
                max="50"
              />
            </div>
          </div>
        )}
      </div>

      {/* SECCIÓN 3: PARÁMETROS FINANCIEROS */}
      <div className="border border-gray-300 rounded-lg overflow-hidden">
        <button
          onClick={() => toggleSeccion('financiero')}
          className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <DollarSign className="text-green-600" size={20} />
            <h3 className="text-lg font-medium text-gray-900">Parámetros Financieros</h3>
          </div>
          {seccionExpandida === 'financiero' ? (
            <ChevronDown className="text-gray-600" size={20} />
          ) : (
            <ChevronRight className="text-gray-600" size={20} />
          )}
        </button>

        {seccionExpandida === 'financiero' && (
          <div className="p-6 bg-white space-y-4">
            {/* Retención Federal */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <label className="font-medium text-gray-900 block mb-1">Retención Federal (%)</label>
                <p className="text-sm text-gray-600">
                  Porcentaje de retención federal sobre el importe total
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={retencionFederal}
                  onChange={(e) => setRetencionFederal(parseFloat(e.target.value) || 0)}
                  className="w-24 border border-gray-300 rounded px-3 py-2 text-right"
                  step="0.1"
                  min="0"
                  max="100"
                />
                <span className="text-gray-600">%</span>
              </div>
            </div>

            {/* Retención ISR */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <label className="font-medium text-gray-900 block mb-1">Retención ISR (%)</label>
                <p className="text-sm text-gray-600">
                  Porcentaje de retención de ISR sobre el importe total
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={retencionISR}
                  onChange={(e) => setRetencionISR(parseFloat(e.target.value) || 0)}
                  className="w-24 border border-gray-300 rounded px-3 py-2 text-right"
                  step="0.1"
                  min="0"
                  max="100"
                />
                <span className="text-gray-600">%</span>
              </div>
            </div>

            {/* Retención IVA */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <label className="font-medium text-gray-900 block mb-1">Retención IVA (%)</label>
                <p className="text-sm text-gray-600">
                  Porcentaje de retención de IVA sobre el importe total
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={retencionIVA}
                  onChange={(e) => setRetencionIVA(parseFloat(e.target.value) || 0)}
                  className="w-24 border border-gray-300 rounded px-3 py-2 text-right"
                  step="0.1"
                  min="0"
                  max="100"
                />
                <span className="text-gray-600">%</span>
              </div>
            </div>

            {/* Aplicar retención automática */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="font-medium text-gray-900 block mb-1">Aplicar Retenciones Automáticamente</label>
                <p className="text-sm text-gray-600">
                  Calcula y aplica las retenciones al generar la pre-liquidación
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={aplicarRetencionAutomatica}
                  onChange={(e) => setAplicarRetencionAutomatica(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {/* Cálculo de ejemplo */}
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded">
              <p className="text-sm text-green-800 mb-2">
                <strong>📊 Ejemplo de Cálculo:</strong>
              </p>
              <div className="text-sm text-green-700 space-y-1">
                <p>• Importe: $100,000.00</p>
                <p>• Retención Federal ({retencionFederal}%): ${(100000 * retencionFederal / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                <p>• Retención ISR ({retencionISR}%): ${(100000 * retencionISR / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                <p>• Retención IVA ({retencionIVA}%): ${(100000 * retencionIVA / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                <p className="font-semibold border-t border-green-300 pt-1 mt-2">
                  • Total a Pagar: ${(100000 - (100000 * (retencionFederal + retencionISR + retencionIVA) / 100)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SECCIÓN 4: STATUS DEL FLUJO */}
      <div className="border border-gray-300 rounded-lg overflow-hidden">
        <button
          onClick={() => toggleSeccion('status')}
          className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 className="text-purple-600" size={20} />
            <h3 className="text-lg font-medium text-gray-900">Status del Flujo de Facturación</h3>
          </div>
          {seccionExpandida === 'status' ? (
            <ChevronDown className="text-gray-600" size={20} />
          ) : (
            <ChevronRight className="text-gray-600" size={20} />
          )}
        </button>

        {seccionExpandida === 'status' && (
          <div className="p-6 bg-white">
            <p className="text-sm text-gray-600 mb-4">
              Define los status que aparecerán en el flujo de facturación y su orden de aparición.
            </p>

            <div className="space-y-3">
              {statusFlujo
                .sort((a, b) => a.orden - b.orden)
                .map((status) => (
                  <div
                    key={status.id}
                    className={`border-2 rounded-lg p-4 ${
                      status.activo ? 'border-gray-300 bg-white' : 'border-gray-200 bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        {/* Toggle activo/inactivo */}
                        <input
                          type="checkbox"
                          checked={status.activo}
                          onChange={() => toggleStatusActivo(status.id)}
                          className="mt-1 w-4 h-4 cursor-pointer"
                        />

                        {/* Información del status */}
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div
                              className="w-4 h-4 rounded-full"
                              style={{ backgroundColor: status.color }}
                            />
                            <h4 className={`font-semibold ${status.activo ? 'text-gray-900' : 'text-gray-400'}`}>
                              {status.nombre}
                            </h4>
                            {status.bloqueaPago && (
                              <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded">
                                BLOQUEA PAGO
                              </span>
                            )}
                          </div>
                          <p className={`text-sm ${status.activo ? 'text-gray-600' : 'text-gray-400'}`}>
                            {status.descripcion}
                          </p>
                        </div>

                        {/* Orden */}
                        <div className="text-center">
                          <span className="text-xs text-gray-500 block mb-1">Orden</span>
                          <input
                            type="number"
                            value={status.orden}
                            onChange={(e) => {
                              const newOrden = parseInt(e.target.value) || 1;
                              setStatusFlujo(statusFlujo.map(s => 
                                s.id === status.id ? { ...s, orden: newOrden } : s
                              ));
                            }}
                            className="w-16 border border-gray-300 rounded px-2 py-1 text-center text-sm"
                            min="1"
                            disabled={!status.activo}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            <div className="mt-4 p-4 bg-purple-50 border border-purple-200 rounded">
              <p className="text-sm text-purple-800">
                <strong>💡 Nota:</strong> Los status marcados como "BLOQUEA PAGO" impedirán que se solicite el pago hasta que se complete el requisito correspondiente.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* SECCIÓN 5: REGLAS POR TIPO DE PERSONA */}
      <div className="border border-gray-300 rounded-lg overflow-hidden">
        <button
          onClick={() => toggleSeccion('persona')}
          className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <AlertCircle className="text-yellow-600" size={20} />
            <h3 className="text-lg font-medium text-gray-900">Reglas por Tipo de Persona</h3>
          </div>
          {seccionExpandida === 'persona' ? (
            <ChevronDown className="text-gray-600" size={20} />
          ) : (
            <ChevronRight className="text-gray-600" size={20} />
          )}
        </button>

        {seccionExpandida === 'persona' && (
          <div className="p-6 bg-white space-y-4">
            {/* Longitud RFC Persona Física */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <label className="font-medium text-gray-900 block mb-1">Longitud RFC Persona Física</label>
                <p className="text-sm text-gray-600">
                  Número de caracteres del RFC para personas físicas (ej: PEGJ850101ABC = 13)
                </p>
              </div>
              <input
                type="number"
                value={longitudRFCFisica}
                onChange={(e) => setLongitudRFCFisica(parseInt(e.target.value) || 13)}
                className="w-20 border border-gray-300 rounded px-3 py-2 text-center"
                min="12"
                max="14"
              />
            </div>

            {/* Longitud RFC Persona Moral */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <label className="font-medium text-gray-900 block mb-1">Longitud RFC Persona Moral</label>
                <p className="text-sm text-gray-600">
                  Número de caracteres del RFC para personas morales (ej: AGR123456ABC = 12)
                </p>
              </div>
              <input
                type="number"
                value={longitudRFCMoral}
                onChange={(e) => setLongitudRFCMoral(parseInt(e.target.value) || 12)}
                className="w-20 border border-gray-300 rounded px-3 py-2 text-center"
                min="11"
                max="13"
              />
            </div>

            {/* Requiere Acta Constitutiva */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="font-medium text-gray-900 block mb-1">Requiere Acta Constitutiva (Persona Moral)</label>
                <p className="text-sm text-gray-600">
                  Solicitar Acta Constitutiva para personas morales
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={requiereActaMoral}
                  onChange={(e) => setRequiereActaMoral(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded">
              <p className="text-sm text-yellow-800">
                <strong>⚠️ Importante:</strong> El sistema identifica automáticamente el tipo de persona según la longitud del RFC.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* SECCIÓN 6: FORMATOS DE ARCHIVO PERMITIDOS */}
      <div className="border border-gray-300 rounded-lg overflow-hidden">
        <button
          onClick={() => toggleSeccion('formatos')}
          className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <FileText className="text-indigo-600" size={20} />
            <h3 className="text-lg font-medium text-gray-900">Formatos de Archivo Permitidos</h3>
          </div>
          {seccionExpandida === 'formatos' ? (
            <ChevronDown className="text-gray-600" size={20} />
          ) : (
            <ChevronRight className="text-gray-600" size={20} />
          )}
        </button>

        {seccionExpandida === 'formatos' && (
          <div className="p-6 bg-white">
            <p className="text-sm text-gray-600 mb-4">
              Define qué extensiones de archivo estarán permitidas al adjuntar documentos.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {formatosPermitidos.map((formato) => (
                <div
                  key={formato.id}
                  className={`flex items-center justify-between p-4 border-2 rounded-lg ${
                    formato.activo ? 'border-gray-300 bg-white' : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={formato.activo}
                      onChange={() => toggleFormatoActivo(formato.id)}
                      className="w-4 h-4 cursor-pointer"
                    />
                    <div>
                      <span className={`font-medium ${formato.activo ? 'text-gray-900' : 'text-gray-400'}`}>
                        {formato.extension}
                      </span>
                      <p className={`text-sm ${formato.activo ? 'text-gray-600' : 'text-gray-400'}`}>
                        {formato.descripcion}
                      </p>
                    </div>
                  </div>
                  {formato.activo && (
                    <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded">
                      ACTIVO
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Botón de Guardar */}
      <div className="flex justify-end pt-4 border-t border-gray-300">
        <button
          onClick={guardarConfiguracion}
          className="flex items-center gap-2 bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors font-medium"
        >
          <Save size={20} />
          Guardar Configuración
        </button>
      </div>
    </div>
  );
}
