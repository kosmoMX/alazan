import { useState } from 'react';
import { ArrowLeft, FileSpreadsheet, Eye } from 'lucide-react';
import { PantallaDetalleFacturacion } from './PantallaDetalleFacturacion';

interface RecepcionFacturasFlowProps {
  onBack?: () => void;
  onNavigateToPagos?: (tickets: string[]) => void;
  boletasPrecios?: any[];
  registrosBascula?: any[];
  onUpdateRfc?: (tickets: string[], nuevoRfc: string) => void; // 🔥 Callback para actualizar RFC
  onUpdateDocumentosStatus?: (tickets: string[], tieneDocumentos: boolean, tieneFacturaXML: boolean) => void; // 🔥 Callback para actualizar status
  onActualizarStatusDocumentos?: (tickets: string[], tieneDocumentos: boolean, tieneFacturaXML: boolean) => void;
}

interface FacturaRecord {
  id: number;
  ticket: string;
  fecha: string;
  rfc: string;
  productor: string;
  toneladas: number;
  netoAPagar: number;
  precio: number;
  importe: number;
  aPagar: number;
  // Campos para tracking de documentos
  tieneDocumentos: boolean; // Identif., Constancia Fiscal, Opinión SAT, Acta (si aplica)
  tieneFacturaXML: boolean; // XML de factura del productor
}

