// src/components/ListaInventario.jsx
import React, { useState, useEffect } from 'react';
import { supabase } from "../lib/superbase";
import FormularioAgregar from './Form'; 
import './ListaInventario.css';

const GestorInventario = () => { // He mantenido el nombre del archivo si así lo tienes
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- LÓGICA DE CARGA INICIAL ---
  const fetchItems = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('inventario')
      .select('*')
      .order('id', { ascending: false });
    
    if (error) console.error(error);
    else setItems(data);
    setLoading(false);
  };

  useEffect(() => { fetchItems(); }, []);

  // ⚡ NUEVA FUNCIÓN MÁGICA: Actualización Local
  // Recibe el producto nuevo desde el formulario y lo mete en el array
  const agregarItemLocal = (nuevoProducto) => {
    if (nuevoProducto) {
      setItems((prevItems) => [nuevoProducto, ...prevItems]);
    }
  };

  const venderProducto = async (id) => {
    try {
      const { error } = await supabase.from('inventario').update({ vendido: true }).eq('id', id);
      if (error) throw error;
      setItems(prev => prev.map(item => item.id === id ? { ...item, vendido: true } : item));
    } catch (error) { alert(error.message); }
  };

  const eliminarProducto = async (id) => {
    if (!window.confirm("¿Eliminar definitivamente?")) return;
    try {
      const { error } = await supabase.from('inventario').delete().eq('id', id);
      if (error) throw error;
      setItems(prev => prev.filter(item => item.id !== id));
    } catch (error) { alert(error.message); }
  };

  // Filtros y Totales
  const activos = items.filter(item => !item.vendido);
  const vendidos = items.filter(item => item.vendido);
  const totalActivos = activos.reduce((acc, item) => acc + item.precio, 0);
  const totalVendidos = vendidos.reduce((acc, item) => acc + item.precio, 0);

  if (loading) return <p className="loading-text">Cargando sistema...</p>;

  return (
    <div className="gestor-container">
      
      {/* 1. SECCIÓN SUPERIOR */}
      <section className="panel-superior">
        
        <div className="area-formulario">
            {/* ⚠️ CAMBIO CLAVE: Usamos la función local en vez de fetchItems */}
            <FormularioAgregar onProductoAgregado={agregarItemLocal} />
        </div>

        <div className="area-totales">
            {/* Tarjeta Azul: En Stock */}
            <div className="card-total card-azul">
                <h3>📦 En Stock</h3>
                <div className="dato-gigante">${totalActivos.toFixed(2)}</div>
                <small>{activos.length} artículos</small>
            </div>

            {/* Tarjeta Verde: Vendido */}
            <div className="card-total card-verde">
                <h3>💰 Total Vendido</h3>
                <div className="dato-gigante">${totalVendidos.toFixed(2)}</div>
                <small>{vendidos.length} ventas cerradas</small>
            </div>
        </div>

      </section>

      {/* 2. SECCIÓN INFERIOR */}
      <section className="panel-inferior-grid">
        
        {/* Columna Izquierda: Activos */}
        <div className="columna-lista">
            <h3 className="titulo-lista">🟢 Inventario Activo</h3>
            <ul className="lista-sin-estilo">
                {activos.map((item) => (
                    <li key={item.id} className="item-inventario">
                        <div><strong>{item.nombre}</strong> — ${item.precio}</div>
                        <div className="acciones">
                            <button className="btn-vender" onClick={() => venderProducto(item.id)}>Vender</button>
                            <button className="btn-eliminar" onClick={() => eliminarProducto(item.id)}>🗑️</button>
                        </div>
                    </li>
                ))}
            </ul>
        </div>

        {/* Columna Derecha: Historial */}
        <div className="columna-lista borde-izquierdo">
            <h3 className="titulo-lista titulo-historial">📜 Historial Ventas</h3>
            <ul className="lista-sin-estilo">
                {vendidos.map((item) => (
                    <li key={item.id} className="item-inventario item-vendido">
                        <div>
                            <span className="badge-vendido">VENDIDO</span>
                            <span style={{textDecoration: 'line-through', color: '#888'}}>
                                {item.nombre} — ${item.precio}
                            </span>
                        </div>
                        <button className="btn-eliminar" onClick={() => eliminarProducto(item.id)}>🗑️</button>
                    </li>
                ))}
            </ul>
        </div>

      </section>
    </div>
  );
};

export default GestorInventario;