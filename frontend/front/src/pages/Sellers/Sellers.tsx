import { useEffect, useState } from "react";

export default function Sellers() {
  type Seller = {
    id: number;
    name: string;
    email: string;
  };

  const [sellers, setSellers] = useState<Seller[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSellers = async () => {
      try {
        const response = await fetch("http://localhost:5000/stock/sellers", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Erro ao buscar colaboradores");
        }

        setSellers(data);
      } catch (error) {
        console.error("Erro ao buscar colaboradores:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSellers();
  }, []);

  if (loading) return <p className="text-center mt-10">Carregando...</p>;

  async function handleDelete(id: number) {
    if (!window.confirm("Tem certeza que deseja excluir este colaborador?")) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/stock/sellers/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Erro ao deletar colaborador");
      }

      // Atualiza lista local removendo o excluído
      setSellers((prev) => prev.filter((seller) => seller.id !== id));

    } catch (error) {
      console.error("Erro ao deletar colaborador:", error);
      alert("Erro ao deletar colaborador");
    }
  }


  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-2xl font-bold mb-6 text-gray-800 text-center">
        Colaboradores da Loja
      </h1>

      {sellers.length === 0 ? (
        <p className="text-center text-gray-600">Nenhum colaborador cadastrado.</p>
      ) : (
        <div className="max-w-2xl mx-auto bg-white rounded-xl shadow p-4">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b">
                <th className="py-2 px-3">ID</th>
                <th className="py-2 px-3">Nome</th>
                <th className="py-2 px-3">Email</th>
              </tr>
            </thead>
            <tbody>
              {sellers.map((seller) => (
                <tr key={seller.id} className="border-b hover:bg-gray-50">
                  <td className="py-2 px-3">{seller.id}</td>
                  <td className="py-2 px-3">{seller.name}</td>
                  <td className="py-2 px-3">{seller.email}</td>

                  <td className="py-2 px-3 text-center">
                    <button
                      onClick={() => handleDelete(seller.id)}
                      className="bg-red-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-700 transition"
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>
      )}
    </div>
  );
}
