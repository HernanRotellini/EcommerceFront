import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Importación de componentes
import Catalog from './components/Catalog';
import ProductDetail from './components/ProductDetail';
import Checkout from './components/Checkout';
import AdminPanel from './components/AdminPanel';
import Register from './components/Register'; // ✅ Ya estaba importado

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-100 font-sans text-gray-900">
        <Toaster position="top-right" />
        
        {/* Navbar Global */}
        <nav className="bg-gray-900 text-white p-4 shadow-lg sticky top-0 z-50">
          <div className="container mx-auto flex justify-between items-center">
            <Link to="/" className="text-2xl font-bold text-blue-400">⚡ TechZone</Link>
            <div className="flex gap-6 items-center">
              <Link to="/" className="hover:text-blue-300">Catálogo</Link>
              
              {/* ✅ NUEVO: Link al Registro destacado */}
              <Link to="/register" className="hover:text-blue-300 font-bold text-green-400">
                Registrarme
              </Link>

              <Link to="/checkout" className="hover:text-blue-300">Checkout</Link>
              <Link to="/admin" className="hover:text-blue-300 text-yellow-400">Admin</Link>
            </div>
          </div>
        </nav>

        {/* Rutas */}
        <div className="container mx-auto p-6">
          <Routes>
            <Route path="/" element={<Catalog />} />
            
            {/* ✅ NUEVO: Ruta para la pantalla de registro */}
            <Route path="/register" element={<Register />} />
            
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/admin" element={<AdminPanel />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;