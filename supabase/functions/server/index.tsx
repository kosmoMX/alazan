import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import * as db from "./database.tsx";
import { createClient } from "jsr:@supabase/supabase-js@2";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-fedc4f18/health", (c) => {
  return c.json({ status: "ok" });
});

// Inicializar tablas de base de datos
app.post("/make-server-fedc4f18/db/initialize", async (c) => {
  try {
    const result = await db.initializeTables();
    return c.json(result);
  } catch (error) {
    console.error('Error inicializando BD:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// Insertar datos de ejemplo
app.post("/make-server-fedc4f18/db/seed", async (c) => {
  try {
    const result = await db.seedData();
    return c.json(result);
  } catch (error) {
    console.error('Error insertando datos de ejemplo:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// CRUD para productores
app.get("/make-server-fedc4f18/productores", async (c) => {
  try {
    const productores = await db.getProductores();
    return c.json({ success: true, data: productores });
  } catch (error) {
    console.error('Error obteniendo productores:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.post("/make-server-fedc4f18/productores", async (c) => {
  try {
    const body = await c.req.json();
    const productor = await db.createProductor(body);
    return c.json({ success: true, data: productor });
  } catch (error) {
    console.error('Error creando productor:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// CRUD para compradores
app.get("/make-server-fedc4f18/compradores", async (c) => {
  try {
    const compradores = await db.getCompradores();
    return c.json({ success: true, data: compradores });
  } catch (error) {
    console.error('Error obteniendo compradores:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.post("/make-server-fedc4f18/compradores", async (c) => {
  try {
    const body = await c.req.json();
    const comprador = await db.createComprador(body);
    return c.json({ success: true, data: comprador });
  } catch (error) {
    console.error('Error creando comprador:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// CRUD para boletas
app.get("/make-server-fedc4f18/boletas", async (c) => {
  try {
    const status = c.req.query('status');
    const boletas = await db.getBoletas(status);
    return c.json({ success: true, data: boletas });
  } catch (error) {
    console.error('Error obteniendo boletas:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.get("/make-server-fedc4f18/boletas/:ticket", async (c) => {
  try {
    const ticket = parseInt(c.req.param('ticket'));
    const boleta = await db.getBoleta(ticket);
    if (!boleta) {
      return c.json({ success: false, error: 'Boleta no encontrada' }, 404);
    }
    return c.json({ success: true, data: boleta });
  } catch (error) {
    console.error('Error obteniendo boleta:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.post("/make-server-fedc4f18/boletas", async (c) => {
  try {
    const body = await c.req.json();
    const boleta = await db.createBoleta(body);
    return c.json({ success: true, data: boleta });
  } catch (error) {
    console.error('Error creando boleta:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.put("/make-server-fedc4f18/boletas/:ticket", async (c) => {
  try {
    const ticket = parseInt(c.req.param('ticket'));
    const body = await c.req.json();
    const boleta = await db.updateBoleta(ticket, body);
    return c.json({ success: true, data: boleta });
  } catch (error) {
    console.error('Error actualizando boleta:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// Actualizar status de boleta (acción específica)
app.post("/make-server-fedc4f18/boletas/:ticket/status", async (c) => {
  try {
    const ticket = parseInt(c.req.param('ticket'));
    const { status } = await c.req.json();
    const boleta = await db.updateBoletaStatus(ticket, status);
    return c.json({ success: true, data: boleta });
  } catch (error) {
    console.error('Error actualizando status de boleta:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ============================================
// 🔧 ENDPOINTS PARA CONFIGURACIÓN DE PRECIOS
// ============================================

app.get("/make-server-fedc4f18/precios-config", async (c) => {
  try {
    const precios = await db.getPreciosConfig();
    return c.json({ success: true, data: precios });
  } catch (error) {
    console.error('Error obteniendo configuración de precios:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.get("/make-server-fedc4f18/precios-config/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const precio = await db.getPrecioConfig(id);
    if (!precio) {
      return c.json({ success: false, error: 'Configuración no encontrada' }, 404);
    }
    return c.json({ success: true, data: precio });
  } catch (error) {
    console.error('Error obteniendo configuración de precio:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.post("/make-server-fedc4f18/precios-config", async (c) => {
  try {
    const body = await c.req.json();
    const precio = await db.createPrecioConfig(body);
    return c.json({ success: true, data: precio });
  } catch (error) {
    console.error('Error creando configuración de precio:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.put("/make-server-fedc4f18/precios-config/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    const precio = await db.updatePrecioConfig(id, body);
    return c.json({ success: true, data: precio });
  } catch (error) {
    console.error('Error actualizando configuración de precio:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ============================================
// 🏭 ENDPOINTS PARA SILOS
// ============================================

app.get("/make-server-fedc4f18/silos", async (c) => {
  try {
    const silos = await db.getSilos();
    return c.json({ success: true, data: silos });
  } catch (error) {
    console.error('Error obteniendo silos:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.post("/make-server-fedc4f18/silos", async (c) => {
  try {
    const body = await c.req.json();
    const silo = await db.createSilo(body);
    return c.json({ success: true, data: silo });
  } catch (error) {
    console.error('Error creando silo:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.put("/make-server-fedc4f18/silos/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    const silo = await db.updateSilo(id, body);
    return c.json({ success: true, data: silo });
  } catch (error) {
    console.error('Error actualizando silo:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ============================================
// 💰 ENDPOINTS PARA PRELIQUIDACIONES
// ============================================

app.get("/make-server-fedc4f18/preliquidaciones", async (c) => {
  try {
    const preliquidaciones = await db.getPreliquidaciones();
    return c.json({ success: true, data: preliquidaciones });
  } catch (error) {
    console.error('Error obteniendo preliquidaciones:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.get("/make-server-fedc4f18/preliquidaciones/:ticket", async (c) => {
  try {
    const ticket = parseInt(c.req.param('ticket'));
    const preliquidacion = await db.getPreliquidacion(ticket);
    if (!preliquidacion) {
      return c.json({ success: false, error: 'Preliquidación no encontrada' }, 404);
    }
    return c.json({ success: true, data: preliquidacion });
  } catch (error) {
    console.error('Error obteniendo preliquidación:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.post("/make-server-fedc4f18/preliquidaciones", async (c) => {
  try {
    const body = await c.req.json();
    const preliquidacion = await db.createPreliquidacion(body);
    return c.json({ success: true, data: preliquidacion });
  } catch (error) {
    console.error('Error creando preliquidación:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.put("/make-server-fedc4f18/preliquidaciones/:ticket", async (c) => {
  try {
    const ticket = parseInt(c.req.param('ticket'));
    const body = await c.req.json();
    const preliquidacion = await db.updatePreliquidacion(ticket, body);
    return c.json({ success: true, data: preliquidacion });
  } catch (error) {
    console.error('Error actualizando preliquidación:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ============================================
// 📄 ENDPOINTS PARA FACTURAS
// ============================================

app.get("/make-server-fedc4f18/facturas", async (c) => {
  try {
    const statusFactura = c.req.query('statusFactura');
    const facturas = await db.getFacturas(statusFactura);
    return c.json({ success: true, data: facturas });
  } catch (error) {
    console.error('Error obteniendo facturas:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.get("/make-server-fedc4f18/facturas/:ticket", async (c) => {
  try {
    const ticket = parseInt(c.req.param('ticket'));
    const factura = await db.getFactura(ticket);
    if (!factura) {
      return c.json({ success: false, error: 'Factura no encontrada' }, 404);
    }
    return c.json({ success: true, data: factura });
  } catch (error) {
    console.error('Error obteniendo factura:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.post("/make-server-fedc4f18/facturas", async (c) => {
  try {
    const body = await c.req.json();
    const factura = await db.createFactura(body);
    return c.json({ success: true, data: factura });
  } catch (error) {
    console.error('Error creando factura:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.put("/make-server-fedc4f18/facturas/:ticket", async (c) => {
  try {
    const ticket = parseInt(c.req.param('ticket'));
    const body = await c.req.json();
    const factura = await db.updateFactura(ticket, body);
    return c.json({ success: true, data: factura });
  } catch (error) {
    console.error('Error actualizando factura:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.post("/make-server-fedc4f18/facturas/:ticket/status", async (c) => {
  try {
    const ticket = parseInt(c.req.param('ticket'));
    const { statusFactura } = await c.req.json();
    const factura = await db.updateFacturaStatus(ticket, statusFactura);
    return c.json({ success: true, data: factura });
  } catch (error) {
    console.error('Error actualizando status de factura:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ============================================
// 📎 ENDPOINTS PARA DOCUMENTOS DE PRODUCTOR
// ============================================

app.get("/make-server-fedc4f18/documentos/:productorId", async (c) => {
  try {
    const productorId = c.req.param('productorId');
    const documentos = await db.getDocumentosProductor(productorId);
    return c.json({ success: true, data: documentos });
  } catch (error) {
    console.error('Error obteniendo documentos de productor:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.post("/make-server-fedc4f18/documentos/:productorId", async (c) => {
  try {
    const productorId = c.req.param('productorId');
    const body = await c.req.json();
    const documentos = await db.saveDocumentosProductor(productorId, body);
    return c.json({ success: true, data: documentos });
  } catch (error) {
    console.error('Error guardando documentos de productor:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ============================================
// 💳 ENDPOINTS PARA PAGOS
// ============================================

app.get("/make-server-fedc4f18/pagos", async (c) => {
  try {
    const statusPago = c.req.query('statusPago');
    const pagos = await db.getPagos(statusPago);
    return c.json({ success: true, data: pagos });
  } catch (error) {
    console.error('Error obteniendo pagos:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.get("/make-server-fedc4f18/pagos/:ticket", async (c) => {
  try {
    const ticket = parseInt(c.req.param('ticket'));
    const pago = await db.getPago(ticket);
    if (!pago) {
      return c.json({ success: false, error: 'Pago no encontrado' }, 404);
    }
    return c.json({ success: true, data: pago });
  } catch (error) {
    console.error('Error obteniendo pago:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.post("/make-server-fedc4f18/pagos", async (c) => {
  try {
    const body = await c.req.json();
    const pago = await db.createPago(body);
    return c.json({ success: true, data: pago });
  } catch (error) {
    console.error('Error creando pago:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.put("/make-server-fedc4f18/pagos/:ticket", async (c) => {
  try {
    const ticket = parseInt(c.req.param('ticket'));
    const body = await c.req.json();
    const pago = await db.updatePago(ticket, body);
    return c.json({ success: true, data: pago });
  } catch (error) {
    console.error('Error actualizando pago:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.post("/make-server-fedc4f18/pagos/:ticket/status", async (c) => {
  try {
    const ticket = parseInt(c.req.param('ticket'));
    const { statusPago } = await c.req.json();
    const pago = await db.updatePagoStatus(ticket, statusPago);
    return c.json({ success: true, data: pago });
  } catch (error) {
    console.error('Error actualizando status de pago:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ============================================
// 🎫 ENDPOINTS PARA TICKETS DE BÁSCULA
// ============================================

app.get("/make-server-fedc4f18/tickets-bascula", async (c) => {
  try {
    const tickets = await db.getTicketsBascula();
    return c.json({ success: true, data: tickets });
  } catch (error) {
    console.error('Error obteniendo tickets de báscula:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.get("/make-server-fedc4f18/tickets-bascula/:ticket", async (c) => {
  try {
    const ticket = parseInt(c.req.param('ticket'));
    const ticketBascula = await db.getTicketBascula(ticket);
    if (!ticketBascula) {
      return c.json({ success: false, error: 'Ticket no encontrado' }, 404);
    }
    return c.json({ success: true, data: ticketBascula });
  } catch (error) {
    console.error('Error obteniendo ticket de báscula:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.post("/make-server-fedc4f18/tickets-bascula", async (c) => {
  try {
    const body = await c.req.json();
    const ticketBascula = await db.createTicketBascula(body);
    return c.json({ success: true, data: ticketBascula });
  } catch (error) {
    console.error('Error creando ticket de báscula:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.put("/make-server-fedc4f18/tickets-bascula/:ticket", async (c) => {
  try {
    const ticket = parseInt(c.req.param('ticket'));
    const body = await c.req.json();
    const ticketBascula = await db.updateTicketBascula(ticket, body);
    return c.json({ success: true, data: ticketBascula });
  } catch (error) {
    console.error('Error actualizando ticket de báscula:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

Deno.serve(app.fetch);