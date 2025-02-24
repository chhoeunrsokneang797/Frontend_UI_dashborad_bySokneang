import PageNotFound from "./components/PageNotFound";
import AuthLayout from "./layouts/AuthLayout";
import MainLayout from "./layouts/MainLayout";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import { profileStore } from "./stores/profileStore";

function App() {
  const { profile } = profileStore();
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={profile ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<div>dashboard</div>} />
          <Route path="/product" element={<div>Product</div>} />
          <Route path="*" element={<PageNotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
