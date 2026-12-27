import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Home from './pages/Home.jsx';
import Explore from './pages/Explore.jsx';
import Restaurant from './pages/Restaurant.jsx';
import Reserve from './pages/Reserve.jsx';
import MyTables from './pages/MyTables.jsx';
import PartnerHub from './pages/PartnerHub.jsx';
import ControlRoom from './pages/ControlRoom.jsx';
import * as ui from './lib/ui';

// Scrolls to the top whenever the page changes
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <ScrollToTop />
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/place/:slug" element={<Restaurant />} />
              <Route path="/reserve/:slug" element={<ProtectedRoute><Reserve /></ProtectedRoute>} />
              <Route path="/my-tables" element={<ProtectedRoute><MyTables /></ProtectedRoute>} />
              <Route path="/partner" element={<ProtectedRoute role="owner"><PartnerHub /></ProtectedRoute>} />
              <Route path="/control" element={<ProtectedRoute role="admin"><ControlRoom /></ProtectedRoute>} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="*" element={<div className={ui.emptyPage}><h2>Page not found</h2></div>} />
            </Routes>
          </main>
          <Footer />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
