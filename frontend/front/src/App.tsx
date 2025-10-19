import { Routes, Route } from "react-router-dom";
import Register from "./pages/Register/Register";
import Login from "./pages/Login/Login";
import Panel from "./pages/Panel/panel"; 
import ProductList from "./pages/ProductForm/ProductForm";
import ProductForm from "./pages/ProductForm/ProductForm";
import Sellers from "./pages/Sellers/Sellers";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Panel />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/sellers" element={<Sellers />} />
      <Route path="/product" element={<ProductList />} />
      <Route path="/product/new" element={<ProductForm />} />
      <Route path="/product/edit/:id" element={<ProductForm />} />
    </Routes>
  );
}

export default App;
