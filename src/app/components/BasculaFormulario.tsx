import { ArrowLeft, Plus } from 'lucide-react';
import { useState, useEffect } from 'react';

interface BasculaFormularioProps {
  onBack: () => void;
  onGuardar: (registro: any) => void;
  camposConfig: Record<string, { habilitado: boolean; nombre: string; obligatorio: boolean }>;
  listaProductores: Array<{ nombre: string; tipo: string; telefono: string; atiende?: string }>;
  ultimoTicket: number;
  catalogoOrigenes?: string[];
  catalogoCompradores?: string[];
  catalogoGranos?: string[];
}

export function BasculaFormulario({
  onBack,
  onGuardar,
  camposConfig,
  listaProductores,
  ultimoTicket,
  catalogoOrigenes,
  catalogoCompradores,
  catalogoGranos
}: BasculaFormularioProps) {
  const [basculaConectada, setBasculaConectada] = useState(true);
  const [modoManual, setModoManual] = useState(false);
  const [showNuevoProductorModal, setShowNuevoProductorModal] = useState(false);
  const [tipoPersona, setTipoPersona] = useState<'fisica' | 'moral'>('fisica');
  const [nuevoProductorData, setNuevoProductorData] = useState({
    nombreProductor: '',
    razonSocial: '',
    nombreAtiende: '',
    telefono: ''
  });

  // Generar ticket y fecha automáticamente
  const [formData, setFormData] = useState(() => {
    const nextTicket = ultimoTicket + 1;
    const now = new Date();
    const fechaHora = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    return {
      ticket: nextTicket.toString(),
      productor: '',
      tProductor: '',
      atienda: '',
      fechaHora: fechaHora,
      celular: '',
      origen: '',
      chofer: '',
      placas: '',
      tonAprox: '',
      has: '',
      pesoBruto: '',
      tara: '500',
      grano: catalogoGranos?.[0] || 'Garbanzo',
      comprador: '',
      observaciones: ''
    };
  });

  // Actualizar teléfono y atiende cuando se selecciona un productor
  useEffect(() => {
    const productorSeleccionado = listaProductores.find(p => p.nombre === formData.productor);
    if (productorSeleccionado) {
      setFormData(prev => ({
        ...prev,
        atienda: productorSeleccionado.atiende || '',
        celular: productorSeleccionado.telefono || ''
      }));
    } else if (!formData.productor) {
      setFormData(prev => ({
        ...prev,
        atienda: '',
        celular: ''
      }));
    }
  }, [formData.productor, listaProductores]);

  const leerBascula = () => {
    const intentarLectura = Math.random() > 0.1; // 90% de éxito
    
    if (intentarLectura) {
      // Simular peso aleatorio entre 25000 y 45000 kg
      const pesoSimulado = (Math.random() * 20000 + 25000).toFixed(2);
      setFormData(prev => ({ ...prev, pesoBruto: pesoSimulado }));
      console.log('Peso bruto leído de báscula:', pesoSimulado, 'kg');
    } else {
      // Simular pérdida de conexión
      setBasculaConectada(false);
      setModoManual(true);
      alert('⚠️ Conexión con báscula perdida. Se ha activado el modo de captura manual.');
      console.log('Error: Conexión con báscula perdida');
    }
  };

  const activarModoManual = () => {
    setModoManual(true);
    setFormData(prev => ({ ...prev, pesoBruto: '' }));
  };

  const reconectarBascula = () => {
    const reconexionExitosa = Math.random() > 0.3; // 70% de éxito
    
    if (reconexionExitosa) {
      setBasculaConectada(true);
      setModoManual(false);
      alert('✅ Báscula reconectada correctamente');
      console.log('Báscula reconectada');
    } else {
      alert('❌ No se pudo reconectar con la báscula. Intente nuevamente.');
      console.log('Error: No se pudo reconectar');
    }
  };

  const abrirModalNuevoProductor = () => {
    setShowNuevoProductorModal(true);
    setTipoPersona('fisica');
    setNuevoProductorData({
      nombreProductor: '',
      razonSocial: '',
      nombreAtiende: '',
      telefono: ''
    });
  };

  const cerrarModalNuevoProductor = () => {
    setShowNuevoProductorModal(false);
  };

  const guardarNuevoProductor = () => {
    if (tipoPersona === 'fisica') {
      if (!nuevoProductorData.nombreProductor || !nuevoProductorData.telefono) {
        alert('Por favor complete todos los campos requeridos');
        return;
      }
      setFormData(prev => ({ 
        ...prev, 
        productor: nuevoProductorData.nombreProductor,
        celular: nuevoProductorData.telefono,
        tProductor: 'Física'
      }));
    } else {
      if (!nuevoProductorData.razonSocial || !nuevoProductorData.nombreAtiende || !nuevoProductorData.telefono) {
        alert('Por favor complete todos los campos requeridos');
        return;
      }
      setFormData(prev => ({ 
        ...prev, 
        productor: nuevoProductorData.razonSocial,
        atienda: nuevoProductorData.nombreAtiende,
        celular: nuevoProductorData.telefono,
        tProductor: 'Moral'
      }));
    }
    cerrarModalNuevoProductor();
  };

  const handleGuardar = () => {
    // Validar campos obligatorios
    if (!formData.productor) {
      alert('❌ Error: El campo Productor es obligatorio');
      return;
    }
    if (!formData.grano && camposConfig.grano?.obligatorio) {
      alert('❌ Error: El campo Grano es obligatorio');
      return;
    }
    if (!formData.pesoBruto) {
      alert('❌ Error: El campo Peso Bruto es obligatorio');
      return;
    }

    // Crear registro
    const nuevoRegistro = {
      id: Date.now(),
      ticket: formData.ticket,
      boleta: '',
      fecha: formData.fechaHora.split(' ')[0],
      fechaHora: formData.fechaHora,
      productor: formData.productor,
      tProductor: formData.tProductor,
      atienda: formData.atienda,
      celular: formData.celular,
      origen: formData.origen,
      chofer: formData.chofer,
      placas: formData.placas,
      tonAprox: formData.tonAprox,
      has: formData.has,
      pesoBruto: parseFloat(formData.pesoBruto),
      tara: parseFloat(formData.tara || '500'),
      grano: formData.grano,
      pesoNeto: '-',
      comprador: formData.comprador,
      observaciones: formData.observaciones,
      tipoProductor: formData.tProductor,
      telefono: formData.celular
    };

    onGuardar(nuevoRegistro);
  };

  return (
    <>
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <div className="mb-6 flex items-center gap-3">
          <button 
            className="text-gray-600 hover:text-gray-800"
            onClick={onBack}
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-gray-700 text-2xl">Nuevo Registro - Báscula Recepción</h1>
        </div>

        {/* Formulario */}
        <div className="bg-white rounded-lg border-2 border-gray-300 p-6">
          {/* Grid de 2 columnas */}
          <div className="grid grid-cols-2 gap-x-8 gap-y-6">
            {/* Ticket */}
            <div>
              <label className="block text-sm font-medium mb-2">No. Ticket *</label>
              <input
                type="text"
                value={formData.ticket}
                disabled
                className="w-full border border-gray-400 rounded px-3 py-2 bg-gray-100"
              />
            </div>

            {/* Fecha y Hora */}
            <div>
              <label className="block text-sm font-medium mb-2">Fecha y Hora *</label>
              <input
                type="text"
                value={formData.fechaHora}
                disabled
                className="w-full border border-gray-400 rounded px-3 py-2 bg-gray-100"
              />
            </div>

            {/* Grano */}
            {camposConfig.grano?.habilitado && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  {camposConfig.grano.nombre} {camposConfig.grano.obligatorio && '*'}
                </label>
                <select
                  value={formData.grano}
                  onChange={(e) => setFormData({ ...formData, grano: e.target.value })}
                  className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-orange-500"
                >
                  {catalogoGranos && catalogoGranos.length > 0 ? (
                    catalogoGranos.map((grano, idx) => (
                      <option key={idx} value={grano}>{grano}</option>
                    ))
                  ) : (
                    <option value="Garbanzo">Garbanzo</option>
                  )}
                </select>
              </div>
            )}

            {/* Productor con botón + */}
            {camposConfig.productor?.habilitado && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  {camposConfig.productor.nombre} {camposConfig.productor.obligatorio && '*'}
                </label>
                <div className="flex gap-2">
                  <select
                    value={formData.productor}
                    onChange={(e) => setFormData({ ...formData, productor: e.target.value })}
                    className="flex-1 border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-orange-500"
                  >
                    <option value="">Seleccionar productor...</option>
                    {listaProductores.map((prod, idx) => (
                      <option key={idx} value={prod.nombre}>{prod.nombre}</option>
                    ))}
                  </select>
                  <button
                    onClick={abrirModalNuevoProductor}
                    className="bg-orange-500 text-white w-10 h-10 rounded flex items-center justify-center hover:bg-orange-600 transition-colors flex-shrink-0"
                    title="Agregar nuevo productor"
                  >
                    <Plus size={20} />
                  </button>
                </div>
              </div>
            )}

            {/* T. Productor */}
            {camposConfig.tProductor?.habilitado && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  {camposConfig.tProductor.nombre}
                </label>
                <select
                  value={formData.tProductor}
                  onChange={(e) => setFormData({ ...formData, tProductor: e.target.value })}
                  className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-orange-500"
                >
                  <option value=""></option>
                  <option value="Ejidal">Ejidal</option>
                  <option value="Pequeña Propiedad">Pequeña Propiedad</option>
                </select>
              </div>
            )}

            {/* Atiende - solo mostrar si tiene valor */}
            {camposConfig.atienda?.habilitado && formData.atienda && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  {camposConfig.atienda.nombre}
                </label>
                <input
                  type="text"
                  value={formData.atienda}
                  onChange={(e) => setFormData({ ...formData, atienda: e.target.value })}
                  className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-orange-500"
                  placeholder="Nombre de quien atiende"
                />
              </div>
            )}

            {/* Celular */}
            {camposConfig.celular?.habilitado && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  {camposConfig.celular.nombre}
                </label>
                <input
                  type="text"
                  value={formData.celular}
                  onChange={(e) => setFormData({ ...formData, celular: e.target.value })}
                  className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-orange-500"
                  placeholder="Teléfono"
                />
              </div>
            )}

            {/* Origen */}
            {camposConfig.origen?.habilitado && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  {camposConfig.origen.nombre}
                </label>
                <select
                  value={formData.origen}
                  onChange={(e) => setFormData({ ...formData, origen: e.target.value })}
                  className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-orange-500"
                >
                  <option value=""></option>
                  {catalogoOrigenes?.map((origen, idx) => (
                    <option key={idx} value={origen}>{origen}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Chofer */}
            {camposConfig.chofer?.habilitado && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  {camposConfig.chofer.nombre}
                </label>
                <input
                  type="text"
                  value={formData.chofer}
                  onChange={(e) => setFormData({ ...formData, chofer: e.target.value })}
                  className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-orange-500"
                  placeholder="Nombre del chofer"
                />
              </div>
            )}

            {/* Placas */}
            {camposConfig.placas?.habilitado && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  {camposConfig.placas.nombre}
                </label>
                <input
                  type="text"
                  value={formData.placas}
                  onChange={(e) => setFormData({ ...formData, placas: e.target.value })}
                  className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-orange-500"
                  placeholder="ABC-123"
                />
              </div>
            )}

            {/* Ton. Aprox */}
            {camposConfig.tonAprox?.habilitado && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  {camposConfig.tonAprox.nombre}
                </label>
                <input
                  type="number"
                  value={formData.tonAprox}
                  onChange={(e) => setFormData({ ...formData, tonAprox: e.target.value })}
                  className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-orange-500"
                  placeholder="0.00"
                />
              </div>
            )}

            {/* HAS */}
            {camposConfig.has?.habilitado && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  {camposConfig.has.nombre}
                </label>
                <input
                  type="number"
                  value={formData.has}
                  onChange={(e) => setFormData({ ...formData, has: e.target.value })}
                  className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-orange-500"
                  placeholder="0.00"
                />
              </div>
            )}

            {/* Comprador */}
            {camposConfig.comprador?.habilitado && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  {camposConfig.comprador.nombre}
                </label>
                <select
                  value={formData.comprador}
                  onChange={(e) => setFormData({ ...formData, comprador: e.target.value })}
                  className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-orange-500"
                >
                  <option value=""></option>
                  {catalogoCompradores?.map((comprador, idx) => (
                    <option key={idx} value={comprador}>{comprador}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Peso Bruto - Sección completa ancho */}
          {camposConfig.pesoBruto?.habilitado && (
            <div className="mt-6">
              <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-6">
                <h3 className="text-lg font-medium mb-4 text-gray-700">Peso Bruto (kg) *</h3>
                
                {/* Indicador de estado de conexión */}
                <div className="flex items-center gap-2 text-sm mb-4">
                  <div className={`w-3 h-3 rounded-full ${basculaConectada ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <span className={basculaConectada ? 'text-green-600' : 'text-red-600'}>
                    {basculaConectada ? 'Báscula Conectada' : 'Báscula Desconectada'}
                  </span>
                  {!basculaConectada && (
                    <button
                      onClick={reconectarBascula}
                      className="ml-2 text-xs bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 transition-colors"
                    >
                      Reconectar
                    </button>
                  )}
                </div>

                {/* Campo de peso y botones */}
                <div className="flex items-center gap-4">
                  <input
                    type="text"
                    value={formData.pesoBruto}
                    onChange={(e) => setFormData({ ...formData, pesoBruto: e.target.value })}
                    disabled={!modoManual && basculaConectada}
                    className={`w-48 border border-gray-400 rounded px-3 py-2 text-lg font-medium focus:outline-none focus:border-gray-600 ${
                      !modoManual && basculaConectada ? 'bg-gray-100 cursor-not-allowed' : ''
                    }`}
                    placeholder="0.00"
                  />
                  <span className="text-gray-600">kg</span>

                  {/* Botones según estado */}
                  {!modoManual ? (
                    <div className="flex gap-2">
                      <button
                        onClick={leerBascula}
                        disabled={!basculaConectada}
                        className={`px-4 py-2 rounded transition-colors ${
                          basculaConectada
                            ? 'bg-green-600 text-white hover:bg-green-700'
                            : 'bg-gray-400 text-white cursor-not-allowed'
                        }`}
                      >
                        Leer Báscula
                      </button>
                      <button
                        onClick={activarModoManual}
                        className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700 transition-colors"
                      >
                        Captura Manual
                      </button>
                    </div>
                  ) : (
                    <div className="text-sm text-yellow-700 font-medium">
                      Modo de captura manual activado
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Observaciones - Ancho completo */}
          {camposConfig.observaciones?.habilitado && (
            <div className="mt-6">
              <label className="block text-sm font-medium mb-2">
                {camposConfig.observaciones.nombre}
              </label>
              <textarea
                value={formData.observaciones}
                onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
                className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-orange-500"
                rows={3}
                placeholder="Observaciones adicionales..."
              />
            </div>
          )}

          {/* Botones de acción */}
          <div className="mt-8 flex justify-center gap-4">
            <button
              onClick={handleGuardar}
              className="bg-orange-500 text-white px-8 py-2 rounded hover:bg-orange-600 transition-colors"
            >
              Guardar
            </button>
            <button
              onClick={onBack}
              className="bg-gray-500 text-white px-8 py-2 rounded hover:bg-gray-600 transition-colors"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>

      {/* Modal de Nuevo Productor */}
      {showNuevoProductorModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-medium mb-4">Agregar Nuevo Productor</h3>
            
            {/* Selector de tipo */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Tipo de Persona</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    value="fisica"
                    checked={tipoPersona === 'fisica'}
                    onChange={(e) => setTipoPersona(e.target.value as 'fisica' | 'moral')}
                    className="w-4 h-4"
                  />
                  <span>Física</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    value="moral"
                    checked={tipoPersona === 'moral'}
                    onChange={(e) => setTipoPersona(e.target.value as 'fisica' | 'moral')}
                    className="w-4 h-4"
                  />
                  <span>Moral</span>
                </label>
              </div>
            </div>

            {/* Campos según tipo */}
            {tipoPersona === 'fisica' ? (
              <>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Nombre del Productor *</label>
                  <input
                    type="text"
                    value={nuevoProductorData.nombreProductor}
                    onChange={(e) => setNuevoProductorData({ ...nuevoProductorData, nombreProductor: e.target.value })}
                    className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-orange-500"
                    placeholder="Juan Pérez"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Teléfono *</label>
                  <input
                    type="text"
                    value={nuevoProductorData.telefono}
                    onChange={(e) => setNuevoProductorData({ ...nuevoProductorData, telefono: e.target.value })}
                    className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-orange-500"
                    placeholder="6441234567"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Razón Social *</label>
                  <input
                    type="text"
                    value={nuevoProductorData.razonSocial}
                    onChange={(e) => setNuevoProductorData({ ...nuevoProductorData, razonSocial: e.target.value })}
                    className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-orange-500"
                    placeholder="Agronegocios SA de CV"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Nombre de quien Atiende *</label>
                  <input
                    type="text"
                    value={nuevoProductorData.nombreAtiende}
                    onChange={(e) => setNuevoProductorData({ ...nuevoProductorData, nombreAtiende: e.target.value })}
                    className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-orange-500"
                    placeholder="Ing. Carlos Ramírez"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Teléfono *</label>
                  <input
                    type="text"
                    value={nuevoProductorData.telefono}
                    onChange={(e) => setNuevoProductorData({ ...nuevoProductorData, telefono: e.target.value })}
                    className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-orange-500"
                    placeholder="6441234567"
                  />
                </div>
              </>
            )}

            {/* Botones */}
            <div className="flex gap-4 justify-end">
              <button
                onClick={cerrarModalNuevoProductor}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={guardarNuevoProductor}
                className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600 transition-colors"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}