import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Save, X, Database } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';

interface Calibre {
  id: number;
  calibre: string;
  activo: boolean;
}

interface Origen {
  id: number;
  municipio: string;
  estado: string;
  region: string;
  activo: boolean;
}

interface Comprador {
  id: number;
  nombre: string;
  telefono: string;
  activo: boolean;
}

interface Grano {
  id: number;
  nombre: string;
  requiere_analisis: boolean;
  activo: boolean;
}

interface Banco {
  id: number;
  nombre_banco: string;
  codigo_banco: string;
  activo: boolean;
}

interface Sede {
  id: number;
  nombre_sede: string;
  ciudad: string;
  estado: string;
  tope_diario: number;
  activo: boolean;
}

export function CatalogosMaestros() {
  const [catalogoActivo, setCatalogoActivo] = useState<string>('granos');
  const [cargando, setCargando] = useState(false);
  const [errorSedes, setErrorSedes] = useState<boolean>(false);

  // Estados para Calibres
  const [calibres, setCalibres] = useState<Calibre[]>([]);
  const [editandoCalibre, setEditandoCalibre] = useState<number | null>(null);
  const [nuevoCalibre, setNuevoCalibre] = useState({ calibre: '' });

  // Estados para Orígenes
  const [origenes, setOrigenes] = useState<Origen[]>([]);
  const [editandoOrigen, setEditandoOrigen] = useState<number | null>(null);
  const [nuevoOrigen, setNuevoOrigen] = useState({ municipio: '', estado: '', region: '' });

  // Estados para Compradores
  const [compradores, setCompradores] = useState<Comprador[]>([]);
  const [editandoComprador, setEditandoComprador] = useState<number | null>(null);
  const [nuevoComprador, setNuevoComprador] = useState({ nombre: '', telefono: '' });

  // Estados para Granos
  const [granos, setGranos] = useState<Grano[]>([]);
  const [editandoGrano, setEditandoGrano] = useState<number | null>(null);
  const [nuevoGrano, setNuevoGrano] = useState({ nombre: '', requiere_analisis: true });

  // Estados para Bancos
  const [bancos, setBancos] = useState<Banco[]>([]);
  const [editandoBanco, setEditandoBanco] = useState<number | null>(null);
  const [nuevoBanco, setNuevoBanco] = useState({ nombre_banco: '', codigo_banco: '' });

  // Estados para Sedes
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [editandoSede, setEditandoSede] = useState<number | null>(null);
  const [nuevaSede, setNuevaSede] = useState({ nombre_sede: '', ciudad: '', estado: '', tope_diario: 0 });

  // Cargar datos desde Supabase al montar el componente
  useEffect(() => {
    cargarTodosLosCatalogos();
  }, []);

  const cargarTodosLosCatalogos = async () => {
    setCargando(true);
    try {
      await Promise.all([
        cargarGranos(),
        cargarCalibres(),
        cargarOrigenes(),
        cargarCompradores(),
        cargarBancos(),
        cargarSedes()
      ]);
    } catch (error) {
      console.error('Error cargando catálogos:', error);
      toast.error('Error al cargar los catálogos');
    } finally {
      setCargando(false);
    }
  };

  // Funciones para cargar datos desde Supabase
  const cargarGranos = async () => {
    const { data, error } = await supabase
      .from('granos_catalogo')
      .select('*')
      .order('id');
    
    if (error) {
      console.error('Error cargando granos:', error);
      return;
    }
    setGranos(data || []);
  };

  const cargarCalibres = async () => {
    const { data, error } = await supabase
      .from('calibres_catalogo')
      .select('*')
      .order('id');
    
    if (error) {
      console.error('Error cargando calibres:', error);
      return;
    }
    setCalibres(data || []);
  };

  const cargarOrigenes = async () => {
    const { data, error } = await supabase
      .from('origenes_catalogo')
      .select('*')
      .order('municipio');
    
    if (error) {
      console.error('Error cargando orígenes:', error);
      return;
    }
    setOrigenes(data || []);
  };

  const cargarCompradores = async () => {
    const { data, error } = await supabase
      .from('compradores_catalogo')
      .select('*')
      .order('nombre');
    
    if (error) {
      console.error('Error cargando compradores:', error);
      return;
    }
    setCompradores(data || []);
  };

  const cargarBancos = async () => {
    const { data, error } = await supabase
      .from('bancos_catalogo')
      .select('*')
      .order('nombre_banco');
    
    if (error) {
      console.error('Error cargando bancos:', error);
      return;
    }
    setBancos(data || []);
  };

  const cargarSedes = async () => {
    const { data, error } = await supabase
      .from('sedes_catalogo')
      .select('*')
      .order('nombre_sede');
    
    if (error) {
      console.error('Error cargando sedes:', error);
      setErrorSedes(true);
      return;
    }
    setSedes(data || []);
  };

  // Funciones para Calibres
  const agregarCalibre = async () => {
    if (nuevoCalibre.calibre) {
      const { data, error } = await supabase
        .from('calibres_catalogo')
        .insert([{ calibre: nuevoCalibre.calibre, activo: true }])
        .select();

      if (error) {
        toast.error('Error al agregar calibre');
        console.error(error);
        return;
      }

      await cargarCalibres();
      setNuevoCalibre({ calibre: '' });
      toast.success('Calibre agregado correctamente');
    } else {
      toast.error('Por favor completa todos los campos');
    }
  };

  const eliminarCalibre = async (id: number) => {
    if (confirm('¿Está seguro de eliminar este calibre?')) {
      const { error } = await supabase
        .from('calibres_catalogo')
        .delete()
        .eq('id', id);

      if (error) {
        toast.error('Error al eliminar calibre');
        console.error(error);
        return;
      }

      await cargarCalibres();
      toast.success('Calibre eliminado');
    }
  };

  const toggleCalibreActivo = async (id: number) => {
    const calibre = calibres.find(c => c.id === id);
    if (!calibre) return;

    const { error } = await supabase
      .from('calibres_catalogo')
      .update({ activo: !calibre.activo })
      .eq('id', id);

    if (error) {
      toast.error('Error al actualizar calibre');
      console.error(error);
      return;
    }

    await cargarCalibres();
  };

  // Funciones para Orígenes
  const agregarOrigen = async () => {
    if (nuevoOrigen.municipio && nuevoOrigen.estado) {
      const { data, error } = await supabase
        .from('origenes_catalogo')
        .insert([{ municipio: nuevoOrigen.municipio, estado: nuevoOrigen.estado, region: nuevoOrigen.region, activo: true }])
        .select();

      if (error) {
        toast.error('Error al agregar origen');
        console.error(error);
        return;
      }

      await cargarOrigenes();
      setNuevoOrigen({ municipio: '', estado: '', region: '' });
      toast.success('Origen agregado correctamente');
    } else {
      toast.error('Por favor completa municipio y estado');
    }
  };

  const eliminarOrigen = async (id: number) => {
    if (confirm('¿Está seguro de eliminar este origen?')) {
      const { error } = await supabase
        .from('origenes_catalogo')
        .delete()
        .eq('id', id);

      if (error) {
        toast.error('Error al eliminar origen');
        console.error(error);
        return;
      }

      await cargarOrigenes();
      toast.success('Origen eliminado');
    }
  };

  const toggleOrigenActivo = async (id: number) => {
    const origen = origenes.find(o => o.id === id);
    if (!origen) return;

    const { error } = await supabase
      .from('origenes_catalogo')
      .update({ activo: !origen.activo })
      .eq('id', id);

    if (error) {
      toast.error('Error al actualizar origen');
      console.error(error);
      return;
    }

    await cargarOrigenes();
  };

  // Funciones para Compradores
  const agregarComprador = async () => {
    if (nuevoComprador.nombre) {
      const { data, error } = await supabase
        .from('compradores_catalogo')
        .insert([{ nombre: nuevoComprador.nombre, telefono: nuevoComprador.telefono, activo: true }])
        .select();

      if (error) {
        toast.error('Error al agregar comprador');
        console.error(error);
        return;
      }

      await cargarCompradores();
      setNuevoComprador({ nombre: '', telefono: '' });
      toast.success('Comprador agregado correctamente');
    } else {
      toast.error('Por favor ingresa el nombre del comprador');
    }
  };

  const eliminarComprador = async (id: number) => {
    if (confirm('¿Está seguro de eliminar este comprador?')) {
      const { error } = await supabase
        .from('compradores_catalogo')
        .delete()
        .eq('id', id);

      if (error) {
        toast.error('Error al eliminar comprador');
        console.error(error);
        return;
      }

      await cargarCompradores();
      toast.success('Comprador eliminado');
    }
  };

  const toggleCompradorActivo = async (id: number) => {
    const comprador = compradores.find(c => c.id === id);
    if (!comprador) return;

    const { error } = await supabase
      .from('compradores_catalogo')
      .update({ activo: !comprador.activo })
      .eq('id', id);

    if (error) {
      toast.error('Error al actualizar comprador');
      console.error(error);
      return;
    }

    await cargarCompradores();
  };

  // Funciones para Granos
  const agregarGrano = async () => {
    if (nuevoGrano.nombre) {
      const { data, error } = await supabase
        .from('granos_catalogo')
        .insert([{ nombre: nuevoGrano.nombre, requiere_analisis: nuevoGrano.requiere_analisis, activo: true }])
        .select();

      if (error) {
        toast.error('Error al agregar grano');
        console.error(error);
        return;
      }

      await cargarGranos();
      setNuevoGrano({ nombre: '', requiere_analisis: true });
      toast.success('Grano agregado correctamente');
    } else {
      toast.error('Por favor ingresa el nombre del grano');
    }
  };

  const eliminarGrano = async (id: number) => {
    if (confirm('¿Está seguro de eliminar este grano?')) {
      const { error } = await supabase
        .from('granos_catalogo')
        .delete()
        .eq('id', id);

      if (error) {
        toast.error('Error al eliminar grano');
        console.error(error);
        return;
      }

      await cargarGranos();
      toast.success('Grano eliminado');
    }
  };

  const toggleGranoActivo = async (id: number) => {
    const grano = granos.find(g => g.id === id);
    if (!grano) return;

    const { error } = await supabase
      .from('granos_catalogo')
      .update({ activo: !grano.activo })
      .eq('id', id);

    if (error) {
      toast.error('Error al actualizar grano');
      console.error(error);
      return;
    }

    await cargarGranos();
  };

  // Funciones para Bancos
  const agregarBanco = async () => {
    if (nuevoBanco.nombre_banco && nuevoBanco.codigo_banco) {
      const { data, error } = await supabase
        .from('bancos_catalogo')
        .insert([{ nombre_banco: nuevoBanco.nombre_banco, codigo_banco: nuevoBanco.codigo_banco, activo: true }])
        .select();

      if (error) {
        toast.error('Error al agregar banco');
        console.error(error);
        return;
      }

      await cargarBancos();
      setNuevoBanco({ nombre_banco: '', codigo_banco: '' });
      toast.success('Banco agregado correctamente');
    } else {
      toast.error('Por favor completa todos los campos');
    }
  };

  const eliminarBanco = async (id: number) => {
    if (confirm('¿Está seguro de eliminar este banco?')) {
      const { error } = await supabase
        .from('bancos_catalogo')
        .delete()
        .eq('id', id);

      if (error) {
        toast.error('Error al eliminar banco');
        console.error(error);
        return;
      }

      await cargarBancos();
      toast.success('Banco eliminado');
    }
  };

  const toggleBancoActivo = async (id: number) => {
    const banco = bancos.find(b => b.id === id);
    if (!banco) return;

    const { error } = await supabase
      .from('bancos_catalogo')
      .update({ activo: !banco.activo })
      .eq('id', id);

    if (error) {
      toast.error('Error al actualizar banco');
      console.error(error);
      return;
    }

    await cargarBancos();
  };

  // Funciones para Sedes
  const agregarSede = async () => {
    if (nuevaSede.nombre_sede && nuevaSede.ciudad && nuevaSede.estado && nuevaSede.tope_diario) {
      const { data, error } = await supabase
        .from('sedes_catalogo')
        .insert([{ nombre_sede: nuevaSede.nombre_sede, ciudad: nuevaSede.ciudad, estado: nuevaSede.estado, tope_diario: nuevaSede.tope_diario, activo: true }])
        .select();

      if (error) {
        toast.error('Error al agregar sede');
        console.error(error);
        return;
      }

      await cargarSedes();
      setNuevaSede({ nombre_sede: '', ciudad: '', estado: '', tope_diario: 0 });
      toast.success('Sede agregada correctamente');
    } else {
      toast.error('Por favor completa todos los campos');
    }
  };

  const eliminarSede = async (id: number) => {
    if (confirm('¿Está seguro de eliminar esta sede?')) {
      const { error } = await supabase
        .from('sedes_catalogo')
        .delete()
        .eq('id', id);

      if (error) {
        toast.error('Error al eliminar sede');
        console.error(error);
        return;
      }

      await cargarSedes();
      toast.success('Sede eliminada');
    }
  };

  const toggleSedeActivo = async (id: number) => {
    const sede = sedes.find(s => s.id === id);
    if (!sede) return;

    const { error } = await supabase
      .from('sedes_catalogo')
      .update({ activo: !sede.activo })
      .eq('id', id);

    if (error) {
      toast.error('Error al actualizar sede');
      console.error(error);
      return;
    }

    await cargarSedes();
  };

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg p-6">
        <div className="flex items-center gap-3">
          <Database className="w-8 h-8" />
          <div>
            <h3 className="text-xl font-bold">Catálogos Maestros</h3>
            <p className="text-blue-100 text-sm">Administra los catálogos base del sistema</p>
          </div>
        </div>
      </div>

      {/* Navegación de Catálogos */}
      <div className="flex gap-2 border-b border-gray-300 overflow-x-auto pb-2">
        {['granos', 'calibres', 'compradores', 'origenes', 'bancos', 'sedes'].map((cat) => (
          <button
            key={cat}
            onClick={() => setCatalogoActivo(cat)}
            className={`px-4 py-2 rounded-t-lg transition-colors whitespace-nowrap ${
              catalogoActivo === cat
                ? 'bg-blue-500 text-white font-semibold'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {cat === 'granos' && '🌾 Granos'}
            {cat === 'calibres' && '📏 Calibres'}
            {cat === 'compradores' && '🏢 Compradores'}
            {cat === 'origenes' && '📍 Orígenes'}
            {cat === 'bancos' && '🏦 Bancos'}
            {cat === 'sedes' && '📍 Sedes'}
          </button>
        ))}
      </div>

      {/* Catálogo de Calibres */}
      {catalogoActivo === 'calibres' && (
        <div className="bg-white border border-gray-300 rounded-lg p-3 max-w-2xl">
          <h4 className="font-semibold text-gray-800 mb-2 text-xs">📏 Calibres Garbanzo</h4>
          
          {/* Formulario de Nuevo Calibre */}
          <div className="flex gap-2 mb-2 bg-green-50 p-2 rounded">
            <div className="flex-1">
              <input
                type="text"
                value={nuevoCalibre.calibre}
                onChange={(e) => setNuevoCalibre({ ...nuevoCalibre, calibre: e.target.value })}
                className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
                placeholder="Ej: 44.01-46.00"
              />
            </div>
            <button
              onClick={agregarCalibre}
              className="flex items-center justify-center gap-1 bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded text-xs font-medium whitespace-nowrap"
            >
              <Plus size={12} />
              Agregar
            </button>
          </div>

          {/* Tabla de Calibres */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-blue-600">
                  <th className="border border-gray-300 px-2 py-1 text-left text-xs font-medium text-white">Calibre</th>
                  <th className="border border-gray-300 px-2 py-1 text-center text-xs font-medium text-white w-16">Activo</th>
                  <th className="border border-gray-300 px-2 py-1 text-center text-xs font-medium text-white w-16">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {calibres.map((calibre) => (
                  <tr key={calibre.id} className={calibre.activo ? 'bg-white' : 'bg-gray-50 opacity-50'}>
                    <td className="border border-gray-300 px-2 py-1 text-xs">{calibre.calibre}</td>
                    <td className="border border-gray-300 px-2 py-1 text-center">
                      <input
                        type="checkbox"
                        checked={calibre.activo}
                        onChange={() => toggleCalibreActivo(calibre.id)}
                        className="form-checkbox h-3 w-3 text-blue-600"
                      />
                    </td>
                    <td className="border border-gray-300 px-2 py-1 text-center">
                      <button
                        onClick={() => eliminarCalibre(calibre.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={12} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Catálogo de Orígenes */}
      {catalogoActivo === 'origenes' && (
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h4 className="font-semibold text-gray-800 mb-4">📍 Catálogo de Orígenes</h4>
          
          {/* Formulario de Nuevo Origen */}
          <div className="grid grid-cols-4 gap-3 mb-4 bg-green-50 p-4 rounded-lg">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Municipio</label>
              <input
                type="text"
                value={nuevoOrigen.municipio}
                onChange={(e) => setNuevoOrigen({ ...nuevoOrigen, municipio: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Navojoa"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Estado</label>
              <input
                type="text"
                value={nuevoOrigen.estado}
                onChange={(e) => setNuevoOrigen({ ...nuevoOrigen, estado: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Sonora"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Región (Opcional)</label>
              <input
                type="text"
                value={nuevoOrigen.region}
                onChange={(e) => setNuevoOrigen({ ...nuevoOrigen, region: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Sur"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={agregarOrigen}
                className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                <Plus size={16} />
                Agregar
              </button>
            </div>
          </div>

          {/* Tabla de Orígenes */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium">Municipio</th>
                  <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium">Estado</th>
                  <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium">Región</th>
                  <th className="border border-gray-300 px-4 py-2 text-center text-sm font-medium">Activo</th>
                  <th className="border border-gray-300 px-4 py-2 text-center text-sm font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {origenes.map((origen) => (
                  <tr key={origen.id} className={origen.activo ? '' : 'bg-gray-50 opacity-50'}>
                    <td className="border border-gray-300 px-4 py-2 text-sm font-semibold">{origen.municipio}</td>
                    <td className="border border-gray-300 px-4 py-2 text-sm">{origen.estado}</td>
                    <td className="border border-gray-300 px-4 py-2 text-sm">{origen.region || '-'}</td>
                    <td className="border border-gray-300 px-4 py-2 text-center">
                      <input
                        type="checkbox"
                        checked={origen.activo}
                        onChange={() => toggleOrigenActivo(origen.id)}
                        className="form-checkbox h-4 w-4 text-blue-600"
                      />
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-center">
                      <button
                        onClick={() => eliminarOrigen(origen.id)}
                        className="text-red-500 hover:text-red-700"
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
      )}

      {/* Catálogo de Compradores */}
      {catalogoActivo === 'compradores' && (
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h4 className="font-semibold text-gray-800 mb-4">🏢 Catálogo de Compradores</h4>
          
          {/* Formulario de Nuevo Comprador */}
          <div className="grid grid-cols-4 gap-3 mb-4 bg-green-50 p-4 rounded-lg">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Nombre</label>
              <input
                type="text"
                value={nuevoComprador.nombre}
                onChange={(e) => setNuevoComprador({ ...nuevoComprador, nombre: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Exportadora del Norte"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Teléfono</label>
              <input
                type="text"
                value={nuevoComprador.telefono}
                onChange={(e) => setNuevoComprador({ ...nuevoComprador, telefono: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="667-123-4567"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={agregarComprador}
                className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                <Plus size={16} />
                Agregar
              </button>
            </div>
          </div>

          {/* Tabla de Compradores */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium">Nombre</th>
                  <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium">Teléfono</th>
                  <th className="border border-gray-300 px-4 py-2 text-center text-sm font-medium">Activo</th>
                  <th className="border border-gray-300 px-4 py-2 text-center text-sm font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {compradores.map((comprador) => (
                  <tr key={comprador.id} className={comprador.activo ? '' : 'bg-gray-50 opacity-50'}>
                    <td className="border border-gray-300 px-4 py-2 text-sm font-semibold">{comprador.nombre}</td>
                    <td className="border border-gray-300 px-4 py-2 text-sm">{comprador.telefono || '-'}</td>
                    <td className="border border-gray-300 px-4 py-2 text-center">
                      <input
                        type="checkbox"
                        checked={comprador.activo}
                        onChange={() => toggleCompradorActivo(comprador.id)}
                        className="form-checkbox h-4 w-4 text-blue-600"
                      />
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-center">
                      <button
                        onClick={() => eliminarComprador(comprador.id)}
                        className="text-red-500 hover:text-red-700"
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
      )}

      {/* Catálogo de Granos */}
      {catalogoActivo === 'granos' && (
        <div className="bg-white border border-gray-300 rounded-lg p-3 max-w-xl">
          <h4 className="font-semibold text-gray-800 mb-2 text-xs">🌾 Granos</h4>
          
          {/* Formulario de Nuevo Grano */}
          <div className="flex gap-2 mb-2 bg-green-50 p-2 rounded">
            <div className="flex-1">
              <input
                type="text"
                value={nuevoGrano.nombre}
                onChange={(e) => setNuevoGrano({ ...nuevoGrano, nombre: e.target.value.toUpperCase() })}
                className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
                placeholder="Ej: GARBANZO"
              />
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={nuevoGrano.requiere_analisis}
                onChange={(e) => setNuevoGrano({ ...nuevoGrano, requiere_analisis: e.target.checked })}
                className="form-checkbox h-3 w-3 text-blue-600 mr-1"
              />
              <span className="text-xs text-gray-700">Análisis</span>
            </div>
            <button
              onClick={agregarGrano}
              className="flex items-center justify-center gap-1 bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded text-xs font-medium whitespace-nowrap"
            >
              <Plus size={12} />
              Agregar
            </button>
          </div>

          {/* Tabla de Granos */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-blue-600">
                  <th className="border border-gray-300 px-2 py-1 text-left text-xs font-medium text-white">Grano</th>
                  <th className="border border-gray-300 px-2 py-1 text-center text-xs font-medium text-white w-20">Análisis</th>
                  <th className="border border-gray-300 px-2 py-1 text-center text-xs font-medium text-white w-16">Activo</th>
                  <th className="border border-gray-300 px-2 py-1 text-center text-xs font-medium text-white w-16">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {granos.map((grano) => (
                  <tr key={grano.id} className={grano.activo ? 'bg-white' : 'bg-gray-50 opacity-50'}>
                    <td className="border border-gray-300 px-2 py-1 text-xs font-semibold">{grano.nombre}</td>
                    <td className="border border-gray-300 px-2 py-1 text-center text-xs">
                      {grano.requiere_analisis ? '✅ Sí' : '❌ No'}
                    </td>
                    <td className="border border-gray-300 px-2 py-1 text-center">
                      <input
                        type="checkbox"
                        checked={grano.activo}
                        onChange={() => toggleGranoActivo(grano.id)}
                        className="form-checkbox h-3 w-3 text-blue-600"
                      />
                    </td>
                    <td className="border border-gray-300 px-2 py-1 text-center">
                      <button
                        onClick={() => eliminarGrano(grano.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={12} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Catálogo de Bancos */}
      {catalogoActivo === 'bancos' && (
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h4 className="font-semibold text-gray-800 mb-4">🏦 Catálogo de Bancos</h4>
          
          {/* Formulario de Nuevo Banco */}
          <div className="grid grid-cols-3 gap-3 mb-4 bg-green-50 p-4 rounded-lg">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Nombre del Banco</label>
              <input
                type="text"
                value={nuevoBanco.nombre_banco}
                onChange={(e) => setNuevoBanco({ ...nuevoBanco, nombre_banco: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="BBVA"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Código del Banco</label>
              <input
                type="text"
                value={nuevoBanco.codigo_banco}
                onChange={(e) => setNuevoBanco({ ...nuevoBanco, codigo_banco: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="012"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={agregarBanco}
                className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                <Plus size={16} />
                Agregar
              </button>
            </div>
          </div>

          {/* Tabla de Bancos */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium">Banco</th>
                  <th className="border border-gray-300 px-4 py-2 text-center text-sm font-medium">Código</th>
                  <th className="border border-gray-300 px-4 py-2 text-center text-sm font-medium">Activo</th>
                  <th className="border border-gray-300 px-4 py-2 text-center text-sm font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {bancos.map((banco) => (
                  <tr key={banco.id} className={banco.activo ? '' : 'bg-gray-50 opacity-50'}>
                    <td className="border border-gray-300 px-4 py-2 text-sm font-semibold">{banco.nombre_banco}</td>
                    <td className="border border-gray-300 px-4 py-2 text-sm text-center">
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-mono">
                        {banco.codigo_banco}
                      </span>
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-center">
                      <input
                        type="checkbox"
                        checked={banco.activo}
                        onChange={() => toggleBancoActivo(banco.id)}
                        className="form-checkbox h-4 w-4 text-blue-600"
                      />
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-center">
                      <button
                        onClick={() => eliminarBanco(banco.id)}
                        className="text-red-500 hover:text-red-700"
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
      )}

      {/* Catálogo de Sedes */}
      {catalogoActivo === 'sedes' && (
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h4 className="font-semibold text-gray-800 mb-4">📍 Catálogo de Sedes</h4>
          
          {/* Mensaje de error si la tabla no existe */}
          {errorSedes && (
            <div className="bg-red-50 border-2 border-red-400 rounded-lg p-6 mb-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0">
                  <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h5 className="text-lg font-bold text-red-800 mb-2">⚠️ Tabla de Sedes no encontrada</h5>
                  <p className="text-red-700 mb-4">
                    La tabla <code className="bg-red-100 px-2 py-1 rounded font-mono text-sm">sedes_catalogo</code> no existe en tu base de datos de Supabase.
                  </p>
                  <div className="bg-white border border-red-200 rounded-lg p-4 mb-3">
                    <h6 className="font-bold text-red-900 mb-2">🔧 Solución:</h6>
                    <ol className="list-decimal list-inside space-y-2 text-sm text-red-800">
                      <li>Abre tu proyecto en <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline font-semibold">Supabase Dashboard</a></li>
                      <li>Ve a la sección <span className="font-semibold">SQL Editor</span></li>
                      <li>Ejecuta el script <code className="bg-gray-100 px-2 py-1 rounded font-mono">/database/add_sedes_table.sql</code></li>
                      <li>Recarga esta página</li>
                    </ol>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => window.location.reload()}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md text-sm font-medium"
                    >
                      🔄 Recargar Página
                    </button>
                    <button
                      onClick={() => {
                        const sqlContent = `-- Ver documentación en /database/README_SEDES.md`;
                        navigator.clipboard.writeText(sqlContent);
                        toast.success('Ruta del script copiada');
                      }}
                      className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-md text-sm font-medium"
                    >
                      📋 Ver Documentación
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Formulario de Nueva Sede */}
          {!errorSedes && (
            <>
              <div className="grid grid-cols-4 gap-3 mb-4 bg-green-50 p-4 rounded-lg">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Nombre de la Sede</label>
                  <input
                    type="text"
                    value={nuevaSede.nombre_sede}
                    onChange={(e) => setNuevaSede({ ...nuevaSede, nombre_sede: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    placeholder="Sede Central"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Ciudad</label>
                  <input
                    type="text"
                    value={nuevaSede.ciudad}
                    onChange={(e) => setNuevaSede({ ...nuevaSede, ciudad: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    placeholder="Navojoa"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Estado</label>
                  <input
                    type="text"
                    value={nuevaSede.estado}
                    onChange={(e) => setNuevaSede({ ...nuevaSede, estado: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    placeholder="Sonora"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Tope Diario</label>
                  <input
                    type="number"
                    value={nuevaSede.tope_diario || ''}
                    onChange={(e) => setNuevaSede({ ...nuevaSede, tope_diario: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    placeholder="10000"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={agregarSede}
                    className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium"
                  >
                    <Plus size={16} />
                    Agregar
                  </button>
                </div>
              </div>

              {/* Tabla de Sedes */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium">Sede</th>
                      <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium">Ciudad</th>
                      <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium">Estado</th>
                      <th className="border border-gray-300 px-4 py-2 text-center text-sm font-medium">Tope Diario</th>
                      <th className="border border-gray-300 px-4 py-2 text-center text-sm font-medium">Activo</th>
                      <th className="border border-gray-300 px-4 py-2 text-center text-sm font-medium">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sedes.map((sede) => (
                      <tr key={sede.id} className={sede.activo ? '' : 'bg-gray-50 opacity-50'}>
                        <td className="border border-gray-300 px-4 py-2 text-sm font-semibold">{sede.nombre_sede}</td>
                        <td className="border border-gray-300 px-4 py-2 text-sm">{sede.ciudad}</td>
                        <td className="border border-gray-300 px-4 py-2 text-sm">{sede.estado}</td>
                        <td className="border border-gray-300 px-4 py-2 text-center text-sm font-mono">
                          <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-mono">
                            {sede.tope_diario.toLocaleString('es-MX')}
                          </span>
                        </td>
                        <td className="border border-gray-300 px-4 py-2 text-center">
                          <input
                            type="checkbox"
                            checked={sede.activo}
                            onChange={() => toggleSedeActivo(sede.id)}
                            className="form-checkbox h-4 w-4 text-blue-600"
                          />
                        </td>
                        <td className="border border-gray-300 px-4 py-2 text-center">
                          <button
                            onClick={() => eliminarSede(sede.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}