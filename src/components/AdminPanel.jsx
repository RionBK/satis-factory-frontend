import React, { useState, useEffect } from 'react';
import { API_URL } from '../App';

export default function AdminPanel({ productos = [], setProductos }) {
  const [categorias, setCategorias] = useState([]);
  const [nuevaCategoriaNombre, setNuevaCategoriaNombre] = useState('');

  const [nuevoProducto, setNuevoProducto] = useState({
    nombre: '',
    descripcion: '',
    categoriaId: '',
    precio: '',
    imagen: ''
  });

  const [editandoId, setEditandoId] = useState(null);
  const [mensaje, setMensaje] = useState(null);
  const [cargando, setCargando] = useState(false);
  const obtenerNombreCategoria = (prod) => {
    if (!prod?.categoria) return 'Sin categoría';
    if (typeof prod.categoria === 'object') return prod.categoria.nombre || 'Sin categoría';
    return prod.categoria;
  };
  useEffect(() => {
    fetch(`${API_URL}/categorias`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) {
          setCategorias(data);
          if (data.length > 0) {
            setNuevoProducto((prev) => ({
              ...prev,
              categoriaId: prev.categoriaId || String(data[0].id)
            }));
          }
        }
      })
      .catch((err) => console.error('Error al cargar categorías:', err));
  }, []);
  const handleCrearCategoria = async (e) => {
    e.preventDefault();
    if (!nuevaCategoriaNombre.trim()) return;

    const token = localStorage.getItem('sf_token');
    if (!token) {
      setMensaje({ tipo: 'danger', texto: 'Sesión expirada. Vuelve a iniciar sesión como Administrador.' });
      return;
    }

    try {
      const response = await fetch(`${API_URL}/categorias`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ nombre: nuevaCategoriaNombre.trim() })
      });

      if (!response.ok) {
        throw new Error('No se pudo crear la categoría. Verifica tus permisos.');
      }

      const catCreada = await response.json();
      setCategorias((prev) => [...prev, catCreada]);
      setNuevoProducto((prev) => ({ ...prev, categoriaId: String(catCreada.id) }));
      setNuevaCategoriaNombre('');
      setMensaje({ tipo: 'success', texto: `Categoría "${catCreada.nombre}" creada en MySQL.` });
    } catch (err) {
      setMensaje({ tipo: 'danger', texto: err.message });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNuevoProducto((prev) => ({ ...prev, [name]: value }));
  };
  const handleEditarClick = (prod) => {
    setEditandoId(prod.id);
    const catId =
      typeof prod.categoria === 'object' && prod.categoria !== null
        ? String(prod.categoria.id)
        : categorias[0]?.id
          ? String(categorias[0].id)
          : '';

    setNuevoProducto({
      nombre: prod.nombre || '',
      descripcion: prod.descripcion || '',
      categoriaId: catId,
      precio: prod.precio || '',
      imagen: prod.imagen || ''
    });
    setMensaje(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelarEdicion = () => {
    setEditandoId(null);
    setNuevoProducto({
      nombre: '',
      descripcion: '',
      categoriaId: categorias[0]?.id ? String(categorias[0].id) : '',
      precio: '',
      imagen: ''
    });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!nuevoProducto.nombre.trim() || !nuevoProducto.precio) {
      setMensaje({ tipo: 'danger', texto: 'Por favor completa al menos el nombre y el precio.' });
      return;
    }

    const token = localStorage.getItem('sf_token');
    if (!token) {
      setMensaje({ tipo: 'danger', texto: 'Sesión expirada o sin token JWT. Inicia sesión como Administrador.' });
      return;
    }

    setCargando(true);
    setMensaje(null);

    const payload = {
      nombre: nuevoProducto.nombre,
      descripcion: nuevoProducto.descripcion,
      categoria: nuevoProducto.categoriaId ? { id: Number(nuevoProducto.categoriaId) } : null,
      precio: Number(nuevoProducto.precio),
      imagen: nuevoProducto.imagen || 'https://images.unsplash.com/photo-1550745165-9bc0b252726f'
    };

    const url = editandoId ? `${API_URL}/productos/${editandoId}` : `${API_URL}/productos`;
    const metodo = editandoId ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method: metodo,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.status === 401 || response.status === 403) {
        throw new Error('No tienes permisos de Administrador o tu token JWT expiró.');
      }

      if (!response.ok) {
        throw new Error('Error al procesar la solicitud en el servidor Spring Boot.');
      }

      const prodRespuesta = await response.json();
      const catObjeto = categorias.find((c) => c.id === Number(nuevoProducto.categoriaId));
      const prodFinal = catObjeto ? { ...prodRespuesta, categoria: catObjeto } : prodRespuesta;

      if (setProductos) {
        if (editandoId) {
          setProductos((prev) => prev.map((p) => (p.id === editandoId ? prodFinal : p)));
        } else {
          setProductos((prev) => [prodFinal, ...prev]);
        }
      }

      setMensaje({
        tipo: 'success',
        texto: editandoId
          ? '¡Producto actualizado exitosamente en MySQL!'
          : '¡Producto guardado exitosamente en MySQL!'
      });

      setEditandoId(null);
      setNuevoProducto({
        nombre: '',
        descripcion: '',
        categoriaId: categorias[0]?.id ? String(categorias[0].id) : '',
        precio: '',
        imagen: ''
      });
    } catch (err) {
      console.error('Error al guardar en Spring Boot:', err);
      setMensaje({
        tipo: 'danger',
        texto: err.message || 'No se pudo conectar con la API de Spring Boot (puerto 8080).'
      });
    } finally {
      setCargando(false);
    }
  };

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Deseas eliminar este producto del catálogo?')) return;

    const token = localStorage.getItem('sf_token');
    if (!token) {
      setMensaje({ tipo: 'danger', texto: 'Debes iniciar sesión como Administrador para eliminar productos.' });
      return;
    }

    try {
      const response = await fetch(`${API_URL}/productos/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.status === 401 || response.status === 403) {
        setMensaje({ tipo: 'danger', texto: 'Acceso denegado: solo el rol Administrador puede eliminar.' });
        return;
      }

      if (!response.ok) {
        throw new Error('No se pudo eliminar el producto en el servidor.');
      }

      if (setProductos) {
        setProductos((prev) => prev.filter((p) => p.id !== id));
      }
      setMensaje({ tipo: 'success', texto: 'Producto eliminado correctamente.' });
    } catch (e) {
      console.error('Error al eliminar:', e);
      setMensaje({ tipo: 'danger', texto: 'Error de conexión al intentar eliminar el producto.' });
    }
  };

  return (
    <div className="container py-4">
      <h2 className="text-warning fw-bold mb-4">
        Panel de Administración <span className="text-white fs-5">(Productos y Categorías)</span>
      </h2>

      {mensaje && (
        <div className={`alert alert-${mensaje.tipo} alert-dismissible fade show`} role="alert">
          {mensaje.texto}
          <button type="button" className="btn-close" onClick={() => setMensaje(null)}></button>
        </div>
      )}
      <div className="card bg-dark text-white border-secondary mb-4 shadow">
        <div className="card-body p-3">
          <form onSubmit={handleCrearCategoria} className="row g-2 align-items-center">
            <div className="col-md-4">
              <span className="text-warning fw-bold">Nueva Categoría (Tabla `categorias`):</span>
            </div>
            <div className="col-md-5">
              <input
                type="text"
                className="form-control bg-dark text-white border-secondary"
                placeholder="Ej: Periféricos, Audio, Monitores..."
                value={nuevaCategoriaNombre}
                onChange={(e) => setNuevaCategoriaNombre(e.target.value)}
                style={{ color: '#ffffff', backgroundColor: '#1e2530' }}
              />
            </div>
            <div className="col-md-3">
              <button type="submit" className="btn btn-outline-warning w-100 fw-bold">
                + Crear Categoría
              </button>
            </div>
          </form>
        </div>
      </div>
      <div className="card bg-dark text-white border-secondary mb-5 shadow-lg" style={{ borderRadius: '12px' }}>
        <div className="card-header bg-secondary text-warning fw-bold fs-5 d-flex justify-content-between align-items-center">
          <span>{editandoId ? `Editando Producto #${editandoId}` : 'Agregar Nuevo Producto a MySQL'}</span>
          {editandoId && (
            <button type="button" className="btn btn-sm btn-outline-light" onClick={handleCancelarEdicion}>
              Cancelar Edición
            </button>
          )}
        </div>

        <div className="card-body p-4">
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-4">
                <label htmlFor="nombre" className="form-label text-warning fw-semibold">
                  1. Nombre del Producto *
                </label>
                <input
                  type="text"
                  id="nombre"
                  name="nombre"
                  className="form-control bg-dark text-white border-secondary"
                  placeholder="Ej: Teclado Mecánico RGB"
                  value={nuevoProducto.nombre}
                  onChange={handleChange}
                  required
                  style={{ color: '#ffffff', backgroundColor: '#1e2530' }}
                />
              </div>

              <div className="col-md-4">
                <label htmlFor="descripcion" className="form-label text-warning fw-semibold">
                  2. Descripción / Detalle
                </label>
                <input
                  type="text"
                  id="descripcion"
                  name="descripcion"
                  className="form-control bg-dark text-white border-secondary"
                  placeholder="Ej: Switches azules, retroiluminado"
                  value={nuevoProducto.descripcion}
                  onChange={handleChange}
                  style={{ color: '#ffffff', backgroundColor: '#1e2530' }}
                />
              </div>

              <div className="col-md-4">
                <label htmlFor="categoriaId" className="form-label text-warning fw-semibold">
                  3. Categoría *
                </label>
                <select
                  id="categoriaId"
                  name="categoriaId"
                  className="form-select bg-dark text-white border-secondary"
                  value={nuevoProducto.categoriaId}
                  onChange={handleChange}
                  style={{ color: '#ffffff', backgroundColor: '#1e2530' }}
                >
                  {categorias.length === 0 ? (
                    <option value="">Crea una categoría arriba primero</option>
                  ) : (
                    categorias.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nombre}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="col-md-4">
                <label htmlFor="precio" className="form-label text-warning fw-semibold">
                  4. Precio ($ CLP) *
                </label>
                <input
                  type="number"
                  id="precio"
                  name="precio"
                  min="0"
                  step="any"
                  className="form-control bg-dark text-white border-secondary"
                  placeholder="Ej: 45000"
                  value={nuevoProducto.precio}
                  onChange={handleChange}
                  required
                  style={{ color: '#ffffff', backgroundColor: '#1e2530' }}
                />
              </div>

              <div className="col-md-8">
                <label htmlFor="imagen" className="form-label text-warning fw-semibold">
                  5. URL de la Imagen
                </label>
                <input
                  type="url"
                  id="imagen"
                  name="imagen"
                  className="form-control bg-dark text-white border-secondary"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={nuevoProducto.imagen}
                  onChange={handleChange}
                  style={{ color: '#ffffff', backgroundColor: '#1e2530' }}
                />
              </div>

              <div className="col-12 mt-4">
                <button
                  type="submit"
                  className="btn btn-warning w-100 fw-bold py-2 fs-5 shadow"
                  disabled={cargando}
                >
                  {cargando
                    ? 'Procesando...'
                    : editandoId
                      ? 'Actualizar Producto en BD'
                      : 'Guardar Producto en BD'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <div className="card bg-dark text-white border-secondary shadow-lg">
        <div className="card-header bg-secondary text-white fw-bold fs-5">
          Inventario Actual ({productos.length} productos)
        </div>
        <div className="card-body p-0 table-responsive">
          <table className="table table-dark table-hover align-middle mb-0">
            <thead>
              <tr className="text-warning border-secondary">
                <th>ID</th>
                <th>Imagen</th>
                <th>Nombre</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th className="text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productos.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-muted">
                    No hay productos registrados en la base de datos.
                  </td>
                </tr>
              ) : (
                productos.map((prod) => (
                  <tr key={prod.id} className="border-secondary">
                    <td>{prod.id}</td>
                    <td>
                      <img
                        src={prod.imagen || 'https://via.placeholder.com/50'}
                        alt={prod.nombre}
                        style={{ width: '45px', height: '45px', objectFit: 'cover', borderRadius: '6px' }}
                      />
                    </td>
                    <td className="fw-semibold">{prod.nombre}</td>
                    <td>
                      <span className="badge bg-secondary">{obtenerNombreCategoria(prod)}</span>
                    </td>
                    <td className="text-info fw-bold">
                      ${Number(prod.precio).toLocaleString('es-CL')}
                    </td>
                    <td className="text-center">
                      <button
                        onClick={() => handleEditarClick(prod)}
                        className="btn btn-outline-warning btn-sm me-2"
                        title="Editar producto"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleEliminar(prod.id)}
                        className="btn btn-outline-danger btn-sm"
                        title="Eliminar producto"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}