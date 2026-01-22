import { useState } from 'react';
import { ArrowLeft, Printer, ChevronDown, ChevronUp, Upload, X } from 'lucide-react';

interface PantallaCesionDerechosProps {
  onBack: () => void;
  onGuardar?: (datos: {
    nuevoProductor: string;
    documentoEscaneado: File | null;
    nombreProductor: string;
    rfcProductor: string;
    origenProductor: string;
    municipioProductor: string;
    identificacionOficial: string;
    constanciaSituacionFiscal: string;
    opinionCumplimiento: string;
    otroArchivo: string;
  }) => void;
  ticket: string;
  fecha: string;
  comprador: string;
  productorAnterior: string;
  datosEntrega: {
    boleta: {
      productor: string;
      telefono: string;
      municipio: string;
      humedad: string;
      impurezas: string;
      r1: string;
      r2: string;
    };
    preliquidacion: {
      kgLiquidar: string;
      precio: string;
    };
  };
}

export function PantallaCesionDerechos({ 
  onBack, 
  onGuardar,
  ticket, 
  fecha, 
  comprador,
  productorAnterior,
  datosEntrega 
}: PantallaCesionDerechosProps) {
  const [nuevoProductor, setNuevoProductor] = useState('');
  const [documentoGenerado, setDocumentoGenerado] = useState(false);
  const [expandidoInfoGeneral, setExpandidoInfoGeneral] = useState(true);
  
  // Estados para información del productor
  const [nombreProductor, setNombreProductor] = useState('');
  const [rfcProductor, setRfcProductor] = useState('');
  const [origenProductor, setOrigenProductor] = useState('');
  const [municipioProductor, setMunicipioProductor] = useState('');
  
  // Estados para archivos
  const [documentoEscaneado, setDocumentoEscaneado] = useState<File | null>(null);
  const [archivosAdjuntos, setArchivosAdjuntos] = useState<File[]>([]);
  const [identificacionOficial, setIdentificacionOficial] = useState<string>('');
  const [constanciaSituacionFiscal, setConstanciaSituacionFiscal] = useState<string>('');
  const [opinionCumplimiento, setOpinionCumplimiento] = useState<string>('');
  const [otroArchivo, setOtroArchivo] = useState<string>('');

  const handleGenerarDocumento = () => {
    if (!nuevoProductor.trim()) {
      alert('Por favor ingrese el nombre del nuevo productor/beneficiario');
      return;
    }
    setDocumentoGenerado(true);
  };

  const handleImprimir = () => {
    window.print();
  };

  const handleDocumentoEscaneado = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setDocumentoEscaneado(e.target.files[0]);
    }
  };

  const handleEliminarDocumento = () => {
    setDocumentoEscaneado(null);
  };

  const handleArchivosAdjuntos = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const nuevosArchivos = Array.from(e.target.files);
      setArchivosAdjuntos([...archivosAdjuntos, ...nuevosArchivos]);
    }
  };

  const handleEliminarArchivo = (index: number) => {
    setArchivosAdjuntos(archivosAdjuntos.filter((_, i) => i !== index));
  };

  const handleIdentificacionOficial = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setIdentificacionOficial(e.target.files[0].name);
    }
  };

  const handleEliminarIdentificacionOficial = () => {
    setIdentificacionOficial('');
  };

  const handleConstanciaSituacionFiscal = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setConstanciaSituacionFiscal(e.target.files[0].name);
    }
  };

  const handleEliminarConstanciaSituacionFiscal = () => {
    setConstanciaSituacionFiscal('');
  };

  const handleOpinionCumplimiento = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setOpinionCumplimiento(e.target.files[0].name);
    }
  };

  const handleEliminarOpinionCumplimiento = () => {
    setOpinionCumplimiento('');
  };

  const handleOtroArchivo = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setOtroArchivo(e.target.files[0].name);
    }
  };

  const handleEliminarOtroArchivo = () => {
    setOtroArchivo('');
  };

  const handleGuardar = () => {
    if (onGuardar) {
      onGuardar({
        nuevoProductor,
        documentoEscaneado,
        nombreProductor,
        rfcProductor,
        origenProductor,
        municipioProductor,
        identificacionOficial,
        constanciaSituacionFiscal,
        opinionCumplimiento,
        otroArchivo
      });
    }
    onBack();
  };

  // Calcular total a pagar
  const kgLiquidar = parseFloat(datosEntrega.preliquidacion.kgLiquidar.replace(/,/g, '')) || 0;
  const precio = parseFloat(datosEntrega.preliquidacion.precio.replace(/[$,]/g, '')) || 0;
  const totalAPagar = (kgLiquidar * precio).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  return (
    <div className="flex-1 overflow-auto bg-gray-100">
      {/* Header */}
      <div className="bg-orange-500 text-white px-6 py-4 flex items-center gap-4">
        <button
          onClick={onBack}
          className="text-white hover:text-gray-200"
        >
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-2xl font-medium">Cesión de Derechos del Ticket</h1>
      </div>

      <div className="p-6 max-w-5xl mx-auto">
        {/* Datos del Ticket */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="bg-orange-500 text-white px-4 py-3 rounded-t">
            <h2 className="text-lg font-medium">Datos del Ticket</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-3 gap-6">
              <div>
                <label className="block text-sm mb-2 font-medium">No. Ticket</label>
                <input
                  type="text"
                  value={ticket}
                  readOnly
                  className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm mb-2 font-medium">Fecha</label>
                <input
                  type="text"
                  value={fecha}
                  readOnly
                  className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm mb-2 font-medium">Comprador</label>
                <input
                  type="text"
                  value={comprador}
                  readOnly
                  className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Nombre del Nuevo Productor/Beneficiario */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="bg-orange-500 text-white px-4 py-3 rounded-t">
            <h2 className="text-lg font-medium">Nuevo Productor/Beneficiario</h2>
          </div>
          <div className="p-6">
            <label className="block text-sm mb-2 font-medium">Nombre Completo</label>
            <input
              type="text"
              value={nuevoProductor}
              onChange={(e) => setNuevoProductor(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2"
              placeholder="Ingrese el nombre completo del nuevo productor/beneficiario"
              disabled={documentoGenerado}
            />
          </div>
        </div>

        {/* Botón para Generar Documento */}
        {!documentoGenerado && (
          <div className="flex justify-center mb-6">
            <button 
              onClick={handleGenerarDocumento}
              className="bg-purple-700 text-white px-12 py-3 rounded-lg hover:bg-purple-800 transition-colors font-medium text-lg"
            >
              Generar Documento de Endoso
            </button>
          </div>
        )}

        {/* Documento de Endoso Generado */}
        {documentoGenerado && (
          <>
            <div className="bg-white rounded-lg shadow-lg mb-6 border-2 border-purple-700">
              <div className="bg-purple-700 text-white px-4 py-3 rounded-t flex items-center justify-between">
                <h2 className="text-lg font-medium">Documento de Endoso</h2>
                <button 
                  onClick={handleImprimir}
                  className="bg-white text-purple-700 px-4 py-2 rounded hover:bg-gray-100 transition-colors font-medium flex items-center gap-2"
                >
                  <Printer size={18} />
                  Imprimir
                </button>
              </div>
              <div className="p-8">
                {/* Contenido del Documento */}
                <div className="space-y-6">
                  <div className="text-center mb-8">
                    <h3 className="text-2xl font-bold mb-2">CARTA DE CESIÓN DE DERECHOS</h3>
                    <p className="text-sm text-gray-600">Ticket No. {ticket}</p>
                  </div>

                  <div className="text-justify space-y-4 leading-relaxed">
                    <p>
                      Por medio de la presente, yo <span className="font-bold underline">{productorAnterior}</span>, 
                      en mi carácter de PRODUCTOR CEDENTE y titular de los derechos del Ticket No. <span className="font-bold">{ticket}</span> 
                      {' '}con fecha <span className="font-bold">{fecha}</span>, manifiesto mi voluntad de ceder todos los derechos 
                      y obligaciones derivados del mismo.
                    </p>

                    <div className="bg-gray-50 p-4 rounded border border-gray-300 my-4">
                      <h4 className="font-bold mb-3">DATOS DEL TICKET:</h4>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div><span className="font-semibold">No. Ticket:</span> {ticket}</div>
                        <div><span className="font-semibold">Fecha:</span> {fecha}</div>
                        <div><span className="font-semibold">Comprador:</span> {comprador}</div>
                        <div><span className="font-semibold">KG a Liquidar:</span> {datosEntrega.preliquidacion.kgLiquidar}</div>
                        <div><span className="font-semibold">Precio:</span> {datosEntrega.preliquidacion.precio}</div>
                        <div><span className="font-semibold">Total a Pagar:</span> ${totalAPagar}</div>
                      </div>
                    </div>

                    <p>
                      CEDO en favor de <span className="font-bold underline">{nuevoProductor}</span>, en adelante 
                      el CESIONARIO o NUEVO BENEFICIARIO, todos los derechos y beneficios económicos derivados 
                      del Ticket antes mencionado, incluyendo pero no limitado a:
                    </p>

                    <ul className="list-disc list-inside space-y-2 ml-4">
                      <li>El derecho a recibir el pago total por la cantidad de <span className="font-bold">${totalAPagar} MXN</span></li>
                      <li>El derecho a cobrar los <span className="font-bold">{datosEntrega.preliquidacion.kgLiquidar} KG</span> liquidados</li>
                      <li>Cualquier otro derecho o beneficio derivado de la transacción</li>
                    </ul>

                    <p>
                      El CESIONARIO acepta asumir todos los derechos cedidos y se compromete a cumplir con las 
                      obligaciones correspondientes.
                    </p>

                    <p>
                      Ambas partes manifiestan que la presente cesión se realiza de manera libre, voluntaria y 
                      sin ningún tipo de coacción, deslindando de cualquier responsabilidad entre las partes.
                    </p>

                    <div className="mt-12 pt-8 border-t border-gray-300">
                      <div className="grid grid-cols-2 gap-12">
                        <div className="text-center">
                          <div className="border-t-2 border-gray-800 pt-2 mt-20">
                            <p className="font-bold">{productorAnterior}</p>
                            <p className="text-sm text-gray-600">PRODUCTOR CEDENTE</p>
                            <p className="text-sm text-gray-600">Firma</p>
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="border-t-2 border-gray-800 pt-2 mt-20">
                            <p className="font-bold">{nuevoProductor}</p>
                            <p className="text-sm text-gray-600">NUEVO BENEFICIARIO</p>
                            <p className="text-sm text-gray-600">Firma</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 text-center text-sm text-gray-600">
                      <p>Fecha de emisión: {new Date().toLocaleDateString('es-MX', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Documento Escaneado */}
            <div className="bg-white rounded-lg shadow-sm mb-6">
              <div className="bg-orange-500 text-white px-4 py-3 rounded-t">
                <h2 className="text-lg font-medium">Documento Escaneado</h2>
              </div>
              <div className="p-6">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8">
                  {!documentoEscaneado ? (
                    <div className="text-center">
                      <Upload size={48} className="mx-auto mb-4 text-gray-400" />
                      <p className="text-gray-600 mb-4">Cargar documento escaneado firmado</p>
                      <label className="bg-purple-700 text-white px-6 py-2 rounded-lg hover:bg-purple-800 transition-colors cursor-pointer inline-flex items-center gap-2">
                        <Upload size={18} />
                        Seleccionar Archivo
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={handleDocumentoEscaneado}
                          className="hidden"
                        />
                      </label>
                      <p className="text-xs text-gray-500 mt-2">PDF, JPG, PNG (Máx. 10MB)</p>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between bg-gray-50 p-4 rounded">
                      <div className="flex items-center gap-3">
                        <div className="bg-purple-100 p-2 rounded">
                          <Upload size={24} className="text-purple-700" />
                        </div>
                        <div>
                          <p className="font-medium">{documentoEscaneado.name}</p>
                          <p className="text-sm text-gray-600">
                            {(documentoEscaneado.size / 1024).toFixed(2)} KB
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={handleEliminarDocumento}
                        className="text-red-600 hover:text-red-800 p-2"
                      >
                        <X size={20} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* INFORMACIÓN GENERAL DEL TICKET */}
            <div className="bg-white rounded-lg shadow-sm mb-6">
              <div className="bg-orange-500 text-white px-4 py-3 rounded-t flex items-center justify-between">
                <h2 className="text-lg font-medium">INFORMACIÓN GENERAL DEL TICKET</h2>
                <button
                  onClick={() => setExpandidoInfoGeneral(!expandidoInfoGeneral)}
                  className="text-white hover:text-gray-200"
                >
                  {expandidoInfoGeneral ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
                </button>
              </div>
              {expandidoInfoGeneral && (
                <div className="p-6">
                  {/* BOLETA */}
                  <div className="mb-6">
                    <h3 className="text-md font-medium mb-4 text-gray-700">BOLETA</h3>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm mb-1 text-gray-600">PRODUCTOR</label>
                        <input
                          type="text"
                          value={datosEntrega.boleta.productor}
                          readOnly
                          className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                        />
                      </div>
                      <div>
                        <label className="block text-sm mb-1 text-gray-600">TELÉFONO</label>
                        <input
                          type="text"
                          value={datosEntrega.boleta.telefono}
                          readOnly
                          className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                        />
                      </div>
                      <div>
                        <label className="block text-sm mb-1 text-gray-600">MUNICIPIO</label>
                        <input
                          type="text"
                          value={datosEntrega.boleta.municipio}
                          readOnly
                          className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                        />
                      </div>
                      <div>
                        <label className="block text-sm mb-1 text-gray-600">HUMEDAD</label>
                        <input
                          type="text"
                          value={datosEntrega.boleta.humedad}
                          readOnly
                          className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                        />
                      </div>
                      <div>
                        <label className="block text-sm mb-1 text-gray-600">IMPUREZAS</label>
                        <input
                          type="text"
                          value={datosEntrega.boleta.impurezas}
                          readOnly
                          className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                        />
                      </div>
                      <div>
                        <label className="block text-sm mb-1 text-gray-600">R1</label>
                        <input
                          type="text"
                          value={datosEntrega.boleta.r1}
                          readOnly
                          className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                        />
                      </div>
                      <div>
                        <label className="block text-sm mb-1 text-gray-600">R2</label>
                        <input
                          type="text"
                          value={datosEntrega.boleta.r2}
                          readOnly
                          className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                        />
                      </div>
                    </div>
                  </div>

                  {/* PRE- LIQUIDACIÓN */}
                  <div className="mb-6">
                    <h3 className="text-md font-medium mb-4 text-gray-700">PRE- LIQUIDACIÓN</h3>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm mb-1 text-gray-600">KG A LIQUIDAR</label>
                        <input
                          type="text"
                          value={datosEntrega.preliquidacion.kgLiquidar}
                          readOnly
                          className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                        />
                      </div>
                      <div>
                        <label className="block text-sm mb-1 text-gray-600">PRECIO</label>
                        <input
                          type="text"
                          value={datosEntrega.preliquidacion.precio}
                          readOnly
                          className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                        />
                      </div>
                      <div>
                        <label className="block text-sm mb-1 text-gray-600">TOTAL A PAGAR</label>
                        <input
                          type="text"
                          value={`$${totalAPagar}`}
                          readOnly
                          className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50 font-bold"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* INFORMACIÓN PRODUCTOR */}
            <div className="bg-white rounded-lg shadow-sm mb-6">
              <div className="bg-orange-500 text-white px-4 py-3 rounded-t">
                <h2 className="text-lg font-medium">INFORMACIÓN PRODUCTOR</h2>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm mb-2 font-medium">NOMBRE</label>
                    <input
                      type="text"
                      value={nombreProductor}
                      onChange={(e) => setNombreProductor(e.target.value)}
                      className="w-full border border-gray-300 rounded px-3 py-2"
                      placeholder="Ingrese nombre del productor"
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-2 font-medium">RFC</label>
                    <input
                      type="text"
                      value={rfcProductor}
                      onChange={(e) => setRfcProductor(e.target.value)}
                      className="w-full border border-gray-300 rounded px-3 py-2"
                      placeholder="Ingrese RFC"
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-2 font-medium">ORIGEN</label>
                    <input
                      type="text"
                      value={origenProductor}
                      onChange={(e) => setOrigenProductor(e.target.value)}
                      className="w-full border border-gray-300 rounded px-3 py-2"
                      placeholder="Ingrese origen"
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-2 font-medium">MUNICIPIO</label>
                    <input
                      type="text"
                      value={municipioProductor}
                      onChange={(e) => setMunicipioProductor(e.target.value)}
                      className="w-full border border-gray-300 rounded px-3 py-2"
                      placeholder="Ingrese municipio"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Archivos Adjuntos */}
            <div className="bg-white rounded-lg shadow-sm mb-6">
              <div className="bg-orange-500 text-white px-4 py-3 rounded-t">
                <h2 className="text-lg font-medium">Archivos Adjuntos</h2>
              </div>
              <div className="p-6">
                <div className="space-y-3">
                  {/* Identificación Oficial */}
                  <div className="flex items-center justify-between border-2 border-gray-300 rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex-1">
                      <span className="text-sm font-medium block mb-1">IDENTIFICACIÓN OFICIAL .PDF</span>
                      {identificacionOficial && (
                        <span className="text-xs text-green-600">✓ {identificacionOficial}</span>
                      )}
                    </div>
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        onChange={handleIdentificacionOficial}
                      />
                      <button type="button" className="bg-purple-700 text-white px-4 py-2 rounded hover:bg-purple-800 transition-colors text-sm font-medium">
                        ADJUNTAR
                      </button>
                    </label>
                  </div>

                  {/* Constancia de Situación Fiscal */}
                  <div className="flex items-center justify-between border-2 border-gray-300 rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex-1">
                      <span className="text-sm font-medium block mb-1">CONSTANCIA DE SITUACIÓN FISCAL .PDF</span>
                      {constanciaSituacionFiscal && (
                        <span className="text-xs text-green-600">✓ {constanciaSituacionFiscal}</span>
                      )}
                    </div>
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        onChange={handleConstanciaSituacionFiscal}
                      />
                      <button type="button" className="bg-purple-700 text-white px-4 py-2 rounded hover:bg-purple-800 transition-colors text-sm font-medium">
                        ADJUNTAR
                      </button>
                    </label>
                  </div>

                  {/* Opinión de Cumplimiento de Obligaciones Fiscales */}
                  <div className="flex items-center justify-between border-2 border-gray-300 rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex-1">
                      <span className="text-sm font-medium block mb-1">OPINIÓN DE CUMPLIMIENTO DE OBLIGACIONES FISCALES .PDF</span>
                      {opinionCumplimiento && (
                        <span className="text-xs text-green-600">✓ {opinionCumplimiento}</span>
                      )}
                    </div>
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        onChange={handleOpinionCumplimiento}
                      />
                      <button type="button" className="bg-purple-700 text-white px-4 py-2 rounded hover:bg-purple-800 transition-colors text-sm font-medium">
                        ADJUNTAR
                      </button>
                    </label>
                  </div>

                  {/* Otro */}
                  <div className="flex items-center justify-between border-2 border-gray-300 rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex-1">
                      <span className="text-sm font-medium block mb-1">OTRO</span>
                      {otroArchivo && (
                        <span className="text-xs text-green-600">✓ {otroArchivo}</span>
                      )}
                    </div>
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.jpg,.png"
                        className="hidden"
                        onChange={handleOtroArchivo}
                      />
                      <button type="button" className="bg-purple-700 text-white px-4 py-2 rounded hover:bg-purple-800 transition-colors text-sm font-medium">
                        ADJUNTAR
                      </button>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Botón para Guardar */}
            <div className="flex justify-center mb-6">
              <button 
                onClick={handleGuardar}
                className="bg-green-700 text-white px-12 py-3 rounded-lg hover:bg-green-800 transition-colors font-medium text-lg"
              >
                Guardar y Regresar
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}