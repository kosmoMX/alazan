import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, X, Save, Shield } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { AlertaConfiguracionBD } from '@/app/components/AlertaConfiguracionBD';

interface Rol {
  id: number;
  nombre_rol: string;
  descripcion: string | null;
  created_at: string;
}

// Roles del sistema que no se pueden eliminar
const ROLES_SISTEMA = ['ADMIN', 'SUPERUSUARIO'];

export function GestionRoles() {
  const [roles, setRoles] = useState<Rol[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingRol, setEditingRol] = useState<Rol | null>(null);
  
  // Formulario
  const [formData, setFormData] = useState({
    nombre_rol: '',
    descripcion: ''
  });

  // Cargar roles
  useEffect(() => {
    cargarRoles();
  }, []);

  const cargarRoles = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from('roles')
        .select('*')
        .order('nombre_rol');

      if (error) throw error;

      setRoles(data || []);
    } catch (error: any) {
      console.error('Error al cargar roles:', error);
      
      // Identificar el tipo de error
      if (error.message === 'Failed to fetch' || error.message.includes('fetch')) {
        setError('No se pudo conectar a la base de datos. Verifica que hayas ejecutado los scripts de inicialización.');
      } else if (error.message.includes('does not exist')) {
        setError('Las tablas no existen. Por favor ejecuta el script de inicialización en Supabase.');
      } else {
        setError(error.message || 'Error desconocido');
      }
    } finally {
      setLoading(false);
    }
  };

  const abrirModal = (rol?: Rol) => {
    if (rol) {
      setEditingRol(rol);
      setFormData({
        nombre_rol: rol.nombre_rol,
        descripcion: rol.descripcion || ''
      });
    } else {
      setEditingRol(null);
      setFormData({
        nombre_rol: '',
        descripcion: ''
      });
    }
    setShowModal(true);
  };

  const cerrarModal = () => {
    setShowModal(false);
    setEditingRol(null);
    setFormData({
      nombre_rol: '',
      descripcion: ''
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nombre_rol.trim()) {
      toast.error('Por favor ingresa el nombre del rol');
      return;
    }

    // Validar que no se edite el nombre de un rol del sistema
    if (editingRol && ROLES_SISTEMA.includes(editingRol.nombre_rol.toUpperCase())) {
      if (formData.nombre_rol.toUpperCase() !== editingRol.nombre_rol.toUpperCase()) {
        toast.error('No se puede cambiar el nombre de un rol del sistema');
        return;
      }
    }

    try {
      const datosRol = {
        nombre_rol: formData.nombre_rol.trim(),
        descripcion: formData.descripcion.trim() || null
      };

      if (editingRol) {
        // Actualizar
        const { error } = await supabase
          .from('roles')
          .update(datosRol)
          .eq('id', editingRol.id);

        if (error) throw error;
        toast.success('Rol actualizado correctamente');
      } else {
        // Crear
        const { error } = await supabase
          .from('roles')
          .insert([datosRol]);

        if (error) throw error;
        toast.success('Rol creado correctamente');
      }

      cerrarModal();
      cargarRoles();
    } catch (error: any) {
      console.error('Error al guardar rol:', error);
      
      // Manejo de errores específicos
      if (error.code === '23505') {
        toast.error('Ya existe un rol con ese nombre');
      } else {
        toast.error('Error: ' + error.message);
      }
    }
  };

  const handleEliminar = async (rol: Rol) => {
    // Verificar si es un rol del sistema
    if (ROLES_SISTEMA.includes(rol.nombre_rol.toUpperCase())) {
      toast.error('No se puede eliminar un rol del sistema');
      return;
    }

    if (!confirm(`¿Estás seguro de eliminar el rol "${rol.nombre_rol}"?\n\nLos usuarios con este rol quedarán sin asignar.`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('roles')
        .delete()
        .eq('id', rol.id);

      if (error) {
        // Error de clave foránea - hay usuarios con este rol
        if (error.code === '23503') {
          toast.error('No se puede eliminar: hay usuarios asignados a este rol');
          return;
        }
        throw error;
      }

      toast.success('Rol eliminado correctamente');
      cargarRoles();
    } catch (error: any) {
      console.error('Error al eliminar rol:', error);
      toast.error('Error: ' + error.message);
    }
  };

  const esRolSistema = (nombreRol: string): boolean => {
    return ROLES_SISTEMA.includes(nombreRol.toUpperCase());
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-gray-500">Cargando roles...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border-2 border-red-300 rounded-lg p-6">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <span className="text-4xl">⚠️</span>
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-red-900 mb-2">
                Error al conectar con la base de datos
              </h3>
              <p className="text-red-800 mb-4">{error}</p>
              
              <div className="bg-white border border-red-200 rounded-lg p-4 mb-4">
                <h4 className="font-semibold text-red-900 mb-2">🔧 Solución:</h4>
                <ol className="list-decimal list-inside space-y-2 text-sm text-red-800">
                  <li>
                    Ve a la pestaña <strong>"Diagnóstico BD"</strong> en Configuración
                  </li>
                  <li>
                    Ejecuta el diagnóstico para identificar el problema específico
                  </li>
                  <li>
                    Sigue las instrucciones del diagnóstico para ejecutar los scripts necesarios
                  </li>
                </ol>
              </div>

              <button
                onClick={cargarRoles}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                🔄 Reintentar conexión
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800 flex items-center gap-2">
            <Shield className="w-6 h-6" />
            Gestión de Roles
          </h2>
          <p className="text-gray-600 mt-1">
            Define los roles y permisos del sistema
          </p>
        </div>
        <button
          onClick={() => abrirModal()}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nuevo Rol
        </button>
      </div>

      {/* Alerta informativa */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <div className="flex items-start gap-2">
          <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-medium mb-1">Roles del Sistema</p>
            <p>Los roles <strong>ADMIN</strong> y <strong>SUPERUSUARIO</strong> son roles protegidos del sistema y no pueden ser eliminados.</p>
          </div>
        </div>
      </div>

      {/* Tabla de roles */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Nombre del Rol
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Descripción
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Tipo
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {roles.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                  No hay roles registrados
                </td>
              </tr>
            ) : (
              roles.map((rol) => (
                <tr key={rol.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">{rol.nombre_rol}</span>
                      {esRolSistema(rol.nombre_rol) && (
                        <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full flex items-center gap-1">
                          <Shield className="w-3 h-3" />
                          Sistema
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-gray-700">
                      {rol.descripcion || <span className="text-gray-400 italic">Sin descripción</span>}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-3 py-1 text-sm rounded-full ${
                        esRolSistema(rol.nombre_rol)
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {esRolSistema(rol.nombre_rol) ? 'Protegido' : 'Personalizado'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => abrirModal(rol)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      {!esRolSistema(rol.nombre_rol) && (
                        <button
                          onClick={() => handleEliminar(rol)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Eliminar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal de formulario */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            {/* Header del modal */}
            <div className="border-b px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-800">
                {editingRol ? 'Editar Rol' : 'Nuevo Rol'}
              </h3>
              <button
                onClick={cerrarModal}
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Formulario */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Nombre del rol */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre del rol *
                </label>
                <input
                  type="text"
                  value={formData.nombre_rol}
                  onChange={(e) => setFormData({ ...formData, nombre_rol: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Ej: OPERADOR_BASCULA"
                  disabled={editingRol && esRolSistema(editingRol.nombre_rol)}
                  required
                />
                {editingRol && esRolSistema(editingRol.nombre_rol) && (
                  <p className="text-xs text-gray-500 mt-1">
                    El nombre de los roles del sistema no se puede modificar
                  </p>
                )}
              </div>

              {/* Descripción */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descripción
                </label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Describe las responsabilidades de este rol..."
                  rows={3}
                />
              </div>

              {/* Botones */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={cerrarModal}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  {editingRol ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}