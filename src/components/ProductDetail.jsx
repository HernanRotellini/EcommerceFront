import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/client';
import toast from 'react-hot-toast';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });

  useEffect(() => {
   
    api.get(`/products/id/${id}`).then(res => setProduct(res.data));
  }, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reviews', {
        ...newReview,
        product_id: parseInt(id)
      });
      toast.success('Reseña agregada');
      setNewReview({ rating: 5, comment: '' });
    } catch (error) {
      toast.error('Error al enviar reseña');
    }
  };

  if (!product) return <div>Cargando...</div>;

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="md:flex">
        <div className="md:w-1/2 bg-gray-200 p-10 flex items-center justify-center text-9xl">📦</div>
        <div className="p-8 md:w-1/2">
          <h1 className="text-3xl font-bold mb-4">{product.name}</h1>
          <p className="text-4xl text-blue-600 font-bold mb-6">${product.price}</p>
          <p className="mb-4">Categoría ID: {product.category_id}</p>
          <button 
            onClick={() => {
                // Lógica simple de carrito: guardar en localStorage
                const cart = JSON.parse(localStorage.getItem('cart') || '[]');
                cart.push(product);
                localStorage.setItem('cart', JSON.stringify(cart));
                toast.success('Agregado al carrito');
            }}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700">
            Agregar al Carrito
          </button>

          {/* Formulario de Reseñas */}
          <div className="mt-8 border-t pt-6">
            <h3 className="font-bold mb-4">Dejar una reseña</h3>
            <form onSubmit={submitReview} className="space-y-3">
              <select 
                value={newReview.rating}
                onChange={e => setNewReview({...newReview, rating: parseFloat(e.target.value)})}
                className="w-full border p-2 rounded">
                <option value="5">⭐⭐⭐⭐⭐ (5)</option>
                <option value="4">⭐⭐⭐⭐ (4)</option>
                <option value="3">⭐⭐⭐ (3)</option>
                <option value="1">⭐ (1)</option>
              </select>
              <textarea 
                placeholder="Tu comentario..."
                className="w-full border p-2 rounded"
                value={newReview.comment}
                onChange={e => setNewReview({...newReview, comment: e.target.value})}
              />
              <button type="submit" className="text-sm bg-gray-800 text-white px-4 py-2 rounded">
                Enviar Opinión
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}