import { useState, useEffect } from 'react';
import { ArrowLeft, ChevronDown, ChevronRight } from 'lucide-react';
import { PantallaCesionDerechos } from './PantallaCesionDerechos';

interface PantallaDetalleFacturacionProps {
  onBack: () => void;
  entregas: EntregaData[];
  productor: string;
  rfc: string;
  onUpdateRfc?: (tickets: string[], nuevoRfc: string) => void; // 🔥 Callback para actualizar RFC
  onUpdateDocumentosStatus?: (tickets: string[], tieneDocumentos: boolean, tieneFacturaXML: boolean) => void; // 🔥 Callback para actualizar status de documentos
}

interface EntregaData {
  ticket: string;
  fecha: string;
  // Datos de Boleta (análisis)
  boleta: {
    folio: string;
    productor: string;
    fechaHora: string;
    telefono: string;
    tProductor: string;
    comprador: string;
    origen: string;
    precio: string;
    descuento: string;
    calibre: string;
    humedad: string;
    atiende?: string; // Campo para persona moral
    // Tabla de análisis
    impurezas: string;
    r1: string;
    r2: string;
    cafesLisos: string;
    manchados: string;
    quebMxc: string;
    helados: string;
    alimonados: string;
    revolcados: string;
    sumaR2: string;
    totalDanos: string;
    exportacion: string;
  };
  // Datos de Pre-liquidación
  preliquidacion: {
    productor: string;
    tProductor: string;
    producto: string;
    camion: string;
    placas: string;
    chofer: string;
    rt: string;
    fecha: string;
    precio: string;
    descuento: string;
    kgLiquidar: string;
    pesoBruto: string;
    tara: string;
    pesoNeto: string;
    observaciones: string;
    atiende?: string; // Campo para persona moral
  };
  // Datos de Pago
  pago: {
    nombre: string;
    banco_recoge: string;
    desc_federal: string;
    folio_fiscal_pago: string;
    a_pagar: string;
    folio_pago_productor: string;
  };
  // Datos de Facturación (específicos por ticket)
  facturacion: {
    importe: string;
    descPredial: string;
    pagoPredial: string;
    descISR: string;
    aPagar: string;
    diasHabilesPago: string;
  };
}

