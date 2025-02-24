import PageNotFound from "./components/PageNotFound";
import MainLayout from "./layouts/MainLayout";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import Login from "./pages/auth/Login";
import { profileStore } from "./stores/profileStore";

function App() {
  const { profile } = profileStore();
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={profile ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<div>dashboard</div>} />
          {/* products */}
          <Route path="/products" element={<div>Product</div>} />
          <Route path="*" element={<PageNotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
