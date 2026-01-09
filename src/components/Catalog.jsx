import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import toast from 'react-hot-toast';

export default function Catalog() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCat, setSelectedCat] = useState(null);
  const navigate = useNavigate();
  
  useEffect(() => {
    // Carga paralela de datos
    Promise.all([
      api.get('/products?limit=100'),
      api.get('/categories')
    ]).then(([resProd, resCat]) => {
      setProducts(resProd.data);
      setCategories(resCat.data);
    });
  }, []);

  const filtered = selectedCat 
    ? products.filter(p => p.category_id === selectedCat) 
    : products;

  const getImageUrl = (url) => {
    if (!url) return null;
    return url.startsWith('http') ? url : `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}${url}`;
  };

  const handleAddToCart = (e, product) => {
    e.stopPropagation(); // Evita que el click se propague a la tarjeta (navegación)
    e.preventDefault();
    // Aquí puedes integrar tu lógica de contexto/estado global del carrito más adelante
    toast.success(`Agregado al carrito: ${product.name}`);
  };

  return (
    <div>
      {/* Filtros */}
      <div className="flex gap-2 overflow-x-auto pb-4 mb-4">
        <button onClick={() => setSelectedCat(null)} 
          className={`px-4 py-2 rounded-full ${!selectedCat ? 'bg-blue-600 text-white' : 'bg-white'}`}>
          Todos
        </button>
        {categories.map(cat => (
          <button key={cat.id_key} onClick={() => setSelectedCat(cat.id_key)}
            className={`px-4 py-2 rounded-full ${selectedCat === cat.id_key ? 'bg-blue-600 text-white' : 'bg-white'}`}>
            {cat.name}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filtered.map(p => (
          <div 
            key={p.id_key} 
            onClick={() => navigate(`/product/${p.id_key}`)}
            className="bg-white rounded-xl shadow p-4 hover:shadow-xl transition cursor-pointer flex flex-col h-full"
          >
            {/* Imagen del producto */}
            <div className="h-48 bg-gray-100 rounded mb-4 overflow-hidden flex items-center justify-center">
              {p.image_url ? (
                <img 
                  src={getImageUrl(p.image_url)} 
                  alt={p.name} 
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <span className="text-4xl">💻</span>
              )}
            </div>

            {/* Información */}
            <h3 className="font-bold text-lg mb-1 truncate">{p.name}</h3>
            <p className="text-gray-500 text-sm mb-3">Stock: {p.stock}</p>
            
            {/* Precio y Botón (usando mt-auto para alinear al fondo) */}
            <div className="flex justify-between items-center mt-auto">
              <span className="text-xl font-bold text-blue-600">${p.price}</span>
              <button 
                onClick={(e) => handleAddToCart(e, p)}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm font-medium transition-colors"
              >
                Agregar al carrito
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}