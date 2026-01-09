import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import toast from 'react-hot-toast';

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    lastname: '',   // ✅ Coincide con tu modelo (ClientModel.lastname)
    email: '',
    telephone: '',  // ✅ Coincide con tu modelo (ClientModel.telephone)
    password: ''    // ✅ AGREGADO: Obligatorio según tu modelo
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Enviamos los datos tal cual los espera tu modelo
      const response = await api.post('/api/v1/clients', formData);
      
      toast.success(`¡Bienvenido ${response.data.name}!`);
      
      // Guardamos sesión simulada
      localStorage.setItem('user_id', response.data.id_key);
      
      setTimeout(() => navigate('/'), 2000);

    } catch (error) {
      console.error("Error de registro:", error);
      // Muestra el error exacto que devuelve FastAPI
      const detail = error.response?.data?.detail;
      if (Array.isArray(detail)) {
         // Si es error de validación, muestra qué campo falla
         toast.error(`Error en campo: ${detail[0].loc[1]} - ${detail[0].msg}`);
      } else {
         toast.error(detail || 'Error al registrarse');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <div className="text-center mb-8">
          <span className="text-4xl">🚀</span>
          <h2 className="text-2xl font-bold mt-2 text-gray-800">Crear Cuenta</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
              <input name="name" required value={formData.name} onChange={handleChange}
                className="w-full border p-2 rounded" placeholder="Juan" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Apellido</label>
              <input name="lastname" required value={formData.lastname} onChange={handleChange}
                className="w-full border p-2 rounded" placeholder="Pérez" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" name="email" required value={formData.email} onChange={handleChange}
              className="w-full border p-2 rounded" placeholder="juan@mail.com" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
            <input type="tel" name="telephone" required value={formData.telephone} onChange={handleChange}
              className="w-full border p-2 rounded" placeholder="+54 9 11..." />
          </div>

          {/* 👇 NUEVO CAMPO PASSWORD 👇 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
            <input type="password" name="password" required value={formData.password} onChange={handleChange}
              className="w-full border p-2 rounded" placeholder="******" />
          </div>

          <button type="submit" disabled={loading}
            className={`w-full py-3 rounded-lg font-bold text-white ${loading ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'}`}>
            {loading ? 'Registrando...' : 'Registrarme'}
          </button>
        </form>
      </div>
    </div>
  );
}