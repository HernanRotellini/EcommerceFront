import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import toast from 'react-hot-toast';

export default function Checkout() {
  const navigate = useNavigate();
  const [cart, setCart] = useState([]);
  const [formData, setFormData] = useState({
    name: '', lastname: '', email: '', telephone: '',
    address: '', city: '', payment_type: 'card'
  });

  useEffect(() => {
    setCart(JSON.parse(localStorage.getItem('cart') || '[]'));
  }, []);

  const total = cart.reduce((sum, item) => sum + item.price, 0);

  const handleProcessOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return toast.error("Carrito vacío");

    const loadingToast = toast.loading('Procesando orden...');

    try {
      // 1. Crear Cliente
      const clientRes = await api.post('/clients', {
        name: formData.name,
        lastname: formData.lastname,
        email: formData.email,
        telephone: formData.telephone
      });
      const clientId = clientRes.data.id_key;

      // 2. Crear Factura (Bill)
      const billRes = await api.post('/bills', {
        bill_number: `BILL-${Date.now()}`, // Generar ID único
        discount: 0,
        date: new Date().toISOString().split('T')[0],
        total: total,
        payment_type: formData.payment_type
      });
      const billId = billRes.data.id_key;

      // 3. Crear Orden
      const orderRes = await api.post('/orders', {
        date: new Date().toISOString(),
        total: total,
        delivery_method: 3, // 3 = Home Delivery
        status: 1,          // 1 = Pending
        client_id: clientId,
        bill_id: billId
      });
      const orderId = orderRes.data.id_key;

      // 4. Crear Detalles (Items) en paralelo
      // Nota: Agrupamos productos iguales para enviar cantidades correctas
      const productCounts = {};
      cart.forEach(p => {
        productCounts[p.id_key] = (productCounts[p.id_key] || 0) + 1;
      });

      const detailPromises = Object.keys(productCounts).map(prodId => {
        const product = cart.find(p => p.id_key === parseInt(prodId));
        return api.post('/order_details', {
          quantity: productCounts[prodId],
          price: product.price,
          order_id: orderId,
          product_id: parseInt(prodId)
        });
      });

      await Promise.all(detailPromises);

      toast.dismiss(loadingToast);
      toast.success('¡Compra Exitosa!');
      localStorage.removeItem('cart');
      navigate('/'); // Volver al inicio

    } catch (error) {
      console.error(error);
      toast.dismiss(loadingToast);
      toast.error('Error procesando la orden. Revisa los datos.');
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-8">
      {/* Resumen Carrito */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-bold mb-4">Tu Carrito</h2>
        {cart.map((item, index) => (
          <div key={index} className="flex justify-between py-2 border-b">
            <span>{item.name}</span>
            <span>${item.price}</span>
          </div>
        ))}
        <div className="mt-4 text-2xl font-bold text-right">Total: ${total.toFixed(2)}</div>
      </div>

      {/* Formulario Cliente */}
      <form onSubmit={handleProcessOrder} className="bg-white p-6 rounded-xl shadow space-y-4">
        <h2 className="text-xl font-bold mb-4">Datos del Cliente</h2>
        <div className="grid grid-cols-2 gap-4">
          <input required placeholder="Nombre" className="border p-2 rounded"
            onChange={e => setFormData({...formData, name: e.target.value})} />
          <input required placeholder="Apellido" className="border p-2 rounded"
            onChange={e => setFormData({...formData, lastname: e.target.value})} />
        </div>
        <input required type="email" placeholder="Email" className="w-full border p-2 rounded"
          onChange={e => setFormData({...formData, email: e.target.value})} />
        <input required placeholder="Teléfono (+54...)" className="w-full border p-2 rounded"
          onChange={e => setFormData({...formData, telephone: e.target.value})} />
        
        <select className="w-full border p-2 rounded" 
          onChange={e => setFormData({...formData, payment_type: e.target.value})}>
          <option value="card">Tarjeta de Crédito</option>
          <option value="cash">Efectivo</option>
        </select>

        <button type="submit" className="w-full bg-green-600 text-white py-3 rounded font-bold hover:bg-green-700">
          Finalizar Compra
        </button>
      </form>
    </div>
  );
}