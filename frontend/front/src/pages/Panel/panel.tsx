import { useNavigate } from "react-router-dom";
import "../../App.css";

export default function Painel() {
  const navigate = useNavigate();

  const handleNavigateToRegister = () => {
    navigate("/register"); 
  }

  const handleNavigateToList = () => {
    navigate("/sellers"); 
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-6">
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Gestão da Loja</h1>

      <div className="flex flex-col gap-4 w-full max-w-sm">
        <button
          onClick={handleNavigateToRegister}
          className="bg-blue-600 text-white py-3 rounded-lg shadow hover:bg-blue-700 transition"
        >
          ➕ Novo Colaborador
        </button>

        <button
          onClick={handleNavigateToList}
          className="bg-green-600 text-white py-3 rounded-lg shadow hover:bg-green-700 transition"
        >
          👥 Colaboradores da Loja
        </button>
      </div>
    </div>
  );
}
