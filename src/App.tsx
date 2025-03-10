import PageNotFound from "./components/PageNotFound";
import MainLayout from "./layouts/MainLayout";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import Login from "./pages/auth/Login";
import { profileStore } from "./stores/profileStore";
import ProductPage from "./pages/product/Index";
import CategoryPage from "./pages/category/Index";
import BrandPage from "./pages/brand/Index";
import Dashboard from "./pages/dashboard/Index";
import CreateProductPage from "./pages/product/Create";
import EditProductPage from "./pages/product/Edit";
import CreateCategoryPage from "./pages/category/Create";
import EditCategoryPage from "./pages/category/Edit";
import CreateBrandPage from "./pages/brand/Create";
import EditBrandPage from "./pages/brand/Edit";
import UserPage from "./pages/user/Index";
import CreateUserPage from "./pages/user/Create";
import EditUserPage from "./pages/user/Edit";
import RolePage from "./pages/role/Index";
import CreateRolePage from "./pages/role/Create";
import EditRolePage from "./pages/role/Edit";
import RoleAbilityPage from "./pages/role/Ability";
import AbilityPage from "./pages/ability/Index";
import CreateAbilityPage from "./pages/ability/Create";
import EditAbilityPage from "./pages/ability/Edit";
import OrderPage from "./pages/order";
import PurchasePage from "./pages/purchase/Index";
import EditPurchasePage from "./pages/purchase/Edit";
import CreatePurchasePage from "./pages/purchase/Create";

function App() {
  const { profile } = profileStore();

  console.log(profile?.abilities);
  // const firstMenu = profile.abilities.find((ability) => ability.endsWith(":view") || ability.endsWith(":create"));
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
          <Route path="/products/create" element={<CreateProductPage />} />
          <Route path="/products/edit/:id" element={<EditProductPage />} />

          {/* categories */}
          <Route path="/categories" element={<CategoryPage />} />
          <Route path="/categories/create" element={<CreateCategoryPage />} />
          <Route path="/categories/edit/:id" element={<EditCategoryPage />} />

          {/* brands */}
          <Route path="/brands" element={<BrandPage />} />
          <Route path="/brands/create" element={<CreateBrandPage />} />
          <Route path="/brands/edit/:id" element={<EditBrandPage />} />

          {/* users */}
          <Route path="/users" element={<UserPage />} />
          <Route path="/users/create" element={<CreateUserPage />} />
          <Route path="/users/edit/:id" element={<EditUserPage />} />

          {/* roles */}
          <Route path="/roles" element={<RolePage />} />
          <Route path="/roles/create" element={<CreateRolePage />} />
          <Route path="/roles/edit/:id" element={<EditRolePage />} />
          <Route path="/roles/abilities/:id" element={<RoleAbilityPage />} />

          {/* abilities */}
          <Route path="/abilities" element={<AbilityPage />} />
          <Route path="/abilities/create" element={<CreateAbilityPage />} />
          <Route path="/abilities/edit/:id" element={<EditAbilityPage />} />
          {/* abilities */}
          <Route path="/order" element={<OrderPage />} />
          {/* Purchases */}
          <Route path="/purchases" element={<PurchasePage />} />
          <Route path="/purchases/edit/:id" element={<EditPurchasePage />} />
          <Route path="/purchases/create" element={<CreatePurchasePage />} />

          <Route path="*" element={<PageNotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