export function PantallaDetalleFacturacion({ onBack, entregas, productor, rfc, onUpdateRfc, onUpdateDocumentosStatus }: PantallaDetalleFacturacionProps) {
  const [pestanaActiva, setPestanaActiva] = useState(0);
  const [expandidoTotalDanos, setExpandidoTotalDanos] = useState(false);
  const [expandidoSumaR2, setExpandidoSumaR2] = useState(false);
  const [expandidoInfoGeneral, setExpandidoInfoGeneral] = useState(true);
  const [expandidoInfoProductor, setExpandidoInfoProductor] = useState(true);
  const [expandidoContactoAdicional, setExpandidoContactoAdicional] = useState(true);
  const [expandidoArchivosAdjuntos, setExpandidoArchivosAdjuntos] = useState(true);
  
  // Estado para mostrar pantalla de cesión de derechos
  const [mostrarCesionDerechos, setMostrarCesionDerechos] = useState(false);
  
  // Estados para archivos adjuntos
  const [archivoIdentificacion, setArchivoIdentificacion] = useState<string>('');
  const [archivoConstancia, setArchivoConstancia] = useState<string>('');
  const [archivoOpinion, setArchivoOpinion] = useState<string>('');
  const [archivoOtro, setArchivoOtro] = useState<string>('');
  const [archivoActaConstitutiva, setArchivoActaConstitutiva] = useState<string>('');

  // Estados para validación de fechas de documentos (no deben ser mayores a 30 días)
  const [fechaConstancia, setFechaConstancia] = useState<Date | null>(null);
  const [fechaOpinion, setFechaOpinion] = useState<Date | null>(null);
  const [errorConstancia, setErrorConstancia] = useState<string>('');
  const [errorOpinion, setErrorOpinion] = useState<string>('');
  
  // 🔥 Estado para controlar si el XML ya fue guardado
  const [xmlGuardado, setXmlGuardado] = useState<boolean>(false);
  
  // Estados para validación de nuevos productores
  const [nuevoFechaConstancia, setNuevoFechaConstancia] = useState<Date | null>(null);
  const [nuevoFechaOpinion, setNuevoFechaOpinion] = useState<Date | null>(null);
  const [nuevoErrorConstancia, setNuevoErrorConstancia] = useState<string>('');
  const [nuevoErrorOpinion, setNuevoErrorOpinion] = useState<string>('');

  // Estados para campos editables cuando RFC está pendiente
  const [datosProductorEditables, setDatosProductorEditables] = useState({
    nombre: productor,
    telefono: '',
    rfc: rfc === 'Pendiente RFC' ? '' : rfc,
    correo: '',
    origen: '',
    municipio: '',
    atiende: '', // Campo para persona moral
    contactoAdicionalNombre: '',
    contactoAdicionalCorreo: '',
    contactoAdicionalTelefono: ''
  });

  // Determinar si el RFC está pendiente
  const rfcPendiente = rfc === 'Pendiente RFC';
  
  // Estado para controlar si el RFC ya fue registrado/guardado
  const [rfcRegistrado, setRfcRegistrado] = useState(!rfcPendiente);

  // Determinar si es persona moral (RFC de 12 caracteres) o física (RFC de 13 caracteres)
  const esPersonaMoral = (rfcValue: string) => {
    if (rfcValue === 'Pendiente RFC') return false;
    return rfcValue.length === 12;
  };
  
  const productoEsPersonaMoral = esPersonaMoral(rfc);

  // Función para validar que un documento no tenga más de 30 días
  const validarFechaDocumento = (fechaDocumento: Date): { valido: boolean; mensaje: string; diasAntiguo: number } => {
    const fechaActual = new Date();
    const diferenciaTiempo = fechaActual.getTime() - fechaDocumento.getTime();
    const diferenciaDias = Math.floor(diferenciaTiempo / (1000 * 3600 * 24));
    
    if (diferenciaDias > 30) {
      return {
        valido: false,
        mensaje: `⚠️ Documento vencido: tiene ${diferenciaDias} días de antigüedad (máximo permitido: 30 días)`,
        diasAntiguo: diferenciaDias
      };
    }
    
    return {
      valido: true,
      mensaje: `✓ Documento válido: ${diferenciaDias} días de antigüedad`,
      diasAntiguo: diferenciaDias
    };
  };

  // Función para extraer fecha simulada del PDF (en producción, esto vendría del parser del PDF)
  const extraerFechaDeDocumento = (nombreArchivo: string): Date => {
    // Simulamos fechas aleatorias para demostración
    // En producción, aquí se extraería la fecha real del PDF
    const fechasSimuladas: { [key: string]: Date } = {
      'constancia': new Date(2026, 0, 1),  // 1 de enero de 2026 (6 días atrás)
      'opinion': new Date(2025, 11, 20),   // 20 de diciembre de 2025 (18 días atrás)
      'vencido': new Date(2025, 10, 1),    // 1 de noviembre de 2025 (67 días atrás - VENCIDO)
    };
    
    // Determinar qué fecha usar basado en el nombre del archivo
    if (nombreArchivo.toLowerCase().includes('vencid')) {
      return fechasSimuladas['vencido'];
    } else if (Math.random() > 0.5) {
      return fechasSimuladas['constancia'];
    } else {
      return fechasSimuladas['opinion'];
    }
  };

  // Estados para campos editables de facturación
  const [datosFacturacionEditables, setDatosFacturacionEditables] = useState({
    importe: '',
    pagoPredial: '',
    descPredial: '',
    descISR: '',
    aPagar: '',
    diasHabilesPago: ''
  });

  // Estados para campos editables de Boleta (cuando RFC está pendiente)
  const [datosBoletaEditables, setDatosBoletaEditables] = useState({
    atiende: ''
  });

  // Estados para campos editables de Pre-liquidación (cuando RFC está pendiente)
  const [datosPreliquidacionEditables, setDatosPreliquidacionEditables] = useState({
    atiende: ''
  });

  // Estados para productores agregados
  const [productoresAgregados, setProductoresAgregados] = useState<Array<{
    id: number;
    numero: number;
    expandido: boolean;
    datos: {
      nombre: string;
      telefono: string;
      rfc: string;
      correo: string;
      origen: string;
      municipio: string;
      atiende: string;
      contactoAdicionalNombre: string;
      contactoAdicionalCorreo: string;
      contactoAdicionalTelefono: string;
      aPagar: string;
      diasHabilesPago: string;
    };
    archivos: {
      identificacion: string;
      constancia: string;
      opinion: string;
      otro: string;
      actaConstitutiva: string;
    };
  }>>([]);

  // Estado para bloquear edición después de guardar
  const [productoresGuardados, setProductoresGuardados] = useState(false);
  
  // Estado para rastrear si se subió el XML de la factura
  const [xmlFacturaSubido, setXmlFacturaSubido] = useState(false);
  const [nombreArchivoXml, setNombreArchivoXml] = useState('');

  // Estados para el formulario temporal de agregar productor
  const [nuevoProductor, setNuevoProductor] = useState({
    nombre: '',
    telefono: '',
    rfc: '',
    correo: '',
    origen: '',
    municipio: '',
    atiende: '', // Campo para persona moral
    contactoAdicionalNombre: '',
    contactoAdicionalCorreo: '',
    contactoAdicionalTelefono: '',
    aPagar: '',
    diasHabilesPago: '',
  });
  const [nuevoArchivoIdentificacion, setNuevoArchivoIdentificacion] = useState<string>('');
  const [nuevoArchivoConstancia, setNuevoArchivoConstancia] = useState<string>('');
  const [nuevoArchivoOpinion, setNuevoArchivoOpinion] = useState<string>('');
  const [nuevoArchivoOtro, setNuevoArchivoOtro] = useState<string>('');
  const [nuevoArchivoActaConstitutiva, setNuevoArchivoActaConstitutiva] = useState<string>('');
  const [mostrandoFormulario, setMostrandoFormulario] = useState(false);

  const entregaActual = entregas[pestanaActiva];

  // Función helper para convertir string con formato a número
  const parsearMonto = (valor: string): number => {
    if (!valor || valor === '') return 0;
    // Eliminar símbolos y comas, luego convertir a número
    return parseFloat(valor.replace(/[$,]/g, '')) || 0;
  };

  // Función helper para formatear número a string con comas
  const formatearMonto = (valor: number): string => {
    return valor.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };

  // useEffect para calcular A PAGAR automáticamente
  useEffect(() => {
    const importe = parsearMonto(datosFacturacionEditables.importe);
    const pagoPredial = parsearMonto(datosFacturacionEditables.pagoPredial);
    const descPredial = parsearMonto(datosFacturacionEditables.descPredial);
    const descISR = parsearMonto(datosFacturacionEditables.descISR);

    // Calcular: A PAGAR = IMPORTE - PAGO PREDIAL - DESC. PREDIAL - DESC. ISR
    const aPagarCalculado = importe - pagoPredial - descPredial - descISR;

    // Solo actualizar si el valor cambió (evitar loops infinitos)
    const aPagarFormateado = formatearMonto(aPagarCalculado);
    if (datosFacturacionEditables.aPagar !== aPagarFormateado) {
      setDatosFacturacionEditables(prev => ({
        ...prev,
        aPagar: aPagarFormateado
      }));
    }
  }, [
    datosFacturacionEditables.importe,
    datosFacturacionEditables.pagoPredial,
    datosFacturacionEditables.descPredial,
    datosFacturacionEditables.descISR
  ]);

  // Función para guardar/registrar el RFC
  const handleGuardarRFC = () => {
    const rfcCapturado = datosProductorEditables.rfc.trim().toUpperCase();
    
    // Validar que el RFC tenga longitud válida (12 para moral, 13 para física)
    if (rfcCapturado.length !== 12 && rfcCapturado.length !== 13) {
      alert(
        '❌ RFC INVÁLIDO\n\n' +
        'El RFC debe tener:\n' +
        '• 12 caracteres para Persona Moral\n' +
        '• 13 caracteres para Persona Física\n\n' +
        `RFC capturado: "${rfcCapturado}" (${rfcCapturado.length} caracteres)`
      );
      return;
    }
    
    // Validación básica de formato RFC
    const rfcRegex = /^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{2,3}$/;
    if (!rfcRegex.test(rfcCapturado)) {
      alert(
        '❌ FORMATO DE RFC INVÁLIDO\n\n' +
        'El RFC no cumple con el formato válido.\n' +
        'Por favor verifique que sea correcto.'
      );
      return;
    }
    
    // Actualizar el RFC en el estado
    setDatosProductorEditables(prev => ({
      ...prev,
      rfc: rfcCapturado
    }));
    
    // Marcar como registrado
    setRfcRegistrado(true);
    
    // 🔥 Actualizar RFC en el componente padre (App.tsx → boletasPrecios)
    if (onUpdateRfc) {
      const ticketsDeEstaEntrega = entregas.map(e => e.ticket);
      onUpdateRfc(ticketsDeEstaEntrega, rfcCapturado);
    }
    
    const tipoPersona = rfcCapturado.length === 12 ? 'Persona Moral' : 'Persona Física';
    alert(
      `✅ RFC REGISTRADO EXITOSAMENTE\n\n` +
      `• RFC: ${rfcCapturado}\n` +
      `• Tipo: ${tipoPersona}\n\n` +
      `Ahora puede completar la información del productor.` +
      (rfcCapturado.length === 12 ? '\n\n⚠️ IMPORTANTE: Debe capturar el nombre del representante legal en el campo "ATIENDE"' : '')
    );
  };

  // Función para simular la extracción de datos del XML para nuevo productor
  const handleNuevoProductorXmlUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const fileName = e.target.files[0].name;
      
      // Simular extracción de datos del XML
      const datosExtraidos = {
        aPagar: '107,396.50',
        diasHabilesPago: '15'
      };
      
      setNuevoProductor(prev => ({
        ...prev,
        aPagar: datosExtraidos.aPagar,
        diasHabilesPago: datosExtraidos.diasHabilesPago
      }));
      
      alert('XML cargado: ' + fileName + '\n\n✅ Información extraída exitosamente:\n\n' +
        '• A PAGAR: $' + datosExtraidos.aPagar + '\n' +
        '• DÍAS HÁBILES DE PAGO: ' + datosExtraidos.diasHabilesPago + ' días');
    }
  };

  const handleAgregarProductor = () => {
    setMostrandoFormulario(true);
  };

  const handleGuardarProductor = () => {
    // Validar que no haya documentos vencidos
    if (nuevoErrorConstancia || nuevoErrorOpinion) {
      alert(
        `❌ ERROR: No se puede guardar con documentos vencidos\n\n` +
        `Los siguientes documentos están vencidos (más de 30 días):\n\n` +
        (nuevoErrorConstancia ? `• Constancia de Situación Fiscal\n` : '') +
        (nuevoErrorOpinion ? `• Opinión de Cumplimiento de Obligaciones Fiscales\n` : '') +
        `\nPor favor, actualice los documentos antes de continuar.`
      );
      return;
    }
    
    const nuevoId = Date.now();
    // El número siempre será la cantidad actual + 1
    const nuevoNumero = productoresAgregados.length + 1;
    
    setProductoresAgregados(prev => [...prev, {
      id: nuevoId,
      numero: nuevoNumero,
      expandido: true,
      datos: { ...nuevoProductor },
      archivos: {
        identificacion: nuevoArchivoIdentificacion,
        constancia: nuevoArchivoConstancia,
        opinion: nuevoArchivoOpinion,
        otro: nuevoArchivoOtro,
        actaConstitutiva: nuevoArchivoActaConstitutiva
      }
    }]);
    
    // Ya no necesitamos mantener un contador separado
    setMostrandoFormulario(false);
    
    // Reset form
    setNuevoProductor({
      nombre: '',
      telefono: '',
      rfc: '',
      correo: '',
      origen: '',
      municipio: '',
      atiende: '',
      contactoAdicionalNombre: '',
      contactoAdicionalCorreo: '',
      contactoAdicionalTelefono: '',
      aPagar: '',
      diasHabilesPago: '',
    });
    setNuevoArchivoIdentificacion('');
    setNuevoArchivoConstancia('');
    setNuevoArchivoOpinion('');
    setNuevoArchivoOtro('');
    setNuevoArchivoActaConstitutiva('');
    setNuevoErrorConstancia('');
    setNuevoErrorOpinion('');
    setNuevoFechaConstancia(null);
    setNuevoFechaOpinion(null);
  };

  const handleCancelarProductor = () => {
    setMostrandoFormulario(false);
    // Reset form
    setNuevoProductor({
      nombre: '',
      telefono: '',
      rfc: '',
      correo: '',
      origen: '',
      municipio: '',
      atiende: '',
      contactoAdicionalNombre: '',
      contactoAdicionalCorreo: '',
      contactoAdicionalTelefono: '',
      aPagar: '',
      diasHabilesPago: '',
    });
    setNuevoArchivoIdentificacion('');
    setNuevoArchivoConstancia('');
    setNuevoArchivoOpinion('');
    setNuevoArchivoOtro('');
    setNuevoArchivoActaConstitutiva('');
    setNuevoErrorConstancia('');
    setNuevoErrorOpinion('');
    setNuevoFechaConstancia(null);
    setNuevoFechaOpinion(null);
  };

  const handleEliminarProductor = (id: number) => {
    setProductoresAgregados(prev => {
      // Filtrar el productor eliminado
      const filtrados = prev.filter(p => p.id !== id);
      // Renumerar todos los productores de forma consecutiva
      return filtrados.map((p, index) => ({
        ...p,
        numero: index + 1
      }));
    });
  };

  const handleToggleExpandirProductor = (id: number) => {
    setProductoresAgregados(prev => 
      prev.map(p => p.id === id ? { ...p, expandido: !p.expandido } : p)
    );
  };

  // Función para calcular el total esperado de facturas
  const calcularTotalEsperado = () => {
    // Sumar todos los KG a liquidar de todas las entregas
    const totalKgLiquidar = entregas.reduce((sum, entrega) => {
      const kg = parseFloat(entrega.preliquidacion.kgLiquidar.replace(/,/g, ''));
      return sum + (isNaN(kg) ? 0 : kg);
    }, 0);
    
    // Obtener el precio (asumiendo que todas las entregas tienen el mismo precio)
    const precio = entregas.length > 0 ? parseFloat(entregas[0].preliquidacion.precio) : 0;
    
    return totalKgLiquidar * precio;
  };

  // Función para calcular la suma de las facturas de productores
  const calcularSumaFacturas = () => {
    // Sumar el "A PAGAR" del productor principal
    let total = 0;
    
    if (datosFacturacionEditables.aPagar) {
      const aPagarPrincipal = parseFloat(datosFacturacionEditables.aPagar.replace(/,/g, '').replace('$', ''));
      if (!isNaN(aPagarPrincipal)) {
        total += aPagarPrincipal;
      }
    }
    
    // Sumar el "A PAGAR" de cada productor agregado
    productoresAgregados.forEach(prod => {
      if (prod.datos.aPagar) {
        const aPagar = parseFloat(prod.datos.aPagar.replace(/,/g, '').replace('$', ''));
        if (!isNaN(aPagar)) {
          total += aPagar;
        }
      }
    });
    
    return total;
  };

  // Función para guardar productores con validación
  const handleGuardarProductores = () => {
    // 1️⃣ Validar que el RFC haya sido registrado
    if (rfcPendiente && !rfcRegistrado) {
      alert(
        `❌ ERROR: RFC NO REGISTRADO\\n\\n` +
        `Debe capturar y guardar el RFC del productor antes de continuar.\\n\\n` +
        `1. Capture el RFC (12 o 13 caracteres)\\n` +
        `2. Presione el botón "Guardar" junto al campo RFC\\n` +
        `3. Complete la información del productor\\n` +
        `4. Guarde nuevamente`
      );
      return;
    }
    
    // 2️⃣ Validar que se haya capturado información del productor
    const nombreVacio = !datosProductorEditables.nombre || datosProductorEditables.nombre.trim() === '';
    const telefonoVacio = !datosProductorEditables.telefono || datosProductorEditables.telefono.trim() === '';
    const correoVacio = !datosProductorEditables.correo || datosProductorEditables.correo.trim() === '';
    
    if (nombreVacio || telefonoVacio || correoVacio) {
      alert(
        `❌ ERROR: INFORMACIÓN INCOMPLETA DEL PRODUCTOR\\n\\n` +
        `Debe completar la siguiente información antes de guardar:\\n\\n` +
        (nombreVacio ? `• Nombre completo\\n` : '') +
        (telefonoVacio ? `• Teléfono\\n` : '') +
        (correoVacio ? `• Correo electrónico\\n` : '') +
        `\\nPor favor complete todos los campos requeridos.`
      );
      return;
    }
    
    // 3️⃣ Validar que se hayan subido los documentos requeridos
    const esPersonaMoral = rfc.length === 12 && rfc !== 'Pendiente RFC';
    const documentosFaltantes = [];
    
    if (!archivoIdentificacion) {
      documentosFaltantes.push('• Identificación Oficial .PDF');
    }
    if (!archivoConstancia) {
      documentosFaltantes.push('• Constancia de Situación Fiscal .PDF');
    }
    if (!archivoOpinion) {
      documentosFaltantes.push('• Opinión de Cumplimiento de Obligaciones Fiscales .PDF');
    }
    if (esPersonaMoral && !archivoActaConstitutiva) {
      documentosFaltantes.push('• Acta Constitutiva (requerida para Persona Moral)');
    }
    
    if (documentosFaltantes.length > 0) {
      alert(
        `❌ ERROR: DOCUMENTOS FALTANTES\\n\\n` +
        `Debe adjuntar los siguientes documentos antes de guardar:\\n\\n` +
        documentosFaltantes.join('\\n') +
        `\\n\\nPor favor adjunte todos los documentos requeridos.`
      );
      return;
    }
    
    // 4️⃣ Validar que no haya documentos vencidos
    if (errorConstancia || errorOpinion) {
      alert(
        `❌ ERROR: No se puede guardar con documentos vencidos\n\n` +
        `Los siguientes documentos están vencidos (más de 30 días):\n\n` +
        (errorConstancia ? `• Constancia de Situación Fiscal\n` : '') +
        (errorOpinion ? `• Opinión de Cumplimiento de Obligaciones Fiscales\n` : '') +
        `\nPor favor, actualice los documentos antes de continuar.`
      );
      return;
    }
    
    const totalEsperado = calcularTotalEsperado();
    const sumaFacturas = calcularSumaFacturas();
    const diferencia = Math.abs(totalEsperado - sumaFacturas);
    
    // Permitir una diferencia de 1 peso por redondeo
    if (diferencia > 1) {
      alert(
        `❌ ERROR DE VALIDACIÓN\n\n` +
        `La suma de las facturas NO coincide con el total esperado:\n\n` +
        `• Total Esperado (KG a liquidar × Precio): $${totalEsperado.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\n` +
        `• Suma de Facturas: $${sumaFacturas.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\n` +
        `• Diferencia: $${diferencia.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\n\n` +
        `Por favor ajusta los montos antes de guardar.`
      );
      return;
    }
    
    setProductoresGuardados(true);
    
    // 🔥 Actualizar status de documentos en el componente padre
    if (onUpdateDocumentosStatus) {
      const ticketsDeEstaEntrega = entregas.map(e => e.ticket);
      const tieneDocumentos = true; // Ya validamos que todos los docs están
      const tieneFacturaXML = !!datosFacturacionEditables.importe; // Si hay importe, ya subió XML
      onUpdateDocumentosStatus(ticketsDeEstaEntrega, tieneDocumentos, tieneFacturaXML);
    }
    
    alert(
      `✅ PRODUCTORES GUARDADOS EXITOSAMENTE\n\n` +
      `• Total Esperado: $${totalEsperado.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\n` +
      `• Suma de Facturas: $${sumaFacturas.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\n\n` +
      `Los campos han sido bloqueados y no se pueden editar.`
    );
  };

  // 🔥 NUEVA FUNCIÓN: Guardar solo documentos del expediente (PASO 1)
  const handleGuardarDocumentos = () => {
    // 1️⃣ Validar que se haya capturado información del productor
    const nombreVacio = !datosProductorEditables.nombre || datosProductorEditables.nombre.trim() === '';
    const telefonoVacio = !datosProductorEditables.telefono || datosProductorEditables.telefono.trim() === '';
    const correoVacio = !datosProductorEditables.correo || datosProductorEditables.correo.trim() === '';
    
    if (nombreVacio || telefonoVacio || correoVacio) {
      alert(
        `❌ ERROR: INFORMACIÓN INCOMPLETA DEL PRODUCTOR\n\n` +
        `Debe completar la siguiente información antes de guardar:\n\n` +
        (nombreVacio ? `• Nombre completo\n` : '') +
        (telefonoVacio ? `• Teléfono\n` : '') +
        (correoVacio ? `• Correo electrónico\n` : '') +
        `\nPor favor complete todos los campos requeridos.`
      );
      return;
    }
    
    // 2️⃣ Validar que se hayan subido los documentos requeridos
    const esPersonaMoral = rfc.length === 12 && rfc !== 'Pendiente RFC';
    const documentosFaltantes = [];
    
    if (!archivoIdentificacion) {
      documentosFaltantes.push('• Identificación Oficial .PDF');
    }
    if (!archivoConstancia) {
      documentosFaltantes.push('• Constancia de Situación Fiscal .PDF');
    }
    if (!archivoOpinion) {
      documentosFaltantes.push('• Opinión de Cumplimiento de Obligaciones Fiscales .PDF');
    }
    if (esPersonaMoral && !archivoActaConstitutiva) {
      documentosFaltantes.push('• Acta Constitutiva (requerida para Persona Moral)');
    }
    
    if (documentosFaltantes.length > 0) {
      alert(
        `❌ ERROR: DOCUMENTOS FALTANTES\n\n` +
        `Debe adjuntar los siguientes documentos antes de guardar:\n\n` +
        documentosFaltantes.join('\n') +
        `\n\nPor favor adjunte todos los documentos requeridos.`
      );
      return;
    }
    
    // 3️⃣ Validar que no haya documentos vencidos
    if (errorConstancia || errorOpinion) {
      alert(
        `❌ ERROR: No se puede guardar con documentos vencidos\n\n` +
        `Los siguientes documentos están vencidos (más de 30 días):\n\n` +
        (errorConstancia ? `• Constancia de Situación Fiscal\n` : '') +
        (errorOpinion ? `• Opinión de Cumplimiento de Obligaciones Fiscales\n` : '') +
        `\nPor favor, actualice los documentos antes de continuar.`
      );
      return;
    }
    
    // ✅ Guardar documentos
    setProductoresGuardados(true);
    
    // 🔥 Actualizar status: tieneDocumentos = true
    if (onUpdateDocumentosStatus) {
      const ticketsDeEstaEntrega = entregas.map(e => e.ticket);
      onUpdateDocumentosStatus(ticketsDeEstaEntrega, true, false); // documentos guardados, XML no
    }
    
    alert(
      `✅ DOCUMENTOS GUARDADOS EXITOSAMENTE\n\n` +
      `• Información del productor completada\n` +
      `• Documentos del expediente adjuntados\n\n` +
      `📄 STATUS ACTUALIZADO: PENDIENTE FACTURA XML\n\n` +
      `Ahora puede subir el archivo XML de la factura en la sección "Información General".`
    );
  };

  // Función para simular la extracción de datos del XML (para la sección de Información General)
  const handleXmlUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const fileName = e.target.files[0].name;
      
      // Simular extracción de datos del XML - solo IMPORTE
      const datosExtraidos = {
        importe: '125,450.00'
      };
      
      setDatosFacturacionEditables(prev => ({
        ...prev,
        importe: datosExtraidos.importe
      }));
      
      setNombreArchivoXml(fileName);
      setXmlFacturaSubido(true);
      
      alert('XML cargado: ' + fileName + '\n\n✅ Información extraída exitosamente:\n\n' +
        '• IMPORTE: $' + datosExtraidos.importe + '\n\n' +
        'El campo A PAGAR se calculará automáticamente.');
    }
  };
  
  // Función para guardar el XML de la factura
  const handleGuardarXmlFactura = () => {
    if (!xmlFacturaSubido || !datosFacturacionEditables.importe) {
      alert(
        '❌ ERROR: NO HA CARGADO EL XML\\n\\n' +
        'Debe cargar primero el XML de la factura antes de guardar.'
      );
      return;
    }
    
    if (!productoresGuardados) {
      alert(
        '❌ ERROR: DEBE GUARDAR LOS DOCUMENTOS PRIMERO\\n\\n' +
        'Antes de guardar el XML, debe guardar los documentos del expediente.'
      );
      return;
    }
    
    // ✅ Marcar XML como guardado
    setXmlGuardado(true);
    
    // 🔥 Actualizar status - ahora tiene XML de factura
    if (onUpdateDocumentosStatus) {
      const ticketsDeEstaEntrega = entregas.map(e => e.ticket);
      const tieneDocumentos = true;
      const tieneFacturaXML = true; // Ya se guardó el XML
      onUpdateDocumentosStatus(ticketsDeEstaEntrega, tieneDocumentos, tieneFacturaXML);
    }
    
    alert(
      '✅ XML DE FACTURA GUARDADO EXITOSAMENTE\\n\\n' +
      `• Archivo: ${nombreArchivoXml || 'XML cargado'}\\n\\n` +
      'El expediente está completo y listo para solicitar pago.\\n\\n' +
      'El status se actualizará a "LISTO PARA SOLICITAR PAGO".'
    );
  };

  // Si estamos mostrando la pantalla de cesión de derechos, renderizarla
  if (mostrarCesionDerechos) {
    return (
      <PantallaCesionDerechos
        onBack={() => setMostrarCesionDerechos(false)}
        onGuardar={(datos) => {
          // Aquí puedes guardar los datos de la cesión de derechos
          console.log('Datos de cesión de derechos guardados:', datos);
          // Podrías actualizar el estado aquí si necesitas mostrar la información guardada
        }}
        ticket={entregaActual.ticket}
        fecha={entregaActual.fecha}
        comprador={entregaActual.boleta.comprador}
        productorAnterior={entregaActual.boleta.productor}
        datosEntrega={{
          boleta: {
            productor: entregaActual.boleta.productor,
            telefono: entregaActual.boleta.telefono,
            municipio: entregaActual.boleta.origen || 'N/A',
            humedad: entregaActual.boleta.humedad,
            impurezas: entregaActual.boleta.impurezas,
            r1: entregaActual.boleta.r1,
            r2: entregaActual.boleta.r2
          },
          preliquidacion: {
            kgLiquidar: entregaActual.preliquidacion.kgLiquidar,
            precio: entregaActual.preliquidacion.precio
          }
        }}
      />
    );
  }

  return (
    <div className="flex-1 overflow-auto bg-gray-50">
      {/* Header Naranja */}
      <div className="bg-orange-500 text-white px-6 py-4 flex items-center gap-4">
        <button onClick={onBack} className="hover:bg-orange-600 rounded p-1">
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-xl font-medium">Facturación - Detalle</h2>
      </div>

      <div className="p-6 max-w-5xl mx-auto">
        {/* Datos del Registro */}
        <div className="bg-white rounded-lg p-6 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium">Datos Registro</h3>
            <button 
              onClick={() => setMostrarCesionDerechos(true)}
              className="bg-purple-700 text-white px-6 py-2 rounded hover:bg-purple-800 transition-colors font-medium"
            >
              ENDOSO
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-1 text-gray-600">No. Ticket</label>
              <input
                type="text"
                value={entregaActual.ticket}
                readOnly
                className="w-full border border-gray-400 rounded px-3 py-2 bg-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm mb-1 text-gray-600">Fecha</label>
              <input
                type="text"
                value={entregaActual.fecha}
                readOnly
                className="w-full border border-gray-400 rounded px-3 py-2 bg-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm mb-1 text-gray-600">Productor</label>
              <input
                type="text"
                value={productor}
                readOnly
                className="w-full border border-gray-400 rounded px-3 py-2 bg-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm mb-1 text-gray-600">
                RFC {rfcPendiente && <span className="text-red-600">*</span>}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={rfcPendiente ? datosProductorEditables.rfc : rfc}
                  onChange={(e) => {
                    if (rfcPendiente) {
                      const nuevoRFC = e.target.value.toUpperCase();
                      setDatosProductorEditables(prev => ({ ...prev, rfc: nuevoRFC }));
                    }
                  }}
                  readOnly={!rfcPendiente}
                  maxLength={13}
                  className={`w-full border rounded font-mono ${
                    rfcPendiente 
                      ? 'border-purple-400 bg-white ring-2 ring-purple-200 pr-24 pl-3 py-2' 
                      : 'border-gray-400 bg-gray-100 px-3 py-2'
                  }`}
                  placeholder={rfcPendiente ? 'Capturar RFC (12 o 13 caracteres)' : ''}
                />
                {rfcPendiente && !rfcRegistrado && (
                  <button
                    onClick={handleGuardarRFC}
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-purple-700 text-white px-4 py-1 rounded text-sm hover:bg-purple-800 transition-colors"
                  >
                    Guardar
                  </button>
                )}
              </div>
              {rfcPendiente && (
                <p className="text-xs text-purple-600 mt-1">
                  12 caracteres = Persona Moral | 13 caracteres = Persona Física
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Mensaje de ayuda cuando RFC está pendiente */}
        {rfcPendiente && !rfcRegistrado && (
          <div className="bg-purple-50 border-l-4 border-purple-600 p-4 mb-6 rounded shadow-sm">
            <div className="flex items-start gap-3">
              <div className="text-purple-600 text-2xl">💡</div>
              <div>
                <p className="text-purple-900 font-medium mb-1">RFC Pendiente - Acción Requerida</p>
                <p className="text-sm text-purple-800">
                  Por favor, capture el RFC del productor en el campo de arriba y haga clic en <strong>"Guardar"</strong>. 
                  El sistema detectará automáticamente si es Persona Moral o Física y habilitará los campos correspondientes.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Recuadro de Producto */}
        <div className="bg-white rounded-lg p-6 mb-6 shadow-sm border-2 border-orange-500">
          <h3 className="text-lg font-medium mb-3 text-orange-600">Producto</h3>
          <div className="bg-gray-50 border border-gray-300 rounded-lg px-4 py-3">
            <p className="text-xl font-semibold text-gray-800">{entregaActual.preliquidacion.producto}</p>
          </div>
        </div>

        {/* Pestañas para múltiples entregas */}
        {entregas.length > 1 && (
          <div className="bg-white rounded-lg shadow-sm mb-6">
            <div className="border-b border-gray-300">
              <div className="flex gap-1 p-2">
                {entregas.map((entrega, index) => (
                  <button
                    key={index}
                    onClick={() => setPestanaActiva(index)}
                    className={`px-6 py-3 font-medium transition-colors rounded-t ${
                      pestanaActiva === index
                        ? 'bg-orange-500 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    Entrega {index + 1} - Ticket {entrega.ticket}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Información General (Colapsable) */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <button
            onClick={() => setExpandidoInfoGeneral(!expandidoInfoGeneral)}
            className="w-full bg-orange-500 text-white px-4 py-3 rounded-t text-center font-medium text-lg flex items-center justify-center gap-2 hover:bg-orange-600 transition-colors"
          >
            {expandidoInfoGeneral ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
            <span>Información General</span>
          </button>
          
          {expandidoInfoGeneral && (
            <div className="p-6">
              {/* Grid de campos básicos de boleta */}
              <div className="grid grid-cols-2 gap-x-12 gap-y-4 mb-6">
                <div>
                  <label className="block text-sm mb-1 font-medium">FOLIO / BOLETA</label>
                  <input
                    type="text"
                    value={entregaActual.boleta.folio}
                    readOnly
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">FECHA Y HORA</label>
                  <input
                    type="text"
                    value={entregaActual.boleta.fechaHora}
                    readOnly
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">PRODUCTOR</label>
                  <input
                    type="text"
                    value={entregaActual.boleta.productor}
                    readOnly
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">TELÉFONO</label>
                  <input
                    type="text"
                    value={entregaActual.boleta.telefono}
                    readOnly
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">T. PRODUCTOR</label>
                  <input
                    type="text"
                    value={entregaActual.boleta.tProductor}
                    readOnly
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">COMPRADOR</label>
                  <input
                    type="text"
                    value={entregaActual.boleta.comprador}
                    readOnly
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">ORIGEN</label>
                  <input
                    type="text"
                    value={entregaActual.boleta.origen}
                    readOnly
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">PRECIO</label>
                  <input
                    type="text"
                    value={'$' + entregaActual.boleta.precio}
                    readOnly
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">DESCUENTO (KG/TON)</label>
                  <input
                    type="text"
                    value={entregaActual.boleta.descuento + ' kg/ton'}
                    readOnly
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">CALIBRE</label>
                  <input
                    type="text"
                    value={entregaActual.boleta.calibre}
                    readOnly
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 font-medium">HUMEDAD</label>
                  <input
                    type="text"
                    value={entregaActual.boleta.humedad + '%'}
                    readOnly
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                  />
                </div>
                
                {/* Campo ATIENDE solo para personas morales */}
                {(rfcPendiente ? esPersonaMoral(datosProductorEditables.rfc) : productoEsPersonaMoral) && (
                  <div>
                    <label className="block text-sm mb-1 font-medium">
                      ATIENDE <span className="text-purple-600">(Representante)</span>
                    </label>
                    <input
                      type="text"
                      value={rfcPendiente ? datosBoletaEditables.atiende : (entregaActual.boleta.atiende || 'No especificado')}
                      onChange={(e) => setDatosBoletaEditables(prev => ({ ...prev, atiende: e.target.value }))}
                      readOnly={!rfcPendiente}
                      className={`w-full border rounded px-3 py-2 ${
                        rfcPendiente ? 'border-gray-300 bg-white' : 'border-gray-300 bg-gray-50'
                      }`}
                      placeholder={rfcPendiente ? 'Ingrese nombre del representante' : ''}
                    />
                  </div>
                )}
              </div>

              {/* Tabla de análisis desplegable */}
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
                      <span className="font-medium">{entregaActual.boleta.totalDanos}%</span>
                    </button>
                    
                    {expandidoTotalDanos && (
                      <div className="border-t bg-gray-50 px-4 py-2 space-y-2">
                        {/* Impurezas */}
                        <div className="flex items-center justify-between py-2 px-2">
                          <span className="text-sm">Impurezas</span>
                          <span className="text-sm">{entregaActual.boleta.impurezas}%</span>
                        </div>
                        {/* R1 */}
                        <div className="flex items-center justify-between py-2 px-2 bg-white rounded">
                          <span className="text-sm">R1</span>
                          <span className="text-sm">{entregaActual.boleta.r1}%</span>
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
                            <span className="text-sm font-medium">{entregaActual.boleta.sumaR2}%</span>
                          </button>
                          
                          {expandidoSumaR2 && (
                            <div className="border-t bg-gray-100 px-3 py-2 space-y-1">
                              <div className="flex items-center justify-between py-1 text-sm">
                                <span>R2</span>
                                <span>{entregaActual.boleta.r2}%</span>
                              </div>
                              <div className="flex items-center justify-between py-1 text-sm">
                                <span>Cafes y Lisos</span>
                                <span>{entregaActual.boleta.cafesLisos}%</span>
                              </div>
                              <div className="flex items-center justify-between py-1 text-sm">
                                <span>Manchados</span>
                                <span>{entregaActual.boleta.manchados}%</span>
                              </div>
                              <div className="flex items-center justify-between py-1 text-sm">
                                <span>Queb/Mxc/Mitd/Cam</span>
                                <span>{entregaActual.boleta.quebMxc}%</span>
                              </div>
                              <div className="flex items-center justify-between py-1 text-sm">
                                <span>Helados</span>
                                <span>{entregaActual.boleta.helados}%</span>
                              </div>
                              <div className="flex items-center justify-between py-1 text-sm">
                                <span>Alimonados</span>
                                <span>{entregaActual.boleta.alimonados}%</span>
                              </div>
                              <div className="flex items-center justify-between py-1 text-sm">
                                <span>Revolcados</span>
                                <span>{entregaActual.boleta.revolcados}%</span>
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
                    <span className="font-medium">{entregaActual.boleta.exportacion}%</span>
                  </div>
                </div>
              </div>

              {/* Datos de Pre-liquidación */}
              <div className="grid grid-cols-2 gap-x-12 gap-y-4 mb-4">
                <div>
                  <label className="block text-sm mb-1">PRODUCTOR</label>
                  <input
                    type="text"
                    value={entregaActual.preliquidacion.productor}
                    readOnly
                    className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">FECHA</label>
                  <input
                    type="text"
                    value={entregaActual.preliquidacion.fecha}
                    readOnly
                    className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">T. PRODUCTOR</label>
                  <input
                    type="text"
                    value={entregaActual.preliquidacion.tProductor}
                    readOnly
                    className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">PRECIO</label>
                  <input
                    type="text"
                    value={'$' + entregaActual.preliquidacion.precio}
                    readOnly
                    className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">PRODUCTO</label>
                  <input
                    type="text"
                    value={entregaActual.preliquidacion.producto}
                    readOnly
                    className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">DESCUENTO</label>
                  <input
                    type="text"
                    value={entregaActual.preliquidacion.descuento}
                    readOnly
                    className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">CAMIÓN</label>
                  <input
                    type="text"
                    value={entregaActual.preliquidacion.camion}
                    readOnly
                    className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">KG LIQUIDAR</label>
                  <input
                    type="text"
                    value={entregaActual.preliquidacion.kgLiquidar}
                    readOnly
                    className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">PLACAS</label>
                  <input
                    type="text"
                    value={entregaActual.preliquidacion.placas}
                    readOnly
                    className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">PESO BRUTO</label>
                  <input
                    type="text"
                    value={entregaActual.preliquidacion.pesoBruto}
                    readOnly
                    className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">CHOFER</label>
                  <input
                    type="text"
                    value={entregaActual.preliquidacion.chofer}
                    readOnly
                    className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">TARA</label>
                  <input
                    type="text"
                    value={entregaActual.preliquidacion.tara}
                    readOnly
                    className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">R/T</label>
                  <input
                    type="text"
                    value={entregaActual.preliquidacion.rt}
                    readOnly
                    className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">PESO NETO</label>
                  <input
                    type="text"
                    value={entregaActual.preliquidacion.pesoNeto}
                    readOnly
                    className="w-full border-b border-gray-300 px-2 py-1 bg-transparent"
                  />
                </div>
                
                {/* Campo ATIENDE solo para personas morales */}
                {(rfcPendiente ? esPersonaMoral(datosProductorEditables.rfc) : productoEsPersonaMoral) && (
                  <div>
                    <label className="block text-sm mb-1">
                      ATIENDE <span className="text-purple-600">(Representante)</span>
                    </label>
                    <input
                      type="text"
                      value={rfcPendiente ? datosPreliquidacionEditables.atiende : (entregaActual.preliquidacion.atiende || 'No especificado')}
                      onChange={(e) => setDatosPreliquidacionEditables(prev => ({ ...prev, atiende: e.target.value }))}
                      readOnly={!rfcPendiente}
                      className={`w-full px-2 py-1 ${
                        rfcPendiente ? 'border border-gray-300 rounded bg-white' : 'border-b border-gray-300 bg-transparent'
                      }`}
                      placeholder={rfcPendiente ? 'Ingrese nombre del representante' : ''}
                    />
                  </div>
                )}
              </div>

              <div className="mb-6">
                <label className="block text-sm mb-1">OBSERVACIONES</label>
                <textarea
                  value={entregaActual.preliquidacion.observaciones}
                  readOnly
                  rows={2}
                  className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                />
              </div>
            </div>
          )}

          {/* Recuadro de facturación sin nombre - SIEMPRE VISIBLE */}
          <div className={expandidoInfoGeneral ? "px-6 pb-6" : "p-6"}>
            <div className="border-2 border-gray-300 rounded-lg p-6 bg-gray-50">
              <div className="grid grid-cols-2 gap-x-12 gap-y-4 mb-6">
                <div>
                  <label className="block text-sm mb-1">IMPORTE <span className="text-xs text-gray-500">(bloqueado - desde XML)</span></label>
                  <input
                    type="text"
                    value={datosFacturacionEditables.importe}
                    readOnly
                    className="w-full border-b border-gray-400 px-2 py-1 bg-gray-100 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">PAGO PREDIAL</label>
                  <input
                    type="text"
                    value={datosFacturacionEditables.pagoPredial}
                    onChange={(e) => setDatosFacturacionEditables(prev => ({ ...prev, pagoPredial: e.target.value }))}
                    readOnly={productoresGuardados}
                    className={`w-full border-b px-2 py-1 ${productoresGuardados ? 'border-gray-400 bg-gray-100 cursor-not-allowed' : 'border-gray-300 bg-transparent'}`}
                    placeholder="Ingrese pago predial"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">DESC. PREDIAL</label>
                  <input
                    type="text"
                    value={datosFacturacionEditables.descPredial}
                    onChange={(e) => setDatosFacturacionEditables(prev => ({ ...prev, descPredial: e.target.value }))}
                    readOnly={productoresGuardados}
                    className={`w-full border-b px-2 py-1 ${productoresGuardados ? 'border-gray-400 bg-gray-100 cursor-not-allowed' : 'border-gray-300 bg-transparent'}`}
                    placeholder="Ingrese desc. predial"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">DESC. ISR</label>
                  <input
                    type="text"
                    value={datosFacturacionEditables.descISR}
                    onChange={(e) => setDatosFacturacionEditables(prev => ({ ...prev, descISR: e.target.value }))}
                    readOnly={productoresGuardados}
                    className={`w-full border-b px-2 py-1 ${productoresGuardados ? 'border-gray-400 bg-gray-100 cursor-not-allowed' : 'border-gray-300 bg-transparent'}`}
                    placeholder="Ingrese desc. ISR"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">A PAGAR <span className="text-xs text-gray-500">(calculado automáticamente)</span></label>
                  <input
                    type="text"
                    value={datosFacturacionEditables.aPagar}
                    readOnly
                    className="w-full border-b border-gray-400 px-2 py-1 bg-gray-100 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">DÍAS HÁBILES DE PAGO</label>
                  <input
                    type="text"
                    value={datosFacturacionEditables.diasHabilesPago}
                    onChange={(e) => setDatosFacturacionEditables(prev => ({ ...prev, diasHabilesPago: e.target.value }))}
                    readOnly={productoresGuardados}
                    className={`w-full border-b px-2 py-1 ${productoresGuardados ? 'border-gray-400 bg-gray-100 cursor-not-allowed' : 'border-gray-300 bg-transparent'}`}
                    placeholder="Ingrese días hábiles"
                  />
                </div>
              </div>

              {/* Campo de factura proveedor - carga solo de XML */}
              <div className="border-2 border-dashed border-gray-400 rounded-lg p-6 bg-white">
                <label className="block text-sm mb-2 font-medium text-center">FACTURA PROVEEDOR</label>
                <p className="text-xs text-gray-600 text-center mb-3">
                  Cargue el XML de la factura para extraer automáticamente IMPORTE. El campo A PAGAR se calculará automáticamente.
                </p>
                <div className="flex items-center gap-3">
                  <label className={`flex-1 bg-gray-50 border-2 border-gray-300 rounded px-4 py-3 ${productoresGuardados ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-gray-100'} transition-colors`}>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-700">📄 Cargar XML</span>
                      <span className="text-xs text-gray-500">
                        {productoresGuardados ? 'Bloqueado' : 'Seleccionar archivo'}
                      </span>
                    </div>
                    <input
                      type="file"
                      accept=".xml"
                      className="hidden"
                      onChange={handleXmlUpload}
                      disabled={productoresGuardados}
                    />
                  </label>
                  {xmlFacturaSubido && !xmlGuardado && (
                    <button 
                      onClick={handleGuardarXmlFactura}
                      className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium shadow-lg"
                    >
                      GUARDAR XML
                    </button>
                  )}
                </div>
                {xmlFacturaSubido && !xmlGuardado && (
                  <p className="text-sm text-green-600 mt-2 text-center">
                    ✓ XML cargado: {nombreArchivoXml}
                  </p>
                )}
                {xmlGuardado && (
                  <div className="bg-green-50 border-2 border-green-500 rounded-lg p-4 mt-3 text-center">
                    <p className="text-green-800 font-medium">✅ XML guardado exitosamente</p>
                    <p className="text-green-600 text-sm mt-1">🎉 STATUS: LISTO PARA SOLICITAR PAGO</p>
                    <p className="text-gray-600 text-sm mt-2">El expediente está completo y listo para Pagos</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Información del Productor */}
        {rfcRegistrado && (
          <div className="bg-white rounded-lg shadow-sm mb-6">
            <button
              onClick={() => setExpandidoInfoProductor(!expandidoInfoProductor)}
              className="w-full bg-orange-500 text-white px-4 py-3 rounded-t text-center font-medium text-lg flex items-center justify-center gap-2 hover:bg-orange-600 transition-colors"
            >
              {expandidoInfoProductor ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
              <span>Información Productor</span>
            </button>
            
            {expandidoInfoProductor && (
              <div className="p-6">
                {rfcPendiente && rfcRegistrado && (
                  <div className="mb-4 bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                    <p className="text-sm text-blue-800 font-medium">
                      ✅ RFC Registrado: {datosProductorEditables.rfc} - Complete la información del productor
                    </p>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm mb-2 text-gray-600">Nombre</label>
                    <input
                      type="text"
                      value={datosProductorEditables.nombre}
                      onChange={(e) => setDatosProductorEditables(prev => ({ ...prev, nombre: e.target.value }))}
                      readOnly={productoresGuardados}
                      className={`w-full border rounded px-3 py-2 ${
                        productoresGuardados ? 'border-gray-400 bg-gray-100 cursor-not-allowed' : 'border-gray-300 bg-white'
                      }`}
                      placeholder={productoresGuardados ? '' : 'Ingrese nombre completo'}
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-2 text-gray-600">Teléfono</label>
                    <input
                      type="text"
                      value={datosProductorEditables.telefono}
                    onChange={(e) => setDatosProductorEditables(prev => ({ ...prev, telefono: e.target.value }))}
                    readOnly={productoresGuardados}
                    className={`w-full border rounded px-3 py-2 ${
                      productoresGuardados ? 'border-gray-400 bg-gray-100 cursor-not-allowed' : 'border-gray-300 bg-white'
                    }`}
                    placeholder={productoresGuardados ? '' : 'Ingrese teléfono'}
                  />
                </div>
                <div>
                  <label className="block text-sm mb-2 text-gray-600">RFC</label>
                  <input
                    type="text"
                    value={datosProductorEditables.rfc}
                    onChange={(e) => setDatosProductorEditables(prev => ({ ...prev, rfc: e.target.value }))}
                    readOnly={productoresGuardados}
                    className={`w-full border rounded px-3 py-2 ${
                      productoresGuardados ? 'border-gray-400 bg-gray-100 cursor-not-allowed' : 'border-gray-300 bg-white'
                    }`}
                    placeholder={productoresGuardados ? '' : 'Ingrese RFC (13 caracteres)'}
                  />
                </div>
                <div>
                  <label className="block text-sm mb-2 text-gray-600">Correo electrónico</label>
                  <input
                    type="email"
                    value={datosProductorEditables.correo}
                    onChange={(e) => setDatosProductorEditables(prev => ({ ...prev, correo: e.target.value }))}
                    readOnly={productoresGuardados}
                    className={`w-full border rounded px-3 py-2 ${
                      productoresGuardados ? 'border-gray-400 bg-gray-100 cursor-not-allowed' : 'border-gray-300 bg-white'
                    }`}
                    placeholder={productoresGuardados ? '' : 'Ingrese correo electrónico'}
                  />
                </div>
                <div>
                  <label className="block text-sm mb-2 text-gray-600">Origen</label>
                  <input
                    type="text"
                    value={datosProductorEditables.origen}
                    onChange={(e) => setDatosProductorEditables(prev => ({ ...prev, origen: e.target.value }))}
                    readOnly={productoresGuardados}
                    className={`w-full border rounded px-3 py-2 ${
                      productoresGuardados ? 'border-gray-400 bg-gray-100 cursor-not-allowed' : 'border-gray-300 bg-white'
                    }`}
                    placeholder={productoresGuardados ? '' : 'Ingrese origen'}
                  />
                </div>
                <div>
                  <label className="block text-sm mb-2 text-gray-600">Municipio</label>
                  <input
                    type="text"
                    value={datosProductorEditables.municipio}
                    onChange={(e) => setDatosProductorEditables(prev => ({ ...prev, municipio: e.target.value }))}
                    readOnly={productoresGuardados}
                    className={`w-full border rounded px-3 py-2 ${
                      productoresGuardados ? 'border-gray-400 bg-gray-100 cursor-not-allowed' : 'border-gray-300 bg-white'
                    }`}
                    placeholder={productoresGuardados ? '' : 'Ingrese municipio'}
                  />
                </div>
                
                {/* Campo ATIENDE solo para personas morales */}
                {(rfcPendiente ? esPersonaMoral(datosProductorEditables.rfc) : productoEsPersonaMoral) && (
                  <div>
                    <label className="block text-sm mb-2 text-gray-600">
                      ATIENDE <span className="text-purple-600">(Representante)</span>
                    </label>
                    <input
                      type="text"
                      value={datosProductorEditables.atiende}
                      onChange={(e) => setDatosProductorEditables(prev => ({ ...prev, atiende: e.target.value }))}
                      readOnly={productoresGuardados}
                      className={`w-full border rounded px-3 py-2 ${
                        productoresGuardados ? 'border-gray-400 bg-gray-100 cursor-not-allowed' : 'border-gray-300 bg-white'
                      }`}
                      placeholder={productoresGuardados ? '' : 'Nombre del representante legal'}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
          </div>
        )}

        {/* Contacto Adicional - Solo se muestra cuando RFC está registrado */}
        {rfcRegistrado && (
          <div className="bg-white rounded-lg shadow-sm mb-6">
          <button
            onClick={() => setExpandidoContactoAdicional(!expandidoContactoAdicional)}
            className="w-full bg-orange-500 text-white px-4 py-3 rounded-t text-center font-medium text-lg flex items-center justify-center gap-2 hover:bg-orange-600 transition-colors"
          >
            {expandidoContactoAdicional ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
            <span>Contacto Adicional</span>
          </button>
          
          {expandidoContactoAdicional && (
            <div className="p-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm mb-2 text-gray-600">Nombre</label>
                  <input
                    type="text"
                    value={datosProductorEditables.contactoAdicionalNombre || ''}
                    onChange={(e) => setDatosProductorEditables(prev => ({ ...prev, contactoAdicionalNombre: e.target.value }))}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-white"
                    placeholder="Nombre del contacto adicional"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-2 text-gray-600">Correo electrónico</label>
                  <input
                    type="email"
                    value={datosProductorEditables.contactoAdicionalCorreo || ''}
                    onChange={(e) => setDatosProductorEditables(prev => ({ ...prev, contactoAdicionalCorreo: e.target.value }))}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-white"
                    placeholder="ejemplo@correo.com"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-2 text-gray-600">Teléfono</label>
                  <input
                    type="tel"
                    value={datosProductorEditables.contactoAdicionalTelefono || ''}
                    onChange={(e) => setDatosProductorEditables(prev => ({ ...prev, contactoAdicionalTelefono: e.target.value }))}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-white"
                    placeholder="(000) 000-0000"
                  />
                </div>
              </div>
            </div>
          )}
          </div>
        )}

        {/* Archivos Adjuntos - Solo se muestra cuando RFC está registrado */}
        {rfcRegistrado && (
          <div className="bg-white rounded-lg shadow-sm mb-6">
          <button
            onClick={() => setExpandidoArchivosAdjuntos(!expandidoArchivosAdjuntos)}
            className="w-full bg-orange-500 text-white px-4 py-3 rounded-t text-center font-medium text-lg flex items-center justify-center gap-2 hover:bg-orange-600 transition-colors"
          >
            {expandidoArchivosAdjuntos ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
            <span>Archivos Adjuntos</span>
          </button>
          
          {expandidoArchivosAdjuntos && (
            <div className="p-6">
              <div className="space-y-3">
                {/* Identificación Oficial */}
                <div className="flex items-center justify-between border-2 border-gray-300 rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex-1">
                    <span className="text-sm font-medium block mb-1">IDENTIFICACIÓN OFICIAL .PDF</span>
                    {archivoIdentificacion && (
                      <span className="text-xs text-green-600">✓ {archivoIdentificacion}</span>
                    )}
                  </div>
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      accept=".pdf"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setArchivoIdentificacion(e.target.files[0].name);
                        }
                      }}
                    />
                    <span className="bg-purple-700 text-white px-4 py-2 rounded hover:bg-purple-800 transition-colors text-sm font-medium inline-block cursor-pointer">
                      ADJUNTAR
                    </span>
                  </label>
                </div>

                {/* Constancia de Situación Fiscal */}
                <div className={`flex items-center justify-between border-2 rounded-lg p-4 hover:bg-gray-50 ${
                  errorConstancia ? 'border-red-500 bg-red-50' : 'border-gray-300'
                }`}>
                  <div className="flex-1">
                    <span className="text-sm font-medium block mb-1">CONSTANCIA DE SITUACIÓN FISCAL .PDF</span>
                    {archivoConstancia && !errorConstancia && (
                      <span className="text-xs text-green-600">✓ {archivoConstancia}</span>
                    )}
                    {errorConstancia && (
                      <span className="text-xs text-red-600 block mt-1">{errorConstancia}</span>
                    )}
                  </div>
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      accept=".pdf"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          const nombreArchivo = e.target.files[0].name;
                          setArchivoConstancia(nombreArchivo);
                          
                          // Extraer y validar fecha del documento
                          const fechaDocumento = extraerFechaDeDocumento(nombreArchivo);
                          setFechaConstancia(fechaDocumento);
                          
                          const resultado = validarFechaDocumento(fechaDocumento);
                          if (!resultado.valido) {
                            setErrorConstancia(resultado.mensaje);
                            alert('❌ ERROR: Constancia de Situación Fiscal vencida\n\n' + resultado.mensaje + '\n\nPor favor, obtenga una constancia actualizada del SAT.');
                          } else {
                            setErrorConstancia('');
                          }
                        }
                      }}
                    />
                    <span className="bg-purple-700 text-white px-4 py-2 rounded hover:bg-purple-800 transition-colors text-sm font-medium inline-block cursor-pointer">
                      ADJUNTAR
                    </span>
                  </label>
                </div>

                {/* Opinión de Cumplimiento de Obligaciones Fiscales */}
                <div className={`flex items-center justify-between border-2 rounded-lg p-4 hover:bg-gray-50 ${
                  errorOpinion ? 'border-red-500 bg-red-50' : 'border-gray-300'
                }`}>
                  <div className="flex-1">
                    <span className="text-sm font-medium block mb-1">OPINIÓN DE CUMPLIMIENTO DE OBLIGACIONES FISCALES .PDF</span>
                    {archivoOpinion && !errorOpinion && (
                      <span className="text-xs text-green-600">✓ {archivoOpinion}</span>
                    )}
                    {errorOpinion && (
                      <span className="text-xs text-red-600 block mt-1">{errorOpinion}</span>
                    )}
                  </div>
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      accept=".pdf"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          const nombreArchivo = e.target.files[0].name;
                          setArchivoOpinion(nombreArchivo);
                          
                          // Extraer y validar fecha del documento
                          const fechaDocumento = extraerFechaDeDocumento(nombreArchivo);
                          setFechaOpinion(fechaDocumento);
                          
                          const resultado = validarFechaDocumento(fechaDocumento);
                          if (!resultado.valido) {
                            setErrorOpinion(resultado.mensaje);
                            alert('❌ ERROR: Opinión de Cumplimiento vencida\n\n' + resultado.mensaje + '\n\nPor favor, obtenga una opinión actualizada del SAT.');
                          } else {
                            setErrorOpinion('');
                          }
                        }
                      }}
                    />
                    <span className="bg-purple-700 text-white px-4 py-2 rounded hover:bg-purple-800 transition-colors text-sm font-medium inline-block cursor-pointer">
                      ADJUNTAR
                    </span>
                  </label>
                </div>

                {/* Acta Constitutiva - Solo para personas morales */}
                {(rfcPendiente ? esPersonaMoral(datosProductorEditables.rfc) : productoEsPersonaMoral) && (
                  <div className="flex items-center justify-between border-2 border-purple-400 rounded-lg p-4 hover:bg-purple-50 bg-purple-25">
                    <div className="flex-1">
                      <span className="text-sm font-medium block mb-1 text-purple-700">
                        ACTA CONSTITUTIVA <span className="text-xs text-purple-600">(Persona Moral)</span>
                      </span>
                      {archivoActaConstitutiva && (
                        <span className="text-xs text-green-600">✓ {archivoActaConstitutiva}</span>
                      )}
                    </div>
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            setArchivoActaConstitutiva(e.target.files[0].name);
                          }
                        }}
                      />
                      <span className="bg-purple-700 text-white px-4 py-2 rounded hover:bg-purple-800 transition-colors text-sm font-medium inline-block cursor-pointer">
                        ADJUNTAR
                      </span>
                    </label>
                  </div>
                )}

                {/* Otro */}
                <div className="flex items-center justify-between border-2 border-gray-300 rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex-1">
                    <span className="text-sm font-medium block mb-1">OTRO</span>
                    {archivoOtro && (
                      <span className="text-xs text-green-600">✓ {archivoOtro}</span>
                    )}
                  </div>
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.jpg,.png"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setArchivoOtro(e.target.files[0].name);
                        }
                      }}
                    />
                    <span className="bg-purple-700 text-white px-4 py-2 rounded hover:bg-purple-800 transition-colors text-sm font-medium inline-block cursor-pointer">
                      ADJUNTAR
                    </span>
                  </label>
                </div>
              </div>
              
              {/* 🔥 Botón GUARDAR DOCUMENTOS - Solo si no están guardados */}
              {!productoresGuardados && (
                <div className="flex justify-center mt-6">
                  <button 
                    onClick={handleGuardarDocumentos}
                    className="bg-green-600 text-white px-12 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium text-lg shadow-lg"
                  >
                    GUARDAR DOCUMENTOS
                  </button>
                </div>
              )}
              
              {/* Mensaje de confirmación cuando los documentos están guardados */}
              {productoresGuardados && !xmlGuardado && (
                <div className="bg-green-50 border-2 border-green-500 rounded-lg p-4 mt-6 text-center">
                  <p className="text-green-800 font-medium">✅ Documentos guardados correctamente</p>
                  <p className="text-green-600 text-sm mt-1">📄 STATUS: PENDIENTE FACTURA XML</p>
                  <p className="text-gray-600 text-sm mt-2">Ahora puede subir el XML de la factura en "Información General"</p>
                </div>
              )}
            </div>
          )}
          </div>
        )}

        {/* Productores Agregados */}
        {productoresAgregados.map((productor) => (
          <div key={productor.id} className="mb-6">
            <div className="bg-white rounded-lg shadow-sm">
              <div className="w-full bg-purple-700 text-white px-4 py-3 rounded-t text-center font-medium text-lg flex items-center justify-between">
                <button
                  onClick={() => handleToggleExpandirProductor(productor.id)}
                  className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                >
                  {productor.expandido ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                  <span>Productor #{productor.numero} - {productor.datos.nombre || 'Sin nombre'}</span>
                </button>
                {!productoresGuardados && (
                  <button
                    onClick={() => handleEliminarProductor(productor.id)}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition-colors text-sm"
                  >
                    Eliminar
                  </button>
                )}
              </div>
              
              {productor.expandido && (
                <div className="space-y-6 p-6">
                  {/* Sección 1: Información Productor */}
                  <div className="bg-gray-50 rounded-lg">
                    <div className="bg-orange-500 text-white px-4 py-3 rounded-t">
                      <h3 className="text-lg font-medium">Información Productor</h3>
                    </div>
                    <div className="p-6">
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm mb-2 text-gray-600">Nombre</label>
                          <div className="w-full border-b border-gray-300 px-2 py-1">{productor.datos.nombre}</div>
                        </div>
                        <div>
                          <label className="block text-sm mb-2 text-gray-600">Teléfono</label>
                          <div className="w-full border-b border-gray-300 px-2 py-1">{productor.datos.telefono}</div>
                        </div>
                        <div>
                          <label className="block text-sm mb-2 text-gray-600">RFC</label>
                          <div className="w-full border-b border-gray-300 px-2 py-1">{productor.datos.rfc}</div>
                        </div>
                        <div>
                          <label className="block text-sm mb-2 text-gray-600">Correo electrónico</label>
                          <div className="w-full border-b border-gray-300 px-2 py-1">{productor.datos.correo}</div>
                        </div>
                        <div>
                          <label className="block text-sm mb-2 text-gray-600">Origen</label>
                          <div className="w-full border-b border-gray-300 px-2 py-1">{productor.datos.origen}</div>
                        </div>
                        <div>
                          <label className="block text-sm mb-2 text-gray-600">Municipio</label>
                          <div className="w-full border-b border-gray-300 px-2 py-1">{productor.datos.municipio}</div>
                        </div>
                        
                        {/* Campo ATIENDE solo para personas morales */}
                        {esPersonaMoral(productor.datos.rfc) && (
                          <div>
                            <label className="block text-sm mb-2 text-gray-600">
                              ATIENDE <span className="text-purple-600">(Representante)</span>
                            </label>
                            <div className="w-full border-b border-gray-300 px-2 py-1">{productor.datos.atiende || 'No especificado'}</div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Sección 2: Contacto Adicional */}
                  <div className="bg-gray-50 rounded-lg">
                    <div className="bg-orange-500 text-white px-4 py-3 rounded-t">
                      <h3 className="text-lg font-medium">Contacto Adicional</h3>
                    </div>
                    <div className="p-6">
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm mb-2 text-gray-600">Nombre</label>
                          <div className="w-full border-b border-gray-300 px-2 py-1">{productor.datos.contactoAdicionalNombre}</div>
                        </div>
                        <div>
                          <label className="block text-sm mb-2 text-gray-600">Correo electrónico</label>
                          <div className="w-full border-b border-gray-300 px-2 py-1">{productor.datos.contactoAdicionalCorreo}</div>
                        </div>
                        <div>
                          <label className="block text-sm mb-2 text-gray-600">Teléfono</label>
                          <div className="w-full border-b border-gray-300 px-2 py-1">{productor.datos.contactoAdicionalTelefono}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sección 3: Preliquidación */}
                  <div className="bg-gray-50 rounded-lg">
                    <div className="bg-orange-500 text-white px-4 py-3 rounded-t">
                      <h3 className="text-lg font-medium">Preliquidación</h3>
                    </div>
                    <div className="p-6">
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm mb-2 text-gray-600">A PAGAR</label>
                          <div className="w-full border-b border-gray-300 px-2 py-1">{productor.datos.aPagar}</div>
                        </div>
                        <div>
                          <label className="block text-sm mb-2 text-gray-600">DÍAS HÁBILES DE PAGO</label>
                          <div className="w-full border-b border-gray-300 px-2 py-1">{productor.datos.diasHabilesPago}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sección 4: Archivos Adjuntos */}
                  <div className="bg-gray-50 rounded-lg">
                    <div className="bg-orange-500 text-white px-4 py-3 rounded-t">
                      <h3 className="text-lg font-medium">Archivos Adjuntos</h3>
                    </div>
                    <div className="p-6">
                      <div className="space-y-2">
                        {productor.archivos.identificacion && (
                          <div className="text-sm">
                            <span className="font-medium">Identificación: </span>
                            <span className="text-green-600">✓ {productor.archivos.identificacion}</span>
                          </div>
                        )}
                        {productor.archivos.constancia && (
                          <div className="text-sm">
                            <span className="font-medium">Constancia: </span>
                            <span className="text-green-600">✓ {productor.archivos.constancia}</span>
                          </div>
                        )}
                        {productor.archivos.opinion && (
                          <div className="text-sm">
                            <span className="font-medium">Opinión: </span>
                            <span className="text-green-600">✓ {productor.archivos.opinion}</span>
                          </div>
                        )}
                        {productor.archivos.actaConstitutiva && (
                          <div className="text-sm">
                            <span className="font-medium text-purple-700">Acta Constitutiva: </span>
                            <span className="text-green-600">✓ {productor.archivos.actaConstitutiva}</span>
                          </div>
                        )}
                        {productor.archivos.otro && (
                          <div className="text-sm">
                            <span className="font-medium">Otro: </span>
                            <span className="text-green-600">✓ {productor.archivos.otro}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Formulario para agregar nuevo productor */}
        {mostrandoFormulario && (
          <div className="space-y-6">
            {/* Sección 1: Información Productor */}
            <div className="bg-white rounded-lg shadow-sm">
              <div className="bg-orange-500 text-white px-4 py-3 rounded-t">
                <h3 className="text-lg font-medium">Información Productor</h3>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm mb-2 text-gray-600">Nombre</label>
                    <input
                      type="text"
                      value={nuevoProductor.nombre}
                      onChange={(e) => setNuevoProductor(prev => ({ ...prev, nombre: e.target.value }))}
                      className="w-full border border-gray-400 rounded px-3 py-2"
                      placeholder="Ingrese el nombre"
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-2 text-gray-600">Teléfono</label>
                    <input
                      type="text"
                      value={nuevoProductor.telefono}
                      onChange={(e) => setNuevoProductor(prev => ({ ...prev, telefono: e.target.value }))}
                      className="w-full border border-gray-400 rounded px-3 py-2"
                      placeholder="Ingrese el teléfono"
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-2 text-gray-600">RFC</label>
                    <input
                      type="text"
                      value={nuevoProductor.rfc}
                      onChange={(e) => setNuevoProductor(prev => ({ ...prev, rfc: e.target.value }))}
                      className="w-full border border-gray-400 rounded px-3 py-2"
                      placeholder="Ingrese el RFC"
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-2 text-gray-600">Correo electrónico</label>
                    <input
                      type="text"
                      value={nuevoProductor.correo}
                      onChange={(e) => setNuevoProductor(prev => ({ ...prev, correo: e.target.value }))}
                      className="w-full border border-gray-400 rounded px-3 py-2"
                      placeholder="Ingrese el correo"
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-2 text-gray-600">Origen</label>
                    <input
                      type="text"
                      value={nuevoProductor.origen}
                      onChange={(e) => setNuevoProductor(prev => ({ ...prev, origen: e.target.value }))}
                      className="w-full border border-gray-400 rounded px-3 py-2"
                      placeholder="Ingrese el origen"
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-2 text-gray-600">Municipio</label>
                    <input
                      type="text"
                      value={nuevoProductor.municipio}
                      onChange={(e) => setNuevoProductor(prev => ({ ...prev, municipio: e.target.value }))}
                      className="w-full border border-gray-400 rounded px-3 py-2"
                      placeholder="Ingrese el municipio"
                    />
                  </div>
                  
                  {/* Campo ATIENDE solo para personas morales */}
                  {esPersonaMoral(nuevoProductor.rfc) && (
                    <div>
                      <label className="block text-sm mb-2 text-gray-600">
                        ATIENDE <span className="text-purple-600">(Representante)</span>
                      </label>
                      <input
                        type="text"
                        value={nuevoProductor.atiende}
                        onChange={(e) => setNuevoProductor(prev => ({ ...prev, atiende: e.target.value }))}
                        className="w-full border border-gray-400 rounded px-3 py-2"
                        placeholder="Nombre del representante legal"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Sección 2: Contacto Adicional */}
            <div className="bg-white rounded-lg shadow-sm">
              <div className="bg-orange-500 text-white px-4 py-3 rounded-t">
                <h3 className="text-lg font-medium">Contacto Adicional</h3>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm mb-2 text-gray-600">Nombre</label>
                    <input
                      type="text"
                      value={nuevoProductor.contactoAdicionalNombre}
                      onChange={(e) => setNuevoProductor(prev => ({ ...prev, contactoAdicionalNombre: e.target.value }))}
                      className="w-full border border-gray-400 rounded px-3 py-2"
                      placeholder="Ingrese el nombre"
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-2 text-gray-600">Correo electrónico</label>
                    <input
                      type="text"
                      value={nuevoProductor.contactoAdicionalCorreo}
                      onChange={(e) => setNuevoProductor(prev => ({ ...prev, contactoAdicionalCorreo: e.target.value }))}
                      className="w-full border border-gray-400 rounded px-3 py-2"
                      placeholder="Ingrese el correo"
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-2 text-gray-600">Teléfono</label>
                    <input
                      type="text"
                      value={nuevoProductor.contactoAdicionalTelefono}
                      onChange={(e) => setNuevoProductor(prev => ({ ...prev, contactoAdicionalTelefono: e.target.value }))}
                      className="w-full border border-gray-400 rounded px-3 py-2"
                      placeholder="Ingrese el teléfono"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Sección 3: Preliquidación */}
            <div className="bg-white rounded-lg shadow-sm">
              <div className="bg-orange-500 text-white px-4 py-3 rounded-t">
                <h3 className="text-lg font-medium">Preliquidación</h3>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm mb-2 text-gray-600">A PAGAR</label>
                    <input
                      type="text"
                      value={nuevoProductor.aPagar}
                      onChange={(e) => setNuevoProductor(prev => ({ ...prev, aPagar: e.target.value }))}
                      className="w-full border border-gray-400 rounded px-3 py-2"
                      placeholder="$0.00"
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-2 text-gray-600">DÍAS HÁBILES DE PAGO</label>
                    <input
                      type="text"
                      value={nuevoProductor.diasHabilesPago}
                      onChange={(e) => setNuevoProductor(prev => ({ ...prev, diasHabilesPago: e.target.value }))}
                      className="w-full border border-gray-400 rounded px-3 py-2"
                      placeholder="0"
                    />
                  </div>
                </div>

                {/* Campo de FACTURA PROVEEDOR - carga solo de XML */}
                <div className="border-2 border-dashed border-gray-400 rounded-lg p-6 bg-gray-50">
                  <label className="block text-sm mb-2 font-medium text-center">FACTURA PROVEEDOR</label>
                  <p className="text-xs text-gray-600 text-center mb-3">
                    Cargue el XML de la factura para extraer automáticamente A PAGAR y DÍAS HÁBILES DE PAGO
                  </p>
                  <div className="flex items-center gap-3">
                    <label className="flex-1 bg-white border-2 border-gray-300 rounded px-4 py-3 cursor-pointer hover:bg-gray-100 transition-colors">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-700">📄 Cargar XML</span>
                        <span className="text-xs text-gray-500">Seleccionar archivo</span>
                      </div>
                      <input
                        type="file"
                        accept=".xml"
                        className="hidden"
                        onChange={handleNuevoProductorXmlUpload}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Sección 4: Archivos Adjuntos */}
            <div className="bg-white rounded-lg shadow-sm">
              <div className="bg-orange-500 text-white px-4 py-3 rounded-t">
                <h3 className="text-lg font-medium">Archivos Adjuntos</h3>
              </div>
              <div className="p-6">
                <div className="space-y-3">
                  {/* Identificación Oficial */}
                  <div className="flex items-center justify-between border-2 border-gray-300 rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex-1">
                      <span className="text-sm font-medium block mb-1">IDENTIFICACIÓN OFICIAL .PDF</span>
                      {nuevoArchivoIdentificacion && (
                        <span className="text-xs text-green-600">✓ {nuevoArchivoIdentificacion}</span>
                      )}
                    </div>
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            setNuevoArchivoIdentificacion(e.target.files[0].name);
                          }
                        }}
                      />
                      <span className="bg-purple-700 text-white px-4 py-2 rounded hover:bg-purple-800 transition-colors text-sm font-medium inline-block cursor-pointer">
                        ADJUNTAR
                      </span>
                    </label>
                  </div>

                  {/* Constancia de Situación Fiscal */}
                  <div className={`flex items-center justify-between border-2 rounded-lg p-4 hover:bg-gray-50 ${
                    nuevoErrorConstancia ? 'border-red-500 bg-red-50' : 'border-gray-300'
                  }`}>
                    <div className="flex-1">
                      <span className="text-sm font-medium block mb-1">CONSTANCIA DE SITUACIÓN FISCAL .PDF</span>
                      {nuevoArchivoConstancia && !nuevoErrorConstancia && (
                        <span className="text-xs text-green-600">✓ {nuevoArchivoConstancia}</span>
                      )}
                      {nuevoErrorConstancia && (
                        <span className="text-xs text-red-600 block mt-1">{nuevoErrorConstancia}</span>
                      )}
                    </div>
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            const nombreArchivo = e.target.files[0].name;
                            setNuevoArchivoConstancia(nombreArchivo);
                            
                            // Extraer y validar fecha del documento
                            const fechaDocumento = extraerFechaDeDocumento(nombreArchivo);
                            setNuevoFechaConstancia(fechaDocumento);
                            
                            const resultado = validarFechaDocumento(fechaDocumento);
                            if (!resultado.valido) {
                              setNuevoErrorConstancia(resultado.mensaje);
                              alert('❌ ERROR: Constancia de Situación Fiscal vencida\n\n' + resultado.mensaje + '\n\nPor favor, obtenga una constancia actualizada del SAT.');
                            } else {
                              setNuevoErrorConstancia('');
                            }
                          }
                        }}
                      />
                      <span className="bg-purple-700 text-white px-4 py-2 rounded hover:bg-purple-800 transition-colors text-sm font-medium inline-block cursor-pointer">
                        ADJUNTAR
                      </span>
                    </label>
                  </div>

                  {/* Opinión de Cumplimiento de Obligaciones Fiscales */}
                  <div className={`flex items-center justify-between border-2 rounded-lg p-4 hover:bg-gray-50 ${
                    nuevoErrorOpinion ? 'border-red-500 bg-red-50' : 'border-gray-300'
                  }`}>
                    <div className="flex-1">
                      <span className="text-sm font-medium block mb-1">OPINIÓN DE CUMPLIMIENTO DE OBLIGACIONES FISCALES .PDF</span>
                      {nuevoArchivoOpinion && !nuevoErrorOpinion && (
                        <span className="text-xs text-green-600">✓ {nuevoArchivoOpinion}</span>
                      )}
                      {nuevoErrorOpinion && (
                        <span className="text-xs text-red-600 block mt-1">{nuevoErrorOpinion}</span>
                      )}
                    </div>
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            const nombreArchivo = e.target.files[0].name;
                            setNuevoArchivoOpinion(nombreArchivo);
                            
                            // Extraer y validar fecha del documento
                            const fechaDocumento = extraerFechaDeDocumento(nombreArchivo);
                            setNuevoFechaOpinion(fechaDocumento);
                            
                            const resultado = validarFechaDocumento(fechaDocumento);
                            if (!resultado.valido) {
                              setNuevoErrorOpinion(resultado.mensaje);
                              alert('❌ ERROR: Opinión de Cumplimiento vencida\n\n' + resultado.mensaje + '\n\nPor favor, obtenga una opinión actualizada del SAT.');
                            } else {
                              setNuevoErrorOpinion('');
                            }
                          }
                        }}
                      />
                      <span className="bg-purple-700 text-white px-4 py-2 rounded hover:bg-purple-800 transition-colors text-sm font-medium inline-block cursor-pointer">
                        ADJUNTAR
                      </span>
                    </label>
                  </div>

                  {/* Acta Constitutiva - Solo para personas morales */}
                  {esPersonaMoral(nuevoProductor.rfc) && (
                    <div className="flex items-center justify-between border-2 border-purple-400 rounded-lg p-4 hover:bg-purple-50 bg-purple-25">
                      <div className="flex-1">
                        <span className="text-sm font-medium block mb-1 text-purple-700">
                          ACTA CONSTITUTIVA <span className="text-xs text-purple-600">(Persona Moral)</span>
                        </span>
                        {nuevoArchivoActaConstitutiva && (
                          <span className="text-xs text-green-600">✓ {nuevoArchivoActaConstitutiva}</span>
                        )}
                      </div>
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setNuevoArchivoActaConstitutiva(e.target.files[0].name);
                            }
                          }}
                        />
                        <span className="bg-purple-700 text-white px-4 py-2 rounded hover:bg-purple-800 transition-colors text-sm font-medium inline-block cursor-pointer">
                          ADJUNTAR
                        </span>
                      </label>
                    </div>
                  )}

                  {/* Otro */}
                  <div className="flex items-center justify-between border-2 border-gray-300 rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex-1">
                      <span className="text-sm font-medium block mb-1">OTRO</span>
                      {nuevoArchivoOtro && (
                        <span className="text-xs text-green-600">✓ {nuevoArchivoOtro}</span>
                      )}
                    </div>
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.jpg,.png"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            setNuevoArchivoOtro(e.target.files[0].name);
                          }
                        }}
                      />
                      <span className="bg-purple-700 text-white px-4 py-2 rounded hover:bg-purple-800 transition-colors text-sm font-medium inline-block cursor-pointer">
                        ADJUNTAR
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Botones de acción */}
            <div className="flex justify-center gap-4 pb-6">
              <button className="bg-gray-500 text-white px-8 py-3 rounded-lg hover:bg-gray-600 transition-colors font-medium text-lg" onClick={handleCancelarProductor}>
                Cancelar
              </button>
              <button className="bg-purple-700 text-white px-8 py-3 rounded-lg hover:bg-purple-800 transition-colors font-medium text-lg" onClick={handleGuardarProductor}>
                Guardar
              </button>
            </div>
          </div>
        )}

        {/* Botón Agregar Productor - siempre al final */}
        {!mostrandoFormulario && !productoresGuardados && (
          <div className="flex justify-center mt-8 mb-4">
            <button className="bg-purple-700 text-white px-12 py-3 rounded-lg hover:bg-purple-800 transition-colors font-medium text-lg" onClick={handleAgregarProductor}>
              Agregar Productor
            </button>
          </div>
        )}

        {/* Botón Guardar Productores - Aparece cuando hay productores agregados y no están guardados */}
        {!mostrandoFormulario && (productoresAgregados.length > 0 || datosFacturacionEditables.aPagar) && !productoresGuardados && (
          <div className="flex justify-center mt-6 mb-6">
            <button 
              className="bg-green-600 text-white px-16 py-4 rounded-lg hover:bg-green-700 transition-colors font-medium text-xl shadow-lg"
              onClick={handleGuardarProductores}
            >
              Guardar
            </button>
          </div>
        )}

        {/* Mensaje de confirmación cuando está guardado */}
        {productoresGuardados && (
          <div className="flex justify-center mt-6 mb-6">
            <div className="bg-green-50 border-2 border-green-500 rounded-lg px-8 py-4 text-center">
              <p className="text-green-800 font-medium text-lg">✅ Productores guardados correctamente</p>
              <p className="text-green-600 text-sm mt-1">Los campos están bloqueados y no se pueden editar</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}