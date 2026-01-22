import { useState } from 'react';
import { Eye, Search, FileSpreadsheet, ArrowLeft, Camera, Upload, Printer, Download, ChevronDown, ChevronRight } from 'lucide-react';

interface PreliquidacionFlowProps {
  onBack?: () => void;
  initialRegistro?: RegistroData | null;
  boletasConSilo?: Array<{
    noBoleta: string;
    siloAsignado: string;
    tipoSilo: 'normal' | 'pulmon';
    fechaAsignacion: string;
  }>;
  boletasPrecios?: any[];
  onUpdatePesoNeto?: (ticket: string, pesoNeto: string) => void;
  registrosBascula?: any[];
}

interface RegistroData {
  id: number;
  ticket: string;
  boleta: string;
  fecha: string;
  origen: string;
  productor: string;
  tProductor: string;
  comprador: string;
  pesoNeto: string;
  pesoBruto: string;
  telefono: string;
  chofer: string;
  placas: string;
}

export function PreliquidacionFlow({ 
  onBack = () => {}, 
  initialRegistro = null, 
  boletasConSilo = [], 
  boletasPrecios = [], 
  onUpdatePesoNeto = () => {}, 
  registrosBascula = [] 
}: PreliquidacionFlowProps = {}) {
  const [showDetail, setShowDetail] = useState(!!initialRegistro);
  const [selectedRegistro, setSelectedRegistro] = useState<RegistroData | null>(initialRegistro || null);
  const [showPreliquidacion, setShowPreliquidacion] = useState(false);
  const [showBoleta, setShowBoleta] = useState(false);
  const [preliquidacionGuardada, setPreliquidacionGuardada] = useState(false);
  const [pesoTara, setPesoTara] = useState('');
  const [pesoNeto, setPesoNeto] = useState('');
  const [impurezas, setImpurezas] = useState('');
  const [descuento, setDescuento] = useState('');
  const [kgALiquidar, setKgALiquidar] = useState('');
  const [precio, setPrecio] = useState('');
  const [aLiquidar, setALiquidar] = useState('');
  const [comprador, setComprador] = useState('');
  const [rt, setRt] = useState('');
  const [observaciones, setObservaciones] = useState('En caso de que sea Pequeña Propiedad, el pago a liquidar es de $...');
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  
  // 🔥 Estados para control de báscula (Peso Tara)
  const [basculaConectada, setBasculaConectada] = useState(true);
  const [modoManual, setModoManual] = useState(false);

  // 🔥 Lista de compradores configurados
  const compradoresDisponibles = ['Abelardo', 'Edgar', 'Carlos', 'Miguel'];

  // 🔥 Filtrar solo las boletas que tienen silo asignado en Volcado
  const boletasConSiloAsignado = boletasPrecios.filter(boleta => 
    boletasConSilo.some(bc => bc.noBoleta === boleta.noBoleta)
  );

  // Mapear las boletas al formato RegistroData
  const registros: RegistroData[] = boletasConSiloAsignado.map((boleta, index) => {
    // 🔥 Buscar el peso neto en registrosBascula
    const registroBascula = registrosBascula.find(r => r.ticket === boleta.ticket);
    const pesoNetoReal = registroBascula?.pesoNeto || '-';
    
    return {
      id: index + 1,
      ticket: boleta.ticket || '',
      boleta: boleta.noBoleta || '',
      fecha: boleta.fecha ? boleta.fecha.split(' ')[0] : '', // Solo la fecha
      origen: boleta.origen || '',
      productor: boleta.productor || '',
      tProductor: boleta.tProductor || '',
      comprador: boleta.comprador || '',
      pesoNeto: pesoNetoReal, // 🔥 Obtenido de registrosBascula
      pesoBruto: boleta.pesoBruto ? boleta.pesoBruto.toString() : '',
      telefono: boleta.telefono || '',
      chofer: boleta.chofer || '',
      placas: boleta.placas || ''
    };
  });

  const handleVerDetalle = (registro: RegistroData) => {
    setSelectedRegistro(registro);
    
    // 🔥 Buscar la boleta correspondiente para obtener datos de análisis
    const boletaCorrespondiente = boletasPrecios.find(b => b.noBoleta === registro.boleta);
    
    // Si el registro ya tiene peso neto, significa que ya se generó la pre-liquidación
    const yaGenerado = registro.pesoNeto !== '-';
    setPreliquidacionGuardada(yaGenerado);
    
    // 🔥 Cargar Impurezas desde la boleta de Análisis (SIEMPRE de solo lectura)
    const impurezasDeAnalisis = boletaCorrespondiente?.impurezas?.toString() || '';
    setImpurezas(impurezasDeAnalisis);
    
    // 🔥 Cargar Precio desde la boleta autorizada (SIEMPRE de solo lectura)
    const precioAutorizado = boletaCorrespondiente?.precioSugerido?.toString() || '';
    setPrecio(precioAutorizado);
    
    // 🔍 Debug: Mostrar en consola el valor de impurezas y precio cargado
    console.log('📊 Datos de Preliquidación:');
    console.log('  - Boleta:', registro.boleta);
    console.log('  - Boleta encontrada:', boletaCorrespondiente);
    console.log('  - Impurezas cargadas:', impurezasDeAnalisis);
    console.log('  - Precio cargado:', precioAutorizado);
    console.log('  - Peso Neto del registro:', registro.pesoNeto);
    
    // Si el registro ya tiene datos, cargarlos y recalcular
    if (yaGenerado) {
      // Cargar el peso neto que ya existe
      const pesoNetoReal = registro.pesoNeto || '';
      setPesoNeto(pesoNetoReal);
      
      // 🔥 Calcular descuento automáticamente basado en impurezas
      // Descuento (kg/ton) = % Impurezas × 10
      const impurezasNum = parseFloat(impurezasDeAnalisis || '0');
      const descuentoCalculado = impurezasNum * 10;
      setDescuento(descuentoCalculado.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
      
      // 🔥 Calcular KG A LIQUIDAR automáticamente
      // KG A LIQUIDAR = Peso Neto - (Descuento kg/ton × Toneladas)
      const pesoNetoNum = parseFloat(pesoNetoReal.replace(/,/g, '') || '0');
      const toneladas = pesoNetoNum / 1000;
      const descuentoTotal = descuentoCalculado * toneladas;
      const kgALiquidarCalculado = pesoNetoNum - descuentoTotal;
      setKgALiquidar(kgALiquidarCalculado.toLocaleString('en-US'));
      
      // 🔥 Calcular A LIQUIDAR automáticamente
      // A LIQUIDAR = (KG A LIQUIDAR / 1000) × Precio × 1000
      const precioNum = parseFloat(precioAutorizado || '0');
      const aLiquidarCalculado = (kgALiquidarCalculado / 1000) * precioNum * 1000;
      setALiquidar(aLiquidarCalculado.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
      
      // 🔥 Por ahora, dejamos estos campos vacíos ya que no tenemos los datos reales
      // TODO: Cuando se implemente backend, cargar estos valores de la base de datos
      setPesoTara(''); // Se debe calcular o cargar de la base de datos
      setComprador(registro.comprador || '');
      setRt('');
    } else {
      // Registro nuevo sin peso neto
      setPesoTara('');
      setPesoNeto('');
      setDescuento('');
      setKgALiquidar('');
      setALiquidar('');
      setComprador('');
      setRt('');
    }
    
    // Determinar mensaje de observaciones según el tipo de productor
    const mensajeObservaciones = registro.tProductor === 'Ejidal'
      ? 'En caso de que sea Pequeña Propiedad, el pago a liquidar es de $...'
      : 'En caso de que sea Ejidal, el pago a liquidar es de $...';
    
    setObservaciones(mensajeObservaciones);
    setShowDetail(true);
  };

  // Calcula Peso Neto = Peso Bruto - Tara
  const calcularPesoNeto = (bruto: string, tara: string) => {
    if (bruto && tara) {
      const brutoParsed = parseFloat(bruto.replace(/,/g, ''));
      const taraParsed = parseFloat(tara.replace(/,/g, ''));
      
      if (!isNaN(brutoParsed) && !isNaN(taraParsed)) {
        const neto = brutoParsed - taraParsed;
        setPesoNeto(neto.toLocaleString('en-US'));
        
        // Calcular descuento automáticamente si hay % impurezas
        calcularDescuento(neto.toString(), impurezas);
      }
    } else {
      setPesoNeto('');
      setDescuento('');
      setKgALiquidar('');
      setALiquidar('');
    }
  };

  // Descuento = % Impurezas × 10 (kg por cada 1000 kg)
  const calcularDescuento = (neto: string, impurezasPorcentaje: string) => {
    if (neto && impurezasPorcentaje) {
      const netoParsed = parseFloat(neto.replace(/,/g, ''));
      const impurezasParsed = parseFloat(impurezasPorcentaje.replace(/,/g, ''));
      
      if (!isNaN(netoParsed) && !isNaN(impurezasParsed)) {
        // Descuento (kg) = % Impurezas × 10
        const desc = impurezasParsed * 10;
        setDescuento(desc.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
        
        // Recalcular Kg a Liquidar
        calcularKgALiquidar(neto, desc.toString());
      }
    } else {
      setDescuento('');
      calcularKgALiquidar(neto, '');
    }
  };

  // Calcula Kg a Liquidar = Peso Neto - (Descuento × Toneladas)
  const calcularKgALiquidar = (neto: string, descPorTonelada: string) => {
    if (neto && descPorTonelada) {
      const netoParsed = parseFloat(neto.replace(/,/g, ''));
      const descParsed = parseFloat(descPorTonelada.replace(/,/g, ''));
      
      if (!isNaN(netoParsed) && !isNaN(descParsed)) {
        // Descuento Total = (Descuento kg/ton) × (Peso Neto / 1000)
        const descuentoTotal = descParsed * (netoParsed / 1000);
        const kgLiquidar = netoParsed - descuentoTotal;
        setKgALiquidar(kgLiquidar.toLocaleString('en-US'));
        
        // Recalcular A Liquidar si hay precio
        calcularALiquidar(kgLiquidar.toString(), precio);
      }
    } else if (neto && !descPorTonelada) {
      setKgALiquidar(neto);
      calcularALiquidar(neto, precio);
    } else {
      setKgALiquidar('');
      setALiquidar('');
    }
  };

  // Calcula A Liquidar = Kg a Liquidar × Precio
  const calcularALiquidar = (kgLiq: string, prec: string) => {
    if (kgLiq && prec) {
      const kgParsed = parseFloat(kgLiq.replace(/,/g, ''));
      const precioParsed = parseFloat(prec.replace(/,/g, ''));
      
      if (!isNaN(kgParsed) && !isNaN(precioParsed)) {
        const total = kgParsed * precioParsed;
        setALiquidar(total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
      }
    } else {
      setALiquidar('');
    }
  };

  const handlePesoTaraChange = (value: string) => {
    setPesoTara(value);
    if (selectedRegistro) {
      calcularPesoNeto(selectedRegistro.pesoBruto, value);
    }
  };

  const handleImpurezasChange = (value: string) => {
    setImpurezas(value);
    // Recalcular descuento con el nuevo % de impurezas
    calcularDescuento(pesoNeto, value);
  };

  const handleDescuentoChange = (value: string) => {
    setDescuento(value);
    calcularKgALiquidar(pesoNeto, value);
  };

  // 🔥 Funciones para control de báscula (Peso Tara)
  const leerBasculaTara = () => {
    // Simulación de lectura de báscula
    // En producción, esto se conectaría a la báscula real
    const intentarLectura = Math.random() > 0.1; // 90% de éxito
    
    if (intentarLectura) {
      // Simular peso aleatorio entre 8000 y 15000 kg (tara típica de camiones)
      const pesoSimulado = (Math.random() * 7000 + 8000).toFixed(2);
      setPesoTara(pesoSimulado);
      if (selectedRegistro) {
        calcularPesoNeto(selectedRegistro.pesoBruto, pesoSimulado);
      }
      console.log('Peso Tara leído de báscula:', pesoSimulado, 'kg');
    } else {
      // Simular pérdida de conexión
      setBasculaConectada(false);
      setModoManual(true);
      alert('⚠️ Conexión con báscula perdida. Se ha activado el modo de captura manual.');
      console.log('Error: Conexión con báscula perdida');
    }
  };

  const activarModoManualTara = () => {
    setModoManual(true);
    setPesoTara('');
  };

  const reconectarBasculaTara = () => {
    // Intentar reconectar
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

  // 🔥 Función para manejar la selección de archivo
  const handleFileSelect = () => {
    // Simular selección de archivo igual que en Análisis
    const fotoNum = uploadedPhotos.length + 1;
    const nuevoArchivo = `data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2UwZjJmZSIvPjx0ZXh0IHg9IjUwJSIgeT0iNDAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiMwMDY2Y2MiIHRleHQtYW5jaG9yPSJtaWRkbGUiPkRvY3VtZW50byAjJHtmb3RvTnVtfTwvdGV4dD48dGV4dCB4PSI1MCUiIHk9IjU1JSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjNjZhYWRkIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj4oU2ltdWxhZG8pPC90ZXh0Pjwvc3ZnPg==`;
    setUploadedPhotos([...uploadedPhotos, nuevoArchivo]);
  };

  // 🔥 Función para activar la cámara (simulado)
  const handleTakePhoto = () => {
    // Simular captura de foto igual que en Análisis
    const fotoNum = uploadedPhotos.length + 1;
    const nuevaFoto = `data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2Y1ZjVmNSIvPjx0ZXh0IHg9IjUwJSIgeT0iNDAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiM2NjYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPkZvdG8gZGUgRG9jdW1lbnRvICMke2ZvdG9OdW19PC90ZXh0Pjx0ZXh0IHg9IjUwJSIgeT0iNTUlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiPihTaW11bGFkYSk8L3RleHQ+PC9zdmc+`;
    setUploadedPhotos([...uploadedPhotos, nuevaFoto]);
  };

  // 🔥 Función para guardar documentación y actualizar peso neto
  const handleGuardarDocumentacion = async () => {
    if (uploadedPhotos.length === 0) {
      alert('⚠️ Por favor, toma al menos una foto o selecciona un archivo antes de guardar.');
      return;
    }

    if (!selectedRegistro) return;

    // Actualizar el peso neto en la tabla de báscula
    if (onUpdatePesoNeto) {
      await onUpdatePesoNeto(selectedRegistro.ticket, pesoNeto);
    }

    alert('✅ Documentación guardada correctamente. Peso neto actualizado en la tabla de báscula.');
    
    // Regresar a la lista
    handleBack();
  };

  const handleBack = () => {
    setShowDetail(false);
    setSelectedRegistro(null);
    setPreliquidacionGuardada(false);
    setShowPreliquidacion(false);
  };

  const handleGenerarPreliquidacion = () => {
    // 🔥 Validar que se haya capturado Peso Neto antes de generar pre-liquidación
    if (!pesoNeto || pesoNeto.trim() === '') {
      alert('❌ Error: Debe capturar el Peso Neto antes de generar la Pre-liquidación.');
      return;
    }
    
    // 🔥 Validar que haya precio autorizado
    if (!precio || precio.trim() === '') {
      alert('❌ Error: El ticket no tiene un Precio autorizado. Debe completar la Boleta de Precio primero.');
      return;
    }
    
    // 🔥 Validar que haya impurezas para calcular descuento
    if (!impurezas || impurezas.trim() === '') {
      alert('❌ Error: El ticket no tiene Impurezas capturadas. Debe completar la Boleta de Análisis primero.');
      return;
    }
    
    setShowPreliquidacion(true);
  };

  const handleGuardarPreliquidacion = () => {
    // 🔥 Validar que todos los campos requeridos estén llenos
    if (!pesoNeto || pesoNeto.trim() === '') {
      alert('❌ Error: Debe capturar el Peso Neto antes de guardar.');
      return;
    }
    
    if (!descuento || descuento.trim() === '') {
      alert('❌ Error: El Descuento no se ha calculado. Verifique que las Impurezas estén capturadas.');
      return;
    }
    
    if (!kgALiquidar || kgALiquidar.trim() === '') {
      alert('❌ Error: Los Kilogramos a Liquidar no se han calculado.');
      return;
    }
    
    if (!precio || precio.trim() === '') {
      alert('❌ Error: El Precio no está disponible. Verifique que la Boleta de Precio esté autorizada.');
      return;
    }
    
    if (!aLiquidar || aLiquidar.trim() === '') {
      alert('❌ Error: El monto A Liquidar no se ha calculado.');
      return;
    }
    
    // ✅ Todas las validaciones pasaron, guardar
    setPreliquidacionGuardada(true);
    setShowPreliquidacion(false);
    if (selectedRegistro && onUpdatePesoNeto) {
      onUpdatePesoNeto(selectedRegistro.ticket, pesoNeto);
    }
    
    alert('✅ Pre-liquidación guardada exitosamente.');
  };

  const handleBackFromPreliquidacion = () => {
    setShowPreliquidacion(false);
  };

  const handleVerPreliquidacion = () => {
    setShowPreliquidacion(true);
  };

  const handleVerBoleta = () => {
    setShowBoleta(true);
  };

  const handleBackFromBoleta = () => {
    setShowBoleta(false);
  };

  // Estados para controlar la expansión de secciones de análisis
  const [expandidoTotalDanos, setExpandidoTotalDanos] = useState(false);
  const [expandidoSumaR2, setExpandidoSumaR2] = useState(false);

  // Vista de Boleta con Análisis y Precio
  if (showBoleta && selectedRegistro) {
    return (
      <>
        <div className="flex justify-between items-center mb-6 px-6 pt-6">
          <div className="flex items-center gap-3">
            <button
              onClick={handleBackFromBoleta}
              className="text-gray-600 hover:text-gray-800"
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-2xl">Boleta - Recepción de Granos</h1>
          </div>
          
          {/* Banner de trazabilidad */}
          <div className="flex items-center gap-4">
            <div className="bg-purple-100 text-purple-800 px-4 py-2 rounded font-medium">
              Ticket: {selectedRegistro.ticket}
            </div>
          </div>
        </div>

        {/* Indicador de estado */}
        <div className="px-6 mb-4">
          <div className="inline-block px-4 py-2 rounded bg-green-100 text-green-700 font-medium">
            ✓ Precio Aceptado - Boleta Finalizada
          </div>
        </div>

        <div className="px-6 pb-6 flex justify-center">
          <div className="bg-white rounded-lg border w-full max-w-4xl shadow-lg">
            {/* Header Verde (boleta aprobada) */}
            <div className="bg-green-600 text-white text-center py-4 rounded-t-lg">
              <h2 className="text-2xl">BOLETA</h2>
              <p className="text-sm mt-1">Precio aceptado por productor</p>
            </div>

            {/* Iconos de Imprimir y Descargar */}
            <div className="flex justify-end gap-3 px-6 pt-4">
              <button 
                onClick={() => window.print()}
                className="hover:text-green-600 text-gray-700"
              >
                <Printer size={24} />
              </button>
              <button 
                onClick={() => alert('Descargando boleta en PDF...')}
                className="hover:text-green-600 text-gray-700"
              >
                <Download size={24} />
              </button>
            </div>

            {/* Contenido */}
            <div className="p-6">
              {/* Folio alineado a la derecha */}
              <div className="flex justify-end mb-4">
                <div className="w-1/3">
                  <label className="block text-sm mb-1 font-medium">FOLIO / BOLETA</label>
                  <input
                    type="text"
                    value={selectedRegistro.boleta}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
              </div>

              {/* Grid de campos - misma estructura que boleta final */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm mb-1 font-medium">PRODUCTOR</label>
                  <input
                    type="text"
                    value={selectedRegistro.productor}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">FECHA Y HORA</label>
                  <input
                    type="text"
                    value={selectedRegistro.fecha + " 14:30"}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">TELÉFONO</label>
                  <input
                    type="text"
                    value={selectedRegistro.telefono}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">T. PRODUCTOR</label>
                  <input
                    type="text"
                    value={selectedRegistro.tProductor}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">COMPRADOR</label>
                  <input
                    type="text"
                    value={selectedRegistro.comprador}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">ORIGEN</label>
                  <input
                    type="text"
                    value={selectedRegistro.origen}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">PRECIO</label>
                  <input
                    type="text"
                    value="$12.50"
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">DESCUENTO (KG/TON)</label>
                  <input
                    type="text"
                    value="35.00 kg/ton"
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">CALIBRE</label>
                  <input
                    type="text"
                    value="44-46"
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">HUMEDAD</label>
                  <input
                    type="text"
                    value="12.5%"
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                    disabled
                  />
                </div>
              </div>

              {/* Tabla de análisis */}
              <div className="bg-gray-50 border rounded-lg p-4 mb-6">
                <h3 className="text-sm font-medium mb-3">Resultados de Análisis</h3>
                <div className="space-y-2">
                  {/* TOTAL DE DAÑOS - Desplegable */}
                  <div className="bg-white border rounded">
                    <button
                      onClick={() => setExpandidoTotalDanos(!expandidoTotalDanos)}
                      className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        {expandidoTotalDanos ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                        <span className="font-medium">TOTAL DE DAÑOS</span>
                      </div>
                      <span className="font-medium">12.7%</span>
                    </button>
                    
                    {expandidoTotalDanos && (
                      <div className="border-t bg-gray-50 px-4 py-2 space-y-2">
                        {/* Impurezas */}
                        <div className="flex items-center justify-between py-2 px-2">
                          <span className="text-sm">Impurezas</span>
                          <span className="text-sm">3.5%</span>
                        </div>
                        {/* R1 */}
                        <div className="flex items-center justify-between py-2 px-2 bg-white rounded">
                          <span className="text-sm">R1</span>
                          <span className="text-sm">1.4%</span>
                        </div>
                        {/* Suma de R2 - Desplegable */}
                        <div className="bg-white border rounded">
                          <button
                            onClick={() => setExpandidoSumaR2(!expandidoSumaR2)}
                            className="w-full flex items-center justify-between px-2 py-2 hover:bg-gray-50 transition-colors"
                          >
                            <div className="flex items-center gap-2">
                              {expandidoSumaR2 ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                              <span className="text-sm font-medium">Suma de R2</span>
                            </div>
                            <span className="text-sm font-medium">7.8%</span>
                          </button>
                          
                          {expandidoSumaR2 && (
                            <div className="border-t bg-gray-100 px-3 py-2 space-y-1">
                              <div className="flex items-center justify-between py-1 text-sm">
                                <span>R2</span>
                                <span>0.9%</span>
                              </div>
                              <div className="flex items-center justify-between py-1 text-sm">
                                <span>Cafes y Lisos</span>
                                <span>2.1%</span>
                              </div>
                              <div className="flex items-center justify-between py-1 text-sm">
                                <span>Manchados</span>
                                <span>1.9%</span>
                              </div>
                              <div className="flex items-center justify-between py-1 text-sm">
                                <span>Queb/Mxc/Mitd/Cam</span>
                                <span>2.3%</span>
                              </div>
                              <div className="flex items-center justify-between py-1 text-sm">
                                <span>Helados</span>
                                <span>0.8%</span>
                              </div>
                              <div className="flex items-center justify-between py-1 text-sm">
                                <span>Alimonados</span>
                                <span>0.5%</span>
                              </div>
                              <div className="flex items-center justify-between py-1 text-sm">
                                <span>Revolcados</span>
                                <span>0.2%</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* EXPORTACIÓN */}
                  <div className="bg-white border rounded px-4 py-3 flex items-center justify-between">
                    <span className="font-medium">EXPORTACIÓN</span>
                    <span className="font-medium">87.3%</span>
                  </div>
                </div>
              </div>

              {/* Firmas */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t">
                <div className="text-center">
                  <div className="border-t border-gray-400 pt-2 mt-12">
                    <p className="text-sm font-medium">ANALISTA</p>
                  </div>
                </div>
                <div className="text-center">
                  <div className="border-t border-gray-400 pt-2 mt-12">
                    <p className="text-sm font-medium">RECEPCIONISTA</p>
                  </div>
                </div>
                <div className="text-center">
                  <div className="border-t border-gray-400 pt-2 mt-12">
                    <p className="text-sm font-medium">AUTORIZÓ</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Vista de Pre-Liquidación imprimible
  if (showPreliquidacion && selectedRegistro) {
    return (
      <>
        {/* Header con título y botones de acción */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              className="text-gray-600 hover:text-gray-800"
              onClick={handleBackFromPreliquidacion}
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-gray-700 text-2xl">Báscula Recepción</h1>
          </div>
          <div className="flex gap-3">
            <button 
              className="text-gray-600 hover:text-gray-800"
              title="Imprimir"
              onClick={() => window.print()}
            >
              <Printer size={28} />
            </button>
            <button 
              className="text-gray-600 hover:text-gray-800"
              title="Descargar"
            >
              <Download size={28} />
            </button>
          </div>
        </div>

        {/* Documento de Pre-Liquidación */}
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-4xl mx-auto">
          {/* Header naranja */}
          <div className="bg-orange-500 text-white text-center py-4 rounded-t-lg mb-6">
            <h2 className="text-2xl">Pre-Liquidación</h2>
          </div>

          {/* Contenido en dos columnas */}
          <div className="grid grid-cols-2 gap-x-12 gap-y-4 mb-6">
            {/* Columna izquierda */}
            <div className="space-y-3">
              <div>
                <label className="block text-sm mb-1">PRODUCTOR</label>
                <input
                  type="text"
                  value={selectedRegistro.productor}
                  readOnly
                  className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">T. PRODUCTOR</label>
                <input
                  type="text"
                  value={selectedRegistro.tProductor}
                  readOnly
                  className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">PRODUCTO</label>
                <input
                  type="text"
                  value="Garbanzo" 
                  readOnly
                  className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">CAMIÓN</label>
                <input
                  type="text"
                  value={selectedRegistro.chofer}
                  readOnly
                  className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">PLACAS</label>
                <input
                  type="text"
                  value={selectedRegistro.placas}
                  readOnly
                  className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">CHOFER</label>
                <input
                  type="text"
                  value={selectedRegistro.chofer}
                  readOnly
                  className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">R/T</label>
                <input
                  type="text"
                  value={rt}
                  readOnly
                  className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                />
              </div>
            </div>

            {/* Columna derecha */}
            <div className="space-y-3">
              <div>
                <label className="block text-sm mb-1">FECHA</label>
                <input
                  type="text"
                  value={selectedRegistro.fecha}
                  readOnly
                  className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">PRECIO</label>
                <input
                  type="text"
                  value={precio}
                  readOnly
                  className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">DESCUENTO</label>
                <input
                  type="text"
                  value={descuento}
                  readOnly
                  className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">KG LIQUIDAR</label>
                <input
                  type="text"
                  value={kgALiquidar}
                  readOnly
                  className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">PESO BRUTO</label>
                <input
                  type="text"
                  value={selectedRegistro.pesoBruto}
                  readOnly
                  className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">TARA</label>
                <input
                  type="text"
                  value={pesoTara}
                  readOnly
                  className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">PESO NETO</label>
                <input
                  type="text"
                  value={pesoNeto}
                  readOnly
                  className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                />
              </div>
            </div>
          </div>

          {/* Observaciones */}
          <div className="mb-6">
            <label className="block text-sm mb-1">OBSERVACIONES</label>
            <textarea
              value={observaciones}
              readOnly
              rows={2}
              className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
            />
          </div>

          {/* Documentación requerida */}
          <div className="mb-6">
            <h3 className="text-center mb-4">Documentación requerida para alta</h3>
            <ol className="space-y-2 text-sm">
              <li>1. Identificación oficial (INE)</li>
              <li>2. Constancia de situación fiscal Actualizado (Con vigencia no mayor a 30 días)</li>
              <li>3. Opinión de cumplimiento 32D (Positivo, Con vigencia no mayor a 30 días)</li>
              <li>4. Carátula bancaria (Con vigencia no mayor a 30 días)</li>
              <li>5. Correo electrónico para envío de liquidación</li>
              <li>6. Nombre y teléfono del contador</li>
              <li>7. Nombre y teléfono del productor</li>
            </ol>
          </div>

          {/* Información de contacto */}
          <div className="text-center mb-6">
            <p className="text-sm mb-2">
              Favor de enviar la documentación completa al correo <br />
              <span className="font-medium">RECEPCIONMINA@ALAZAN.COM.MX</span>
            </p>
          </div>

          {/* WhatsApp */}
          <div className="flex items-center justify-center gap-2 mb-8">
            <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
            </svg>
            <span>Dudas Whatsapp 673-163-75-73</span>
          </div>

          {/* Botón Guardar */}
          <div className="flex justify-center">
            <button 
              onClick={handleGuardarPreliquidacion}
              className="bg-orange-500 text-white px-8 py-2 rounded hover:bg-orange-600 transition-colors"
            >
              Guardar
            </button>
          </div>
        </div>
      </>
    );
  }

  if (showDetail && selectedRegistro) {
    return (
      <>
        {/* Header con título */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              className="text-gray-600 hover:text-gray-800"
              onClick={handleBack}
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-gray-700 text-2xl">Báscula - Recepción de Granos</h1>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={handleVerBoleta}
              className="bg-orange-500 text-white px-6 py-2 rounded hover:bg-orange-600 transition-colors"
            >
              BOLETA
            </button>
            {preliquidacionGuardada && (
              <button 
                onClick={handleVerPreliquidacion}
                className="bg-orange-500 text-white px-6 py-2 rounded hover:bg-orange-600 transition-colors"
              >
                PRE-LIQUIDACIÓN
              </button>
            )}
          </div>
        </div>

        {/* Información del registro */}
        <div className="bg-white rounded-lg border-2 border-gray-300 p-6 mb-4">
          <div className="grid grid-cols-2 gap-x-8 gap-y-4 mb-6">
            <div>
              <label className="block text-sm mb-1">No. Ticket</label>
              <input
                type="text"
                value={selectedRegistro.ticket}
                readOnly
                className="w-full border border-gray-400 rounded px-3 py-2 bg-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm mb-1">Productor</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={selectedRegistro.productor}
                  readOnly
                  className="flex-1 border border-gray-400 rounded px-3 py-2 bg-gray-100"
                />
                <button className="w-8 h-10 bg-black text-white rounded-full flex items-center justify-center">
                  ?
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm mb-1">Fecha y Hora</label>
              <input
                type="text"
                value={selectedRegistro.fecha}
                readOnly
                className="w-full border border-gray-400 rounded px-3 py-2 bg-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm mb-1">T. Productor</label>
              <input
                type="text"
                value={selectedRegistro.tProductor}
                readOnly
                className="w-full border border-gray-400 rounded px-3 py-2 bg-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm mb-1">Teléfono</label>
              <input
                type="text"
                value={selectedRegistro.telefono}
                readOnly
                className="w-full border border-gray-400 rounded px-3 py-2 bg-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm mb-1">Origen</label>
              <input
                type="text"
                value={selectedRegistro.origen}
                readOnly
                className="w-full border border-gray-400 rounded px-3 py-2 bg-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm mb-1">Chofer</label>
              <input
                type="text"
                value={selectedRegistro.chofer}
                readOnly
                className="w-full border border-gray-400 rounded px-3 py-2 bg-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm mb-1">Placas</label>
              <input
                type="text"
                value={selectedRegistro.placas}
                readOnly
                className="w-full border border-gray-400 rounded px-3 py-2 bg-gray-100"
              />
            </div>
          </div>

          {/* Peso Bruto */}
          <div className="bg-white rounded-lg border-2 border-gray-300 p-6 mb-4">
            <div className="flex items-center gap-4">
              <label className="w-32 flex-shrink-0">Peso Bruto</label>
              <input
                type="text"
                value={selectedRegistro.pesoBruto}
                readOnly
                className="w-48 border border-gray-400 rounded px-3 py-1.5 bg-gray-100"
              />
            </div>
          </div>

          {/* Peso Tara con botones */}
          <div className="bg-white rounded-lg border-2 border-gray-300 p-6 mb-4">
            <div className="space-y-3">
              {/* Indicador de estado de conexión */}
              <div className="flex items-center gap-2 text-sm">
                <div className={`w-3 h-3 rounded-full ${basculaConectada ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className={basculaConectada ? 'text-green-600' : 'text-red-600'}>
                  {basculaConectada ? 'Báscula Conectada' : 'Báscula Desconectada'}
                </span>
                {!basculaConectada && (
                  <button
                    onClick={reconectarBasculaTara}
                    className="ml-2 text-xs bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 transition-colors"
                  >
                    Reconectar
                  </button>
                )}
              </div>
              
              {/* Campo de peso y botones */}
              <div className="flex items-center gap-4">
                <label className="w-32 flex-shrink-0">Peso Tara (kg)</label>
                <input
                  type="text"
                  value={pesoTara}
                  onChange={(e) => handlePesoTaraChange(e.target.value)}
                  disabled={(!modoManual && basculaConectada) || preliquidacionGuardada}
                  className={`w-48 border border-gray-400 rounded px-3 py-1.5 focus:outline-none focus:border-gray-600 ${
                    (!modoManual && basculaConectada) || preliquidacionGuardada ? 'bg-gray-100 cursor-not-allowed' : ''
                  }`}
                  placeholder="Peso en kilogramos"
                />
                {!preliquidacionGuardada && (
                  <div className="flex-1 flex justify-end gap-3">
                    <button
                      onClick={activarModoManualTara}
                      disabled={modoManual}
                      className={`px-6 py-2 rounded transition-colors ${
                        modoManual 
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                          : 'bg-gray-400 text-white hover:bg-gray-500'
                      }`}
                    >
                      Captura Manual
                    </button>
                    <button
                      onClick={leerBasculaTara}
                      disabled={!basculaConectada}
                      className={`px-6 py-2 rounded transition-colors ${
                        !basculaConectada 
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                          : 'bg-orange-500 text-white hover:bg-orange-600'
                      }`}
                    >
                      Leer Báscula
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Peso Neto */}
          <div className="bg-white rounded-lg border-2 border-gray-300 p-6 mb-6">
            <div className="flex items-center gap-4">
              <label className="w-32 flex-shrink-0">Peso Neto</label>
              <input
                type="text"
                value={pesoNeto}
                readOnly
                className="w-48 border border-gray-400 rounded px-3 py-1.5 bg-gray-100"
              />
            </div>
          </div>

          {/* Sección de Liquidación */}
          <div className="grid grid-cols-5 gap-4 mb-6">
            <div>
              <label className="block text-sm mb-1">Impurezas (%) 🔒</label>
              <input
                type="text"
                value={impurezas}
                readOnly
                placeholder="Desde análisis"
                className="w-full border border-gray-400 rounded px-3 py-2 bg-gray-100 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-sm mb-1">Descuento (Kg)</label>
              <input
                type="text"
                value={descuento}
                readOnly
                className="w-full border border-gray-400 rounded px-3 py-2 bg-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm mb-1">Kg a Liquidar</label>
              <input
                type="text"
                value={kgALiquidar}
                readOnly
                className="w-full border border-gray-400 rounded px-3 py-2 bg-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm mb-1">Precio 🔒</label>
              <input
                type="text"
                value={precio}
                readOnly
                placeholder="Desde autorización"
                className="w-full border border-gray-400 rounded px-3 py-2 bg-gray-100 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-sm mb-1">A Liquidar</label>
              <input
                type="text"
                value={aLiquidar}
                readOnly
                className="w-full border border-gray-400 rounded px-3 py-2 bg-gray-100"
              />
            </div>
          </div>

          {/* Datos Adicionales */}
          <div className="mb-4">
            <h3 className="font-medium mb-3">Datos Adicionales</h3>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm mb-1">R/T (Riego/Temporal)</label>
                <select
                  value={rt}
                  onChange={(e) => setRt(e.target.value)}
                  disabled={preliquidacionGuardada}
                  className={`w-full border border-gray-400 rounded px-3 py-2 ${preliquidacionGuardada ? 'bg-gray-100' : 'focus:outline-none focus:border-gray-600'}`}
                >
                  <option value="">Seleccionar...</option>
                  <option value="Riego">Riego</option>
                  <option value="Temporal">Temporal</option>
                </select>
              </div>
            </div>
          </div>

          {/* Sección de carga de archivos - Solo aparece cuando ya se guardó la pre-liquidación */}
          {preliquidacionGuardada && (
            <div className="bg-white rounded-lg border-2 border-gray-300 p-6 mb-6">
              <div className="flex flex-col items-center justify-center py-8">
                {uploadedPhotos.length > 0 ? (
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    {uploadedPhotos.map((photo, index) => (
                      <div key={index} className="relative">
                        <img src={photo} alt={`Documentación ${index + 1}`} className="w-full h-48 object-cover rounded-lg border-2 border-gray-300" />
                        <button
                          onClick={() => setUploadedPhotos(uploadedPhotos.filter((_, i) => i !== index))}
                          className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                        >
                          Eliminar
                        </button>
                      </div>
                    ))}
                  </div>
                ) : null}
                
                {/* Área para agregar más fotos */}
                <div className="flex flex-col items-center justify-center py-8 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                  <div className="text-center mb-4">
                    <Upload size={48} className="mx-auto text-gray-400 mb-2" />
                    <h3 className="text-lg mb-1">Arrastra la documentación aquí</h3>
                    <p className="text-sm text-gray-500">
                      Arrastra y suelta las fotos/documentos o haz click en los botones de abajo<br />
                      Puedes agregar múltiples fotos
                    </p>
                  </div>
                  <div className="flex gap-4">
                    <button
                      onClick={handleTakePhoto}
                      className="bg-[#1e1548] text-white px-6 py-2.5 rounded hover:bg-[#2a1f5f] transition-colors flex items-center gap-2"
                    >
                      <Camera size={20} />
                      Tomar Foto
                    </button>
                    <button
                      onClick={handleFileSelect}
                      className="bg-[#1e1548] text-white px-6 py-2.5 rounded hover:bg-[#2a1f5f] transition-colors"
                    >
                      Seleccionar archivo
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Botón Guardar - Solo aparece cuando ya se guardó la pre-liquidación */}
          {preliquidacionGuardada && (
            <div className="flex justify-center">
              <button 
                onClick={handleGuardarDocumentacion}
                disabled={uploadedPhotos.length === 0}
                className="bg-orange-500 text-white px-8 py-2 rounded hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Guardar
              </button>
            </div>
          )}

          {/* Botón Generar Pre-Liquidación */}
          {!preliquidacionGuardada && (
            <div className="flex justify-center">
              <button className="bg-orange-500 text-white px-8 py-2 rounded hover:bg-orange-600 transition-colors" onClick={handleGenerarPreliquidacion}>
                Generar Pre-Liquidación
              </button>
            </div>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      {/* Header con título */}
      <div className="mb-6 flex items-center gap-3">
        <button 
          className="text-gray-600 hover:text-gray-800"
          onClick={onBack}
        >
          <ArrowLeft size={24} />
        </button>
        
      </div>

      {/* Historial */}
      <h2 className="text-gray-600 text-xl mb-4">Historial</h2>

      {/* Resumen de Status */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">Total del Día</div>
          <div className="text-2xl text-blue-800">
            {registros.length}
          </div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">Con Pre-liquidación</div>
          <div className="text-2xl text-green-800">
            {registros.filter(r => r.pesoNeto !== '-').length}
          </div>
        </div>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">Sin Pre-liquidación</div>
          <div className="text-2xl text-yellow-800">
            {registros.filter(r => r.pesoNeto === '-').length}
          </div>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">Total Toneladas</div>
          <div className="text-2xl text-purple-800">
            {registros.reduce((sum, r) => {
              const peso = parseFloat(r.pesoBruto.replace(/,/g, ''));
              return sum + (isNaN(peso) ? 0 : peso / 1000);
            }, 0).toFixed(2)}
          </div>
        </div>
      </div>

      {/* Recuadro de Filtros */}
      <div className="bg-white rounded-lg border-2 border-gray-300 p-4 mb-4">
        <h3 className="text-center mb-4">Filtros</h3>
        <div className="grid grid-cols-5 gap-4 mb-3">
          {/* Fila 1 */}
          <div>
            <input
              type="text"
              placeholder="Captura Ticket"
              className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 placeholder-gray-400 text-[15px]"
            />
          </div>
          <div>
            <input
              type="text"
              placeholder="Captura Boleta"
              className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 placeholder-gray-400 text-[15px]"
            />
          </div>
          <div>
            <input
              type="text"
              placeholder="Captura Origen"
              className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 placeholder-gray-400 text-[15px]"
            />
          </div>
          <div>
            <input
              type="text"
              placeholder="Captura Productor"
              className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 placeholder-gray-400 text-[15px]"
            />
          </div>
          <div className="flex items-center gap-4">
            <input
              type="text"
              placeholder="Captura Comprador"
              className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 placeholder-gray-400 text-[15px]"
            />
          </div>
        </div>
        
        {/* Fila 2 */}
        <div className="grid grid-cols-5 gap-4">
          <div>
           <label className="flex items-center gap-2">
              <input type="checkbox" className="w-4 h-4" />
              <span>Hoy</span>
            </label>
          </div>
          <div className="flex items-center gap-2 col-span-2">
            <span>Fecha:</span>
            <input
              type="date"
              className="border border-gray-400 rounded px-2 py-1 focus:outline-none focus:border-gray-600"
            />
            <span>:</span>
            <input
              type="date"
              className="border border-gray-400 rounded px-2 py-1 focus:outline-none focus:border-gray-600"
            />
          </div>
          <div className="flex items-center justify-end col-span-2">
            <button 
              className="text-green-600 hover:text-green-700 transition-colors"
              title="Exportar a Excel"
            >
              <FileSpreadsheet size={28} />
            </button>
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-200">
            <tr>
              <th className="px-4 py-3 text-left"></th>
              <th className="px-4 py-3 text-left">No. Ticket</th>
              <th className="px-4 py-3 text-left">No. Boleta</th>
              <th className="px-4 py-3 text-left">Fecha</th>
              <th className="px-4 py-3 text-left">Origen (Municipio)</th>
              <th className="px-4 py-3 text-left">Productor</th>
              <th className="px-4 py-3 text-left">Comprador</th>
              <th className="px-4 py-3 text-left">Peso Neto</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {registros.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center text-gray-500">
                  <div className="flex flex-col items-center gap-2">
                    <p className="text-lg">No hay boletas pendientes de preliquidación</p>
                    <p className="text-sm">Las boletas con silo asignado aparecerán aquí</p>
                  </div>
                </td>
              </tr>
            ) : (
              registros.map((registro) => (
                <tr key={registro.id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="px-4 py-3">{registro.id}</td>
                  <td className="px-4 py-3">{registro.ticket}</td>
                  <td className="px-4 py-3">{registro.boleta}</td>
                  <td className="px-4 py-3">{registro.fecha}</td>
                  <td className="px-4 py-3">{registro.origen}</td>
                  <td className="px-4 py-3">{registro.productor}</td>
                  <td className="px-4 py-3">{registro.comprador}</td>
                  <td className="px-4 py-3">{registro.pesoNeto}</td>
                  <td className="px-4 py-3">
                    <button 
                      className="text-gray-600 hover:text-gray-800"
                      onClick={() => handleVerDetalle(registro)}
                    >
                      <Eye size={20} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}