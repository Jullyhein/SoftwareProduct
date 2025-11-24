import { useNavigate } from "react-router-dom";
import { Users, UserPlus, Package, LogIn } from "lucide-react";

export default function Painel() {
  const navigate = useNavigate();

  const actions = [
    {
      title: "Cadastrar Colaborador",
      icon: <UserPlus size={32} />,
      color: "bg-blue-600 hover:bg-blue-700",
      route: "/register",
    },
    {
      title: "Colaboradores da Loja",
      icon: <Users size={32} />,
      color: "bg-green-600 hover:bg-green-700",
      route: "/sellers",
    },
    {
      title: "Produtos",
      icon: <Package size={32} />,
      color: "bg-purple-600 hover:bg-purple-700",
      route: "/products",
    },
    {
      title: "Login",
      icon: <LogIn size={32} />,
      color: "bg-gray-700 hover:bg-gray-800",
      route: "/login",
    },
  ];

  return (
    <div>
  <h1 className="text-4xl font-bold text-gray-800 mb-10">
    Painel de Gestão da Loja
  </h1>

  <div>
    {actions.map((item) => (
      <button
        key={item.title}
        onClick={() => navigate(item.route)}
        className={`
          ${item.color}
          text-white flex flex-col items-center justify-center 
          p-8 rounded-2xl shadow-xl 
          transition transform hover:scale-[1.02]
          min-h-[150px]
          max-w-[260px] w-full
        `}
      >
        {item.icon}
        <span className="mt-4 text-lg font-semibold text-center">
          {item.title}
        </span>
      </button>
    ))}
  </div>
</div>

  );
}
