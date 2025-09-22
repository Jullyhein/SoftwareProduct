import { Routes, Route } from "react-router-dom";
import Register from "../src/pages/Register/register";
import Login from "../src/pages/Login/Login";
import Painel from "../src/pages/Panel/panel";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Register />} />
      <Route path="/login" element={<Login />} />
       <Route path="/panel" element={<Painel />} />
    </Routes>
  );
}

export default App;
