/**
 * DATABASE SETUP - Tablas para flujo de Boletas
 * 
 * Nota: En el entorno de Figma Make con Supabase, las tablas deben crearse
 * manualmente en el panel de Supabase o usando la tabla KV existente.
 * 
 * Este archivo proporciona las estructuras y funciones helper para trabajar
 * con los datos del sistema de manejo de granos.
 */

import { createClient } from "jsr:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";

// Crear cliente Supabase con service role key
export function getSupabaseAdmin() {
  return createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  );
}

/**
 * Inicializa el almacenamiento usando la tabla KV existente
 * Estructura de claves:
 * - productores:{id} -> datos del productor
 * - compradores:{id} -> datos del comprador  
 * - boletas:{ticket} -> datos de la boleta
 * - tickets_bascula:{ticket} -> datos del ticket
 * - precios_config:{id} -> configuración de precios
 * - silos:{id} -> información de silos
 * - preliquidaciones:{ticket} -> datos de preliquidación
 * - facturas:{ticket} -> datos de facturación
 * - documentos:{productorid} -> documentos del productor
 * - pagos:{ticket} -> información de pagos
 */
export async function initializeTables() {
  try {
    // Crear datos de ejemplo inicial
    console.log('✅ Sistema inicializado usando tabla KV');
    console.log('📋 Estructura de claves:');
    console.log('   - productores:{id}');
    console.log('   - compradores:{id}');
    console.log('   - boletas:{ticket}');
    console.log('   - tickets_bascula:{ticket}');
    console.log('   - precios_config:{id}');
    console.log('   - silos:{id}');
    console.log('   - preliquidaciones:{ticket}');
    console.log('   - facturas:{ticket}');
    console.log('   - documentos:{productorid}');
    console.log('   - pagos:{ticket}');
    
    return {
      success: true,
      message: 'Sistema inicializado correctamente usando tabla KV',
    };
    
  } catch (error) {
    console.error('❌ Error al inicializar:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Inserta datos de ejemplo para desarrollo
 */
export async function seedData() {
  try {
    // Insertar productores de ejemplo
    const productores = [
      {
        id: 'prod-001',
        nombre: 'Juan Pérez García',
        rfc: 'PEGJ800101XXX',
        tipo_persona: 'fisica',
        telefono: '6441234567',
        email: 'juan.perez@example.com'
      },
      {
        id: 'prod-002',
        nombre: 'María González López',
        rfc: 'GOLM850202XXX',
        tipo_persona: 'fisica',
        telefono: '6447654321',
        email: 'maria.gonzalez@example.com'
      },
      {
        id: 'prod-003',
        nombre: 'Agroindustrias del Norte SA de CV',
        rfc: 'ANO901010XXX',
        tipo_persona: 'moral',
        telefono: '6449876543',
        email: 'contacto@agroindustrias.com'
      }
    ];

    // Insertar compradores de ejemplo
    const compradores = [
      {
        id: 'comp-001',
        nombre: 'Exportadora de Granos SA',
        rfc: 'EGS950101XXX',
        telefono: '6441111111',
        email: 'ventas@exportadora.com'
      },
      {
        id: 'comp-002',
        nombre: 'Comercializadora Alazán',
        rfc: 'CAL960202XXX',
        telefono: '6442222222',
        email: 'compras@alazan.com'
      }
    ];

    // Guardar en KV store
    for (const prod of productores) {
      await kv.set(`productores:${prod.id}`, JSON.stringify(prod));
    }

    for (const comp of compradores) {
      await kv.set(`compradores:${comp.id}`, JSON.stringify(comp));
    }

    console.log('✅ Datos de ejemplo insertados');
    
    return {
      success: true,
      productores,
      compradores,
      message: 'Datos de ejemplo insertados correctamente'
    };
    
  } catch (error) {
    console.error('❌ Error al insertar datos:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Obtener todos los productores
 */
export async function getProductores() {
  const items = await kv.getByPrefix('productores:');
  return items.map(item => JSON.parse(item.value));
}

/**
 * Crear un nuevo productor
 */
export async function createProductor(data: any) {
  const id = `prod-${Date.now()}`;
  const productor = { id, ...data };
  await kv.set(`productores:${id}`, JSON.stringify(productor));
  return productor;
}

/**
 * Obtener todos los compradores
 */
export async function getCompradores() {
  const items = await kv.getByPrefix('compradores:');
  return items.map(item => JSON.parse(item.value));
}

/**
 * Crear un nuevo comprador
 */
export async function createComprador(data: any) {
  const id = `comp-${Date.now()}`;
  const comprador = { id, ...data };
  await kv.set(`compradores:${id}`, JSON.stringify(comprador));
  return comprador;
}

/**
 * Obtener todas las boletas
 */
export async function getBoletas(status?: string) {
  const items = await kv.getByPrefix('boletas:');
  let boletas = items.map(item => JSON.parse(item.value));
  
  if (status) {
    boletas = boletas.filter(b => b.status === status);
  }
  
  return boletas.sort((a, b) => b.numero_ticket - a.numero_ticket);
}

/**
 * Obtener una boleta por número de ticket
 */
export async function getBoleta(ticket: number) {
  const value = await kv.get(`boletas:${ticket}`);
  return value ? JSON.parse(value) : null;
}

/**
 * Crear una nueva boleta
 */
export async function createBoleta(data: any) {
  const boleta = {
    ...data,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  await kv.set(`boletas:${data.numero_ticket}`, JSON.stringify(boleta));
  return boleta;
}

/**
 * Actualizar una boleta
 */
export async function updateBoleta(ticket: number, data: any) {
  const existing = await getBoleta(ticket);
  if (!existing) {
    throw new Error('Boleta no encontrada');
  }
  
  const updated = {
    ...existing,
    ...data,
    updated_at: new Date().toISOString()
  };
  
  await kv.set(`boletas:${ticket}`, JSON.stringify(updated));
  return updated;
}

/**
 * Actualizar solo el status de una boleta
 */
export async function updateBoletaStatus(ticket: number, status: string) {
  return updateBoleta(ticket, { status });
}

// ============================================
// 🔧 CONFIGURACIÓN DE PRECIOS
// ============================================

/**
 * Obtener configuración de precios activa
 */
export async function getPreciosConfig() {
  const items = await kv.getByPrefix('precios_config:');
  return items.map(item => JSON.parse(item.value));
}

/**
 * Obtener configuración de precio por ID
 */
export async function getPrecioConfig(id: string) {
  const value = await kv.get(`precios_config:${id}`);
  return value ? JSON.parse(value) : null;
}

/**
 * Crear nueva configuración de precios
 */
export async function createPrecioConfig(data: any) {
  const id = `precio-${Date.now()}`;
  const config = {
    id,
    ...data,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  await kv.set(`precios_config:${id}`, JSON.stringify(config));
  return config;
}

/**
 * Actualizar configuración de precios
 */
export async function updatePrecioConfig(id: string, data: any) {
  const existing = await getPrecioConfig(id);
  if (!existing) {
    throw new Error('Configuración de precio no encontrada');
  }
  
  const updated = {
    ...existing,
    ...data,
    updated_at: new Date().toISOString()
  };
  
  await kv.set(`precios_config:${id}`, JSON.stringify(updated));
  return updated;
}

// ============================================
// 🏭 SILOS
// ============================================

/**
 * Obtener todos los silos
 */
export async function getSilos() {
  const items = await kv.getByPrefix('silos:');
  return items.map(item => JSON.parse(item.value));
}

/**
 * Obtener un silo por ID
 */
export async function getSilo(id: string) {
  const value = await kv.get(`silos:${id}`);
  return value ? JSON.parse(value) : null;
}

/**
 * Crear nuevo silo
 */
export async function createSilo(data: any) {
  const id = `silo-${Date.now()}`;
  const silo = {
    id,
    ...data,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  await kv.set(`silos:${id}`, JSON.stringify(silo));
  return silo;
}

/**
 * Actualizar silo
 */
export async function updateSilo(id: string, data: any) {
  const existing = await getSilo(id);
  if (!existing) {
    throw new Error('Silo no encontrado');
  }
  
  const updated = {
    ...existing,
    ...data,
    updated_at: new Date().toISOString()
  };
  
  await kv.set(`silos:${id}`, JSON.stringify(updated));
  return updated;
}

// ============================================
// 💰 PRELIQUIDACIONES
// ============================================

/**
 * Obtener todas las preliquidaciones
 */
export async function getPreliquidaciones() {
  const items = await kv.getByPrefix('preliquidaciones:');
  return items.map(item => JSON.parse(item.value)).sort((a, b) => b.ticket - a.ticket);
}

/**
 * Obtener preliquidación por ticket
 */
export async function getPreliquidacion(ticket: number) {
  const value = await kv.get(`preliquidaciones:${ticket}`);
  return value ? JSON.parse(value) : null;
}

/**
 * Crear nueva preliquidación
 */
export async function createPreliquidacion(data: any) {
  const preliquidacion = {
    ...data,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  await kv.set(`preliquidaciones:${data.ticket}`, JSON.stringify(preliquidacion));
  return preliquidacion;
}

/**
 * Actualizar preliquidación
 */
export async function updatePreliquidacion(ticket: number, data: any) {
  const existing = await getPreliquidacion(ticket);
  if (!existing) {
    throw new Error('Preliquidación no encontrada');
  }
  
  const updated = {
    ...existing,
    ...data,
    updated_at: new Date().toISOString()
  };
  
  await kv.set(`preliquidaciones:${ticket}`, JSON.stringify(updated));
  return updated;
}

// ============================================
// 📄 FACTURAS
// ============================================

/**
 * Obtener todas las facturas
 */
export async function getFacturas(statusFactura?: string) {
  const items = await kv.getByPrefix('facturas:');
  let facturas = items.map(item => JSON.parse(item.value));
  
  if (statusFactura) {
    facturas = facturas.filter(f => f.statusFactura === statusFactura);
  }
  
  return facturas.sort((a, b) => b.ticket - a.ticket);
}

/**
 * Obtener factura por ticket
 */
export async function getFactura(ticket: number) {
  const value = await kv.get(`facturas:${ticket}`);
  return value ? JSON.parse(value) : null;
}

/**
 * Crear nueva factura
 */
export async function createFactura(data: any) {
  const factura = {
    ...data,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  await kv.set(`facturas:${data.ticket}`, JSON.stringify(factura));
  return factura;
}

/**
 * Actualizar factura
 */
export async function updateFactura(ticket: number, data: any) {
  const existing = await getFactura(ticket);
  if (!existing) {
    throw new Error('Factura no encontrada');
  }
  
  const updated = {
    ...existing,
    ...data,
    updated_at: new Date().toISOString()
  };
  
  await kv.set(`facturas:${ticket}`, JSON.stringify(updated));
  return updated;
}

/**
 * Actualizar solo el status de una factura
 */
export async function updateFacturaStatus(ticket: number, statusFactura: string) {
  return updateFactura(ticket, { statusFactura });
}

// ============================================
// 📎 DOCUMENTOS DE PRODUCTOR
// ============================================

/**
 * Obtener documentos de un productor
 */
export async function getDocumentosProductor(productorId: string) {
  const value = await kv.get(`documentos:${productorId}`);
  return value ? JSON.parse(value) : null;
}

/**
 * Crear/Actualizar documentos de productor
 */
export async function saveDocumentosProductor(productorId: string, data: any) {
  const existing = await getDocumentosProductor(productorId);
  
  const documentos = {
    productor_id: productorId,
    ...existing,
    ...data,
    updated_at: new Date().toISOString()
  };
  
  await kv.set(`documentos:${productorId}`, JSON.stringify(documentos));
  return documentos;
}

// ============================================
// 💳 PAGOS
// ============================================

/**
 * Obtener todos los pagos
 */
export async function getPagos(statusPago?: string) {
  const items = await kv.getByPrefix('pagos:');
  let pagos = items.map(item => JSON.parse(item.value));
  
  if (statusPago) {
    pagos = pagos.filter(p => p.statusPago === statusPago);
  }
  
  return pagos.sort((a, b) => b.ticket - a.ticket);
}

/**
 * Obtener pago por ticket
 */
export async function getPago(ticket: number) {
  const value = await kv.get(`pagos:${ticket}`);
  return value ? JSON.parse(value) : null;
}

/**
 * Crear nuevo pago
 */
export async function createPago(data: any) {
  const pago = {
    ...data,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  await kv.set(`pagos:${data.ticket}`, JSON.stringify(pago));
  return pago;
}

/**
 * Actualizar pago
 */
export async function updatePago(ticket: number, data: any) {
  const existing = await getPago(ticket);
  if (!existing) {
    throw new Error('Pago no encontrado');
  }
  
  const updated = {
    ...existing,
    ...data,
    updated_at: new Date().toISOString()
  };
  
  await kv.set(`pagos:${ticket}`, JSON.stringify(updated));
  return updated;
}

/**
 * Actualizar solo el status de un pago
 */
export async function updatePagoStatus(ticket: number, statusPago: string) {
  return updatePago(ticket, { statusPago });
}

// ============================================
// 🎫 TICKETS DE BÁSCULA
// ============================================

/**
 * Obtener todos los tickets de báscula
 */
export async function getTicketsBascula() {
  const items = await kv.getByPrefix('tickets_bascula:');
  return items.map(item => JSON.parse(item.value)).sort((a, b) => b.ticket - a.ticket);
}

/**
 * Obtener ticket de báscula por número
 */
export async function getTicketBascula(ticket: number) {
  const value = await kv.get(`tickets_bascula:${ticket}`);
  return value ? JSON.parse(value) : null;
}

/**
 * Crear nuevo ticket de báscula
 */
export async function createTicketBascula(data: any) {
  const ticketBascula = {
    ...data,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  await kv.set(`tickets_bascula:${data.ticket}`, JSON.stringify(ticketBascula));
  return ticketBascula;
}

/**
 * Actualizar ticket de báscula
 */
export async function updateTicketBascula(ticket: number, data: any) {
  const existing = await getTicketBascula(ticket);
  if (!existing) {
    throw new Error('Ticket de báscula no encontrado');
  }
  
  const updated = {
    ...existing,
    ...data,
    updated_at: new Date().toISOString()
  };
  
  await kv.set(`tickets_bascula:${ticket}`, JSON.stringify(updated));
  return updated;
}