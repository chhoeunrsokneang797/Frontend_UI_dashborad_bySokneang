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
import OrderPage from "./pages/order/Index";
import PurchasePage from "./pages/purchase/Index";
import EditPurchasePage from "./pages/purchase/Edit";
import CreatePurchasePage from "./pages/purchase/Create";
import ForgetPassword from "./pages/auth/ForgetPassword";
import { getFirstMenu } from "./util";
import ResetPassword from "./pages/auth/ResetPassword";
import SetBrandPage from "./pages/category/SetBrand";
import EditFeature from "./pages/feature/Edit";
import CreateFeature from "./pages/feature/Create";
import FeatureIndex from "./pages/feature/Index";
import SetFeaturePage from "./pages/category/SetFeature";
import ConfirmOtp from "./pages/auth/ConfirmOtp";
import UpdateDeliveryStatusPage from "./pages/order/UpdateDeliveryStatus";
import CustomerPage from "./pages/customer/Index";
function App() {
  const { profile } = profileStore();

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            profile ? (
              <Navigate to={ getFirstMenu(profile.abilities) } />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route path="/login" element={ <Login /> } />
        <Route path="/forget-password" element={ <ForgetPassword /> } />
        <Route path="/confirm-otp" element={ <ConfirmOtp /> } />
        <Route path="/reset-password" element={ <ResetPassword /> } />
        <Route element={ <MainLayout /> }>
          <Route path="/dashboard" element={ <Dashboard /> } />
          {/* products */ }
          <Route path="/products" element={ <ProductPage /> } />
          <Route path="/products/create" element={ <CreateProductPage /> } />
          <Route path="/products/:id/edit" element={ <EditProductPage /> } />

          {/* categories */ }
          <Route path="/categories" element={ <CategoryPage /> } />
          <Route path="/categories/create" element={ <CreateCategoryPage /> } />
          <Route path="/categories/:id/edit" element={ <EditCategoryPage /> } />
          <Route path="/categories/:id/set-brands" element={ <SetBrandPage /> } />
          <Route
            path="/categories/:id/set-features"
            element={ <SetFeaturePage /> }
          />


          {/* brands */}
          <Route path="/brands" element={<BrandPage />} />
          <Route path="/brands/create" element={<CreateBrandPage />} />
          <Route path="/brands/:id/edit" element={<EditBrandPage />} />
          {/* customers */}
          <Route path="/customers" element={<CustomerPage />} />
          {/* users */}
          <Route path="/users" element={<UserPage />} />
          <Route path="/users/create" element={<CreateUserPage />} />
          <Route path="/users/:id/edit" element={<EditUserPage />} />
          
          {/* roles */ }
          <Route path="/roles" element={ <RolePage /> } />
          <Route path="/roles/create" element={ <CreateRolePage /> } />
          <Route path="/roles/:id/edit" element={ <EditRolePage /> } />
          <Route
            path="/roles/:id/set-abilities"
            element={ <RoleAbilityPage /> }
          />
          
          {/* abilities */ }
          <Route path="/abilities" element={ <AbilityPage /> } />
          <Route path="/abilities/create" element={ <CreateAbilityPage /> } />
          <Route path="/abilities/:id/edit" element={ <EditAbilityPage /> } />
          {/* abilities */ }
          <Route path="/order" element={ <OrderPage /> } />
          {/* Purchases */ }
          <Route path="/purchases" element={ <PurchasePage /> } />
          <Route path="/purchases/:id/edit" element={ <EditPurchasePage /> } />
          <Route path="/purchases/create" element={ <CreatePurchasePage /> } />
          {/* Feature */ }
          <Route path="/features" element={ <FeatureIndex /> } />
          <Route path="/features/:id/edit" element={ <EditFeature /> } />
          <Route path="/features/create" element={ <CreateFeature /> } />
          {/* abilities */ }
          <Route path="/abilities" element={ <AbilityPage /> } />
          <Route path="/abilities/create" element={ <CreateAbilityPage /> } />
          <Route path="/abilities/:id/edit" element={ <EditAbilityPage /> } />
          {/* abilities */ }
          <Route path="/orders" element={ <OrderPage /> } />
          <Route
            path="/orders/:id/update-delivery-status"
            element={ <UpdateDeliveryStatusPage /> }
          />
          {/* Purchases */ }
          <Route path="/purchases" element={ <PurchasePage /> } />
          <Route path="/purchases/:id/edit" element={ <EditPurchasePage /> } />
          <Route path="/purchases/create" element={ <CreatePurchasePage /> } />
          {/* Feature */ }
          <Route path="/features" element={ <FeatureIndex /> } />
          <Route path="/features/:id/edit" element={ <EditFeature /> } />
          <Route path="/features/create" element={ <CreateFeature /> } />

          <Route path="*" element={ <PageNotFound /> } />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
