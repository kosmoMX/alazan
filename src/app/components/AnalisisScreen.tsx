import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Upload, X, Camera } from 'lucide-react';
import { TablaAnalisisDesplegable } from '@/app/components/TablaAnalisisDesplegable';

interface RegistroBascula {
  ticket: string;
  productor: string;
  telefono: string;
  comprador: string;
  origen: string;
  fecha: string;
  tProductor: string; // 🔥 CORREGIDO: antes decía tipoProductor
  chofer: string;
  placas: string;
  pesoBruto: number;
  tara: number;
  atiende?: string;
  grano?: string;
  fechaHora?: string;
}

interface AnalisisData {
  // 4 Campos bloqueados (solo lectura)
  ticket: string;
  fechaHora: string;
  chofer: string;
  placas: string;
  
  // Campos que van DESPUÉS de la tabla de análisis
  calibre: string;
  humedad: string;
  
  // Campos de la tabla de análisis
  impurezas: string;
  r1: string;
  r2: string;
  cafesLisos: string;
  manchados: string;
  quebMxc: string;
  helados: string;
  alimonados: string;
  revolcados: string;
  sumaR2: number;
  totalDanos: number;
  exportacion: number;
}

interface AnalisisScreenProps {
  registrosBascula: RegistroBascula[];
  onGuardarAnalisis: (data: any) => void;
  calibresDisponibles: string[];
  granosDisponibles: string[];
}

