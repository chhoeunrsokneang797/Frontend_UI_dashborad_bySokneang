import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { profileStore } from "./stores/profileStore";
import { getFirstMenu } from "./util";
import { preconnect } from "react-dom";

// Eagerly loaded components
import MainLayout from "./layouts/MainLayout";
import Login from "./pages/auth/Login";
import ForgetPassword from "./pages/auth/ForgetPassword";
import ConfirmOtp from "./pages/auth/ConfirmOtp";
import ResetPassword from "./pages/auth/ResetPassword";

// Lazy loaded components
const PageNotFound = lazy(() => import("./components/PageNotFound"));
const Dashboard = lazy(() => import("./pages/dashboard/Index"));
//
const ApplyShopIndex = lazy(() => import("./pages/applyshop/Index"));
const PaymentPage = lazy(() => import("./pages/order/Payment"));

// Product pages
const ProductPage = lazy(() => import("./pages/product/Index"));
const CreateProductPage = lazy(() => import("./pages/product/Create"));
const EditProductPage = lazy(() => import("./pages/product/Edit"));

// Category pages
const CategoryPage = lazy(() => import("./pages/category/Index"));
const CreateCategoryPage = lazy(() => import("./pages/category/Create"));
const EditCategoryPage = lazy(() => import("./pages/category/Edit"));
const SetBrandPage = lazy(() => import("./pages/category/SetBrand"));
const SetFeaturePage = lazy(() => import("./pages/category/SetFeature"));

// Brand pages
const BrandPage = lazy(() => import("./pages/brand/Index"));
const CreateBrandPage = lazy(() => import("./pages/brand/Create"));
const EditBrandPage = lazy(() => import("./pages/brand/Edit"));

// User pages
const UserPage = lazy(() => import("./pages/user/Index"));
const CreateUserPage = lazy(() => import("./pages/user/Create"));
const EditUserPage = lazy(() => import("./pages/user/Edit"));

// Role pages
const RolePage = lazy(() => import("./pages/role/Index"));
const CreateRolePage = lazy(() => import("./pages/role/Create"));
const EditRolePage = lazy(() => import("./pages/role/Edit"));
const RoleAbilityPage = lazy(() => import("./pages/role/Ability"));

// Ability pages
const AbilityPage = lazy(() => import("./pages/ability/Index"));
const CreateAbilityPage = lazy(() => import("./pages/ability/Create"));
const EditAbilityPage = lazy(() => import("./pages/ability/Edit"));

// Order pages
const OrderPage = lazy(() => import("./pages/order/Index"));
const UpdateDeliveryStatusPage = lazy(
  () => import("./pages/order/UpdateDeliveryStatus")
);

// Purchase pages
const PurchasePage = lazy(() => import("./pages/purchase/Index"));
const EditPurchasePage = lazy(() => import("./pages/purchase/Edit"));
const CreatePurchasePage = lazy(() => import("./pages/purchase/Create"));

// Feature pages
const FeatureIndex = lazy(() => import("./pages/feature/Index"));
const EditFeature = lazy(() => import("./pages/feature/Edit"));
const CreateFeature = lazy(() => import("./pages/feature/Create"));

// Customer pages
const CustomerPage = lazy(() => import("./pages/customer/Index"));
// Feedback
const FeedbackPage = lazy(() => import("./pages/feedback/Index"));
// Promotion pages
const PromotionPange = lazy(() => import("./pages/promotion/Index"));
const EditPromotionPage = lazy(() => import("./pages/promotion/Edit"));
const CreatePromotionPage = lazy(() => import("./pages/promotion/Create"));
const SetPromotionProductPage = lazy(
  () => import("./pages/promotion/SetPromotionProduct")
);

// Loading component
const LoadingFallback = () => <div className="p-4 text-center">Loading...</div>;

function App() {
  const { profile } = profileStore();
  const domain = import.meta.env.VITE_API_DOMIAN as string;
  preconnect(domain);
  return (
    <BrowserRouter>
      <Suspense fallback={ <LoadingFallback /> }>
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
          {/* auth - keeping these eagerly loaded for better login experience */ }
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
            <Route
              path="/categories/:id/set-brands"
              element={ <SetBrandPage /> }
            />
            <Route
              path="/categories/:id/set-features"
              element={ <SetFeaturePage /> }
            />
            {/* brands */ }
            <Route path="/brands" element={ <BrandPage /> } />
            <Route path="/brands/create" element={ <CreateBrandPage /> } />
            <Route path="/brands/:id/edit" element={ <EditBrandPage /> } />
            {/* customers */ }
            <Route path="/customers" element={ <CustomerPage /> } />
            {/* users */ }
            <Route path="/users" element={ <UserPage /> } />
            <Route path="/users/create" element={ <CreateUserPage /> } />
            <Route path="/users/:id/edit" element={ <EditUserPage /> } />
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
            {/* orders */ }
            <Route path="/orders" element={ <OrderPage /> } />
            <Route path="/orders/:id/payment" element={ <PaymentPage /> } />

            <Route
              path="/orders/:id/update-delivery-status"
              element={ <UpdateDeliveryStatusPage /> }
            />
            {/* Feedback */ }
            <Route path="/feedback" element={ <FeedbackPage /> } />
            {/* Purchases */ }
            <Route path="/purchases" element={ <PurchasePage /> } />
            <Route path="/purchases/:id/edit" element={ <EditPurchasePage /> } />
            <Route path="/purchases/create" element={ <CreatePurchasePage /> } />
            {/* ApplyShop */ }
            <Route path="/apply-shops" element={ <ApplyShopIndex /> } />
            {/* Feature */ }
            <Route path="/features" element={ <FeatureIndex /> } />
            <Route path="/features/:id/edit" element={ <EditFeature /> } />
            <Route path="/features/create" element={ <CreateFeature /> } />
            {/* Promotion */ }
            <Route path="/promotions" element={ <PromotionPange /> } />
            <Route
              path="/promotions/:id/edit"
              element={ <EditPromotionPage /> }
            />
            <Route
              path="/promotions/:id/set-products"
              element={ <SetPromotionProductPage /> }
            />
            <Route
              path="/promotions/create"
              element={ <CreatePromotionPage /> }
            />
            <Route path="*" element={ <PageNotFound /> } />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