export function RecepcionFacturasFlow({ 
  onBack = () => {}, 
  onNavigateToPagos = () => {}, 
  boletasPrecios = [], 
  registrosBascula = [], 
  onUpdateRfc = () => {}, 
  onUpdateDocumentosStatus = () => {},
  onActualizarStatusDocumentos = () => {}
}: RecepcionFacturasFlowProps = {}) {
  const [selectedRecords, setSelectedRecords] = useState<number[]>([]);
  const [mostrarDetalle, setMostrarDetalle] = useState(false);
  const [detalleFactura, setDetalleFactura] = useState<{ productor: string; rfc: string; tickets: string[] } | null>(null);
  const [filtros, setFiltros] = useState({
    ticket: '',
    productor: '',
    rfc: '',
    fecha: '',
    status: '', // Filtro por status
    hoy: false,
    fechaInicio: '',
    fechaFin: ''
  });

  // 🔥 GENERAR FACTURAS DINÁMICAMENTE desde los datos reales
  // Filtrar solo las boletas que tienen peso neto (pre-liquidación completada)
  const boletasConPreliquidacion = boletasPrecios.filter(boleta => {
    const registroBascula = registrosBascula.find(r => r.ticket === boleta.ticket);
    return registroBascula?.pesoNeto && registroBascula.pesoNeto !== '-';
  });

  // Mapear las boletas al formato FacturaRecord
  const facturas: FacturaRecord[] = boletasConPreliquidacion.map((boleta, index) => {
    // Buscar el peso neto en registrosBascula
    const registroBascula = registrosBascula.find(r => r.ticket === boleta.ticket);
    const pesoNetoKg = parseFloat((registroBascula?.pesoNeto || '0').replace(/,/g, '')); // 🔥 Remover comas
    
    // 🔥 Calcular descuento desde las impurezas (igual que en Pre-liquidación)
    // Descuento (kg/ton) = % Impurezas × 10
    const impurezasPorcentaje = parseFloat(boleta.impurezas || '0');
    const descuentoKgPorTon = impurezasPorcentaje * 10;
    
    // 🔥 Calcular KG A LIQUIDAR = Peso Neto - (Descuento kg/ton × Toneladas)
    // Esta es la misma fórmula que se usa en Pre-liquidación
    const toneladasPesoNeto = pesoNetoKg / 1000;
    const descuentoTotal = descuentoKgPorTon * toneladasPesoNeto;
    const kgALiquidar = Math.round(pesoNetoKg - descuentoTotal);
    
    // 🔥 Calcular valores
    const toneladas = kgALiquidar / 1000;
    const precioBase = parseFloat(boleta.precioSugerido || '0'); // 🔥 Usar precioSugerido
    const importe = toneladas * precioBase * 1000; // precio es por tonelada
    const aPagar = importe * 0.987; // Descuento federal aproximado del 1.3%
    
    // 🔥 Obtener RFC del productor
    // Si la boleta ya tiene RFC, usarlo. Si no, buscar en catálogo simulado de productores
    let rfc = boleta.rfc;
    
    if (!rfc) {
      // 🔥 Catálogo simulado de productores con RFC
      const productoresConRFC: { [key: string]: string } = {
        'Juan Pérez García': 'PEGJ850101ABC',
        'María López Martínez': 'LOMM900215XYZ',
        'Pedro Ramírez Torres': 'RATP750520DEF',
        'Ana González Ruiz': 'GORA880310GHI',
        'Carlos Hernández Silva': 'HESC920705JKL',
        'Rosa Martínez Flores': 'MAFR870825MNO',
        'Luis Torres Méndez': 'TOML810618PQR',
        'Elena Sánchez Cruz': 'SACE930420STU',
        // Agregar más productores según sea necesario
      };
      
      const nombreProductor = boleta.productor || '';
      rfc = productoresConRFC[nombreProductor] || 'Pendiente RFC';
    }
    
    return {
      id: index + 1,
      ticket: boleta.ticket || '',
      fecha: boleta.fecha ? boleta.fecha.split(' ')[0] : '',
      rfc: rfc,
      productor: boleta.productor || '',
      toneladas: parseFloat(toneladas.toFixed(3)),
      netoAPagar: kgALiquidar, // 🔥 KG A LIQUIDAR (con descuento aplicado)
      precio: precioBase,
      importe: Math.round(importe * 100) / 100,
      aPagar: Math.round(aPagar * 100) / 100,
      tieneDocumentos: boleta.tieneDocumentos || false, // 🔥 Obtener desde la boleta si existe
      tieneFacturaXML: boleta.tieneFacturaXML || false  // 🔥 Obtener desde la boleta si existe
    };
  });

  // Función para determinar el status de una factura
  const obtenerStatus = (factura: FacturaRecord) => {
    // 1. PENDIENTE RFC - Productor nuevo sin RFC capturado
    if (factura.rfc === 'Pendiente RFC') {
      return { 
        texto: 'PENDIENTE RFC', 
        clase: 'text-red-600 font-semibold' 
      };
    }
    
    // 2. PENDIENTE DOCUMENTOS - Tiene RFC pero faltan documentos del expediente
    // Documentos: Identificación, Constancia Fiscal (<30 días), Opinión SAT (<30 días), Acta Constitutiva (P. Moral)
    if (!factura.tieneDocumentos) {
      return { 
        texto: 'PENDIENTE DOCUMENTOS', 
        clase: 'text-yellow-600 font-semibold' 
      };
    }
    
    // 3. PENDIENTE FACTURA XML - Tiene RFC + Documentos, pero falta XML de factura del productor
    if (!factura.tieneFacturaXML) {
      return { 
        texto: 'PENDIENTE FACTURA XML', 
        clase: 'text-orange-600 font-semibold' 
      };
    }
    
    // 4. LISTO PARA SOLICITAR PAGO - Todo completo (RFC + Documentos + XML)
    return { 
        texto: 'LISTO PARA SOLICITAR PAGO', 
        clase: 'text-green-600 font-semibold' 
      };
  };

  // Filtrar facturas
  const facturasFiltradas = facturas.filter(factura => {
    if (filtros.ticket && !factura.ticket.toLowerCase().includes(filtros.ticket.toLowerCase())) {
      return false;
    }
    if (filtros.productor && !factura.productor.toLowerCase().includes(filtros.productor.toLowerCase())) {
      return false;
    }
    if (filtros.rfc && !factura.rfc.toLowerCase().includes(filtros.rfc.toLowerCase())) {
      return false;
    }
    if (filtros.status) {
      const status = obtenerStatus(factura).texto;
      if (!status.toLowerCase().includes(filtros.status.toLowerCase())) {
        return false;
      }
    }
    return true;
  });

  // Calcular métricas
  const totalAPagar = facturasFiltradas.reduce((sum, factura) => sum + factura.aPagar, 0);
  const totalToneladas = facturasFiltradas.reduce((sum, factura) => sum + factura.toneladas, 0);
  const totalDelDia = facturasFiltradas.filter(f => f.fecha === '06/01/2026').length;
  const conRFC = facturasFiltradas.filter(f => f.rfc !== 'Pendiente RFC').length;
  const sinRFC = facturasFiltradas.filter(f => f.rfc === 'Pendiente RFC').length;

  const handleSelectRecord = (id: number) => {
    // 🔥 Solo permitir seleccionar si el registro está "LISTO PARA SOLICITAR PAGO"
    const factura = facturas.find(f => f.id === id);
    if (!factura) return;
    
    const status = obtenerStatus(factura);
    if (status.texto !== 'LISTO PARA SOLICITAR PAGO') return; // No permitir seleccionar
    
    setSelectedRecords(prev =>
      prev.includes(id)
        ? prev.filter(recordId => recordId !== id)
        : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    // 🔥 Solo seleccionar los registros que están "LISTO PARA SOLICITAR PAGO"
    const facturasListas = facturasFiltradas.filter(f => {
      const status = obtenerStatus(f);
      return status.texto === 'LISTO PARA SOLICITAR PAGO';
    });
    
    if (selectedRecords.length === facturasListas.length && facturasListas.length > 0) {
      setSelectedRecords([]);
    } else {
      setSelectedRecords(facturasListas.map(f => f.id));
    }
  };

  const handleExportExcel = () => {
    // Aquí iría la lógica para exportar a Excel
    alert('Exportando a Excel...');
  };

  // 🔥 NUEVO: Función para enviar tickets seleccionados a Pagos/Productores
  const handleEnviarAPagos = () => {
    if (selectedRecords.length === 0) {
      alert('⚠️ Debe seleccionar al menos una factura para enviar a pagos');
      return;
    }
    
    // Obtener los tickets de las facturas seleccionadas
    const ticketsSeleccionados = facturas
      .filter(f => selectedRecords.includes(f.id))
      .map(f => f.ticket);
    
    if (confirm(`¿Desea enviar ${selectedRecords.length} factura(s) a Pagos/Productores?`)) {
      onNavigateToPagos(ticketsSeleccionados);
      setSelectedRecords([]); // Limpiar selección
      alert(`✅ ${selectedRecords.length} factura(s) enviada(s) a Pagos/Productores`);
    }
  };

  // Función para obtener todas las entregas de un productor
  const obtenerEntregasProductor = (productor: string, rfc: string) => {
    const entregasProductor = facturas.filter(f => f.productor === productor && f.rfc === rfc);
    
    return entregasProductor.map(entrega => {
      // Calcular peso neto original antes del descuento
      // Fórmula: KG A LIQUIDAR = PESO NETO × (1 - DESCUENTO/1000)
      // Por lo tanto: PESO NETO = KG A LIQUIDAR / (1 - DESCUENTO/1000)
      const descuentoKgPorTon = 35; // kg/ton
      const pesoNetoOriginal = Math.round(entrega.netoAPagar / (1 - descuentoKgPorTon / 1000));
      
      // Determinar si es persona moral (RFC de 12 caracteres)
      const esPersonaMoral = entrega.rfc !== 'Pendiente RFC' && entrega.rfc.length === 12;
      const atiende = esPersonaMoral ? 'Ing. Carlos Ramírez López' : undefined;
      
      return {
        ticket: entrega.ticket,
        fecha: entrega.fecha,
        // Datos de Boleta (de análisis)
        boleta: {
          folio: entrega.ticket,
          productor: productor,
          fechaHora: entrega.fecha + ' 08:30',
          telefono: '667-123-4567',
          tProductor: 'Ejidal',
          comprador: 'Abelardo',
          origen: 'Mocorito',
          precio: entrega.precio.toString(),
          descuento: '35.00',
          calibre: '44-46',
          humedad: '12.5',
          atiende: atiende,
          // Tabla de análisis
          impurezas: '3.5',
          r1: '1.4',
          r2: '0.9',
          cafesLisos: '2.1',
          manchados: '1.9',
          quebMxc: '2.3',
          helados: '0.8',
          alimonados: '0.5',
          revolcados: '0.2',
          sumaR2: '7.8',
          totalDanos: '12.7',
          exportacion: '87.3'
        },
        // Datos de Pre-liquidación
        preliquidacion: {
          productor: productor,
          tProductor: 'Ejidal',
          producto: 'Garbanzo',
          camion: 'José García',
          placas: 'ABC-123',
          chofer: 'José García',
          rt: '',
          fecha: entrega.fecha,
          precio: entrega.precio.toString(),
          descuento: '35.00',
          kgLiquidar: entrega.netoAPagar.toLocaleString('en-US'),
          pesoBruto: (pesoNetoOriginal + 8000).toLocaleString('en-US') + ' kg',
          tara: '8,000 kg',
          pesoNeto: pesoNetoOriginal.toLocaleString('en-US') + ' kg',
          observaciones: 'Sin observaciones'
        },
        // Datos de Pago
        pago: {
          nombre: productor,
          banco_recoge: 'BBVA Bancomer',
          desc_federal: '1.25%',
          folio_fiscal_pago: 'A1B2C3D4-E5F6-7890',
          a_pagar: '$' + entrega.aPagar.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          folio_pago_productor: 'FPP-' + entrega.ticket + '-2026'
        },
        // Datos de Facturación (específicos por ticket)
        facturacion: {
          importe: entrega.netoAPagar.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          descPredial: (entrega.netoAPagar * 0.02).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          pagoPredial: (entrega.netoAPagar * 0.03).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          descISR: (entrega.netoAPagar * 0.10).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          aPagar: (entrega.aPagar * 0.85).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          diasHabilesPago: '15'
        }
      };
    });
  };

  // Función para obtener solo el ticket específico
  const obtenerEntregaPorTicket = (ticket: string) => {
    const entrega = facturas.find(f => f.ticket === ticket);
    if (!entrega) return [];

    // 🔥 Buscar la boleta correspondiente para obtener datos reales
    const boletaCorrespondiente = boletasPrecios.find(b => b.ticket === ticket);
    const registroBascula = registrosBascula.find(r => r.ticket === ticket);
    
    const descuentoKgPorTon = parseFloat(boletaCorrespondiente?.descuento || '35'); // kg/ton
    const pesoNetoOriginal = Math.round(entrega.netoAPagar / (1 - descuentoKgPorTon / 1000));
    
    // Determinar si es persona moral (RFC de 12 caracteres)
    const esPersonaMoral = entrega.rfc !== 'Pendiente RFC' && entrega.rfc.length === 12;
    const atiende = esPersonaMoral ? 'Ing. Carlos Ramírez López' : undefined;
    
    return [{
      ticket: entrega.ticket,
      fecha: entrega.fecha,
      // Datos de Boleta (de análisis) - DATOS REALES
      boleta: {
        folio: entrega.ticket,
        productor: entrega.productor,
        fechaHora: boletaCorrespondiente?.fecha || entrega.fecha + ' 08:30',
        telefono: boletaCorrespondiente?.telefono || registroBascula?.celular || '667-123-4567',
        tProductor: boletaCorrespondiente?.tProductor || 'Ejidal',
        comprador: boletaCorrespondiente?.comprador || 'Abelardo',
        origen: boletaCorrespondiente?.origen || 'Mocorito',
        precio: entrega.precio.toString(),
        descuento: boletaCorrespondiente?.descuento || '35.00',
        calibre: boletaCorrespondiente?.calibre || '44-46',
        humedad: boletaCorrespondiente?.humedad || '12.5',
        atiende: boletaCorrespondiente?.atiende || atiende,
        // Tabla de análisis - DATOS REALES
        impurezas: boletaCorrespondiente?.impurezas || '3.5',
        r1: boletaCorrespondiente?.r1 || '1.4',
        r2: boletaCorrespondiente?.r2 || '0.9',
        cafesLisos: boletaCorrespondiente?.cafesLisos || '2.1',
        manchados: boletaCorrespondiente?.manchados || '1.9',
        quebMxc: boletaCorrespondiente?.quebMxc || '2.3',
        helados: boletaCorrespondiente?.helados || '0.8',
        alimonados: boletaCorrespondiente?.alimonados || '0.5',
        revolcados: boletaCorrespondiente?.revolcados || '0.2',
        sumaR2: boletaCorrespondiente?.sumaR2 || '7.8',
        totalDanos: boletaCorrespondiente?.totalDanos || '12.7',
        exportacion: boletaCorrespondiente?.exportacion || '87.3'
      },
      // Datos de Pre-liquidación - DATOS REALES
      preliquidacion: {
        productor: entrega.productor,
        tProductor: boletaCorrespondiente?.tProductor || 'Ejidal',
        producto: boletaCorrespondiente?.producto || 'Garbanzo',
        camion: registroBascula?.productor || 'José García',
        placas: registroBascula?.placas || boletaCorrespondiente?.placas || 'ABC-123',
        chofer: registroBascula?.chofer || boletaCorrespondiente?.chofer || 'José García',
        rt: '',
        fecha: entrega.fecha,
        precio: entrega.precio.toString(),
        descuento: boletaCorrespondiente?.descuento || '35.00',
        kgLiquidar: entrega.netoAPagar.toLocaleString('en-US'),
        pesoBruto: (pesoNetoOriginal + 8000).toLocaleString('en-US') + ' kg',
        tara: '8,000 kg',
        pesoNeto: pesoNetoOriginal.toLocaleString('en-US') + ' kg',
        observaciones: 'Sin observaciones'
      },
      // Datos de Pago
      pago: {
        nombre: entrega.productor,
        banco_recoge: 'BBVA Bancomer',
        desc_federal: '1.25%',
        folio_fiscal_pago: 'A1B2C3D4-E5F6-7890',
        a_pagar: '$' + entrega.aPagar.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        folio_pago_productor: 'FPP-' + entrega.ticket + '-2026'
      },
      // Datos de Facturación (específicos por ticket)
      facturacion: {
        importe: entrega.netoAPagar.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        descPredial: (entrega.netoAPagar * 0.02).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        pagoPredial: (entrega.netoAPagar * 0.03).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        descISR: (entrega.netoAPagar * 0.10).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        aPagar: (entrega.aPagar * 0.85).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        diasHabilesPago: '15'
      }
    }];
  };

  // Función para obtener múltiples tickets (seleccionados)
  const obtenerEntregasPorTickets = (ticketsIds: number[]) => {
    const entregasSeleccionadas = facturas.filter(f => ticketsIds.includes(f.id));
    
    return entregasSeleccionadas.map(entrega => {
      const descuentoKgPorTon = 35; // kg/ton
      const pesoNetoOriginal = Math.round(entrega.netoAPagar / (1 - descuentoKgPorTon / 1000));
      
      // Determinar si es persona moral (RFC de 12 caracteres)
      const esPersonaMoral = entrega.rfc !== 'Pendiente RFC' && entrega.rfc.length === 12;
      const atiende = esPersonaMoral ? 'Ing. Carlos Ramírez López' : undefined;
      
      return {
        ticket: entrega.ticket,
        fecha: entrega.fecha,
        // Datos de Boleta (de análisis)
        boleta: {
          folio: entrega.ticket,
          productor: entrega.productor,
          fechaHora: entrega.fecha + ' 08:30',
          telefono: '667-123-4567',
          tProductor: 'Ejidal',
          comprador: 'Abelardo',
          origen: 'Mocorito',
          precio: entrega.precio.toString(),
          descuento: '35.00',
          calibre: '44-46',
          humedad: '12.5',
          atiende: atiende,
          // Tabla de análisis
          impurezas: '3.5',
          r1: '1.4',
          r2: '0.9',
          cafesLisos: '2.1',
          manchados: '1.9',
          quebMxc: '2.3',
          helados: '0.8',
          alimonados: '0.5',
          revolcados: '0.2',
          sumaR2: '7.8',
          totalDanos: '12.7',
          exportacion: '87.3'
        },
        // Datos de Pre-liquidación
        preliquidacion: {
          productor: entrega.productor,
          tProductor: 'Ejidal',
          producto: 'Garbanzo',
          camion: 'José García',
          placas: 'ABC-123',
          chofer: 'José García',
          rt: '',
          fecha: entrega.fecha,
          precio: entrega.precio.toString(),
          descuento: '35.00',
          kgLiquidar: entrega.netoAPagar.toLocaleString('en-US'),
          pesoBruto: (pesoNetoOriginal + 8000).toLocaleString('en-US') + ' kg',
          tara: '8,000 kg',
          pesoNeto: pesoNetoOriginal.toLocaleString('en-US') + ' kg',
          observaciones: 'Sin observaciones'
        },
        // Datos de Pago
        pago: {
          nombre: entrega.productor,
          banco_recoge: 'BBVA Bancomer',
          desc_federal: '1.25%',
          folio_fiscal_pago: 'A1B2C3D4-E5F6-7890',
          a_pagar: '$' + entrega.aPagar.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          folio_pago_productor: 'FPP-' + entrega.ticket + '-2026'
        },
        // Datos de Facturación (específicos por ticket)
        facturacion: {
          importe: entrega.netoAPagar.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          descPredial: (entrega.netoAPagar * 0.02).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          pagoPredial: (entrega.netoAPagar * 0.03).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          descISR: (entrega.netoAPagar * 0.10).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          aPagar: (entrega.aPagar * 0.85).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          diasHabilesPago: '15'
        }
      };
    });
  };

  const handleVerFactura = (productor: string, rfc: string, ticket: string) => {
    setDetalleFactura({ productor, rfc, tickets: [ticket] });
    setMostrarDetalle(true);
  };

  const handleVerSeleccionados = () => {
    if (selectedRecords.length === 0) {
      alert('Por favor seleccione al menos un ticket');
      return;
    }

    // Obtener el productor y RFC del primer ticket seleccionado
    const primeraFacturaSeleccionada = facturas.find(f => f.id === selectedRecords[0]);
    if (!primeraFacturaSeleccionada) return;

    // Obtener los tickets seleccionados
    const ticketsSeleccionados = facturas
      .filter(f => selectedRecords.includes(f.id))
      .map(f => f.ticket);

    setDetalleFactura({ 
      productor: primeraFacturaSeleccionada.productor, 
      rfc: primeraFacturaSeleccionada.rfc, 
      tickets: ticketsSeleccionados 
    });
    setMostrarDetalle(true);
  };

  // Verificar si todos los seleccionados están listos para solicitar pago
  const todosListosParaPago = () => {
    if (selectedRecords.length === 0) return false;
    
    const facturasSeleccionadas = facturas.filter(f => selectedRecords.includes(f.id));
    return facturasSeleccionadas.every(factura => 
      obtenerStatus(factura).texto === 'LISTO PARA SOLICITAR PAGO'
    );
  };

  // Si estamos mostrando el detalle, renderizar la pantalla de detalle
  if (mostrarDetalle && detalleFactura) {
    // Si hay múltiples tickets, obtenerlos todos
    const entregas = detalleFactura.tickets.length > 1 
      ? obtenerEntregasPorTickets(selectedRecords)
      : obtenerEntregaPorTicket(detalleFactura.tickets[0]);

    return (
      <PantallaDetalleFacturacion
        productor={detalleFactura.productor}
        rfc={detalleFactura.rfc}
        onBack={() => {
          setMostrarDetalle(false);
          setSelectedRecords([]); // Limpiar selección al regresar
        }}
        entregas={entregas}
        onUpdateRfc={onUpdateRfc}
        onUpdateDocumentosStatus={onUpdateDocumentosStatus}
      />
    );
  }

  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="mb-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={onBack}
            className="text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl text-gray-700">Recepción de Facturas</h1>
        </div>

        {/* Historial */}
        <h2 className="text-xl text-gray-600 mb-4">Historial</h2>

        {/* Resumen de Status */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">Total del Día</div>
            <div className="text-2xl text-blue-800">
              {totalDelDia}
            </div>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">Con RFC</div>
            <div className="text-2xl text-green-800">
              {conRFC}
            </div>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">Sin RFC (Nuevos)</div>
            <div className="text-2xl text-yellow-800">
              {sinRFC}
            </div>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">Total Toneladas</div>
            <div className="text-2xl text-purple-800">
              {totalToneladas.toFixed(2)}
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
                value={filtros.ticket}
                onChange={(e) => setFiltros({ ...filtros, ticket: e.target.value })}
                className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 placeholder-gray-400 text-[15px]"
              />
            </div>
            <div>
              <input
                type="text"
                placeholder="Captura Productor"
                value={filtros.productor}
                onChange={(e) => setFiltros({ ...filtros, productor: e.target.value })}
                className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 placeholder-gray-400 text-[15px]"
              />
            </div>
            <div>
              <input
                type="text"
                placeholder="Captura RFC"
                value={filtros.rfc}
                onChange={(e) => setFiltros({ ...filtros, rfc: e.target.value })}
                className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 placeholder-gray-400 text-[15px]"
              />
            </div>
            <div>
              <input
                type="text"
                placeholder="Captura Fecha"
                value={filtros.fecha}
                onChange={(e) => setFiltros({ ...filtros, fecha: e.target.value })}
                className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 placeholder-gray-400 text-[15px]"
              />
            </div>
            <div>
              <select
                value={filtros.status}
                onChange={(e) => setFiltros({ ...filtros, status: e.target.value })}
                className="w-full border border-gray-400 rounded px-3 py-2 focus:outline-none focus:border-gray-600 text-[15px] bg-white"
              >
                <option value="">Todos los Status</option>
                <option value="PENDIENTE RFC">PENDIENTE RFC</option>
                <option value="PENDIENTE DOCUMENTOS">PENDIENTE DOCUMENTOS</option>
                <option value="PENDIENTE FACTURA XML">PENDIENTE FACTURA XML</option>
                <option value="LISTO PARA SOLICITAR PAGO">LISTO PARA SOLICITAR PAGO</option>
              </select>
            </div>
          </div>
          
          {/* Fila 2 */}
          <div className="grid grid-cols-5 gap-4">
            <div>
              <label className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  className="w-4 h-4"
                  checked={filtros.hoy}
                  onChange={(e) => setFiltros({ ...filtros, hoy: e.target.checked })}
                />
                <span>Hoy</span>
              </label>
            </div>
            <div className="flex items-center gap-2 col-span-2">
              <span>Fecha:</span>
              <input
                type="date"
                value={filtros.fechaInicio}
                onChange={(e) => setFiltros({ ...filtros, fechaInicio: e.target.value })}
                className="border border-gray-400 rounded px-2 py-1 focus:outline-none focus:border-gray-600"
              />
              <span>:</span>
              <input
                type="date"
                value={filtros.fechaFin}
                onChange={(e) => setFiltros({ ...filtros, fechaFin: e.target.value })}
                className="border border-gray-400 rounded px-2 py-1 focus:outline-none focus:border-gray-600"
              />
            </div>
            <div className="col-span-2 flex justify-end">
              <button 
                onClick={handleExportExcel}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors flex items-center gap-2"
              >
                <FileSpreadsheet size={20} />
                Exportar Excel
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          {/* Total a Pagar */}
          <div className="flex justify-end items-center mb-6">
            <div className="border-2 border-gray-400 rounded px-6 py-2">
              <span className="text-sm text-gray-600">TOTAL A PAGAR: </span>
              <span className="font-medium text-lg">
                ${totalAPagar.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Botón Ver Seleccionados / Enviar a Pagos y botón + */}
          <div className="mb-4 flex justify-between items-center">
            {selectedRecords.length > 0 && (
              todosListosParaPago() ? (
                <button 
                  onClick={handleEnviarAPagos}
                  className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 transition-colors flex items-center gap-2 font-semibold"
                >
                  ENVIAR A PAGOS ({selectedRecords.length})
                </button>
              ) : (
                <button 
                  onClick={handleVerSeleccionados}
                  className="bg-purple-600 text-white px-6 py-2 rounded hover:bg-purple-700 transition-colors flex items-center gap-2"
                >
                  <Eye size={20} />
                  Ver Seleccionados ({selectedRecords.length})
                </button>
              )
            )}
            <div className={selectedRecords.length > 0 ? 'ml-auto' : 'w-full flex justify-end'}>
              <button 
                className="bg-black text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-gray-800 transition-colors text-2xl"
              >
                +
              </button>
            </div>
          </div>

          {/* Tabla */}
          <div className="bg-white rounded-lg border-2 border-gray-300 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-200">
                <tr className="border-b border-gray-300">
                  <th className="px-4 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedRecords.length === facturasFiltradas.length && facturasFiltradas.length > 0}
                      onChange={handleSelectAll}
                      className="w-4 h-4"
                    />
                  </th>
                  <th className="px-4 py-3 text-left">#</th>
                  <th className="px-4 py-3 text-left">No. Ticket</th>
                  <th className="px-4 py-3 text-left">Fecha</th>
                  <th className="px-4 py-3 text-left">RFC</th>
                  <th className="px-4 py-3 text-left">Productor</th>
                  <th className="px-4 py-3 text-left">Toneladas</th>
                  <th className="px-4 py-3 text-left">Neto a pagar (KG)</th>
                  <th className="px-4 py-3 text-left">Precio</th>
                  <th className="px-4 py-3 text-left">Importe</th>
                  <th className="px-4 py-3 text-left">A pagar</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Ver</th>
                </tr>
              </thead>
              <tbody>
                {facturasFiltradas.map((factura, index) => {
                  const status = obtenerStatus(factura);
                  const puedeSeleccionar = status.texto === 'LISTO PARA SOLICITAR PAGO';
                  
                  return (
                    <tr 
                      key={factura.id} 
                      className={`border-b border-gray-300 hover:bg-gray-50 ${
                        factura.rfc === 'Pendiente RFC' ? 'bg-yellow-50' : ''
                      }`}
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedRecords.includes(factura.id)}
                          onChange={() => handleSelectRecord(factura.id)}
                          disabled={!puedeSeleccionar}
                          className={`w-4 h-4 ${puedeSeleccionar ? 'cursor-pointer' : 'cursor-not-allowed opacity-30'}`}
                          title={puedeSeleccionar ? 'Seleccionar para enviar a pagos' : 'No disponible - ' + status.texto}
                        />
                      </td>
                      <td className="px-4 py-3">{index + 1}</td>
                      <td className="px-4 py-3">{factura.ticket}</td>
                      <td className="px-4 py-3">{factura.fecha}</td>
                      <td className="px-4 py-3">
                        <span className={factura.rfc === 'Pendiente RFC' ? 'text-red-600 font-medium' : ''}>
                          {factura.rfc}
                        </span>
                      </td>
                      <td className="px-4 py-3">{factura.productor}</td>
                      <td className="px-4 py-3">{factura.toneladas}</td>
                      <td className="px-4 py-3">
                        {factura.netoAPagar.toLocaleString('en-US')}
                      </td>
                      <td className="px-4 py-3">{factura.precio}</td>
                      <td className="px-4 py-3">
                        ${factura.importe.toLocaleString('en-US')}
                      </td>
                      <td className="px-4 py-3">
                        ${factura.aPagar.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-3">
                        <span className={status.clase}>
                          {status.texto}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button 
                          className="text-blue-600 hover:text-blue-800"
                          onClick={() => handleVerFactura(factura.productor, factura.rfc, factura.ticket)}
                        >
                          <Eye size={20} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}