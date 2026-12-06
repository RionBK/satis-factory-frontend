import React, { useState } from 'react';
import { API_URL } from '../App';

export default function Carrito({ carrito, setCarrito, setVistaActual, usuarioActivo }) {
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');
  const [boletaEmitida, setBoletaEmitida] = useState(null);

  const formatearCLP = (monto) =>
    new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(monto || 0);

  const actualizarCantidad = (id, delta) => {
    setCarrito((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, cantidad: item.cantidad + delta } : item
        )
        .filter((item) => item.cantidad > 0)
    );
  };

  const eliminarProducto = (id) => {
    setCarrito((prev) => prev.filter((item) => item.id !== id));
  };

  const total = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  const handleFinalizarCompra = async () => {
    setError('');

    const token = localStorage.getItem('sf_token');
    if (!usuarioActivo || !usuarioActivo.id || !token) {
      setError('Debes iniciar sesión con tu cuenta antes de finalizar la compra.');
      return;
    }

    if (carrito.length === 0) return;

    setProcesando(true);

    const payload = {
      usuarioId: usuarioActivo.id,
      items: carrito.map((item) => ({
        productoId: item.id,
        cantidad: item.cantidad
      }))
    };

    try {
      const response = await fetch(`${API_URL}/boletas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.message || `Error ${response.status} al registrar la boleta.`);
      }

      setBoletaEmitida(data);
      setCarrito([]);
      localStorage.removeItem('sf_carrito');
    } catch (err) {
      setError(err.message || 'No se pudo conectar con el servidor para procesar la compra.');
    } finally {
      setProcesando(false);
    }
  };

  if (boletaEmitida) {
    return (
      <div className="my-4 mx-auto" style={{ maxWidth: '650px' }}>
        <div className="glass-card p-4 p-md-5 border border-info border-opacity-50 text-center">
          <span className="badge bg-info text-dark fw-bold mb-2 px-3 py-2">
            COMPRA REGISTRADA EXITOSAMENTE
          </span>
          <h2 className="fw-bold text-light mb-2">Boleta Electrónica #{boletaEmitida.id}</h2>
          <p className="text-secondary small mb-4">
            Fecha: {new Date(boletaEmitida.fecha).toLocaleString('es-CL')}
          </p>

          <div className="bg-dark rounded-3 p-3 text-start border border-secondary border-opacity-50 mb-4">
            <h6 className="text-info fw-bold mb-3">Detalle de Productos:</h6>
            {boletaEmitida.detalles?.map((det) => (
              <div
                key={det.id}
                className="d-flex justify-content-between border-bottom border-secondary border-opacity-25 py-2 small"
              >
                <span>
                  {det.producto?.nombre} <strong className="text-info">x{det.cantidad}</strong>
                </span>
                <span className="fw-bold">{formatearCLP(det.precioUnitario * det.cantidad)}</span>
              </div>
            ))}
            <div className="d-flex justify-content-between pt-3 fs-5 fw-bold text-info">
              <span>Total Pagado:</span>
              <span>{formatearCLP(boletaEmitida.total)}</span>
            </div>
          </div>

          <button
            className="btn btn-info text-dark fw-bold px-4"
            onClick={() => {
              setBoletaEmitida(null);
              setVistaActual('home');
            }}
          >
            Volver al Catálogo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="my-4">
      <div className="glass-card p-4 border border-secondary border-opacity-25">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="fw-bold text-info mb-0">Carrito de Compras</h2>
          <button
            className="btn btn-outline-info btn-sm"
            onClick={() => setVistaActual('home')}
          >
            ← Seguir Comprando
          </button>
        </div>

        {error && (
          <div className="alert alert-danger d-flex justify-content-between align-items-center">
            <span>{error}</span>
            {!usuarioActivo && (
              <button
                className="btn btn-sm btn-danger fw-bold ms-3"
                onClick={() => setVistaActual('login')}
              >
                Ir a Login
              </button>
            )}
          </div>
        )}

        {carrito.length === 0 ? (
          <div className="text-center py-5">
            <h5 className="text-secondary mb-3">Tu carrito está vacío</h5>
            <button
              className="btn btn-info text-dark fw-bold"
              onClick={() => setVistaActual('home')}
            >
              Explorar Productos
            </button>
          </div>
        ) : (
          <>
            <div className="table-responsive mb-4">
              <table className="table table-dark table-hover align-middle mb-0">
                <thead>
                  <tr className="text-info border-secondary">
                    <th>Producto</th>
                    <th>Precio Unit.</th>
                    <th className="text-center">Cantidad</th>
                    <th className="text-end">Subtotal</th>
                    <th className="text-end">Quitar</th>
                  </tr>
                </thead>
                <tbody>
                  {carrito.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="d-flex align-items-center gap-3">
                          {item.imagen && (
                            <img
                              src={item.imagen}
                              alt={item.nombre}
                              className="rounded"
                              style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                            />
                          )}
                          <span className="fw-semibold text-white">{item.nombre}</span>
                        </div>
                      </td>
                      <td>{formatearCLP(item.precio)}</td>
                      <td className="text-center">
                        <div className="btn-group btn-group-sm">
                          <button
                            className="btn btn-outline-secondary text-light"
                            onClick={() => actualizarCantidad(item.id, -1)}
                          >
                            -
                          </button>
                          <span className="btn btn-dark disabled text-light fw-bold px-3">
                            {item.cantidad}
                          </span>
                          <button
                            className="btn btn-outline-secondary text-light"
                            onClick={() => actualizarCantidad(item.id, 1)}
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="text-end fw-bold text-info">
                        {formatearCLP(item.precio * item.cantidad)}
                      </td>
                      <td className="text-end">
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => eliminarProducto(item.id)}
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 pt-3 border-top border-secondary border-opacity-25">
              <div>
                <small className="text-secondary d-block">Comprando como:</small>
                <span className="text-light fw-semibold">
                  {usuarioActivo
                    ? `${usuarioActivo.nombre || usuarioActivo.correo} (${usuarioActivo.rol})`
                    : 'Invitado (requiere iniciar sesión)'}
                </span>
              </div>

              <div className="d-flex align-items-center gap-4">
                <div className="text-end">
                  <small className="text-secondary d-block">Total a Pagar</small>
                  <span className="fs-3 fw-bold text-info">{formatearCLP(total)}</span>
                </div>

                <button
                  className="btn btn-info text-dark fw-bold px-4 py-2"
                  disabled={procesando}
                  onClick={handleFinalizarCompra}
                >
                  {procesando ? 'Procesando...' : 'Finalizar Compra'}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}