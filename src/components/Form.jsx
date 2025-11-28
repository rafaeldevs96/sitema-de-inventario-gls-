// src/components/FormularioAgregar.jsx
import React, { useState } from 'react';
import { supabase } from "../lib/superbase"; // ⚠️ Mantenemos tu importación (verifica si tu archivo es 'superbase' o 'supabase')
import './Form.css'; // Mantenemos el nombre de tu archivo CSS

const FormularioAgregar = ({ onProductoAgregado = null }) => {
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [mensaje, setMensaje] = useState(null);
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje(null);
    
    if (!nombre.trim() || !precio) { 
      setMensaje({ tipo: 'error', texto: 'Completa ambos campos correctamente.' }); 
      return; 
    }

    setCargando(true);

    try {
      // 1. CAMBIO AQUÍ: Agregamos 'data' para recibir el producto creado
      const { data, error } = await supabase
        .from('inventario')
        .insert([{ 
          nombre: nombre.trim(), 
          precio: parseFloat(precio),
          vendido: false 
        }])
        .select(); // .select() devuelve el objeto insertado

      if (error) throw error;

      setMensaje({ tipo: 'exito', texto: `¡"${nombre}" agregado correctamente!` });
      setNombre('');
      setPrecio('');
      
      // 2. CAMBIO AQUÍ: Enviamos el producto nuevo (data[0]) al padre
      // Esto permite que 'ListaInventario' lo agregue sin recargar
      if (onProductoAgregado && data && data.length > 0) {
         onProductoAgregado(data[0]); 
      }

    } catch (error) {
      console.error('Error:', error);
      setMensaje({ tipo: 'error', texto: `Error: ${error.message}` });
    } finally {
      setCargando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="formulario-agregar">
      <h3>➕ Agregar Nuevo Artículo</h3>
      
      <div className="input-group">
        <input 
          type="text" 
          placeholder="Nombre del producto" 
          className="input-campo"
          value={nombre} 
          onChange={(e) => setNombre(e.target.value)} 
          disabled={cargando}
          required 
        />
        <input 
          type="number" 
          step="0.01" 
          placeholder="Precio" 
          className="input-campo"
          value={precio} 
          onChange={(e) => setPrecio(e.target.value)} 
          disabled={cargando}
          required 
        />
      </div>

      <button 
        type="submit" 
        className="btn-guardar"
        disabled={cargando}
      >
        {cargando ? '⏳ Guardando...' : 'Guardar en Inventario'}
      </button>

      {mensaje && (
        <p className={`mensaje-feedback ${mensaje.tipo === 'error' ? 'msg-error' : 'msg-exito'}`}>
          {mensaje.texto}
        </p>
      )}
    </form>
  );
};

export default FormularioAgregar;