import { useState, useEffect } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';

export default function AdminPanel() {
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [file, setFile] = useState(null);
  
  const [newProd, setNewProd] = useState({ name: '', price: 0, stock: 0, category_id: 1 });
  const [newCat, setNewCat] = useState({ name: '' });

  const fetchData = async () => {
    const [p, c] = await Promise.all([api.get('/products?limit=100'), api.get('/categories')]);
    setProducts(p.data);
    setCategories(c.data);
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      let imageUrl = null;

      if (file) {
        const formData = new FormData();
        formData.append('file', file);
        
        const uploadResponse = await api.post('/products/upload_image', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        imageUrl = uploadResponse.data.url;
      }

      const productData = {
        ...newProd,
        image_url: imageUrl
      };

      await api.post('/products', productData);
      
      toast.success('Producto creado');
      setNewProd({ name: '', price: 0, stock: 0, category_id: 1 });
      setFile(null);
      document.getElementById('file-upload').value = '';
      fetchData();
    } catch (error) { 
      toast.error('Error creando producto'); 
    }
  };

  const handleDeleteProduct = async (id) => {
    if(!confirm('¿Eliminar?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Eliminado');
      fetchData();
    } catch (error) { toast.error('Error eliminando'); }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post('/categories', newCat);
      toast.success('Categoría creada');
      setNewCat({ name: '' });
      fetchData();
    } catch (error) { toast.error('Error creando categoría'); }
  };

  const getImageUrl = (url) => {
    if (!url) return null;
    return url.startsWith('http') ? url : `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}${url}`;
  };

  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h1 className="text-2xl font-bold mb-6">Panel de Administración</h1>
      
      <div className="flex gap-4 mb-6 border-b">
        <button onClick={() => setTab('products')} 
          className={`pb-2 ${tab === 'products' ? 'border-b-2 border-blue-600 font-bold' : ''}`}>
          Productos
        </button>
        <button onClick={() => setTab('categories')} 
          className={`pb-2 ${tab === 'categories' ? 'border-b-2 border-blue-600 font-bold' : ''}`}>
          Categorías
        </button>
      </div>

      {tab === 'products' && (
        <div>
          <form onSubmit={handleCreateProduct} className="flex flex-wrap gap-2 mb-8 bg-gray-50 p-4 rounded items-center">
            <input placeholder="Nombre" className="border p-2 rounded flex-1 min-w-[150px]" 
              value={newProd.name}
              onChange={e => setNewProd({...newProd, name: e.target.value})} />
            
            <input type="number" placeholder="Precio" className="border p-2 rounded w-24" 
              value={newProd.price || ''}
              onChange={e => setNewProd({...newProd, price: parseFloat(e.target.value)})} />
            
            <input type="number" placeholder="Stock" className="border p-2 rounded w-24" 
              value={newProd.stock || ''}
              onChange={e => setNewProd({...newProd, stock: parseInt(e.target.value)})} />
            
            <select className="border p-2 rounded"
              value={newProd.category_id}
              onChange={e => setNewProd({...newProd, category_id: parseInt(e.target.value)})}>
              {categories.map(c => <option key={c.id_key} value={c.id_key}>{c.name}</option>)}
            </select>

            <input 
              id="file-upload"
              type="file" 
              accept="image/*"
              className="border p-2 rounded bg-white"
              onChange={e => setFile(e.target.files[0])} 
            />

            <button className="bg-green-600 text-white px-4 py-2 rounded">Crear</button>
          </form>

          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2">ID</th>
                <th className="p-2">Img</th>
                <th className="p-2">Nombre</th>
                <th className="p-2">Precio</th>
                <th className="p-2">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id_key} className="border-b">
                  <td className="p-2">{p.id_key}</td>
                  <td className="p-2">
                    {p.image_url && (
                      <img 
                        src={getImageUrl(p.image_url)} 
                        alt={p.name} 
                        className="w-10 h-10 object-cover rounded"
                      />
                    )}
                  </td>
                  <td className="p-2">{p.name}</td>
                  <td className="p-2">${p.price}</td>
                  <td className="p-2">
                    <button onClick={() => handleDeleteProduct(p.id_key)} className="text-red-600 hover:underline">Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'categories' && (
        <div>
           <form onSubmit={handleCreateCategory} className="flex gap-2 mb-8 bg-gray-50 p-4 rounded">
            <input placeholder="Nombre Categoría" className="border p-2 rounded flex-1" 
              value={newCat.name}
              onChange={e => setNewCat({...newCat, name: e.target.value})} />
            <button className="bg-green-600 text-white px-4 rounded">Crear</button>
          </form>
          <ul>
            {categories.map(c => (
              <li key={c.id_key} className="p-2 border-b flex justify-between">
                <span>{c.name} (ID: {c.id_key})</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}