import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './index.css';

import { CategoriesProvider } from './context/CategoriesContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { SiteProvider } from './context/SiteContext.jsx';
import Layout from './components/Layout.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';

import Home from './pages/Home.jsx';
import CategoryPage from './pages/CategoryPage.jsx';
import ProductPage from './pages/ProductPage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import StaticPage from './pages/StaticPage.jsx';
import NotFound from './pages/NotFound.jsx';

import AdminLogin from './pages/admin/AdminLogin.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminProducts from './pages/admin/AdminProducts.jsx';
import AdminCategories from './pages/admin/AdminCategories.jsx';
import AdminMessages from './pages/admin/AdminMessages.jsx';
import AdminHome from './pages/admin/AdminHome.jsx';
import AdminSite from './pages/admin/AdminSite.jsx';
import AdminEmail from './pages/admin/AdminEmail.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <SiteProvider>
        <CategoriesProvider>
          <ScrollToTop />
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/categoria/:slug" element={<CategoryPage />} />
              <Route path="/producto/:slug" element={<ProductPage />} />
              <Route path="/buscar" element={<SearchPage />} />
              <Route path="/contacto" element={<ContactPage />} />
              <Route path="/pagina/:slug" element={<StaticPage />} />
              <Route path="*" element={<NotFound />} />
            </Route>

            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="productos" element={<AdminProducts />} />
              <Route path="categorias" element={<AdminCategories />} />
              <Route path="mensajes" element={<AdminMessages />} />
              <Route path="web/home" element={<AdminHome />} />
              <Route path="web/general" element={<AdminSite />} />
              <Route path="config/email" element={<AdminEmail />} />
            </Route>
          </Routes>
        </CategoriesProvider>
        </SiteProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