export function AnalisisScreen({ 
  registrosBascula, 
  onGuardarAnalisis,
  calibresDisponibles,
  granosDisponibles
}: AnalisisScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [analisisData, setAnalisisData] = useState<AnalisisData>({
    // Campos bloqueados
    ticket: '',
    fechaHora: '',
    chofer: '',
    placas: '',
    
    // Campos editables
    calibre: calibresDisponibles[0] || '44-46',
    humedad: '',
    
    // Campos análisis
    impurezas: '',
    r1: '',
    r2: '',
    cafesLisos: '',
    manchados: '',
    quebMxc: '',
    helados: '',
    alimonados: '',
    revolcados: '',
    sumaR2: 0,
    totalDanos: 0,
    exportacion: 0
  });

  // Cargar datos del registro actual de báscula
  useEffect(() => {
    if (registrosBascula.length > 0 && registrosBascula[currentIndex]) {
      const registro = registrosBascula[currentIndex];
      setAnalisisData(prev => ({
        ...prev,
        ticket: registro.ticket || '',
        fechaHora: registro.fechaHora || registro.fecha || new Date().toLocaleDateString('es-MX'),
        chofer: registro.chofer || '',
        placas: registro.placas || ''
      }));
    }
  }, [currentIndex, registrosBascula]);

  // Calcular Suma de R2
  useEffect(() => {
    const r2Num = parseFloat(analisisData.r2) || 0;
    const cafesLisosNum = parseFloat(analisisData.cafesLisos) || 0;
    const manchadosNum = parseFloat(analisisData.manchados) || 0;
    const quebMxcNum = parseFloat(analisisData.quebMxc) || 0;
    const heladosNum = parseFloat(analisisData.helados) || 0;
    const alimonadosNum = parseFloat(analisisData.alimonados) || 0;
    const revolcadosNum = parseFloat(analisisData.revolcados) || 0;

    const suma = r2Num + cafesLisosNum + manchadosNum + quebMxcNum + heladosNum + alimonadosNum + revolcadosNum;
    
    setAnalisisData(prev => ({
      ...prev,
      sumaR2: parseFloat(suma.toFixed(2))
    }));
  }, [
    analisisData.r2,
    analisisData.cafesLisos,
    analisisData.manchados,
    analisisData.quebMxc,
    analisisData.helados,
    analisisData.alimonados,
    analisisData.revolcados
  ]);

  // Calcular Total de Daños
  useEffect(() => {
    const impurezasNum = parseFloat(analisisData.impurezas) || 0;
    const r1Num = parseFloat(analisisData.r1) || 0;
    const sumaR2Num = analisisData.sumaR2;

    const total = impurezasNum + r1Num + sumaR2Num;
    
    setAnalisisData(prev => ({
      ...prev,
      totalDanos: parseFloat(total.toFixed(2))
    }));
  }, [analisisData.impurezas, analisisData.r1, analisisData.sumaR2]);

  // Calcular Exportación
  useEffect(() => {
    const exportacionCalc = Math.max(0, 100 - analisisData.totalDanos);
    setAnalisisData(prev => ({
      ...prev,
      exportacion: parseFloat(exportacionCalc.toFixed(2))
    }));
  }, [analisisData.totalDanos]);

  const handleInputChange = (campo: keyof AnalisisData, valor: string) => {
    setAnalisisData(prev => ({
      ...prev,
      [campo]: valor
    }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newPhotos = Array.from(files).map(file => URL.createObjectURL(file));
      setUploadedPhotos(prev => [...prev, ...newPhotos]);
    }
    // Limpiar el input para permitir seleccionar el mismo archivo de nuevo
    e.target.value = '';
  };

  const handleTomarFoto = () => {
    // Simular captura de foto con imagen de garbanzo
    const timestamp = new Date().getTime();
    const fotoSimulada = `https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=400&h=300&fit=crop&t=${timestamp}`;
    setUploadedPhotos(prev => [...prev, fotoSimulada]);
  };

  const handleRemovePhoto = (index: number) => {
    setUploadedPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleGuardar = () => {
    // Validar que tenga al menos 1 foto
    if (uploadedPhotos.length === 0) {
      alert('⚠️ Error\n\nDebe subir al menos 1 foto del análisis antes de guardar.');
      return;
    }

    // Validar campos obligatorios
    if (!analisisData.calibre || !analisisData.humedad || !analisisData.impurezas) {
      alert('⚠️ Error\n\nDebe completar los campos obligatorios: Calibre, Humedad e Impurezas.');
      return;
    }

    const registro = registrosBascula[currentIndex];

    onGuardarAnalisis({
      ...analisisData,
      ticket: registro.ticket,
      productor: registro.productor,
      telefono: registro.telefono,
      comprador: registro.comprador,
      origen: registro.origen,
      pesoBruto: registro.pesoBruto,
      tara: registro.tara,
      chofer: registro.chofer,
      placas: registro.placas,
      tProductor: registro.tProductor, // 🔥 AGREGADO: Tipo de Productor
      fotos: uploadedPhotos,
      timestamp: new Date().toISOString()
    });

    alert(`✅ Análisis Guardado\n\nTicket: ${registro.ticket}\nProductor: ${registro.productor}\nExportación: ${analisisData.exportacion}%\n\nEsperando asignación de precio...`);
    
    // Limpiar fotos y avanzar al siguiente registro
    setUploadedPhotos([]);
    if (currentIndex < registrosBascula.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const registroActual = registrosBascula[currentIndex];

  if (registrosBascula.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">📊</div>
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">No hay registros de báscula</h2>
          <p className="text-gray-600">Esperando registros desde la pantalla de Báscula...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header Naranja */}
      <div className="bg-[#ff6900] px-6 py-4 rounded-t-lg">
        <h1 className="text-2xl font-semibold text-white text-center">ANÁLISIS DE CALIDAD</h1>
        <p className="text-white text-center text-sm mt-1">
          Esperando asignación de precio
        </p>
      </div>

      {/* Navegación entre registros */}
      <div className="bg-white px-6 py-3 border-b flex items-center justify-between">
        <p className="text-gray-700">
          Registro {currentIndex + 1} de {registrosBascula.length}
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
            disabled={currentIndex === 0}
            className="p-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="px-4 py-2 bg-gray-100 rounded-lg font-medium">
            {currentIndex + 1} / {registrosBascula.length}
          </span>
          <button
            onClick={() => setCurrentIndex(prev => Math.min(registrosBascula.length - 1, prev + 1))}
            disabled={currentIndex === registrosBascula.length - 1}
            className="p-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Contenido Principal */}
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          
          {/* Grid de 4 Campos BLOQUEADOS (Solo Lectura) */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="grid grid-cols-2 gap-4">
              {/* TICKET */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  TICKET
                </label>
                <input
                  type="text"
                  value={analisisData.ticket}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                />
              </div>

              {/* FECHA Y HORA */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  FECHA Y HORA
                </label>
                <input
                  type="text"
                  value={analisisData.fechaHora}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                />
              </div>

              {/* CHOFER */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CHOFER
                </label>
                <input
                  type="text"
                  value={analisisData.chofer}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                />
              </div>

              {/* PLACAS */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  PLACAS
                </label>
                <input
                  type="text"
                  value={analisisData.placas}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                />
              </div>
            </div>
          </div>

          {/* Tabla de Análisis - NO CONTRAER */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Resultados de Análisis</h3>
            
            {/* Tabla desplegable de análisis */}
            <TablaAnalisisDesplegable
              impurezas={parseFloat(analisisData.impurezas) || 0}
              r1={parseFloat(analisisData.r1) || 0}
              r2={parseFloat(analisisData.r2) || 0}
              cafesLisos={parseFloat(analisisData.cafesLisos) || 0}
              manchados={parseFloat(analisisData.manchados) || 0}
              quebMxc={parseFloat(analisisData.quebMxc) || 0}
              helados={parseFloat(analisisData.helados) || 0}
              alimonados={parseFloat(analisisData.alimonados) || 0}
              revolcados={parseFloat(analisisData.revolcados) || 0}
              sumaR2={analisisData.sumaR2}
              totalDanos={analisisData.totalDanos}
              exportacion={analisisData.exportacion}
              onInputChange={handleInputChange}
            />

            {/* Calibre y Humedad dentro de Análisis */}
            <div className="mt-6 grid grid-cols-2 gap-4">
              {/* CALIBRE */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CALIBRE <span className="text-red-500">*</span>
                </label>
                <select
                  value={analisisData.calibre}
                  onChange={(e) => handleInputChange('calibre', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  {calibresDisponibles.map(cal => (
                    <option key={cal} value={cal}>{cal}</option>
                  ))}
                </select>
              </div>

              {/* HUMEDAD */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  HUMEDAD <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={analisisData.humedad}
                  onChange={(e) => handleInputChange('humedad', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="Ej: 13.2"
                />
              </div>
            </div>
          </div>

          {/* Sección de Fotos */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">
                Evidencia Fotográfica <span className="text-red-500">*</span>
              </h3>
              <div className="flex gap-2">
                {/* Botón Tomar Foto */}
                <button
                  onClick={handleTomarFoto}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors cursor-pointer flex items-center gap-2"
                >
                  <Camera className="w-5 h-5" />
                  Tomar Foto
                </button>
                {/* Botón Subir Fotos */}
                <label className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  Subir Fotos
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {uploadedPhotos.length === 0 ? (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <div className="flex justify-center gap-4 mb-3">
                  <Camera className="w-12 h-12 text-gray-400" />
                  <Upload className="w-12 h-12 text-gray-400" />
                </div>
                <p className="text-gray-600 font-medium">No hay fotos cargadas</p>
                <p className="text-sm text-gray-500 mt-1">Tome fotos o suba archivos (se requiere al menos 1 foto)</p>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-4">
                {uploadedPhotos.map((photo, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={photo}
                      alt={`Foto ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg border-2 border-gray-300"
                    />
                    <button
                      onClick={() => handleRemovePhoto(index)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Botón Guardar */}
          <div className="flex justify-end">
            <button
              onClick={handleGuardar}
              className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium text-lg"
            >
              Guardar Análisis
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}