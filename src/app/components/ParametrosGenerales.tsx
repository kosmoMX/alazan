import { useState } from 'react';
import { GestionUsuarios } from './GestionUsuarios';
import { GestionRoles } from './GestionRoles';
import { GestionPermisosPantallas } from './GestionPermisosPantallas';
import { CatalogosMaestros } from './CatalogosMaestros';
import { ChevronDown, ChevronRight, Building2, MapPin, Clock, Globe, Save, Plus, Trash2 } from 'lucide-react';

export function ParametrosGenerales() {
  const [seccionExpandida, setSeccionExpandida] = useState<string>('usuarios');
  
  // Estados para Configuración del Sistema
  const [nombreEmpresa, setNombreEmpresa] = useState('Alazán Granos SA de CV');
  const [rfc, setRfc] = useState('AGR123456ABC');
  const [email, setEmail] = useState('contacto@alazan.com');
  const [telefono, setTelefono] = useState('667-123-4567');
  const [direccion, setDireccion] = useState('Av. Principal 123, Navojoa, Sonora');
  
  // Catálogo de Sedes
  const [sedes, setSedes] = useState([
    { id: 1, nombre: 'Guamuchil', estado: 'Sinaloa', activa: true }
  ]);
  const [nuevaSede, setNuevaSede] = useState('');
  const [nuevoEstado, setNuevoEstado] = useState('Sinaloa');
  
  // Unidades de Medida
  const [unidadesMedida, setUnidadesMedida] = useState([
    { id: 1, tipo: 'Peso', unidad: 'Kilogramo', simbolo: 'kg', activa: true },
    { id: 2, tipo: 'Peso', unidad: 'Tonelada', simbolo: 'ton', activa: true },
    { id: 3, tipo: 'Peso', unidad: 'Libra', simbolo: 'lb', activa: false },
    { id: 4, tipo: 'Volumen', unidad: 'Litro', simbolo: 'L', activa: true },
    { id: 5, tipo: 'Temperatura', unidad: 'Celsius', simbolo: '°C', activa: true }
  ]);
  
  // Configuración Regional
  const [zonaHoraria, setZonaHoraria] = useState('America/Hermosillo');
  const [formatoFecha, setFormatoFecha] = useState('DD/MM/YYYY');
  const [formatoHora, setFormatoHora] = useState('24 horas');
  const [idioma, setIdioma] = useState('Español');
  const [moneda, setMoneda] = useState('MXN - Peso Mexicano');

  const toggleSeccion = (seccion: string) => {
    setSeccionExpandida(seccionExpandida === seccion ? '' : seccion);
  };
  
  const agregarSede = () => {
    if (nuevaSede.trim() && nuevoEstado.trim()) {
      setSedes([...sedes, {
        id: sedes.length + 1,
        nombre: nuevaSede.trim(),
        estado: nuevoEstado.trim(),
        activa: true
      }]);
      setNuevaSede('');
      setNuevoEstado('Sonora');
    }
  };
  
  const toggleSedeActiva = (id: number) => {
    setSedes(sedes.map(sede => 
      sede.id === id ? { ...sede, activa: !sede.activa } : sede
    ));
  };
  
  const eliminarSede = (id: number) => {
    if (confirm('¿Está seguro de eliminar esta sede?')) {
      setSedes(sedes.filter(sede => sede.id !== id));
    }
  };
  
  const toggleUnidadActiva = (id: number) => {
    setUnidadesMedida(unidadesMedida.map(unidad => 
      unidad.id === id ? { ...unidad, activa: !unidad.activa } : unidad
    ));
  };

  const guardarConfiguracion = () => {
    console.log('Guardando configuración del sistema:', {
      nombreEmpresa, rfc, email, telefono, direccion,
      sedes, unidadesMedida, zonaHoraria, formatoFecha, formatoHora, idioma, moneda
    });
    alert('✅ Configuración guardada correctamente');
  };

  return (
    <div className="overflow-y-auto max-h-[calc(100vh-240px)]">
      <h2 className="text-xl mb-4">Parámetros Generales</h2>
      <p className="text-gray-600 mb-6">
        Gobierno transversal del sistema - Define reglas que aplican a todo el sistema.
      </p>

      <div className="space-y-4">
        {/* Sección: Gestión de Usuarios */}
        <div className="border border-gray-300 rounded-lg overflow-hidden">
          <button
            onClick={() => toggleSeccion('usuarios')}
            className="w-full flex items-center justify-between p-4 bg-purple-50 hover:bg-purple-100 transition-colors"
          >
            <h3 className="text-lg font-medium text-gray-900">Gestión de Usuarios</h3>
            {seccionExpandida === 'usuarios' ? (
              <ChevronDown className="text-purple-600" size={20} />
            ) : (
              <ChevronRight className="text-purple-600" size={20} />
            )}
          </button>
          {seccionExpandida === 'usuarios' && (
            <div className="p-6 bg-white border-t border-gray-300">
              <GestionUsuarios />
            </div>
          )}
        </div>

        {/* Sección: Gestión de Roles */}
        <div className="border border-gray-300 rounded-lg overflow-hidden">
          <button
            onClick={() => toggleSeccion('roles')}
            className="w-full flex items-center justify-between p-4 bg-purple-50 hover:bg-purple-100 transition-colors"
          >
            <h3 className="text-lg font-medium text-gray-900">Gestión de Roles</h3>
            {seccionExpandida === 'roles' ? (
              <ChevronDown className="text-purple-600" size={20} />
            ) : (
              <ChevronRight className="text-purple-600" size={20} />
            )}
          </button>
          {seccionExpandida === 'roles' && (
            <div className="p-6 bg-white border-t border-gray-300">
              <GestionRoles />
            </div>
          )}
        </div>

        {/* Sección: Permisos de Acceso a Pantallas */}
        <div className="border border-gray-300 rounded-lg overflow-hidden">
          <button
            onClick={() => toggleSeccion('permisos')}
            className="w-full flex items-center justify-between p-4 bg-purple-50 hover:bg-purple-100 transition-colors"
          >
            <h3 className="text-lg font-medium text-gray-900">Permisos de Acceso a Pantallas</h3>
            {seccionExpandida === 'permisos' ? (
              <ChevronDown className="text-purple-600" size={20} />
            ) : (
              <ChevronRight className="text-purple-600" size={20} />
            )}
          </button>
          {seccionExpandida === 'permisos' && (
            <div className="p-6 bg-white border-t border-gray-300">
              <GestionPermisosPantallas />
            </div>
          )}
        </div>

        {/* Sección: Catálogos Maestros */}
        <div className="border border-gray-300 rounded-lg overflow-hidden">
          <button
            onClick={() => toggleSeccion('catalogos')}
            className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
          >
            <h3 className="text-lg font-medium text-gray-900">Catálogos Maestros</h3>
            {seccionExpandida === 'catalogos' ? (
              <ChevronDown className="text-gray-600" size={20} />
            ) : (
              <ChevronRight className="text-gray-600" size={20} />
            )}
          </button>
          {seccionExpandida === 'catalogos' && (
            <div className="p-6 bg-white border-t border-gray-300">
              <CatalogosMaestros />
            </div>
          )}
        </div>

        {/* Sección: Configuración del Sistema */}
        <div className="border border-gray-300 rounded-lg overflow-hidden">
          <button
            onClick={() => toggleSeccion('sistema')}
            className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
          >
            <h3 className="text-lg font-medium text-gray-900">Configuración del Sistema</h3>
            {seccionExpandida === 'sistema' ? (
              <ChevronDown className="text-gray-600" size={20} />
            ) : (
              <ChevronRight className="text-gray-600" size={20} />
            )}
          </button>
          {seccionExpandida === 'sistema' && (
            <div className="p-6 bg-white border-t border-gray-300">
              <div className="space-y-4">
                {/* Información de la Empresa */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                  <h4 className="text-lg font-medium text-blue-800">Información de la Empresa</h4>
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Nombre de la Empresa</label>
                      <input
                        type="text"
                        value={nombreEmpresa}
                        onChange={(e) => setNombreEmpresa(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">RFC</label>
                      <input
                        type="text"
                        value={rfc}
                        onChange={(e) => setRfc(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Email</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Teléfono</label>
                      <input
                        type="tel"
                        value={telefono}
                        onChange={(e) => setTelefono(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-gray-700">Dirección</label>
                      <input
                        type="text"
                        value={direccion}
                        onChange={(e) => setDireccion(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Catálogo de Sedes */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                  <h4 className="text-lg font-medium text-blue-800">Catálogo de Sedes</h4>
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Nombre de la Sede</label>
                      <input
                        type="text"
                        value={nuevaSede}
                        onChange={(e) => setNuevaSede(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Estado</label>
                      <input
                        type="text"
                        value={nuevoEstado}
                        onChange={(e) => setNuevoEstado(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div className="col-span-2">
                      <button
                        onClick={agregarSede}
                        className="w-full flex items-center justify-center p-2 bg-green-500 hover:bg-green-600 text-white font-medium rounded-md"
                      >
                        <Plus className="mr-2" size={16} />
                        Agregar Sede
                      </button>
                    </div>
                  </div>
                  <div className="mt-4">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Nombre</th>
                          <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Estado</th>
                          <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Activa</th>
                          <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sedes.map(sede => (
                          <tr key={sede.id} className="bg-white">
                            <td className="px-4 py-2 text-sm text-gray-500">{sede.nombre}</td>
                            <td className="px-4 py-2 text-sm text-gray-500">{sede.estado}</td>
                            <td className="px-4 py-2 text-sm text-gray-500">
                              <input
                                type="checkbox"
                                checked={sede.activa}
                                onChange={() => toggleSedeActiva(sede.id)}
                                className="form-checkbox h-4 w-4 text-indigo-600"
                              />
                            </td>
                            <td className="px-4 py-2 text-sm text-gray-500">
                              <button
                                onClick={() => eliminarSede(sede.id)}
                                className="text-red-500 hover:text-red-600"
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Unidades de Medida */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-blue-800 mb-2">Unidades de Medida</h4>
                  <div className="grid grid-cols-3 gap-2">
                    {unidadesMedida.map(unidad => (
                      <label key={unidad.id} className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer hover:bg-blue-100 p-1 rounded">
                        <input
                          type="checkbox"
                          checked={unidad.activa}
                          onChange={() => toggleUnidadActiva(unidad.id)}
                          className="form-checkbox h-3 w-3 text-indigo-600"
                        />
                        <span>{unidad.unidad} ({unidad.simbolo})</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Configuración Regional */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                  <h4 className="text-lg font-medium text-blue-800">Configuración Regional</h4>
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Zona Horaria</label>
                      <input
                        type="text"
                        value={zonaHoraria}
                        onChange={(e) => setZonaHoraria(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Formato de Fecha</label>
                      <input
                        type="text"
                        value={formatoFecha}
                        onChange={(e) => setFormatoFecha(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Formato de Hora</label>
                      <input
                        type="text"
                        value={formatoHora}
                        onChange={(e) => setFormatoHora(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Idioma</label>
                      <input
                        type="text"
                        value={idioma}
                        onChange={(e) => setIdioma(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Moneda</label>
                      <input
                        type="text"
                        value={moneda}
                        onChange={(e) => setMoneda(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Botón de Guardar */}
                <div className="text-right">
                  <button
                    onClick={guardarConfiguracion}
                    className="w-full flex items-center justify-center p-2 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-md"
                  >
                    <Save className="mr-2" size={16} />
                    Guardar Configuración
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}