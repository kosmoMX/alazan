import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, X, Save, User, Key, FileSignature } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { AlertaConfiguracionBD } from '@/app/components/AlertaConfiguracionBD';

interface Usuario {
  id: number;
  nombre_completo: string;
  email: string;
  password: string | null;
  firma: number | null;
  rol_id: number | null;
  departamento: string | null;
  telefono: string | null;
  activo: boolean;
  fecha_registro: string;
  created_at: string;
  roles?: {
    nombre_rol: string;
  };
}

interface Rol {
  id: number;
  nombre_rol: string;
  descripcion: string | null;
}

interface Sede {
  id: number;
  nombre_sede: string;
}

export function GestionUsuarios() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [roles, setRoles] = useState<Rol[]>([]);
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingUsuario, setEditingUsuario] = useState<Usuario | null>(null);
  
  // Formulario
  const [formData, setFormData] = useState({
    nombre_completo: '',
    email: '',
    password: '',
    firma: '',
    rol_id: '',
    departamento: '',
    telefono: '',
    activo: true
  });

  // Cargar datos
  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    setLoading(true);
    setError(null);
    try {
      // Cargar usuarios con sus roles
      const { data: usuariosData, error: usuariosError } = await supabase
        .from('usuarios')
        .select(`
          *,
          roles (nombre_rol)
        `)
        .order('created_at', { ascending: false });

      if (usuariosError) throw usuariosError;

      // Cargar roles
      const { data: rolesData, error: rolesError } = await supabase
        .from('roles')
        .select('*')
        .order('nombre_rol');

      if (rolesError) throw rolesError;

      // Cargar sedes (opcional - si la tabla existe)
      // Si la tabla no existe, simplemente ignorar el error
      let sedesData = [];
      try {
        const { data } = await supabase
          .from('sedes')
          .select('*')
          .order('nombre_sede');
        sedesData = data || [];
      } catch (sedesError) {
        // Ignorar error si la tabla sedes no existe
        console.log('Tabla sedes no disponible');
      }

      setUsuarios(usuariosData || []);
      setRoles(rolesData || []);
      setSedes(sedesData);
    } catch (error: any) {
      console.error('Error al cargar datos:', error);
      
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

  const abrirModal = (usuario?: Usuario) => {
    if (usuario) {
      setEditingUsuario(usuario);
      setFormData({
        nombre_completo: usuario.nombre_completo,
        email: usuario.email,
        password: '',
        firma: usuario.firma?.toString() || '',
        rol_id: usuario.rol_id?.toString() || '',
        departamento: usuario.departamento || '',
        telefono: usuario.telefono || '',
        activo: usuario.activo
      });
    } else {
      setEditingUsuario(null);
      setFormData({
        nombre_completo: '',
        email: '',
        password: '',
        firma: '',
        rol_id: '',
        departamento: '',
        telefono: '',
        activo: true
      });
    }
    setShowModal(true);
  };

  const cerrarModal = () => {
    setShowModal(false);
    setEditingUsuario(null);
    setFormData({
      nombre_completo: '',
      email: '',
      password: '',
      firma: '',
      rol_id: '',
      departamento: '',
      telefono: '',
      activo: true
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nombre_completo || !formData.email || !formData.rol_id) {
      toast.error('Por favor completa todos los campos obligatorios');
      return;
    }

    try {
      const datosUsuario = {
        nombre_completo: formData.nombre_completo,
        email: formData.email,
        password: formData.password || null,
        firma: formData.firma ? parseInt(formData.firma) : null,
        rol_id: parseInt(formData.rol_id),
        departamento: formData.departamento || null,
        telefono: formData.telefono || null,
        activo: formData.activo
      };

      if (editingUsuario) {
        // Actualizar
        const { error } = await supabase
          .from('usuarios')
          .update(datosUsuario)
          .eq('id', editingUsuario.id);

        if (error) throw error;
        toast.success('Usuario actualizado correctamente');
      } else {
        // Crear
        const { error } = await supabase
          .from('usuarios')
          .insert([datosUsuario]);

        if (error) throw error;
        toast.success('Usuario creado correctamente');
      }

      cerrarModal();
      cargarDatos();
    } catch (error: any) {
      console.error('Error al guardar usuario:', error);
      toast.error('Error: ' + error.message);
    }
  };

  const handleEliminar = async (usuario: Usuario) => {
    // Verificar si es el superusuario (ID = 1 o email específico)
    if (usuario.id === 1 || usuario.email === 'admin@alazan.com') {
      toast.error('No se puede eliminar el superusuario del sistema');
      return;
    }

    if (!confirm(`¿Estás seguro de eliminar al usuario "${usuario.nombre_completo}"?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('usuarios')
        .delete()
        .eq('id', usuario.id);

      if (error) throw error;

      toast.success('Usuario eliminado correctamente');
      cargarDatos();
    } catch (error: any) {
      console.error('Error al eliminar usuario:', error);
      toast.error('Error: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-gray-500">Cargando usuarios...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <AlertaConfiguracionBD error={error} onRetry={cargarDatos} />
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800 flex items-center gap-2">
            <User className="w-6 h-6" />
            Gestión de Usuarios
          </h2>
          <p className="text-gray-600 mt-1">
            Administra los usuarios del sistema
          </p>
        </div>
        <button
          onClick={() => abrirModal()}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nuevo Usuario
        </button>
      </div>

      {/* Tabla de usuarios */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Nombre
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rol
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Estado
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {usuarios.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  No hay usuarios registrados
                </td>
              </tr>
            ) : (
              usuarios.map((usuario) => (
                <tr key={usuario.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">{usuario.nombre_completo}</span>
                      {usuario.id === 1 && (
                        <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full">
                          Superusuario
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                    {usuario.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-3 py-1 text-sm bg-blue-100 text-blue-800 rounded-full">
                      {usuario.roles?.nombre_rol || 'Sin rol'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-3 py-1 text-sm rounded-full ${
                        usuario.activo
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {usuario.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => abrirModal(usuario)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      {usuario.id !== 1 && usuario.email !== 'admin@alazan.com' && (
                        <button
                          onClick={() => handleEliminar(usuario)}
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
                {editingUsuario ? 'Editar Usuario' : 'Nuevo Usuario'}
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
              {/* Nombre */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre completo *
                </label>
                <input
                  type="text"
                  value={formData.nombre_completo}
                  onChange={(e) => setFormData({ ...formData, nombre_completo: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Ej: Juan Pérez García"
                  required
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="usuario@ejemplo.com"
                  required
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contraseña
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Ej: ********"
                />
              </div>

              {/* Firma */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Firma
                </label>
                <input
                  type="text"
                  value={formData.firma}
                  onChange={(e) => setFormData({ ...formData, firma: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Ej: 12345"
                />
              </div>

              {/* Rol */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Rol *
                </label>
                <select
                  value={formData.rol_id}
                  onChange={(e) => setFormData({ ...formData, rol_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                >
                  <option value="">Seleccionar rol</option>
                  {roles.map((rol) => (
                    <option key={rol.id} value={rol.id}>
                      {rol.nombre_rol}
                    </option>
                  ))}
                </select>
              </div>

              {/* Departamento (opcional) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Departamento (opcional)
                </label>
                <input
                  type="text"
                  value={formData.departamento}
                  onChange={(e) => setFormData({ ...formData, departamento: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Ej: Recursos Humanos"
                />
              </div>

              {/* Teléfono (opcional) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Teléfono (opcional)
                </label>
                <input
                  type="text"
                  value={formData.telefono}
                  onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Ej: 123-456-7890"
                />
              </div>

              {/* Estado */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="activo"
                  checked={formData.activo}
                  onChange={(e) => setFormData({ ...formData, activo: e.target.checked })}
                  className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                />
                <label htmlFor="activo" className="text-sm font-medium text-gray-700">
                  Usuario activo
                </label>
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
                  {editingUsuario ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}