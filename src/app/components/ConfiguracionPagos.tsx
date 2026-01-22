import { useState, useEffect } from 'react';
import { Save, ChevronDown, ChevronRight, DollarSign, CheckCircle2, Building2, CreditCard, Calendar, Clock, Plus, Trash2, Edit2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';

interface Sede {
  id: number;
  nombre_sede: string;
  ciudad: string;
  estado: string;
  tope_diario: number;
  activo: boolean;
}

export function ConfiguracionPagos() {
  const [seccionExpandida, setSeccionExpandida] = useState<string>('status');

  // 📊 STATUS DE PAGO
  const [statusPago, setStatusPago] = useState([
    {
      id: 1,
      nombre: 'SOLICITAR',
      color: '#3B82F6',
      descripcion: 'Listo para solicitar pago al productor',
      orden: 1,
      activo: true,
      bloqueaEdicion: false,
      requiereAprobacion: false
    },
    {
      id: 2,
      nombre: 'PAGO SOLICITADO',
      color: '#F59E0B',
      descripcion: 'Solicitud enviada a administración para autorización',
      orden: 2,
      activo: true,
      bloqueaEdicion: true,
      requiereAprobacion: true
    },
    {
      id: 3,
      nombre: 'AUTORIZADO',
      color: '#8B5CF6',
      descripcion: 'Pago autorizado por administración, pendiente de ejecutar',
      orden: 3,
      activo: true,
      bloqueaEdicion: true,
      requiereAprobacion: false
    },
    {
      id: 4,
      nombre: 'PAGADO',
      color: '#16A34A',
      descripcion: 'Pago ejecutado y completado',
      orden: 4,
      activo: true,
      bloqueaEdicion: true,
      requiereAprobacion: false
    }
  ]);

  // 💳 FORMAS DE PAGO
  const [formasPago, setFormasPago] = useState([
    { id: 1, nombre: 'Transferencia', codigo: 'TRANSFER', activo: true, requiereCLABE: true, requiereCuenta: true },
    { id: 2, nombre: 'Cheque', codigo: 'CHEQUE', activo: true, requiereCLABE: false, requiereCuenta: true },
    { id: 3, nombre: 'Efectivo', codigo: 'EFECTIVO', activo: true, requiereCLABE: false, requiereCuenta: false },
    { id: 4, nombre: 'Depósito', codigo: 'DEPOSITO', activo: false, requiereCLABE: false, requiereCuenta: true }
  ]);

  // 🏢 TOPES DIARIOS POR SEDE
  const [topesSede, setTopesSede] = useState<Sede[]>([]);

  useEffect(() => {
    const fetchTopesSede = async () => {
      const { data, error } = await supabase
        .from('sedes_catalogo')
        .select('*')
        .order('nombre_sede');

      if (error) {
        console.error('Error al cargar sedes:', error);
        toast.error('Error al cargar sedes del catálogo');
      } else {
        setTopesSede(data as Sede[]);
      }
    };

    fetchTopesSede();
  }, []);

  // 📅 DÍAS HÁBILES Y HORARIOS
  const [diasHabiles, setDiasHabiles] = useState([
    { id: 1, dia: 'Lunes', activo: true },
    { id: 2, dia: 'Martes', activo: true },
    { id: 3, dia: 'Miércoles', activo: true },
    { id: 4, dia: 'Jueves', activo: true },
    { id: 5, dia: 'Viernes', activo: true },
    { id: 6, dia: 'Sábado', activo: false },
    { id: 7, dia: 'Domingo', activo: false }
  ]);

  const [horarioLimiteSolicitud, setHorarioLimiteSolicitud] = useState('14:00');
  const [alertaDiasFestivos, setAlertaDiasFestivos] = useState(true);

  // ⏱️ TIEMPOS DEL PROCESO
  const [diasAutorizacion, setDiasAutorizacion] = useState(1);
  const [diasEjecucion, setDiasEjecucion] = useState(2);
  const [diasAlertaVencimiento, setDiasAlertaVencimiento] = useState(3);

  // 🔐 VALIDACIONES Y REQUISITOS
  const [validarTopesDiarios, setValidarTopesDiarios] = useState(true);
  const [validarDiasHabiles, setValidarDiasHabiles] = useState(true);
  const [validarHorarioLimite, setValidarHorarioLimite] = useState(true);
  const [requiereFolioPago, setRequiereFolioPago] = useState(true);
  const [requiereComprobantePago, setRequiereComprobantePago] = useState(true);
  const [permitirPagoParcial, setPermitirPagoParcial] = useState(false);
  const [montoMinimoPago, setMontoMinimoPago] = useState(100);

  // 📋 CAMPOS OBLIGATORIOS EN DETALLE DE PAGO
  const [camposObligatorios, setCamposObligatorios] = useState([
    { id: 1, campo: 'Fecha de Pago', obligatorio: true },
    { id: 2, campo: 'Importe', obligatorio: true },
    { id: 3, campo: 'Forma de Pago', obligatorio: true },
    { id: 4, campo: 'Banco', obligatorio: true },
    { id: 5, campo: 'Cuenta/CLABE', obligatorio: true },
    { id: 6, campo: 'Folio de Pago', obligatorio: true },
    { id: 7, campo: 'Comprobante', obligatorio: false }
  ]);

  const toggleSeccion = (seccion: string) => {
    setSeccionExpandida(seccionExpandida === seccion ? '' : seccion);
  };

  const guardarConfiguracion = () => {
    console.log('Guardando configuración de Pagos:', {
      statusPago,
      formasPago,
      topesSede,
      diasHabiles,
      horarios: {
        horarioLimiteSolicitud,
        alertaDiasFestivos
      },
      tiemposProceso: {
        diasAutorizacion,
        diasEjecucion,
        diasAlertaVencimiento
      },
      validaciones: {
        validarTopesDiarios,
        validarDiasHabiles,
        validarHorarioLimite,
        requiereFolioPago,
        requiereComprobantePago,
        permitirPagoParcial,
        montoMinimoPago
      },
      camposObligatorios
    });
    alert('✅ Configuración de Pagos guardada correctamente');
  };

  const toggleStatusActivo = (id: number) => {
    setStatusPago(statusPago.map(s => 
      s.id === id ? { ...s, activo: !s.activo } : s
    ));
  };

  const toggleFormaPagoActiva = (id: number) => {
    setFormasPago(formasPago.map(f => 
      f.id === id ? { ...f, activo: !f.activo } : f
    ));
  };

  const toggleSedeActiva = (id: number) => {
    setTopesSede(topesSede.map(t => 
      t.id === id ? { ...t, activo: !t.activo } : t
    ));
  };

  const toggleDiaHabil = (id: number) => {
    setDiasHabiles(diasHabiles.map(d => 
      d.id === id ? { ...d, activo: !d.activo } : d
    ));
  };

  const toggleCampoObligatorio = (id: number) => {
    setCamposObligatorios(camposObligatorios.map(c => 
      c.id === id ? { ...c, obligatorio: !c.obligatorio } : c
    ));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl mb-2 flex items-center gap-2">
          <span>💵</span>
          <span>Configuración de Pagos</span>
        </h2>
        <p className="text-gray-600 mb-4">
          Define estados de pago, formas de pago, topes diarios por sede, días hábiles y validaciones.
        </p>
      </div>

      {/* SECCIÓN 1: STATUS DE PAGO */}
      <div className="border border-gray-300 rounded-lg overflow-hidden">
        <button
          onClick={() => toggleSeccion('status')}
          className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 className="text-blue-600" size={20} />
            <h3 className="text-lg font-medium text-gray-900">Status de Pago</h3>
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
              Define los estados del flujo de pagos y su comportamiento.
            </p>

            <div className="space-y-3">
              {statusPago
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
                            {status.bloqueaEdicion && (
                              <span className="bg-orange-100 text-orange-700 text-xs px-2 py-1 rounded">
                                BLOQUEA EDICIÓN
                              </span>
                            )}
                            {status.requiereAprobacion && (
                              <span className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded">
                                REQUIERE APROBACIÓN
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
                              setStatusPago(statusPago.map(s => 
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
          </div>
        )}
      </div>

      {/* SECCIÓN 2: FORMAS DE PAGO */}
      <div className="border border-gray-300 rounded-lg overflow-hidden">
        <button
          onClick={() => toggleSeccion('formasPago')}
          className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <CreditCard className="text-green-600" size={20} />
            <h3 className="text-lg font-medium text-gray-900">Formas de Pago</h3>
          </div>
          {seccionExpandida === 'formasPago' ? (
            <ChevronDown className="text-gray-600" size={20} />
          ) : (
            <ChevronRight className="text-gray-600" size={20} />
          )}
        </button>

        {seccionExpandida === 'formasPago' && (
          <div className="p-6 bg-white">
            <p className="text-sm text-gray-600 mb-4">
              Define los métodos de pago disponibles para los productores.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {formasPago.map((forma) => (
                <div
                  key={forma.id}
                  className={`border-2 rounded-lg p-4 ${
                    forma.activo ? 'border-gray-300 bg-white' : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={forma.activo}
                        onChange={() => toggleFormaPagoActiva(forma.id)}
                        className="w-4 h-4 cursor-pointer"
                      />
                      <div>
                        <h4 className={`font-semibold ${forma.activo ? 'text-gray-900' : 'text-gray-400'}`}>
                          {forma.nombre}
                        </h4>
                        <p className={`text-xs ${forma.activo ? 'text-gray-500' : 'text-gray-400'}`}>
                          Código: {forma.codigo}
                        </p>
                      </div>
                    </div>
                    {forma.activo && (
                      <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded">
                        ACTIVO
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={forma.requiereCLABE}
                        onChange={() => {
                          setFormasPago(formasPago.map(f => 
                            f.id === forma.id ? { ...f, requiereCLABE: !f.requiereCLABE } : f
                          ));
                        }}
                        className="w-3 h-3"
                        disabled={!forma.activo}
                      />
                      <span className={forma.activo ? 'text-gray-700' : 'text-gray-400'}>
                        Requiere CLABE
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={forma.requiereCuenta}
                        onChange={() => {
                          setFormasPago(formasPago.map(f => 
                            f.id === forma.id ? { ...f, requiereCuenta: !f.requiereCuenta } : f
                          ));
                        }}
                        className="w-3 h-3"
                        disabled={!forma.activo}
                      />
                      <span className={forma.activo ? 'text-gray-700' : 'text-gray-400'}>
                        Requiere Cuenta
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* SECCIÓN 3: TOPES DIARIOS POR SEDE */}
      <div className="border border-gray-300 rounded-lg overflow-hidden">
        <button
          onClick={() => toggleSeccion('topes')}
          className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <DollarSign className="text-emerald-600" size={20} />
            <h3 className="text-lg font-medium text-gray-900">Topes Diarios por Sede</h3>
          </div>
          {seccionExpandida === 'topes' ? (
            <ChevronDown className="text-gray-600" size={20} />
          ) : (
            <ChevronRight className="text-gray-600" size={20} />
          )}
        </button>

        {seccionExpandida === 'topes' && (
          <div className="p-6 bg-white">
            <p className="text-sm text-gray-600 mb-4">
              Establece el tope diario de solicitudes de pago por cada sede o centro de acopio.
            </p>

            {topesSede.length === 0 ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-yellow-800 mb-2">
                  <strong>⚠️ No hay sedes registradas</strong>
                </p>
                <p className="text-sm text-yellow-700">
                  Para configurar los topes diarios por sede, primero debes agregar sedes en:
                  <br />
                  <strong>Configuración del Sistema → Parámetros Generales → Catálogos Maestros → Sedes</strong>
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {topesSede.map((tope) => (
                  <div
                    key={tope.id}
                    className={`flex items-center justify-between border-2 rounded-lg p-4 ${
                      tope.activo ? 'border-gray-300 bg-white' : 'border-gray-200 bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={tope.activo}
                        onChange={() => toggleSedeActiva(tope.id)}
                        className="w-4 h-4 cursor-pointer"
                      />
                      <div>
                        <h4 className={`font-semibold ${tope.activo ? 'text-gray-900' : 'text-gray-400'}`}>
                          {tope.nombre_sede}
                        </h4>
                        <p className={`text-sm ${tope.activo ? 'text-gray-600' : 'text-gray-400'}`}>
                          {tope.ciudad}, {tope.estado}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <label className="text-xs text-gray-500 block mb-1">Tope Diario</label>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-600">$</span>
                          <input
                            type="number"
                            value={tope.tope_diario}
                            onChange={(e) => {
                              const newValue = parseInt(e.target.value) || 0;
                              setTopesSede(topesSede.map(t => 
                                t.id === tope.id ? { ...t, tope_diario: newValue } : t
                              ));
                            }}
                            className="w-32 border border-gray-300 rounded px-3 py-1 text-right"
                            disabled={!tope.activo}
                            step="100000"
                          />
                        </div>
                      </div>
                      {tope.activo && (
                        <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded">
                          ACTIVO
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded">
              <p className="text-sm text-blue-800">
                <strong>ℹ️ Nota:</strong> Las sedes se gestionan desde <strong>Parámetros Generales → Catálogos Maestros → Sedes</strong>. Aquí solo puedes activar/desactivar sedes y ajustar sus topes diarios.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* SECCIÓN 4: DÍAS HÁBILES Y HORARIOS */}
      <div className="border border-gray-300 rounded-lg overflow-hidden">
        <button
          onClick={() => toggleSeccion('horarios')}
          className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Calendar className="text-purple-600" size={20} />
            <h3 className="text-lg font-medium text-gray-900">Días Hábiles y Horarios</h3>
          </div>
          {seccionExpandida === 'horarios' ? (
            <ChevronDown className="text-gray-600" size={20} />
          ) : (
            <ChevronRight className="text-gray-600" size={20} />
          )}
        </button>

        {seccionExpandida === 'horarios' && (
          <div className="p-6 bg-white space-y-6">
            {/* Días hábiles */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Días Hábiles para Solicitud de Pagos</h4>
              <div className="grid grid-cols-7 gap-2">
                {diasHabiles.map((dia) => (
                  <button
                    key={dia.id}
                    onClick={() => toggleDiaHabil(dia.id)}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      dia.activo
                        ? 'border-green-500 bg-green-50 text-green-700'
                        : 'border-gray-300 bg-gray-50 text-gray-400'
                    }`}
                  >
                    <span className="text-xs font-medium block">{dia.dia.substring(0, 3)}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Horario límite */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <label className="font-medium text-gray-900 block mb-1">Horario Límite para Solicitud</label>
                <p className="text-sm text-gray-600">
                  Hora límite para enviar solicitudes de pago en el día
                </p>
              </div>
              <input
                type="time"
                value={horarioLimiteSolicitud}
                onChange={(e) => setHorarioLimiteSolicitud(e.target.value)}
                className="border border-gray-300 rounded px-3 py-2"
              />
            </div>

            {/* Alerta días festivos */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="font-medium text-gray-900 block mb-1">Alertar Días Festivos</label>
                <p className="text-sm text-gray-600">
                  Mostrar advertencia cuando se intente solicitar pago en día festivo
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={alertaDiasFestivos}
                  onChange={(e) => setAlertaDiasFestivos(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* SECCIÓN 5: TIEMPOS DEL PROCESO */}
      <div className="border border-gray-300 rounded-lg overflow-hidden">
        <button
          onClick={() => toggleSeccion('tiempos')}
          className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Clock className="text-orange-600" size={20} />
            <h3 className="text-lg font-medium text-gray-900">Tiempos del Proceso</h3>
          </div>
          {seccionExpandida === 'tiempos' ? (
            <ChevronDown className="text-gray-600" size={20} />
          ) : (
            <ChevronRight className="text-gray-600" size={20} />
          )}
        </button>

        {seccionExpandida === 'tiempos' && (
          <div className="p-6 bg-white space-y-4">
            {/* Días para autorización */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <label className="font-medium text-gray-900 block mb-1">Días para Autorización</label>
                <p className="text-sm text-gray-600">
                  Tiempo estimado para que administración autorice un pago
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={diasAutorizacion}
                  onChange={(e) => setDiasAutorizacion(parseInt(e.target.value) || 1)}
                  className="w-20 border border-gray-300 rounded px-3 py-2 text-center"
                  min="1"
                  max="30"
                />
                <span className="text-gray-600">días</span>
              </div>
            </div>

            {/* Días para ejecución */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <label className="font-medium text-gray-900 block mb-1">Días para Ejecución de Pago</label>
                <p className="text-sm text-gray-600">
                  Tiempo estimado para ejecutar el pago una vez autorizado
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={diasEjecucion}
                  onChange={(e) => setDiasEjecucion(parseInt(e.target.value) || 1)}
                  className="w-20 border border-gray-300 rounded px-3 py-2 text-center"
                  min="1"
                  max="30"
                />
                <span className="text-gray-600">días</span>
              </div>
            </div>

            {/* Días de alerta */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <label className="font-medium text-gray-900 block mb-1">Días de Alerta por Vencimiento</label>
                <p className="text-sm text-gray-600">
                  Alertar cuando un pago autorizado esté próximo a vencerse
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={diasAlertaVencimiento}
                  onChange={(e) => setDiasAlertaVencimiento(parseInt(e.target.value) || 1)}
                  className="w-20 border border-gray-300 rounded px-3 py-2 text-center"
                  min="1"
                  max="15"
                />
                <span className="text-gray-600">días</span>
              </div>
            </div>

            <div className="mt-4 p-4 bg-orange-50 border border-orange-200 rounded">
              <p className="text-sm text-orange-800">
                <strong>⏱️ Flujo Estimado:</strong> Solicitud → {diasAutorizacion} día(s) → Autorización → {diasEjecucion} día(s) → Pago Ejecutado
              </p>
            </div>
          </div>
        )}
      </div>

      {/* SECCIÓN 6: VALIDACIONES Y REQUISITOS */}
      <div className="border border-gray-300 rounded-lg overflow-hidden">
        <button
          onClick={() => toggleSeccion('validaciones')}
          className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 className="text-red-600" size={20} />
            <h3 className="text-lg font-medium text-gray-900">Validaciones y Requisitos</h3>
          </div>
          {seccionExpandida === 'validaciones' ? (
            <ChevronDown className="text-gray-600" size={20} />
          ) : (
            <ChevronRight className="text-gray-600" size={20} />
          )}
        </button>

        {seccionExpandida === 'validaciones' && (
          <div className="p-6 bg-white space-y-4">
            {/* Validar topes diarios */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="font-medium text-gray-900 block mb-1">Validar Topes Diarios</label>
                <p className="text-sm text-gray-600">
                  Bloquear solicitudes que excedan el tope diario de la sede
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={validarTopesDiarios}
                  onChange={(e) => setValidarTopesDiarios(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {/* Validar días hábiles */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="font-medium text-gray-900 block mb-1">Validar Días Hábiles</label>
                <p className="text-sm text-gray-600">
                  Bloquear solicitudes en días no hábiles
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={validarDiasHabiles}
                  onChange={(e) => setValidarDiasHabiles(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {/* Validar horario límite */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="font-medium text-gray-900 block mb-1">Validar Horario Límite</label>
                <p className="text-sm text-gray-600">
                  Bloquear solicitudes después del horario límite
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={validarHorarioLimite}
                  onChange={(e) => setValidarHorarioLimite(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {/* Requiere folio de pago */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="font-medium text-gray-900 block mb-1">Requiere Folio de Pago</label>
                <p className="text-sm text-gray-600">
                  Obligatorio capturar folio al registrar el pago
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={requiereFolioPago}
                  onChange={(e) => setRequiereFolioPago(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {/* Requiere comprobante */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="font-medium text-gray-900 block mb-1">Requiere Comprobante de Pago</label>
                <p className="text-sm text-gray-600">
                  Obligatorio adjuntar comprobante del pago ejecutado
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={requiereComprobantePago}
                  onChange={(e) => setRequiereComprobantePago(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {/* Permitir pago parcial */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="font-medium text-gray-900 block mb-1">Permitir Pago Parcial</label>
                <p className="text-sm text-gray-600">
                  Permite pagar montos menores al total de la factura
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={permitirPagoParcial}
                  onChange={(e) => setPermitirPagoParcial(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {/* Monto mínimo */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <label className="font-medium text-gray-900 block mb-1">Monto Mínimo de Pago</label>
                <p className="text-sm text-gray-600">
                  Monto mínimo permitido para realizar un pago
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-600">$</span>
                <input
                  type="number"
                  value={montoMinimoPago}
                  onChange={(e) => setMontoMinimoPago(parseInt(e.target.value) || 0)}
                  className="w-24 border border-gray-300 rounded px-3 py-2 text-right"
                  min="0"
                  step="100"
                />
              </div>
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