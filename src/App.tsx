import PageNotFound from "./components/PageNotFound";
import MainLayout from "./layouts/MainLayout";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import Login from "./pages/auth/Login";
import { profileStore } from "./stores/profileStore";
import ProductPage from "./pages/product/Index";
import CategoryPage from "./pages/category/Index";
import BrandPage from "./pages/brand/Index";
import Dashboard from "./pages/dashboard/deshboard";
function App() {
  const { profile } = profileStore();
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            profile ? <Navigate to="/dashboard" /> : <Navigate to="/login" />
          }
        />
        <Route path="/login" element={<Login />} />
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          {/* products */}
          <Route path="/products" element={<ProductPage />} />
          <Route path="/categories" element={<CategoryPage />} />
          <Route path="/brands" element={<BrandPage />} />
          <Route path="*" element={<PageNotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
