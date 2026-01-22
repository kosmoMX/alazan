import { useState, useEffect } from 'react';
import { Shield, Save, RotateCw, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

interface Rol {
  id: number;
  nombre_rol: string;
  descripcion: string | null;
  permisos_json: Record<string, boolean>;
}

// Definición de todos los módulos/pantallas del sistema
const MODULOS_SISTEMA = [
  { 
    id: 'bascula', 
    nombre: 'Báscula Recepción', 
    descripcion: 'Captura de peso bruto y datos iniciales'
  },
  { 
    id: 'analisis', 
    nombre: 'Análisis (Laboratorio)', 
    descripcion: 'Análisis de calidad del grano'
  },
  { 
    id: 'boleta', 
    nombre: 'Boleta', 
    descripcion: 'Generación de boletas preliminares y finales'
  },
  { 
    id: 'precio', 
    nombre: 'Precio', 
    descripcion: 'Autorización y renegociación de precios'
  },
  { 
    id: 'preliquidacion', 
    nombre: 'Preliquidación', 
    descripcion: 'Captura de peso neto y cálculo de preliquidación'
  },
  { 
    id: 'volcado', 
    nombre: 'Volcado', 
    descripcion: 'Asignación de silos'
  },
  { 
    id: 'recepcion_facturas', 
    nombre: 'Recepción de Facturas', 
    descripcion: 'Captura y validación de facturas'
  },
  { 
    id: 'facturacion', 
    nombre: 'Facturación', 
    descripcion: 'Emisión de facturas'
  },
  { 
    id: 'pagos_productores', 
    nombre: 'Pagos - Productores', 
    descripcion: 'Gestión de pagos a productores'
  },
  { 
    id: 'pagos_sede', 
    nombre: 'Pagos - Sede', 
    descripcion: 'Control de topes de pago por sede'
  },
  { 
    id: 'produccion', 
    nombre: 'Producción', 
    descripcion: 'Módulo de producción'
  },
  { 
    id: 'bodega', 
    nombre: 'Bodega', 
    descripcion: 'Control de inventarios'
  },
  { 
    id: 'instrucciones_embarque', 
    nombre: 'Instrucciones de Embarque', 
    descripcion: 'Gestión de embarques'
  },
  { 
    id: 'bitacoras', 
    nombre: 'Bitácoras', 
    descripcion: 'Registro de operaciones'
  },
  { 
    id: 'consultas', 
    nombre: 'Consultas', 
    descripcion: 'Reportes y consultas'
  },
  { 
    id: 'configuracion', 
    nombre: 'Configuración', 
    descripcion: 'Parámetros y configuración del sistema'
  }
];

// Roles del sistema que tienen todos los permisos
const ROLES_SISTEMA = ['ADMIN', 'SUPERUSUARIO'];

export function GestionPermisosPantallas() {
  const [roles, setRoles] = useState<Rol[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedRol, setSelectedRol] = useState<number | null>(null);
  const [permisos, setPermisos] = useState<Record<string, boolean>>({});

  // Cargar roles
  useEffect(() => {
    cargarRoles();
  }, []);

  const cargarRoles = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('roles')
        .select('*')
        .eq('activo', true)
        .order('nombre_rol');

      if (error) throw error;

      setRoles(data || []);
      
      // Seleccionar el primer rol por defecto
      if (data && data.length > 0) {
        setSelectedRol(data[0].id);
        setPermisos(data[0].permisos_json || {});
      }
    } catch (error: any) {
      console.error('Error al cargar roles:', error);
      toast.error('Error al cargar roles: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRolChange = (rolId: number) => {
    setSelectedRol(rolId);
    const rol = roles.find(r => r.id === rolId);
    if (rol) {
      setPermisos(rol.permisos_json || {});
    }
  };

  const handlePermisoToggle = (moduloId: string) => {
    const rolActual = roles.find(r => r.id === selectedRol);
    
    // No permitir editar permisos de roles del sistema
    if (rolActual && ROLES_SISTEMA.includes(rolActual.nombre_rol.toUpperCase())) {
      toast.warning('Los roles del sistema tienen todos los permisos por defecto');
      return;
    }

    setPermisos(prev => ({
      ...prev,
      [moduloId]: !prev[moduloId]
    }));
  };

  const handleGuardarPermisos = async () => {
    if (!selectedRol) {
      toast.error('Por favor selecciona un rol');
      return;
    }

    const rolActual = roles.find(r => r.id === selectedRol);
    if (rolActual && ROLES_SISTEMA.includes(rolActual.nombre_rol.toUpperCase())) {
      toast.warning('No se pueden modificar los permisos de roles del sistema');
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from('roles')
        .update({ permisos_json: permisos })
        .eq('id', selectedRol);

      if (error) throw error;

      toast.success('Permisos guardados correctamente');
      
      // Actualizar el estado local
      setRoles(prev => prev.map(r => 
        r.id === selectedRol ? { ...r, permisos_json: permisos } : r
      ));
    } catch (error: any) {
      console.error('Error al guardar permisos:', error);
      toast.error('Error al guardar: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleResetearPermisos = () => {
    const rolActual = roles.find(r => r.id === selectedRol);
    if (rolActual) {
      setPermisos(rolActual.permisos_json || {});
      toast.info('Permisos restablecidos');
    }
  };

  const handleActivarTodos = () => {
    const rolActual = roles.find(r => r.id === selectedRol);
    if (rolActual && ROLES_SISTEMA.includes(rolActual.nombre_rol.toUpperCase())) {
      toast.warning('Los roles del sistema ya tienen todos los permisos');
      return;
    }

    const todosActivos = MODULOS_SISTEMA.reduce((acc, modulo) => ({
      ...acc,
      [modulo.id]: true
    }), {});
    
    setPermisos(todosActivos);
    toast.info('Todos los permisos activados');
  };

  const handleDesactivarTodos = () => {
    const rolActual = roles.find(r => r.id === selectedRol);
    if (rolActual && ROLES_SISTEMA.includes(rolActual.nombre_rol.toUpperCase())) {
      toast.warning('No se pueden desactivar los permisos de roles del sistema');
      return;
    }

    const todosInactivos = MODULOS_SISTEMA.reduce((acc, modulo) => ({
      ...acc,
      [modulo.id]: false
    }), {});
    
    setPermisos(todosInactivos);
    toast.info('Todos los permisos desactivados');
  };

  const rolSeleccionado = roles.find(r => r.id === selectedRol);
  const esRolSistema = rolSeleccionado && ROLES_SISTEMA.includes(rolSeleccionado.nombre_rol.toUpperCase());

  const contarPermisosActivos = () => {
    return Object.values(permisos).filter(p => p === true).length;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-gray-600">Cargando roles...</div>
      </div>
    );
  }

  if (roles.length === 0) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <div className="flex items-start gap-3">
          <AlertCircle className="text-yellow-600 mt-1" size={20} />
          <div>
            <h3 className="font-medium text-yellow-900 mb-1">No hay roles disponibles</h3>
            <p className="text-sm text-yellow-800">
              Primero debes crear roles en la sección de "Gestión de Roles" antes de asignar permisos.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-gray-900">Permisos de Acceso por Rol</h3>
          <p className="text-sm text-gray-600 mt-1">
            Configura qué pantallas puede acceder cada rol en el sistema
          </p>
        </div>
      </div>

      {/* Selector de Rol */}
      <div className="bg-white border border-gray-300 rounded-lg p-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Seleccionar Rol
        </label>
        <select
          value={selectedRol || ''}
          onChange={(e) => handleRolChange(Number(e.target.value))}
          className="w-full max-w-md border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          {roles.map(rol => (
            <option key={rol.id} value={rol.id}>
              {rol.nombre_rol} {rol.descripcion ? `- ${rol.descripcion}` : ''}
            </option>
          ))}
        </select>

        {esRolSistema && (
          <div className="mt-3 bg-blue-50 border border-blue-200 rounded p-3 flex items-start gap-2">
            <Shield className="text-blue-600 mt-0.5" size={16} />
            <p className="text-sm text-blue-800">
              <strong>{rolSeleccionado.nombre_rol}</strong> es un rol del sistema con todos los permisos habilitados permanentemente.
            </p>
          </div>
        )}
      </div>

      {/* Resumen de Permisos */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-purple-900">
              Permisos activos: {contarPermisosActivos()} de {MODULOS_SISTEMA.length}
            </p>
            <p className="text-xs text-purple-700 mt-1">
              {esRolSistema ? 'Todos los módulos están habilitados' : 'Selecciona los módulos a los que este rol tendrá acceso'}
            </p>
          </div>
          
          {!esRolSistema && (
            <div className="flex gap-2">
              <button
                onClick={handleActivarTodos}
                className="text-sm px-3 py-1.5 bg-green-500 text-white rounded hover:bg-green-600"
              >
                Activar Todos
              </button>
              <button
                onClick={handleDesactivarTodos}
                className="text-sm px-3 py-1.5 bg-gray-500 text-white rounded hover:bg-gray-600"
              >
                Desactivar Todos
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Grid de Permisos */}
      <div className="bg-white border border-gray-300 rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-300">
            <tr>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-700">Módulo / Pantalla</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-700">Descripción</th>
              <th className="text-center px-4 py-3 text-sm font-medium text-gray-700" style={{ width: '120px' }}>
                Acceso
              </th>
            </tr>
          </thead>
          <tbody>
            {MODULOS_SISTEMA.map((modulo, index) => {
              const tienePermiso = esRolSistema ? true : (permisos[modulo.id] || false);
              
              return (
                <tr 
                  key={modulo.id} 
                  className={`border-b border-gray-200 hover:bg-gray-50 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-25'}`}
                >
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {modulo.nombre}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {modulo.descripcion}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <label className="inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={tienePermiso}
                        onChange={() => handlePermisoToggle(modulo.id)}
                        disabled={esRolSistema}
                        className="w-5 h-5 text-purple-600 border-gray-300 rounded focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </label>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Botones de Acción */}
      {!esRolSistema && (
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-300">
          <button
            onClick={handleResetearPermisos}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RotateCw size={16} />
            Restablecer
          </button>
          <button
            onClick={handleGuardarPermisos}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 disabled:opacity-50"
          >
            <Save size={16} />
            {saving ? 'Guardando...' : 'Guardar Permisos'}
          </button>
        </div>
      )}
    </div>
  );
}
