import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

export default function Home() {
  const [mensajes, setMensajes] = useState([]);
  const [nuevoMensaje, setNuevoMensaje] = useState("");

  // Cargar todos los mensajes al iniciar
  useEffect(() => {
    cargarMensajes();
  }, []);

  const cargarMensajes = async () => {
    try {
      // Primero intentamos obtener todos los campos para ver qué columnas existen
      const { data, error } = await supabase
        .from('mensajes')
        .select('*')
        .order('id', { ascending: true });

      if (error) {
        console.error('Error cargando mensajes:', error);
        setMensajes([]);
      } else {
        console.log('Mensajes cargados:', data);
        console.log('Estructura de datos:', data.length > 0 ? Object.keys(data[0]) : 'No hay datos');
        setMensajes(data || []);
      }
    } catch (err) {
      console.error('Error inesperado:', err);
      setMensajes([]);
    }
  };

  const agregarMensaje = async (e) => {
    e.preventDefault();
    if (!nuevoMensaje.trim()) return;

    try {
      // Intentamos diferentes nombres de columna
      let data, error;
      
      // Primer intento con 'texto'
      const result1 = await supabase
        .from('mensajes')
        .insert([{ texto: nuevoMensaje }])
        .select();
      
      if (result1.error && result1.error.message.includes('could not find')) {
        // Segundo intento con 'Texto'
        console.log('Intentando con Texto (mayúscula)...');
        const result2 = await supabase
          .from('mensajes')
          .insert([{ Texto: nuevoMensaje }])
          .select();
        data = result2.data;
        error = result2.error;
      } else {
        data = result1.data;
        error = result1.error;
      }

      if (error) {
        console.error('Error agregando mensaje:', error);
        if (error.message.includes('row-level security')) {
          alert('Error de seguridad: Necesitas deshabilitar RLS en la tabla "mensajes" en Supabase.\n\nVe a Table Editor > mensajes > Settings > Desactiva "Enable Row Level Security"');
        } else {
          alert('Error al agregar mensaje: ' + error.message);
        }
      } else {
        console.log('Mensaje agregado exitosamente:', data);
        // Recargar todos los mensajes para asegurar consistencia
        cargarMensajes();
        setNuevoMensaje("");
      }
    } catch (err) {
      console.error('Error inesperado:', err);
      alert('Error inesperado: ' + err.message);
    }
  };

  return (
    <div>
      <h1>Hello World Supabase</h1>
      
      {/* Formulario para agregar mensajes */}
      <form onSubmit={agregarMensaje}>
        <input
          type="text"
          value={nuevoMensaje}
          onChange={(e) => setNuevoMensaje(e.target.value)}
          placeholder="Escribe tu mensaje..."
        />
        <button type="submit">Agregar</button>
      </form>

      {/* Lista de mensajes */}
      <ul>
        {mensajes.map((mensaje) => (
          <li key={mensaje.id}>
            {mensaje.texto || mensaje.Texto || JSON.stringify(mensaje)}
          </li>
        ))}
      </ul>
    </div>
  );
}
