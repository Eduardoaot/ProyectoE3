import { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { RequireAuth } from './components/layout/RequireAuth';
import { useAuth } from './store/auth';
import Home from './pages/Home';
import HowItWorks from './pages/HowItWorks';
import SuitPage from './pages/Suit';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import Academy from './pages/Academy';
import Ethics from './pages/Ethics';
import Investors from './pages/Investors';
import { Terms, Privacy, AiDisclosure } from './pages/legal/LegalPages';
import Login from './pages/Login';
import Register from './pages/Register';
import Account from './pages/Account';
import NotFound from './pages/NotFound';

export default function App() {
  const restore = useAuth((s) => s.restore);
  useEffect(() => {
    restore();
  }, [restore]);

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/suit" element={<SuitPage />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/shop/:slug" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route
          path="/checkout"
          element={
            <RequireAuth>
              <Checkout />
            </RequireAuth>
          }
        />
        <Route
          path="/order/:orderNumber"
          element={
            <RequireAuth>
              <OrderConfirmation />
            </RequireAuth>
          }
        />
        <Route path="/academy" element={<Academy />} />
        <Route path="/ethics" element={<Ethics />} />
        <Route path="/investors" element={<Investors />} />
        <Route path="/legal/terms" element={<Terms />} />
        <Route path="/legal/privacy" element={<Privacy />} />
        <Route path="/legal/ai-disclosure" element={<AiDisclosure />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/account"
          element={
            <RequireAuth>
              <Account />
            </RequireAuth>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
