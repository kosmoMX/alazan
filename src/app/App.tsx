import { useState, useEffect } from 'react';
import { ArrowLeft, Menu, User, Settings, Plus, Search, Filter, Eye, ChevronLeft, ChevronRight, Camera, Upload, Check, FileText, Printer, Download, FileSpreadsheet, Link, X } from 'lucide-react';
import logoImage from 'figma:asset/18625ff03985c46c3948397a37f265acf76ddfc1.png';
import alazanLogo from 'figma:asset/4d571f3c1a3db83856c354a41b6337ffefb817a9.png';
import { BoletaFlow } from '@/app/components/BoletaFlow';
import { RenegociarPrecio } from '@/app/components/RenegociarPrecio';
import { VolcadoFlow } from '@/app/components/VolcadoFlow';
import { PreliquidacionFlow } from '@/app/components/PreliquidacionFlow';
import { BasculaScreen } from '@/app/components/BasculaScreen';
import { RecepcionFacturasFlow } from '@/app/components/RecepcionFacturasFlow';
import { PagosProductoresFlow } from '@/app/components/PagosFlow';
import { PagosSedeFlow } from '@/app/components/PagosSedeFlow';
import { ConfigRecepcionGranos } from '@/app/components/ConfigRecepcionGranos';
import { GestionBD } from '@/app/components/GestionBD';
import { GestionUsuarios } from '@/app/components/GestionUsuarios';
import { GestionRoles } from '@/app/components/GestionRoles';
import { GestionPermisosPantallas } from '@/app/components/GestionPermisosPantallas';
import { ParametrosGenerales } from '@/app/components/ParametrosGenerales';
import { PrecioScreen } from '@/app/components/PrecioScreen';
import { AnalisisScreen } from '@/app/components/AnalisisScreen';
import { TablaAnalisisDesplegable } from '@/app/components/TablaAnalisisDesplegable';
import { ReglasPrecio } from '@/app/components/ReglasPrecio';
import { ModalAutorizacionPrecio } from '@/app/components/ModalAutorizacionPrecio';
import { ConfiguracionRecepcionFacturas } from '@/app/components/ConfiguracionRecepcionFacturas';
import { ConfiguracionPagos } from '@/app/components/ConfiguracionPagos';
import { Toaster } from 'sonner';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showAdminRecepcionMenu, setShowAdminRecepcionMenu] = useState(false);
  const [showPagosMenu, setShowPagosMenu] = useState(false);
  const [showBasculaForm, setShowBasculaForm] = useState(false);
  const [showConfiguracion, setShowConfiguracion] = useState(false);
  const [showAnalisisForm, setShowAnalisisForm] = useState(false);
  const [activeConfigTab, setActiveConfigTab] = useState('Parámetros Generales');
  const [currentRegistroIndex, setCurrentRegistroIndex] = useState(0);
  const [analisisSaved, setAnalisisSaved] = useState(false);
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [showPrecioDetalle, setShowPrecioDetalle] = useState(false);
  const [selectedBoleta, setSelectedBoleta] = useState<any>(null);
  const [selectedPrecio, setSelectedPrecio] = useState('');
  const [justificacion, setJustificacion] = useState('');
  const [precioTab, setPrecioTab] = useState<'autorizar' | 'renegociar'>('autorizar');
  const [boletaStep, setBoletaStep] = useState<'preliminar' | 'confirmacion' | 'final' | null>(null);
  const [precioAceptado, setPrecioAceptado] = useState<boolean | null>(null);
  const [showRenegociar, setShowRenegociar] = useState(false);
  const [registroRenegociar, setRegistroRenegociar] = useState<any>(null);
  const [showPreliquidacionFromBascula, setShowPreliquidacionFromBascula] = useState(false);
  const [selectedRegistroBascula, setSelectedRegistroBascula] = useState<any>(null);
  
  // Estado para modal de gestión BD
  const [showGestionBD, setShowGestionBD] = useState(false);
  
  // Estado para tickets enviados a Pagos
  const [ticketsPagos, setTicketsPagos] = useState<string[]>([]);
  
  // Estados para configuración de topes de pagos por sede
  const [topesPagosSede, setTopesPagosSede] = useState([
    { id: 1, sede: 'Navojoa', topeDiario: 5000000, activo: true },
    { id: 2, sede: 'Hermosillo', topeDiario: 3000000, activo: true },
    { id: 3, sede: 'Guaymas', topeDiario: 2000000, activo: true }
  ]);
  const [sedeActual] = useState('Navojoa'); // Sede desde la que está operando el usuario
  
  // Estados para modal de nuevo productor
  const [showNuevoProductorModal, setShowNuevoProductorModal] = useState(false);
  const [tipoPersona, setTipoPersona] = useState<'fisica' | 'moral'>('fisica');
  const [nuevoProductorData, setNuevoProductorData] = useState({
    nombreProductor: '',
    razonSocial: '',
    nombreAtiende: '',
    telefono: ''
  });
  
  // Estados para Reglas de Precio
  const [precioBaseUSD, setPrecioBaseUSD] = useState('1200.00');
  const [tipoCambioFIX, setTipoCambioFIX] = useState('20.50');
  const [fechaFIX, setFechaFIX] = useState('2025-01-15');
  const [calibreSeleccionado, setCalibreSeleccionado] = useState('44-46');
  const [urlTipoCambio, setUrlTipoCambio] = useState('https://api.exchangerate-api.com/v4/latest/USD');
  
  // Estado para Silos Pulmón configurables
  const [silosPulmon, setSilosPulmon] = useState([
    'Silo Pulmón TL1 - Tren de Limpia 1',
    'Silo Pulmón TL2 - Tren de Limpia 2',
    'Silo Pulmón TL3 - Tren de Limpia 3'
  ]);
  
  // Estado para rastrear boletas con silo asignado en Volcado
  const [boletasConSilo, setBoletasConSilo] = useState<Array<{
    noBoleta: string;
    siloAsignado: string;
    tipoSilo: 'normal' | 'pulmon';
    fechaAsignacion: string;
  }>>([]);
  
  // Estado para configuración de campos de Báscula con persistencia en localStorage
  const [camposBascula, setCamposBascula] = useState(() => {
    // Intentar cargar configuración guardada desde localStorage
    const savedConfig = localStorage.getItem('camposBasculaConfig');
    if (savedConfig) {
      try {
        return JSON.parse(savedConfig);
      } catch (e) {
        console.error('Error al cargar configuración de campos:', e);
      }
    }
    
    // Configuración por defecto: Grano OBLIGATORIO en orden 3, Comprador ACTIVO, HAS DESACTIVADO
    return {
      ticket: { habilitado: true, nombre: 'No. Ticket', obligatorio: true, orden: 1 },
      fechaHora: { habilitado: true, nombre: 'Fecha y Hora', obligatorio: true, orden: 2 },
      grano: { habilitado: true, nombre: 'Grano', obligatorio: true, orden: 3 }, // ✅ NUEVO CAMPO OBLIGATORIO
      productor: { habilitado: true, nombre: 'Productor', obligatorio: true, orden: 4 },
      tProductor: { habilitado: true, nombre: 'T. Productor', obligatorio: false, orden: 5 },
      atienda: { habilitado: true, nombre: 'Atiende', obligatorio: false, orden: 6 },
      celular: { habilitado: true, nombre: 'Celular', obligatorio: false, orden: 7 },
      origen: { habilitado: true, nombre: 'Origen', obligatorio: false, orden: 8 },
      chofer: { habilitado: true, nombre: 'Chofer', obligatorio: false, orden: 9 },
      placas: { habilitado: true, nombre: 'Placas', obligatorio: false, orden: 10 },
      tonAprox: { habilitado: true, nombre: 'Ton. Aprox', obligatorio: false, orden: 11 },
      has: { habilitado: false, nombre: 'HAS', obligatorio: false, orden: 12 }, // ❌ DESACTIVADO por defecto
      comprador: { habilitado: true, nombre: 'Comprador', obligatorio: false, orden: 13 }, // ✅ ACTIVADO por defecto
      observaciones: { habilitado: false, nombre: 'Observaciones', obligatorio: false, orden: 14 },
      pesoBruto: { habilitado: true, nombre: 'Peso Bruto', obligatorio: true, orden: 15 }
    };
  });
  
  // Estado para tabla de descuentos por calibre (editable)
  const [tablaCalibre, setTablaCalibre] = useState([
    { codigo: 'DC1', calibre: '44.01-46.00', descuento: 0 },
    { codigo: 'DC2', calibre: '46.01-48.00', descuento: 500 },
    { codigo: 'DC3', calibre: '48.01-50.00', descuento: 2000 },
    { codigo: 'DC4', calibre: '50.01-52.00', descuento: 3000 },
    { codigo: 'DC5', calibre: '52.01-54.00', descuento: 3500 }
  ]);

  // Estado para tabla de descuentos por precio (editable)
  const [tablaPrecio, setTablaPrecio] = useState([
    { codigo: 'DP1', descuento: 0 },
    { codigo: 'DP2', descuento: 200 },
    { codigo: 'DP3', descuento: 700 },
    { codigo: 'DP4', descuento: 150 },
    { codigo: 'DP5', descuento: 1550 }
  ]);
  
  // 🔥 Estado para catálogos maestros (Orígenes, Compradores, Productos)
  const [catalogoOrigenes, setCatalogoOrigenes] = useState(['Mocorito', 'Est. Naranjo', 'La Noría Moc', 'Puebla', 'Guamúchil', 'Salvador Alvarado']);
  const [catalogoCompradores, setCatalogoCompradores] = useState(['Abelardo', 'Edgar', 'Roberto', 'Carlos']);
  const [catalogoProductos, setCatalogoProductos] = useState(['Garbanzo', 'Frijol']);
  
  // Alias para usar en componentes
  const granosDisponibles = catalogoProductos;
  const catalogoGranos = catalogoProductos;
  const setCatalogoGranos = setCatalogoProductos;
  
  // Estado para tabla de exportación con descuentos editables
  const [tablaExportacion, setTablaExportacion] = useState([
    { nivel: 'P1', porcentaje: 80, descuento: 'DP1', precioTope: 'SÍ', vigente: 'SÍ' },
    { nivel: 'P2', porcentaje: 79, descuento: 'DP2', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P3', porcentaje: 78, descuento: 'DP2', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P4', porcentaje: 77, descuento: 'DP2', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P5', porcentaje: 76, descuento: 'DP2', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P6', porcentaje: 75, descuento: 'DP2', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P7', porcentaje: 74, descuento: 'DP3', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P8', porcentaje: 73, descuento: 'DP2', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P9', porcentaje: 72, descuento: 'DP2', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P10', porcentaje: 71, descuento: 'DP2', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P11', porcentaje: 70, descuento: 'DP4', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P12', porcentaje: 69, descuento: 'DP4', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P13', porcentaje: 68, descuento: 'DP4', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P14', porcentaje: 67, descuento: 'DP4', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P15', porcentaje: 66, descuento: 'DP4', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P16', porcentaje: 65, descuento: 'DP4', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P17', porcentaje: 64, descuento: 'DP4', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P18', porcentaje: 63, descuento: 'DP4', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P19', porcentaje: 62, descuento: 'DP4', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P20', porcentaje: 61, descuento: 'DP4', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P21', porcentaje: 60, descuento: 'DP4', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P22', porcentaje: 59, descuento: 'DP5', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P23', porcentaje: 58, descuento: 'DP1', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P24', porcentaje: 57, descuento: 'DP1', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P25', porcentaje: 56, descuento: 'DP1', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P26', porcentaje: 55, descuento: 'DP1', precioTope: 'NO', vigente: 'SÍ' },
    { nivel: 'P27', porcentaje: '<54', descuento: 'DP1', precioTope: 'NO', vigente: 'SÍ' }
  ]);
  
  // Obtener descuento según calibre desde la tabla editable
  const obtenerDescuentoPorCalibre = (calibre: string) => {
    const item = tablaCalibre.find(c => c.calibre === calibre);
    return item ? item.descuento.toLocaleString('en-US', { minimumFractionDigits: 2 }) : '0.00';
  };
  
  // 🔥 Estado para generar números de boleta preliminar automáticos
  const [nextBoletaNumber, setNextBoletaNumber] = useState(1000); // Comienza desde 1000
  
  // ⏱️ Configuración de autorización automática
  const [tiempoAutorizacionAutomatica, setTiempoAutorizacionAutomatica] = useState(4); // Minutos (default: 4)
  const [tickTiempo, setTickTiempo] = useState(0); // Para actualizar contadores cada segundo
  
  const [boletaData, setBoletaData] = useState({
    folio: '',
    productor: '',
    telefono: '',
    comprador: '',
    origen: '',
    fechaHora: '',
    tProductor: '',
    descuento: '',
    humedad: '',
    producto: '',
    precio: '',
    denominacion: '',
    cosecha: '',
    totalGranos: '',
    exportacion: '',
    calidadB2: ''
  });
  const [rolesPermisos, setRolesPermisos] = useState([
    { id: 1, puesto: 'Gerente', rol: 'Admin', menus: ['Báscula Recepción', 'Recepción de Granos', 'Facturación', 'Pagos', 'Producción', 'Bodega', 'Instrucciones de Embarque', 'Bitácoras', 'Consultas'] },
    { id: 2, puesto: 'Supervisor', rol: 'Supervisor', menus: ['Báscula Recepción', 'Recepción de Granos', 'Producción', 'Bodega', 'Bitácoras'] },
    { id: 3, puesto: 'Operador', rol: 'Operativo', menus: ['Báscula Recepción', 'Recepción de Granos', 'Producción'] },
  ]);
  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  });
  const [activeMenu, setActiveMenu] = useState('Inicio');
  const [formData, setFormData] = useState({
    ticket: '',
    productor: '',
    tProductor: '',
    atienda: '',
    fechaHora: '',
    celular: '',
    origen: '',
    chofer: '',
    placas: '',
    tonAprox: '',
    Has: '',
    pesoBruto: '',
    comprador: '',
    observaciones: ''
  });

  // Estado para errores de validación
  const [formErrors, setFormErrors] = useState({
    celular: ''
  });

  // Estados para control de báscula
  const [basculaConectada, setBasculaConectada] = useState(true);
  const [modoManual, setModoManual] = useState(false);

  const [analisisData, setAnalisisData] = useState({
    ticket: '',
    productor: '',
    impurezas: '',
    r1: '',
    r2: '',
    cafesLisos: '',
    manchados: '',
    quebMxcMitdCam: '',
    helados: '',
    alimonados: '',
    revolcados: '',
    sumaR2: '',
    totalDanos: '',
    exportacion: '',
    calibre: '',
    humedad: ''
  });

  // Registros de báscula - Array vacío al inicio
  const [registrosBascula, setRegistrosBascula] = useState([]);

  // Lista de productores (personas físicas y morales) - BD simulada
  const [listaProductores, setListaProductores] = useState([
    { nombre: 'Ángel Adolfo Castro Acosta', tipo: 'fisica', telefono: '667-123-4567' },
    { nombre: 'Juan Andrez Luque Zavala', tipo: 'fisica', telefono: '667-234-5678' },
    { nombre: 'Pepe Chuy Soto Avilez', tipo: 'fisica', telefono: '667-345-6789' },
    { nombre: 'Agricola San Jose', tipo: 'moral', telefono: '667-456-7890', atiende: 'Roberto López' },
    { nombre: 'María García López', tipo: 'fisica', telefono: '667-567-8901' },
    { nombre: 'Carlos Martínez Ruiz', tipo: 'fisica', telefono: '667-678-9012' },
    { nombre: 'Agroindustrias del Norte SA de CV', tipo: 'moral', telefono: '667-789-0123', atiende: 'Ana Martínez' },
    { nombre: 'Productores Unidos de Sinaloa', tipo: 'moral', telefono: '667-890-1234', atiende: 'Jorge Ramírez' },
  ]);

  // Calcular automáticamente Suma R2
  useEffect(() => {
    const r2 = parseFloat(analisisData.r2) || 0;
    const cafesLisos = parseFloat(analisisData.cafesLisos) || 0;
    const manchados = parseFloat(analisisData.manchados) || 0;
    const quebMxcMitdCam = parseFloat(analisisData.quebMxcMitdCam) || 0;
    const helados = parseFloat(analisisData.helados) || 0;
    const alimonados = parseFloat(analisisData.alimonados) || 0;
    const revolcados = parseFloat(analisisData.revolcados) || 0;

    const suma = r2 + cafesLisos + manchados + quebMxcMitdCam + helados + alimonados + revolcados;
    
    if (suma > 0) {
      setAnalisisData(prev => ({
        ...prev,
        sumaR2: suma.toFixed(2)
      }));
    }
  }, [analisisData.r2, analisisData.cafesLisos, analisisData.manchados, analisisData.quebMxcMitdCam, analisisData.helados, analisisData.alimonados, analisisData.revolcados]);

  // Calcular automáticamente Total de Daños
  useEffect(() => {
    const impurezas = parseFloat(analisisData.impurezas) || 0;
    const r1 = parseFloat(analisisData.r1) || 0;
    const sumaR2 = parseFloat(analisisData.sumaR2) || 0;

    const totalDanos = impurezas + r1 + sumaR2;
    
    if (totalDanos > 0) {
      setAnalisisData(prev => ({
        ...prev,
        totalDanos: totalDanos.toFixed(2)
      }));
    }
  }, [analisisData.impurezas, analisisData.r1, analisisData.sumaR2]);

  // Calcular automáticamente Exportación
  useEffect(() => {
    const totalDanos = parseFloat(analisisData.totalDanos) || 0;
    
    if (totalDanos > 0) {
      const exportacion = 100 - totalDanos;
      setAnalisisData(prev => ({
        ...prev,
        exportacion: exportacion.toFixed(2)
      }));
    }
  }, [analisisData.totalDanos]);

  // Cargar datos del registro de Báscula al abrir Análisis o cambiar de registro
  useEffect(() => {
    if (activeMenu === 'Análisis' && registrosBascula.length > 0) {
      const registro = registrosBascula[currentRegistroIndex];
      setAnalisisData({
        ticket: registro?.ticket || '',
        productor: registro?.productor || '',
        impurezas: '',
        r1: '',
        r2: '',
        cafesLisos: '',
        manchados: '',
        quebMxcMitdCam: '',
        helados: '',
        alimonados: '',
        revolcados: '',
        sumaR2: '',
        totalDanos: '',
        exportacion: '',
        calibre: '',
        humedad: ''
      });
    }
  }, [activeMenu, currentRegistroIndex, registrosBascula]);

  // Reiniciar índice al abrir Análisis
  useEffect(() => {
    if (activeMenu === 'Análisis') {
      setCurrentRegistroIndex(0);
      setAnalisisSaved(false);
      setUploadedPhotos([]);
    }
  }, [activeMenu]);

  // Guardar configuración de campos de Báscula en localStorage cuando cambie
  useEffect(() => {
    localStorage.setItem('camposBasculaConfig', JSON.stringify(camposBascula));
    console.log('✅ Configuración de campos guardada:', camposBascula);
  }, [camposBascula]);

  // Auto-expandir submenú de Recepción de Granos si el activeMenu es un subitem
  useEffect(() => {
    if (adminRecepcionSubItems.includes(activeMenu)) {
      setShowAdminRecepcionMenu(true);
    }
    if (pagosSubItems.includes(activeMenu)) {
      setShowPagosMenu(true);
    }
  }, [activeMenu]);

  // Registros de muestra para análisis
  const registrosAnalisis = [
    { id: 1, ticket: 'TK-001', productor: 'Juan Pérez', placas: 'ABC-123', fechaHora: '2024-12-19 08:30', analizado: false },
    { id: 2, ticket: 'TK-002', productor: 'María García', placas: 'XYZ-456', fechaHora: '2024-12-19 09:15', analizado: false },
    { id: 3, ticket: 'TK-003', productor: 'Carlos López', placas: 'DEF-789', fechaHora: '2024-12-19 10:00', analizado: false },
    { id: 4, ticket: 'TK-004', productor: 'Ana Martínez', placas: 'GHI-012', fechaHora: '2024-12-19 10:45', analizado: false },
  ];

  // Generar número de ticket y fecha/hora automáticamente cuando se abre el formulario
  useEffect(() => {
    if (showBasculaForm) {
      // Encontrar el último número de ticket de los registros existentes
      const ticketNumbers = registrosBascula.map(r => parseInt(r.ticket));
      const maxTicket = Math.max(...ticketNumbers, 999); // 999 como mínimo para que el siguiente sea 1000
      const nextTicket = (maxTicket + 1).toString();
      
      // Generar fecha y hora actual
      const now = new Date();
      const dia = String(now.getDate()).padStart(2, '0');
      const mes = String(now.getMonth() + 1).padStart(2, '0');
      const anio = now.getFullYear();
      const horas = String(now.getHours()).padStart(2, '0');
      const minutos = String(now.getMinutes()).padStart(2, '0');
      const fechaHoraActual = `${dia}/${mes}/${anio} ${horas}:${minutos}`;
      
      // Resetear formulario completo con nuevo ticket y fecha
      setFormData({
        ticket: nextTicket,
        productor: '',
        tProductor: '',
        atienda: '',
        fechaHora: fechaHoraActual,
        celular: '',
        origen: '',
        chofer: '',
        placas: '',
        tonAprox: '',
        Has: '',
        pesoBruto: '',
        comprador: '',
        observaciones: ''
      });
      
      // Limpiar errores
      setFormErrors({
        celular: ''
      });
    }
  }, [showBasculaForm, registrosBascula]);

  // Datos de boletas para autorización de precios - Array vacío al inicio
  const [boletasPrecios, setBoletasPrecios] = useState([]);

  // ⏱️ useEffect para autorización automática de boletas de análisis
  useEffect(() => {
    const interval = setInterval(() => {
      const ahora = new Date().getTime();
      const tiempoLimiteMs = tiempoAutorizacionAutomatica * 60 * 1000;

      setBoletasPrecios(prevBoletas => 
        prevBoletas.map(boleta => {
          // Solo autoautorizar si:
          // 1. Viene de análisis (NO de renegociación)
          // 2. Está en estatus "Pendiente por Autorizar"
          // 3. Ha pasado el tiempo configurado
          if (
            boleta.origenBoleta === 'analisis' && 
            boleta.estatus === 'Pendiente por Autorizar' &&
            boleta.fechaCreacion &&
            (ahora - boleta.fechaCreacion) >= tiempoLimiteMs
          ) {
            console.log(`✅ Boleta ${boleta.noBoleta} autorizada automáticamente después de ${tiempoAutorizacionAutomatica} minutos`);
            return { ...boleta, estatus: 'Autorizado CC' };
          }
          return boleta;
        })
      );
    }, 30000); // Revisar cada 30 segundos

    return () => clearInterval(interval);
  }, [tiempoAutorizacionAutomatica]);

  // ⏱️ useEffect para actualizar contadores cada segundo en pantalla de Precio
  useEffect(() => {
    if (activeMenu === 'Precio') {
      const interval = setInterval(() => {
        setTickTiempo(prev => prev + 1);
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [activeMenu]);

  const menuItems = [
    'Inicio',
    'Recepción de Granos',
    'Recepción de Facturas',
    'Pagos',
    'Producción',
    'Bodega',
    'Instrucciones de Embarque',
    'Bitácoras',
    'Consultas'
  ];

  const adminRecepcionSubItems = [
    'Báscula',
    'Análisis',
    'Precio',
    'Boleta',
    'Volcado',
    'Pre-liquidación'
  ];

  const pagosSubItems = [
    'Productores',
    'Sede'
  ];

  const configTabs = [
    'Parámetros Generales',
    'Reglas de Precio',
    'Recepción de Granos',
    'Recepción de Facturas',
    'Pagos',
    'Bitácoras',
    'Consultas'
  ];

  const handleInputChange = (field: string, value: string) => {
    // Validación especial para el campo celular
    if (field === 'celular') {
      // Solo permitir números
      const soloNumeros = value.replace(/\D/g, '');
      
      // Limitar a 10 dígitos
      const celularLimitado = soloNumeros.slice(0, 10);
      
      setFormData(prev => ({ ...prev, [field]: celularLimitado }));
      
      // Validar longitud
      if (celularLimitado.length > 0 && celularLimitado.length !== 10) {
        setFormErrors(prev => ({ ...prev, celular: 'El celular debe tener exactamente 10 dígitos' }));
      } else {
        setFormErrors(prev => ({ ...prev, celular: '' }));
      }
    } else if (field === 'productor') {
      // Cuando se selecciona un productor, autocompletar el celular
      const productorSeleccionado = listaProductores.find(p => p.nombre === value);
      if (productorSeleccionado && productorSeleccionado.telefono) {
        setFormData(prev => ({ 
          ...prev, 
          [field]: value,
          celular: productorSeleccionado.telefono 
        }));
        // Limpiar error de celular si existe
        setFormErrors(prev => ({ ...prev, celular: '' }));
      } else {
        setFormData(prev => ({ ...prev, [field]: value }));
      }
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  // ⏱️ Función para calcular tiempo restante para autorización automática
  const calcularTiempoRestante = (boleta: any) => {
    // Solo mostrar para boletas de análisis que están pendientes
    if (boleta.origenBoleta !== 'analisis' || boleta.estatus !== 'Pendiente por Autorizar' || !boleta.fechaCreacion) {
      return null;
    }

    const ahora = new Date().getTime();
    const tiempoTranscurridoMs = ahora - boleta.fechaCreacion;
    const tiempoLimiteMs = tiempoAutorizacionAutomatica * 60 * 1000;
    const tiempoRestanteMs = tiempoLimiteMs - tiempoTranscurridoMs;

    if (tiempoRestanteMs <= 0) {
      return 'Autorizando...';
    }

    const minutosRestantes = Math.floor(tiempoRestanteMs / 60000);
    const segundosRestantes = Math.floor((tiempoRestanteMs % 60000) / 1000);
    
    return `${minutosRestantes}:${segundosRestantes.toString().padStart(2, '0')}`;
  };

  // Función para verificar si el productor es persona moral
  const esPersonaMoral = (nombreProductor: string) => {
    const productor = listaProductores.find(p => p.nombre === nombreProductor);
    return productor?.tipo === 'moral';
  };

  // Funciones para control de báscula
  const leerPesoBascula = () => {
    // Simular lectura de báscula
    // En producción, esto se conectaría a la báscula real
    const intentarLectura = Math.random() > 0.1; // 90% de éxito
    
    if (intentarLectura) {
      // Simular peso aleatorio entre 10000 y 30000 kg
      const pesoSimulado = (Math.random() * 20000 + 10000).toFixed(2);
      setFormData(prev => ({ ...prev, pesoBruto: pesoSimulado }));
      console.log('Peso leído de báscula:', pesoSimulado, 'kg');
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

  // Funciones para modal de nuevo productor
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
    setNuevoProductorData({
      nombreProductor: '',
      razonSocial: '',
      nombreAtiende: '',
      telefono: ''
    });
  };

  const guardarNuevoProductor = () => {
    // Validar campos requeridos
    if (tipoPersona === 'fisica') {
      if (!nuevoProductorData.nombreProductor || !nuevoProductorData.telefono) {
        alert('Por favor complete todos los campos requeridos');
        return;
      }
      // Agregar persona física a la lista
      setListaProductores(prev => [...prev, {
        nombre: nuevoProductorData.nombreProductor,
        tipo: 'fisica',
        telefono: nuevoProductorData.telefono
      }]);
      // Seleccionar automáticamente el nuevo productor y su celular
      setFormData(prev => ({ 
        ...prev, 
        productor: nuevoProductorData.nombreProductor,
        celular: nuevoProductorData.telefono
      }));
    } else {
      if (!nuevoProductorData.razonSocial || !nuevoProductorData.nombreAtiende || !nuevoProductorData.telefono) {
        alert('Por favor complete todos los campos requeridos');
        return;
      }
      // Agregar persona moral a la lista
      setListaProductores(prev => [...prev, {
        nombre: nuevoProductorData.razonSocial,
        tipo: 'moral',
        telefono: nuevoProductorData.telefono,
        atiende: nuevoProductorData.nombreAtiende
      }]);
      // Seleccionar automáticamente el nuevo productor y su celular
      setFormData(prev => ({ 
        ...prev, 
        productor: nuevoProductorData.razonSocial,
        atienda: nuevoProductorData.nombreAtiende,
        celular: nuevoProductorData.telefono
      }));
    }
    cerrarModalNuevoProductor();
  };

  // Función para actualizar descuento por nivel
  const actualizarDescuentoNivel = (index: number, nuevoDescuento: string) => {
    const descuentoNumerico = parseFloat(nuevoDescuento.replace(/,/g, ''));
    if (!isNaN(descuentoNumerico) && descuentoNumerico >= 0) {
      setTablaExportacion(prev => {
        const nuevaTabla = [...prev];
        nuevaTabla[index] = { ...nuevaTabla[index], descuento: descuentoNumerico };
        return nuevaTabla;
      });
    }
  };

  // Función para actualizar descuento por calibre
  const actualizarDescuentoCalibre = (index: number, nuevoDescuento: string) => {
    const descuentoNumerico = parseFloat(nuevoDescuento.replace(/,/g, ''));
    if (!isNaN(descuentoNumerico) && descuentoNumerico >= 0) {
      setTablaCalibre(prev => {
        const nuevaTabla = [...prev];
        nuevaTabla[index] = { ...nuevaTabla[index], descuento: descuentoNumerico };
        return nuevaTabla;
      });
    }
  };

  // Función para calcular precio base en MXN (se usa en P1)
  const calcularPrecioBaseMXN = () => {
    const usd = parseFloat(precioBaseUSD.replace(/,/g, ''));
    const tc = parseFloat(tipoCambioFIX.replace(/,/g, ''));
    
    if (!isNaN(usd) && !isNaN(tc) && usd > 0 && tc > 0) {
      return (usd * tc).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    return '0.00';
  };
  
  // Obtener precio calculado como número para P1
  const getPrecioBaseNumerico = () => {
    const usd = parseFloat(precioBaseUSD.replace(/,/g, ''));
    const tc = parseFloat(tipoCambioFIX.replace(/,/g, ''));
    
    if (!isNaN(usd) && !isNaN(tc) && usd > 0 && tc > 0) {
      return usd * tc;
    }
    return 0;
  };

  // 🆕 Función para calcular precio automático basado en análisis (ACUMULATIVO)
  const calcularPrecioAutomatico = (exportacion: number, calibre: string) => {
    const precioBase = getPrecioBaseNumerico(); // USD × TC
    const descuentoCalibre = parseFloat(obtenerDescuentoPorCalibre(calibre).replace(/,/g, '')) || 0;
    
    // Buscar el nivel de precio según % de exportación
    let nivelPrecioEncontrado = tablaExportacion[0]; // Por defecto el primero
    let indicePrecio = 0;
    for (let i = 0; i < tablaExportacion.length; i++) {
      if (exportacion >= tablaExportacion[i].porcentaje) {
        nivelPrecioEncontrado = tablaExportacion[i];
        indicePrecio = i;
        break;
      }
    }
    
    // Calcular precio acumulativo: P1 = Base - Calibre - DP1, P2 = P1 - DP2, P3 = P2 - DP3, etc.
    let precioTonelada = precioBase - descuentoCalibre;
    
    // Aplicar descuentos acumulativos desde P1 hasta el nivel encontrado
    for (let i = 0; i <= indicePrecio; i++) {
      const codigoDescuento = tablaExportacion[i].descuento;
      const descuentoNivel = tablaPrecio.find(dp => dp.codigo === codigoDescuento)?.descuento || 0;
      precioTonelada -= descuentoNivel;
    }
    
    const precioKilo = precioTonelada / 1000;
    
    return {
      precioSugerido: precioKilo.toFixed(2),
      precioSugeridoCodigo: nivelPrecioEncontrado.nivel,
      descuento: 0 // Este campo ya no representa el total de descuentos acumulados
    };
  };

  // Función para calcular precios dinámicamente desde la configuración (ACUMULATIVO)
  const calcularPreciosDisponibles = (calibreBoleta: string = '44-46') => {
    const precioBase = getPrecioBaseNumerico(); // USD × TC
    const descuentoCalibre = parseFloat(obtenerDescuentoPorCalibre(calibreBoleta).replace(/,/g, '')) || 0;
    
    // Calcular precio P1 base
    let precioAcumulado = precioBase - descuentoCalibre;
    
    // Generar precios acumulativos para todos los niveles
    const preciosCalculados = tablaExportacion.map((fila, index) => {
      // Obtener el descuento numérico desde tablaPrecio usando el código del nivel
      const descuentoNivel = tablaPrecio.find(dp => dp.codigo === fila.descuento)?.descuento || 0;
      
      // Aplicar descuento acumulativo
      precioAcumulado -= descuentoNivel;
      const precioKilo = precioAcumulado / 1000; // Convertir de $/Ton a $/Kg
      
      return {
        codigo: fila.nivel,
        valor: precioKilo
      };
    });
    
    return preciosCalculados;
  };

  // Calcular precios disponibles (usará el calibre de la boleta seleccionada si existe)
  const preciosDisponibles = calcularPreciosDisponibles(selectedBoleta?.calibre || calibreSeleccionado);

  const handleSubmit = () => {
    // Validar que el celular tenga exactamente 10 dígitos si se ingresó
    if (formData.celular && formData.celular.length !== 10) {
      setFormErrors(prev => ({ ...prev, celular: 'El celular debe tener exactamente 10 dígitos' }));
      return; // No permitir guardar si hay error
    }
    
    console.log('Guardando registro:', formData);
    
    // Crear nuevo registro
    const nuevoRegistro = {
      id: registrosBascula.length + 1,
      ticket: formData.ticket,
      boleta: '-', // Se asignará después en la pantalla de Boleta
      fecha: formData.fechaHora.split(' ')[0] || '', // Extraer solo la fecha
      origen: formData.origen,
      productor: formData.productor,
      tProductor: formData.tProductor,
      comprador: formData.comprador || '-', // Guardar comprador o asignar después
      pesoNeto: '-', // Se capturará en Pre-liquidación
      pesoBruto: formData.pesoBruto,
      telefono: formData.celular,
      chofer: formData.chofer,
      placas: formData.placas,
      tonAprox: formData.tonAprox,
      Has: formData.Has,
      atienda: formData.atienda || '',
      observaciones: formData.observaciones || ''
    };
    
    // Agregar registro al array
    setRegistrosBascula(prev => [...prev, nuevoRegistro]);
    
    console.log('Registro guardado exitosamente:', nuevoRegistro);
    alert(`✅ Registro guardado exitosamente\n\nTicket: ${formData.ticket}\nProductor: ${formData.productor}`);
    
    // Resetear el formulario después de guardar
    setFormData({
      ticket: '',
      productor: '',
      tProductor: '',
      atienda: '',
      fechaHora: '',
      celular: '',
      origen: '',
      chofer: '',
      placas: '',
      tonAprox: '',
      Has: '',
      pesoBruto: '',
      comprador: '',
      observaciones: ''
    });
    
    // Resetear errores
    setFormErrors({
      celular: ''
    });
    
    // Resetear estados de báscula
    setBasculaConectada(true);
    setModoManual(false);
    
    // Volver al historial
    setShowBasculaForm(false);
  };

  // Función para actualizar el peso neto en la tabla de báscula
  const handleUpdatePesoNeto = async (ticket: string, pesoNeto: string) => {
    try {
      // Actualizar el registro en el estado local
      setRegistrosBascula(prev => 
        prev.map(registro => 
          registro.ticket === ticket 
            ? { ...registro, pesoNeto } 
            : registro
        )
      );
      
      console.log(`✅ Peso neto actualizado para ticket ${ticket}: ${pesoNeto} kg`);
      
      // Aquí se haría la llamada al backend si fuera necesario
      // await fetch('...', { method: 'PATCH', body: JSON.stringify({ ticket, pesoNeto }) });
      
    } catch (error) {
      console.error('Error al actualizar peso neto:', error);
      throw error;
    }
  };

  // Función para actualizar el RFC en las boletas
  const handleUpdateRfc = (tickets: string[], nuevoRfc: string) => {
    try {
      // Actualizar el RFC en las boletas de precios
      setBoletasPrecios(prev => 
        prev.map(boleta => 
          tickets.includes(boleta.ticket) 
            ? { ...boleta, rfc: nuevoRfc } 
            : boleta
        )
      );
      
      console.log(`✅ RFC actualizado para tickets ${tickets.join(', ')}: ${nuevoRfc}`);
      
      // Aquí se haría la llamada al backend si fuera necesario
      // await fetch('...', { method: 'PATCH', body: JSON.stringify({ tickets, rfc: nuevoRfc }) });
      
    } catch (error) {
      console.error('Error al actualizar RFC:', error);
      throw error;
    }
  };

  // Función para actualizar el status de documentos en las boletas
  const handleUpdateDocumentosStatus = (tickets: string[], tieneDocumentos: boolean, tieneFacturaXML: boolean) => {
    try {
      // Actualizar el status de documentos en las boletas de precios
      setBoletasPrecios(prev => 
        prev.map(boleta => 
          tickets.includes(boleta.ticket) 
            ? { ...boleta, tieneDocumentos, tieneFacturaXML } 
            : boleta
        )
      );
      
      console.log(`✅ Status de documentos actualizado para tickets ${tickets.join(', ')}:`, { tieneDocumentos, tieneFacturaXML });
      
      // Aquí se haría la llamada al backend si fuera necesario
      // await fetch('...', { method: 'PATCH', body: JSON.stringify({ tickets, tieneDocumentos, tieneFacturaXML }) });
      
    } catch (error) {
      console.error('Error al actualizar status de documentos:', error);
      throw error;
    }
  };

  // Función para actualizar status de documentos desde Recepción de Facturas
  const actualizarStatusDocumentos = (noBoleta: string, statusActualizado: any) => {
    setBoletasPrecios(prev => 
      prev.map(boleta => 
        boleta.noBoleta === noBoleta 
          ? { ...boleta, ...statusActualizado } 
          : boleta
      )
    );
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Aquí iría la lógica de autenticación
    console.log('Login:', loginData);
    setIsLoggedIn(true);
  };

  const handleLoginInputChange = (field: string, value: string) => {
    setLoginData(prev => ({ ...prev, [field]: value }));
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setShowUserMenu(false);
    setLoginData({ email: '', password: '' });
  };

  // Pantalla de Login
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gray-100 flex flex-col">
        {/* Header */}
        <header className="bg-orange-500 h-14 flex items-center justify-between px-4 shadow-md">
          <div className="flex items-center gap-4">
            <div className="px-4 py-1 flex items-center gap-2">
              <img src={alazanLogo} alt="Alazán" className="h-8" />
            </div>
          </div>
        </header>

        {/* Login Form */}
        <div className="flex-1 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
            <div className="mb-8 flex justify-center">
              <img src={alazanLogo} alt="Alazán" className="h-20" />
            </div>
            <h1 className="text-gray-700 text-2xl mb-6 text-center">Iniciar Sesión</h1>
            <form onSubmit={handleLogin}>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Correo Electrónico</label>
                <input
                  type="email"
                  value={loginData.email}
                  onChange={(e) => handleLoginInputChange('email', e.target.value)}
                  className="w-full border border-gray-400 rounded px-4 py-2 focus:outline-none focus:border-orange-500"
                  placeholder="correo@ejemplo.com"
                  required
                />
              </div>
              <div className="mb-6">
                <label className="block text-gray-700 mb-2">Contraseña</label>
                <input
                  type="password"
                  value={loginData.password}
                  onChange={(e) => handleLoginInputChange('password', e.target.value)}
                  className="w-full border border-gray-400 rounded px-4 py-2 focus:outline-none focus:border-orange-500"
                  placeholder="********"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full bg-orange-500 text-white py-2.5 rounded hover:bg-orange-600 transition-colors"
              >
                Ingresar
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="bg-orange-500 h-14 flex items-center justify-between px-4 shadow-md relative">
        <div className="flex items-center gap-4">
          <button className="text-white">
            <Menu size={24} />
          </button>
          <div className="px-4 py-1 flex items-center gap-2">
            <img src={alazanLogo} alt="Alazán" className="h-8" />
          </div>
        </div>
        <div className="flex items-center gap-4 relative">
          <button
            className="text-white hover:bg-orange-600 p-2 rounded-full transition-colors"
            onClick={() => setShowUserMenu(!showUserMenu)}
          >
            <User size={24} />
          </button>
          <button 
            className="text-white hover:bg-orange-600 p-2 rounded-full transition-colors"
            onClick={() => setShowConfiguracion(true)}
          >
            <Settings size={24} />
          </button>
          
          {/* Botón BD para gestión de base de datos */}
          <button
            className="text-white hover:bg-orange-600 px-3 py-1 rounded text-sm font-semibold transition-colors"
            onClick={() => setShowGestionBD(true)}
            title="Gestión de Base de Datos"
          >
            🗄️ BD
          </button>
          
          {/* Menú de Usuario */}
          {showUserMenu && (
            <div className="absolute top-12 right-0 bg-white shadow-lg rounded-lg border border-gray-200 w-64 z-50">
              <div className="p-4 border-b border-gray-200">
                <p className="text-gray-600 text-sm">Correo</p>
                <p className="text-gray-800">{loginData.email}</p>
              </div>
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-3 text-red-600 hover:bg-gray-100 transition-colors"
              >
                Cerrar Sesión
              </button>
            </div>
          )}
        </div>
      </header>

      {showConfiguracion ? (
        // Pantalla de Configuración del Sistema
        <div className="flex-1 flex flex-col p-6">
          {/* Header de Configuración */}
          <div className="mb-6 flex items-center gap-3">
            <button 
              className="text-gray-600 hover:text-gray-800"
              onClick={() => setShowConfiguracion(false)}
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-gray-700 text-2xl">Configuración del Sistema</h1>
          </div>

          {/* Pestañas de Navegación */}
          <div className="mb-6 flex gap-2 border-b border-gray-300 overflow-x-auto">
            {configTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveConfigTab(tab)}
                className={`px-6 py-3 transition-colors whitespace-nowrap ${
                  activeConfigTab === tab
                    ? 'border-b-2 border-orange-500 text-orange-500 font-semibold'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Contenido de la Pestaña Activa */}
          <div className="flex-1 bg-white rounded-lg border-2 border-gray-300 p-6 overflow-y-auto">
            {activeConfigTab === 'Parámetros Generales' && (
              <ParametrosGenerales />
            )}

            {activeConfigTab === 'Reglas de Precio' && (
              <ReglasPrecio
                precioBaseUSD={precioBaseUSD}
                setPrecioBaseUSD={setPrecioBaseUSD}
                tipoCambioFIX={tipoCambioFIX}
                setTipoCambioFIX={setTipoCambioFIX}
                fechaFIX={fechaFIX}
                setFechaFIX={setFechaFIX}
                urlTipoCambio={urlTipoCambio}
                setUrlTipoCambio={setUrlTipoCambio}
                tablaCalibre={tablaCalibre}
                setTablaCalibre={setTablaCalibre}
                tablaPrecio={tablaPrecio}
                setTablaPrecio={setTablaPrecio}
                tablaExportacion={tablaExportacion}
                setTablaExportacion={setTablaExportacion}
              />
            )}

            {activeConfigTab === 'Recepción de Granos' && (
              <ConfigRecepcionGranos
                catalogoOrigenes={catalogoOrigenes}
                setCatalogoOrigenes={setCatalogoOrigenes}
                catalogoCompradores={catalogoCompradores}
                setCatalogoCompradores={setCatalogoCompradores}
                catalogoGranos={catalogoGranos}
                setCatalogoGranos={setCatalogoGranos}
                camposBascula={camposBascula}
                setCamposBascula={setCamposBascula}
              />
            )}

            {activeConfigTab === 'Recepción de Facturas' && (
              <ConfiguracionRecepcionFacturas />
            )}

            {activeConfigTab === 'Pagos' && (
              <ConfiguracionPagos />
            )}

            {activeConfigTab === 'Bitácoras' && (
              <div>
                <h2 className="text-xl mb-4 flex items-center gap-2">
                  <span>📝</span>
                  <span>Configuración de Bitácoras</span>
                </h2>
                <p className="text-gray-600 mb-4">Define qué eventos se registran, nivel de detalle y retención de información.</p>
                <div className="bg-yellow-50 border border-yellow-200 rounded p-4">
                  <p className="text-sm text-yellow-700">⚠️ Contenido pendiente de implementar</p>
                </div>
              </div>
            )}

            {activeConfigTab === 'Consultas' && (
              <div>
                <h2 className="text-xl mb-4 flex items-center gap-2">
                  <span>🔎</span>
                  <span>Configuración de Consultas</span>
                </h2>
                <p className="text-gray-600 mb-4">Define módulos consultables, tipos de reportes y opciones de exportación.</p>
                <div className="bg-yellow-50 border border-yellow-200 rounded p-4">
                  <p className="text-sm text-yellow-700">⚠️ Contenido pendiente de implementar</p>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        // Pantalla principal con sidebar
        <div className="flex flex-1">
          {/* Sidebar */}
          <aside className="w-44 bg-[#1e1548] text-white">
            <nav>
              {menuItems.map((item) => (
                <div key={item}>
                  <button
                    onClick={() => {
                      if (item === 'Recepción de Granos') {
                        setShowAdminRecepcionMenu(!showAdminRecepcionMenu);
                        setShowPagosMenu(false);
                      } else if (item === 'Pagos') {
                        setShowPagosMenu(!showPagosMenu);
                        setShowAdminRecepcionMenu(false);
                      } else {
                        setActiveMenu(item);
                        setShowAdminRecepcionMenu(false);
                        setShowPagosMenu(false);
                      }
                    }}
                    className={`w-full text-left px-4 py-3 transition-colors border-b border-[#2a1f5f] ${
                      activeMenu === item || 
                      (item === 'Recepción de Granos' && adminRecepcionSubItems.includes(activeMenu)) ||
                      (item === 'Pagos' && pagosSubItems.includes(activeMenu))
                        ? 'bg-white text-[#1e1548]' 
                        : 'hover:bg-[#3d2e7a]'
                    }`}
                  >
                    {item}
                  </button>
                  
                  {/* Submenú de Recepción de Granos */}
                  {item === 'Recepción de Granos' && showAdminRecepcionMenu && (
                    <div className="bg-[#2a1f5f]">
                      {adminRecepcionSubItems.map((subItem) => (
                        <button
                          key={subItem}
                          onClick={() => {
                            setActiveMenu(subItem);
                            // Resetear estados cuando se cambia de submenú
                            if (subItem === 'Báscula') {
                              setShowBasculaForm(false);
                              setShowPreliquidacionFromBascula(false);
                              setSelectedRegistroBascula(null);
                            }
                          }}
                          className={`w-full text-left px-8 py-2.5 transition-colors border-b border-[#3d2e7a] text-sm ${
                            activeMenu === subItem
                              ? 'bg-white text-[#1e1548]'
                              : 'hover:bg-[#3d2e7a]'
                          }`}
                        >
                          {subItem}
                        </button>
                      ))}
                    </div>
                  )}
                  
                  {/* Submenú de Pagos */}
                  {item === 'Pagos' && showPagosMenu && (
                    <div className="bg-[#2a1f5f]">
                      {pagosSubItems.map((subItem) => (
                        <button
                          key={subItem}
                          onClick={() => {
                            setActiveMenu(subItem);
                          }}
                          className={`w-full text-left px-8 py-2.5 transition-colors border-b border-[#3d2e7a] text-sm ${
                            activeMenu === subItem
                              ? 'bg-white text-[#1e1548]'
                              : 'hover:bg-[#3d2e7a]'
                          }`}
                        >
                          {subItem}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1 p-6">
            {activeMenu === 'Inicio' ? (
              // Pantalla de Inicio
              <div className="flex items-center justify-center h-full">
                <img src={alazanLogo} alt="Alazán" className="max-w-md" />
              </div>
            ) : activeMenu === 'Báscula' ? (
              // Pantalla de Báscula
              <BasculaScreen 
                registros={registrosBascula}
                onBack={() => setActiveMenu('Recepción de Granos')}
                onGuardarRegistro={(registro) => {
                  // Guardar el registro en el estado principal
                  setRegistrosBascula(prev => [...prev, registro]);
                }}
                camposConfig={camposBascula}
                listaProductores={listaProductores}
                catalogoOrigenes={catalogoOrigenes}
                catalogoCompradores={catalogoCompradores}
                catalogoGranos={catalogoProductos}
                onNuevoRegistro={() => {
                  setBasculaConectada(true);
                  setModoManual(false);
                  setShowBasculaForm(true);
                }}
                onVerDetalle={(registro) => {
                  const registroConAnalisis = boletasPrecios.find(b => b.ticket === registro.ticket);
                  
                  if (!registroConAnalisis) {
                    alert(`⚠️ No tiene No. Boleta porque no han realizado el análisis.\n\nTicket: ${registro.ticket}\n\nEstatus: Esperando análisis de laboratorio.`);
                    return;
                  }
                  
                  if (registroConAnalisis.estatus === 'Pendiente por Autorizar') {
                    alert(`💰 El análisis está completo. Ahora debe determinarse el precio.\n\nTicket: ${registro.ticket}\n\nEstatus: Esperando autorización de precio.`);
                    return;
                  }
                  
                  if (registroConAnalisis.estatus === 'Autorizado CC' && (!registro.boleta || registro.boleta === '-')) {
                    alert(`📄 Precio autorizado. Generar Boleta.\n\nTicket: ${registro.ticket}\n\nEstatus: Esperando generación de boleta preliminar.`);
                    return;
                  }
                  
                  if (registroConAnalisis.estatus === 'Autorizado CC' && registro.boleta && registro.boleta !== '-') {
                    alert(`📋 Boleta ${registro.boleta} PRELIMINAR generada.\n\nTicket: ${registro.ticket}\n\nEstatus: Esperando confirmación del productor.`);
                  } else if (registroConAnalisis.estatus === 'Aceptado por Productor') {
                    alert(`✅ Boleta ${registro.boleta} fue aceptada por el productor.\n\nTicket: ${registro.ticket}\n\nEstatus: Listo para volcado.`);
                  } else if (registroConAnalisis.estatus === 'Pendiente por Negociar') {
                    alert(`⚠️ Boleta ${registro.boleta} está en renegociación de precio.\n\nTicket: ${registro.ticket}\n\nEstatus: Esperando renegociación de precio.`);
                  } else {
                    alert(`✅ Registro Completo\n\nTicket: ${registro.ticket}\nBoleta: ${registro.boleta}\nProductor: ${registro.productor}\nPeso Bruto: ${registro.pesoBruto} kg\nPeso Neto: ${registro.pesoNeto} kg\n\nEl registro ha completado el flujo.`);
                  }
                }}
              />
            ) : activeMenu === 'Análisis' ? (
              // Pantalla de Análisis de Calidad
              <AnalisisScreen
                registrosBascula={registrosBascula}
                onGuardarAnalisis={(data) => {
                  console.log('Análisis guardado:', data);
                  
                  // Calcular precio automático según exportación y calibre
                  const precioCalculado = calcularPrecioAutomatico(data.exportacion, data.calibre);
                  
                  // Calcular toneladas aproximadas (peso bruto - tara)
                  const pesoNeto = data.pesoBruto - data.tara;
                  const tonsAprox = parseFloat((pesoNeto / 1000).toFixed(2));
                  
                  // Generar número de boleta secuencial
                  const noBoleta = `${nextBoletaNumber}`;
                  setNextBoletaNumber(prev => prev + 1);
                  
                  // Crear nueva boleta para autorización de precio
                  const nuevaBoleta = {
                    noBoleta: noBoleta,
                    fecha: new Date().toLocaleDateString('es-MX'),
                    comprador: data.comprador || 'Pendiente',
                    tonsAprox: tonsAprox,
                    descuento: data.impurezas ? parseFloat((data.impurezas * 10).toFixed(2)) : 0, // Descuento = Impurezas × 10 (kg/ton)
                    precioSugerido: parseFloat(precioCalculado.precioSugerido),
                    precioSugeridoCodigo: precioCalculado.precioSugeridoCodigo,
                    estatus: 'Pendiente por Autorizar',
                    ticket: data.ticket,
                    productor: data.productor,
                    telefono: data.telefono,
                    origen: data.origen,
                    calibre: data.calibre,
                    humedad: data.humedad,
                    exportacion: data.exportacion,
                    totalDanos: data.totalDanos,
                    impurezas: data.impurezas,
                    r1: data.r1,
                    sumaR2: data.sumaR2,
                    pesoBruto: data.pesoBruto,
                    tara: data.tara,
                    chofer: data.chofer || '', // 🔥 AGREGADO: Chofer desde Báscula
                    placas: data.placas || '', // 🔥 AGREGADO: Placas desde Báscula
                    fechaCreacion: new Date().getTime(),
                    tiempoRegistro: new Date(),
                    origenBoleta: 'analisis',
                    fotos: data.fotos || [],
                    cafesLisos: data.cafesLisos || 0,
                    manchados: data.manchados || 0,
                    quebMxc: data.quebMxc || 0,
                    helados: data.helados || 0,
                    alimonados: data.alimonados || 0,
                    revolcados: data.revolcados || 0,
                    r2: data.r2 || 0,
                    tProductor: data.tProductor || 'N/A' // 🔥 CORREGIDO: antes decía tipoProductor
                  };
                  
                  setBoletasPrecios(prev => [...prev, nuevaBoleta]);
                  
                  // 🔥 ACTUALIZAR: Asignar número de boleta en registrosBascula
                  setRegistrosBascula(prev => prev.map(reg => 
                    reg.ticket === data.ticket 
                      ? { ...reg, boleta: noBoleta }
                      : reg
                  ));
                  
                  console.log(`✅ Boleta ${noBoleta} creada - Precio Sugerido: ${precioCalculado.precioSugeridoCodigo} ($${precioCalculado.precioSugerido}/kg)`);
                }}
                calibresDisponibles={tablaCalibre.map(c => c.calibre)}
                granosDisponibles={granosDisponibles}
              />
            ) : activeMenu === 'Precio' ? (
              // Pantalla de Precio con Tabs (Autorizar / Renegociar)
              <PrecioScreen 
                boletasPrecios={boletasPrecios}
                onSeleccionarBoleta={(boleta) => {
                  setSelectedBoleta(boleta);
                  setShowPrecioDetalle(true);
                  setSelectedPrecio(boleta.precioSugeridoCodigo);
                  setJustificacion('');
                }}
                tickTiempo={tickTiempo}
                tiempoAutorizacionAutomatica={tiempoAutorizacionAutomatica}
              />
            ) : activeMenu === 'Boleta' ? (
              showRenegociar ? (
                <RenegociarPrecio 
                  registro={registroRenegociar}
                  preciosDisponibles={calcularPreciosDisponibles(registroRenegociar?.calibre || calibreSeleccionado)}
                  onAutorizar={(nuevoPrecio, justificacion) => {
                    alert(`Precio ${nuevoPrecio} autorizado.\nJustificación: ${justificacion}\n\nRegresando a Báscula para aceptar precio.`);
                    setShowRenegociar(false);
                    setActiveMenu('Boleta');
                  }}
                  onRechazar={() => {
                    if (confirm('¿Está seguro de rechazar este registro?')) {
                      alert('Registro rechazado');
                      setShowRenegociar(false);
                      setActiveMenu('Recepción de Granos');
                    }
                  }}
                  onBack={() => setShowRenegociar(false)}
                />
              ) : (
                <BoletaFlow 
                  boletaStep={boletaStep}
                  setBoletaStep={setBoletaStep}
                  setActiveMenu={setActiveMenu}
                  setPrecioAceptado={setPrecioAceptado}
                  setShowRenegociar={setShowRenegociar}
                  setRegistroRenegociar={setRegistroRenegociar}
                  boletaData={boletaData}
                  setBoletaData={setBoletaData}
                  precioBaseUSD={precioBaseUSD}
                  tipoCambioFIX={tipoCambioFIX}
                  tablaCalibre={tablaCalibre}
                  boletasPrecios={boletasPrecios}
                  setBoletasPrecios={setBoletasPrecios}
                />
              )
            ) : activeMenu === 'Volcado' ? (
              <VolcadoFlow 
                onBack={() => setActiveMenu('Recepción de Granos')}
                boletasPrecios={boletasPrecios}
                silosPulmon={silosPulmon}
                boletasConSilo={boletasConSilo}
                setBoletasConSilo={setBoletasConSilo}
                onEnviarAPagos={(tickets) => {
                  // 🔥 Agregar tickets a la lista de pagos y navegar a Pagos/Productores
                  setTicketsPagos(prev => [...prev, ...tickets]);
                  setShowPagosMenu(true);
                  setActiveMenu('Productores');
                }}
              />
            ) : activeMenu === 'Pre-liquidación' ? (
              <PreliquidacionFlow 
                onBack={() => setActiveMenu('Recepción de Granos')}
                boletasConSilo={boletasConSilo}
                boletasPrecios={boletasPrecios}
                onUpdatePesoNeto={handleUpdatePesoNeto}
                registrosBascula={registrosBascula}
              />
            ) : activeMenu === 'Recepción de Facturas' ? (
              <RecepcionFacturasFlow 
                onBack={() => setActiveMenu('Inicio')}
                onNavigateToPagos={(tickets) => {
                  setTicketsPagos(prev => [...prev, ...tickets]);
                  setShowPagosMenu(true);
                  setActiveMenu('Productores');
                }}
                boletasPrecios={boletasPrecios}
                registrosBascula={registrosBascula}
                onUpdateRfc={handleUpdateRfc}
                onUpdateDocumentosStatus={handleUpdateDocumentosStatus}
              />
            ) : activeMenu === 'Productores' ? (
              <PagosProductoresFlow
                onBack={() => setActiveMenu('Pagos')}
                ticketsPendientes={ticketsPagos}
                sedeActual={sedeActual}
                topeDiario={topesPagosSede.find(t => t.sede === sedeActual)?.topeDiario || 5000000}
              />
            ) : activeMenu === 'Sede' ? (
              <PagosSedeFlow
                onBack={() => setActiveMenu('Pagos')}
                topesPagosSede={topesPagosSede}
              />
            ) : (
              // Otras pantallas
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <h1 className="text-gray-700 text-3xl mb-4">{activeMenu}</h1>
                  <p className="text-gray-500">Contenido en construcción</p>
                </div>
              </div>
            )}
          </main>
        </div>
      )}
      
      {/* Modal de Gestión BD */}
      {showGestionBD && (
        <GestionBD onClose={() => setShowGestionBD(false)} />
      )}
      
      {/* Modal de Renegociar Precio */}
      {showRenegociar && registroRenegociar && (
        <RenegociarPrecio
          registro={registroRenegociar}
          onCerrar={() => {
            setShowRenegociar(false);
            setRegistroRenegociar(null);
          }}
          onRenegociar={(nuevosDatos) => {
            console.log('Renegociación solicitada:', nuevosDatos);
            setShowRenegociar(false);
            setRegistroRenegociar(null);
          }}
        />
      )}
      
      {/* Modal de Detalle de Precio */}
      {showPrecioDetalle && selectedBoleta && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-auto">
            {/* Header */}
            <div className="bg-orange-500 px-6 py-4 rounded-t-lg flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">
                Autorización de Precio - Boleta {selectedBoleta.noBoleta}
              </h2>
              <button
                onClick={() => {
                  setShowPrecioDetalle(false);
                  setSelectedBoleta(null);
                }}
                className="text-white hover:bg-orange-600 p-2 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Contenido */}
            <div className="p-6 space-y-6">
              {/* Tabla de Información General Superior */}
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100 border-b">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">No. Ticket</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Fecha</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Comprador</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Peso Bruto</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Descuento (kg/ton)</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Precio Sugerido</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Estatus</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b">
                      <td className="px-4 py-3 font-medium text-gray-900">{selectedBoleta.ticket}</td>
                      <td className="px-4 py-3 text-gray-700">{selectedBoleta.fecha}</td>
                      <td className="px-4 py-3 text-gray-700">{selectedBoleta.comprador}</td>
                      <td className="px-4 py-3 text-gray-700">{selectedBoleta.pesoBruto ? `${selectedBoleta.pesoBruto} kg` : 'N/A'}</td>
                      <td className="px-4 py-3 text-gray-700">{typeof selectedBoleta.descuento === 'number' && !isNaN(selectedBoleta.descuento) ? selectedBoleta.descuento : (parseFloat(selectedBoleta.descuento || '0') || 0)}</td>
                      <td className="px-4 py-3 font-semibold text-gray-900">{selectedBoleta.precioSugerido && !isNaN(selectedBoleta.precioSugerido) ? selectedBoleta.precioSugerido.toFixed(2) : '0.00'}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded">
                          {selectedBoleta.estatus}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Layout de 2 columnas: BOLETA y PRECIO */}
              <div className="grid grid-cols-2 gap-4">
                {/* BOLETA - Izquierda */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                  {/* Header BOLETA */}
                  <div className="bg-orange-500 px-4 py-3">
                    <h2 className="text-white font-bold text-center text-lg">BOLETA</h2>
                  </div>

                  {/* Contenido BOLETA */}
                  <div className="p-4 space-y-3">
                    {/* Grid de campos - 2 columnas */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">FOLIO</label>
                        <input type="text" value={selectedBoleta.ticket} className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded bg-gray-50" readOnly />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-semibold text-gray-700 mb-1">PRODUCTOR</label>
                        <input type="text" value={selectedBoleta.productor} className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded bg-gray-50" readOnly />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">FECHA Y HR.</label>
                        <input type="text" value={selectedBoleta.fecha} className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded bg-gray-50" readOnly />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">TELÉFONO</label>
                        <input type="text" value={selectedBoleta.telefono || 'N/A'} className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded bg-gray-50" readOnly />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">T PRODUCTOR</label>
                        <input type="text" value={selectedBoleta.tProductor || 'N/A'} className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded bg-gray-50" readOnly />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">COMPRADOR</label>
                        <input type="text" value={selectedBoleta.comprador} className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded bg-gray-50" readOnly />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">PRECIO</label>
                        <input type="text" value={selectedBoleta.precioSugerido && !isNaN(selectedBoleta.precioSugerido) ? selectedBoleta.precioSugerido.toFixed(2) : '0.00'} className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded bg-gray-50" readOnly />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">ORIGEN</label>
                        <input type="text" value={selectedBoleta.origen || 'N/A'} className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded bg-gray-50" readOnly />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">DESCUENTO</label>
                        <input type="text" value={typeof selectedBoleta.descuento === 'number' && !isNaN(selectedBoleta.descuento) ? selectedBoleta.descuento : (parseFloat(selectedBoleta.descuento || '0') || 0)} className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded bg-gray-50" readOnly />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">HUMEDAD</label>
                        <input type="text" value={`${selectedBoleta.humedad}%`} className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded bg-gray-50" readOnly />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">TON. APROX.</label>
                        <input type="text" value={selectedBoleta.tonsAprox} className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded bg-gray-50" readOnly />
                      </div>
                    </div>

                    {/* Tabla de Análisis Desplegable */}
                    <div className="mt-4">
                      <TablaAnalisisDesplegable
                        impurezas={selectedBoleta.impurezas || 0}
                        r1={selectedBoleta.r1 || 0}
                        r2={selectedBoleta.r2 || 0}
                        cafesLisos={selectedBoleta.cafesLisos || 0}
                        manchados={selectedBoleta.manchados || 0}
                        quebMxc={selectedBoleta.quebMxc || 0}
                        helados={selectedBoleta.helados || 0}
                        alimonados={selectedBoleta.alimonados || 0}
                        revolcados={selectedBoleta.revolcados || 0}
                        sumaR2={selectedBoleta.sumaR2 || 0}
                        totalDanos={Number(selectedBoleta.impurezas || 0) + Number(selectedBoleta.r1 || 0) + Number(selectedBoleta.sumaR2 || 0)}
                        exportacion={selectedBoleta.exportacion || 0}
                        calibre={selectedBoleta.calibre}
                        readOnly={true}
                      />
                    </div>

                    {/* Fotos del Análisis */}
                    {selectedBoleta.fotos && selectedBoleta.fotos.length > 0 && (
                      <div className="mt-4">
                        <div className="bg-gray-100 px-3 py-2 border-b border-gray-300 flex items-center gap-2">
                          <Camera size={16} className="text-gray-700" />
                          <h3 className="text-xs font-bold text-gray-700">FOTOS DEL ANÁLISIS ({selectedBoleta.fotos.length})</h3>
                        </div>
                        <div className="border border-gray-300 p-3">
                          <div className="grid grid-cols-2 gap-2">
                            {selectedBoleta.fotos.map((foto: string, index: number) => (
                              <div key={index} className="relative group">
                                <img 
                                  src={foto} 
                                  alt={`Foto ${index + 1}`}
                                  className="w-full h-32 object-cover rounded border border-gray-300 cursor-pointer hover:border-orange-500 transition-colors"
                                  onClick={() => window.open(foto, '_blank')}
                                />
                                <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded-b opacity-0 group-hover:opacity-100 transition-opacity">
                                  Click para ampliar
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* PRECIO - Derecha */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                  {/* Header PRECIO */}
                  <div className="bg-orange-500 px-4 py-3">
                    <h2 className="text-white font-bold text-center text-lg">PRECIO</h2>
                  </div>

                  {/* Tabla de Niveles de Precio */}
                  <div className="p-4 max-h-[600px] overflow-y-auto">
                    <table className="w-full text-sm">
                      <tbody>
                        {calcularPreciosDisponibles(selectedBoleta.calibre).map((precio, index) => (
                          <tr 
                            key={precio.codigo} 
                            className={`border-b border-gray-200 cursor-pointer hover:bg-orange-50 ${
                              precio.codigo === selectedBoleta.precioSugeridoCodigo ? 'bg-orange-400' : ''
                            }`}
                            onClick={() => setSelectedPrecio(precio.codigo)}
                          >
                            <td className={`px-4 py-2.5 font-semibold ${
                              precio.codigo === selectedBoleta.precioSugeridoCodigo ? 'text-white' : 'text-gray-900'
                            }`}>
                              {precio.codigo}
                            </td>
                            <td className={`px-4 py-2.5 text-right font-medium ${
                              precio.codigo === selectedBoleta.precioSugeridoCodigo ? 'text-white' : 'text-gray-900'
                            }`}>
                              {precio.valor.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                        <tr className="border-b border-gray-200">
                          <td className="px-4 py-2.5 font-semibold text-gray-900">Otro</td>
                          <td className="px-4 py-2.5 text-right">
                            <input 
                              type="text" 
                              className="w-24 px-2 py-1 text-sm border border-gray-300 rounded text-right"
                              placeholder="0.00"
                            />
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Justificación (solo si seleccionan precio MAYOR al sugerido) */}
              {(() => {
                const getPrecioNumero = (codigo: string) => {
                  if (!codigo || codigo === 'Otro') return 999;
                  const match = codigo.match(/P(\d+)/);
                  return match ? parseInt(match[1]) : 999;
                };
                
                const precioSugeridoNum = getPrecioNumero(selectedBoleta.precioSugeridoCodigo);
                const precioSeleccionadoNum = getPrecioNumero(selectedPrecio);
                const requiereJustificacion = precioSeleccionadoNum < precioSugeridoNum || selectedPrecio === 'Otro';
                
                if (requiereJustificacion) {
                  return (
                    <div className="mt-4 px-4">
                      <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-4">
                        <label className="block text-sm font-bold text-yellow-900 mb-2">
                          ⚠️ JUSTIFICACIÓN REQUERIDA
                        </label>
                        <p className="text-xs text-yellow-800 mb-3">
                          Está autorizando un precio MAYOR al sugerido ({selectedBoleta.precioSugeridoCodigo}). Por favor justifique esta decisión:
                        </p>
                        <textarea
                          value={justificacion}
                          onChange={(e) => setJustificacion(e.target.value)}
                          className="w-full px-3 py-2 border-2 border-yellow-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-sm"
                          rows={3}
                          placeholder="Escriba la justificación..."
                        />
                      </div>
                    </div>
                  );
                }
                return null;
              })()}

              {/* Botón Autorizar */}
              <div className="flex justify-center pt-4">
                <button
                  onClick={() => {
                    const getPrecioNumero = (codigo: string) => {
                      if (!codigo || codigo === 'Otro') return 999;
                      const match = codigo.match(/P(\d+)/);
                      return match ? parseInt(match[1]) : 999;
                    };
                    
                    const precioSugeridoNum = getPrecioNumero(selectedBoleta.precioSugeridoCodigo);
                    const precioSeleccionadoNum = getPrecioNumero(selectedPrecio);
                    const requiereJustificacion = precioSeleccionadoNum < precioSugeridoNum || selectedPrecio === 'Otro';
                    
                    if (requiereJustificacion && !justificacion.trim()) {
                      alert('⚠️ Justificación Requerida\\n\\nDebe proporcionar una justificación para autorizar un precio mayor al sugerido.');
                      return;
                    }
                    
                    // Autorizar precio
                    setBoletasPrecios(prev =>
                      prev.map(b =>
                        b.noBoleta === selectedBoleta.noBoleta
                          ? { ...b, estatus: 'Autorizado CC', precioAutorizado: selectedPrecio, justificacion: requiereJustificacion ? justificacion : '' }
                          : b
                      )
                    );
                    alert(`✅ Precio Autorizado\n\nBoleta: ${selectedBoleta.noBoleta}\nPrecio: ${selectedPrecio}\n\nEsperando generación de boleta preliminar...`);
                    
                    const mensajeJustificacion = requiereJustificacion ? `\\nJustificación: ${justificacion}` : '';
                    alert(`✅ Precio Autorizado\\n\\nBoleta: ${selectedBoleta.noBoleta}\\nPrecio: ${selectedPrecio}${mensajeJustificacion}\\n\\nEsperando generación de boleta preliminar...`);
                    setShowPrecioDetalle(false);
                    setSelectedBoleta(null);
                    setJustificacion('');
                  }}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold text-lg transition-colors shadow-md"
                >
                  Autorizar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Toast Container */}
      <Toaster position="top-right" richColors />
    </div>
  );
}