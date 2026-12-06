import React, { useState, useEffect } from 'react';
import { API_URL } from '../App';

export default function VendedorPanel({ token }) {
  const [vista, setVista] = useState('ordenes'); // 'ordenes' | 'productos'
  const [boletas, setBoletas] = useState([]);
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [boletaSeleccionada, setBoletaSeleccionada] = useState(null);
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);

  const formatearCLP = (monto) =>
    new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(monto || 0);

  const obtenerNombreCategoria = (prod) => {
    if (!prod?.categoria) return 'Hardware';
    if (typeof prod.categoria === 'object') return prod.categoria.nombre || 'Hardware';
    return prod.categoria;
  };

  useEffect(() => {
    const cargarDatos = async () => {
      setCargando(true);
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      try {
        const [resBoletas, resProductos] = await Promise.all([
          fetch(`${API_URL}/boletas`, { headers }),
          fetch(`${API_URL}/productos`, { headers })
        ]);

        if (resBoletas.ok) {
          const dataBoletas = await resBoletas.json();
          setBoletas(Array.isArray(dataBoletas) ? dataBoletas : []);
        }

        if (resProductos.ok) {
          const dataProductos = await resProductos.json();
          setProductos(Array.isArray(dataProductos) ? dataProductos : []);
        }
      } catch (err) {
        console.error('Error al cargar datos del panel de vendedor:', err);
      } finally {
        setCargando(false);
      }
    };

    cargarDatos();
  }, [token]);
  const boletasFiltradas = boletas.filter((b) => {
    const termino = busqueda.toLowerCase();
    const idMatch = String(b.id).includes(termino);
    const cliente = (b.usuario?.nombre || b.usuario?.correo || b.usuario?.email || '').toLowerCase();
    return idMatch || cliente.includes(termino);
  });

  const productosFiltrados = productos.filter((p) => {
    const termino = busqueda.toLowerCase();
    const nombre = (p.nombre || '').toLowerCase();
    const cat = obtenerNombreCategoria(p).toLowerCase();
    return nombre.includes(termino) || cat.includes(termino);
  });

  return (
    <div className="my-4">
      <div className="glass-card p-4 mb-4 border border-info border-opacity-25">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div>
            <span className="badge bg-info text-dark fw-bold mb-2">ROL: VENDEDOR (SOLO LECTURA)</span>
            <h2 className="fw-bold text-light mb-1">Panel de Gestión y Consulta</h2>
            <p className="text-secondary small mb-0">
              Visualización de órdenes emitidas y catálogo de productos disponibles.
            </p>
          </div>
          <div className="d-flex gap-2">
            <button
              className={`btn fw-bold px-4 ${
                vista === 'ordenes' ? 'btn-info text-dark shadow' : 'btn-outline-info'
              }`}
              onClick={() => {
                setVista('ordenes');
                setBusqueda('');
              }}
            >
              Órdenes ({boletas.length})
            </button>
            <button
              className={`btn fw-bold px-4 ${
                vista === 'productos' ? 'btn-info text-dark shadow' : 'btn-outline-info'
              }`}
              onClick={() => {
                setVista('productos');
                setBusqueda('');
              }}
            >
              Productos ({productos.length})
            </button>
          </div>
        </div>
        <div className="mt-3 pt-3 border-top border-secondary border-opacity-25">
          <div className="input-group">
            <span className="input-group-text bg-dark border-secondary text-info">🔍</span>
            <input
              type="text"
              className="form-control bg-dark text-light border-secondary"
              placeholder={
                vista === 'ordenes'
                  ? 'Buscar orden por #ID o nombre/correo del cliente...'
                  : 'Buscar producto por nombre o categoría...'
              }
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            {busqueda && (
              <button
                className="btn btn-outline-secondary text-light"
                type="button"
                onClick={() => setBusqueda('')}
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>
      {cargando ? (
        <div className="glass-card text-center py-5">
          <div className="spinner-border text-info mb-3" role="status"></div>
          <p className="text-secondary mb-0">Cargando registros desde el servidor...</p>
        </div>
      ) : vista === 'ordenes' ? (
        /* TABLA 1: LISTA DE ÓRDENES / BOLETAS */
        <div className="glass-card p-3 p-md-4 border border-secondary border-opacity-25">
          <h5 className="fw-bold text-info mb-3">Listado de Órdenes Registradas</h5>

          {boletasFiltradas.length === 0 ? (
            <div className="text-center py-4 text-secondary">
              No hay órdenes registradas que coincidan con tu búsqueda.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-dark table-hover align-middle mb-0">
                <thead>
                  <tr className="text-info border-secondary">
                    <th>N° Boleta</th>
                    <th>Fecha y Hora</th>
                    <th>Cliente</th>
                    <th>Ítems</th>
                    <th>Total</th>
                    <th className="text-end">Detalle</th>
                  </tr>
                </thead>
                <tbody>
                  {boletasFiltradas.map((b) => (
                    <tr key={b.id}>
                      <td className="fw-bold text-info">#{b.id}</td>
                      <td className="small text-light">
                        {b.fecha ? new Date(b.fecha).toLocaleString('es-CL') : 'Sin fecha'}
                      </td>
                      <td>
                        <div className="fw-semibold text-white">
                          {b.usuario?.nombre || 'Cliente'}
                        </div>
                        <small className="text-secondary">
                          {b.usuario?.correo || b.usuario?.email || ''}
                        </small>
                      </td>
                      <td>
                        <span className="badge bg-secondary">
                          {b.detalles?.reduce((acc, d) => acc + d.cantidad, 0) || 0} unid.
                        </span>
                      </td>
                      <td className="fw-bold text-info">{formatearCLP(b.total)}</td>
                      <td className="text-end">
                        <button
                          className="btn btn-outline-info btn-sm fw-bold"
                          onClick={() => setBoletaSeleccionada(b)}
                        >
                          Ver Detalle
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* TABLA 2: LISTA DE PRODUCTOS (SOLO LECTURA) */
        <div className="glass-card p-3 p-md-4 border border-secondary border-opacity-25">
          <h5 className="fw-bold text-info mb-3">Catálogo de Productos</h5>

          {productosFiltrados.length === 0 ? (
            <div className="text-center py-4 text-secondary">
              No hay productos que coincidan con tu búsqueda.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-dark table-hover align-middle mb-0">
                <thead>
                  <tr className="text-info border-secondary">
                    <th>ID</th>
                    <th>Producto</th>
                    <th>Categoría</th>
                    <th>Precio</th>
                    <th className="text-end">Detalle</th>
                  </tr>
                </thead>
                <tbody>
                  {productosFiltrados.map((p) => (
                    <tr key={p.id}>
                      <td className="text-secondary">#{p.id}</td>
                      <td>
                        <div className="d-flex align-items-center gap-3">
                          {p.imagen && (
                            <img
                              src={p.imagen}
                              alt={p.nombre}
                              className="rounded"
                              style={{ width: '48px', height: '48px', objectFit: 'cover' }}
                            />
                          )}
                          <span className="fw-semibold text-white">{p.nombre}</span>
                        </div>
                      </td>
                      <td>
                        <span className="badge bg-dark text-info border border-info rounded-pill">
                          {obtenerNombreCategoria(p)}
                        </span>
                      </td>
                      <td className="fw-bold text-info">{formatearCLP(p.precio)}</td>
                      <td className="text-end">
                        <button
                          className="btn btn-outline-info btn-sm fw-bold"
                          onClick={() => setProductoSeleccionado(p)}
                        >
                          Ver Detalle
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* MODAL: DETALLE DE BOLETA / ORDEN */}
      {boletaSeleccionada && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content glass-card border border-info border-opacity-50 text-light p-3">
              <div className="modal-header border-secondary border-opacity-25">
                <h5 className="modal-title fw-bold text-info">
                  Detalle de Orden #{boletaSeleccionada.id}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setBoletaSeleccionada(null)}
                ></button>
              </div>

              <div className="modal-body">
                <div className="row g-2 p-3 bg-dark rounded-3 border border-secondary border-opacity-50 mb-3">
                  <div className="col-md-6">
                    <small className="text-secondary d-block">Cliente:</small>
                    <strong className="text-white">
                      {boletaSeleccionada.usuario?.nombre || 'Sin nombre'}
                    </strong>
                    <div className="small text-info">
                      {boletaSeleccionada.usuario?.correo || boletaSeleccionada.usuario?.email}
                    </div>
                  </div>
                  <div className="col-md-6 text-md-end">
                    <small className="text-secondary d-block">Fecha de Emisión:</small>
                    <strong className="text-white">
                      {boletaSeleccionada.fecha
                        ? new Date(boletaSeleccionada.fecha).toLocaleString('es-CL')
                        : '—'}
                    </strong>
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="table table-dark table-sm align-middle mb-0">
                    <thead>
                      <tr className="text-info border-secondary">
                        <th>Producto</th>
                        <th className="text-center">Cant.</th>
                        <th className="text-end">Precio Unit.</th>
                        <th className="text-end">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {boletaSeleccionada.detalles?.map((det) => (
                        <tr key={det.id}>
                          <td>{det.producto?.nombre || 'Producto eliminado'}</td>
                          <td className="text-center">{det.cantidad}</td>
                          <td className="text-end">{formatearCLP(det.precioUnitario)}</td>
                          <td className="text-end fw-bold text-info">
                            {formatearCLP(det.precioUnitario * det.cantidad)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="d-flex justify-content-end align-items-center mt-3 pt-3 border-top border-secondary border-opacity-25">
                  <span className="text-secondary me-3">Total Boleta:</span>
                  <span className="fs-4 fw-bold text-info">
                    {formatearCLP(boletaSeleccionada.total)}
                  </span>
                </div>
              </div>

              <div className="modal-footer border-0">
                <button
                  className="btn btn-outline-info fw-bold"
                  onClick={() => setBoletaSeleccionada(null)}
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: DETALLE DE PRODUCTO */}
      {productoSeleccionado && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content glass-card border border-info border-opacity-50 text-light p-3">
              <div className="modal-header border-0">
                <h5 className="modal-title fw-bold text-info">{productoSeleccionado.nombre}</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setProductoSeleccionado(null)}
                ></button>
              </div>

              <div className="modal-body text-center">
                {productoSeleccionado.imagen && (
                  <img
                    src={productoSeleccionado.imagen}
                    alt={productoSeleccionado.nombre}
                    className="img-fluid rounded-3 mb-3"
                    style={{ maxHeight: '220px', objectFit: 'cover' }}
                  />
                )}
                <p className="fs-3 fw-bold text-info mb-2">
                  {formatearCLP(productoSeleccionado.precio)}
                </p>
                <span className="badge bg-secondary mb-3">
                  {obtenerNombreCategoria(productoSeleccionado)}
                </span>
                <p className="text-light small text-start bg-dark p-3 rounded-3 border border-secondary border-opacity-50 mb-0">
                  {productoSeleccionado.descripcion || 'Sin descripción adicional registrada.'}
                </p>
              </div>

              <div className="modal-footer border-0">
                <button
                  className="btn btn-outline-info fw-bold"
                  onClick={() => setProductoSeleccionado(null)}
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}