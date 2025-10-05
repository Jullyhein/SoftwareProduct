import { Routes, Route } from "react-router-dom";
import Register from "./pages/Register/Register";
import Login from "./pages/Login/Login";
import Panel from "./pages/Panel/panel"; 
import ProductList from "./pages/product/ProductList";
import ProductForm from "./pages/product/ProductForm";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/panel" element={<Panel />} />
      <Route path="/product" element={<ProductList />} />
      <Route path="/product/new" element={<ProductForm />} />
      <Route path="/product/edit/:id" element={<ProductForm />} />
    </Routes>
  );
}

export default App;
