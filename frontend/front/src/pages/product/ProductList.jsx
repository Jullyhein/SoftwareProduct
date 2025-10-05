import { useState, useEffect } from 'react';
import { Plus, Package, DollarSign, Hash, FileText, Loader2, Edit, Trash2 } from 'lucide-react'; // 👈 Adicionado Edit e Trash2 (opcional para botões de ação)

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [listLoading, setListLoading] = useState(true);


  const [editingProduct, setEditingProduct] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    quantity: ''
  });

  // 💡 Função para buscar produtos do backend
  const fetchProducts = async () => {
    setListLoading(true);
    try {
      const response = await fetch('http://localhost:5000/stock/');
      if (!response.ok) {
        throw new Error('Erro ao carregar a lista de produtos.');
      }
      const data = await response.json();
      setProducts(data);
    } catch (err) {
      setError('Falha ao buscar produtos: ' + (err instanceof Error ? err.message : 'Erro desconhecido.'));
    } finally {
      setListLoading(false);
    }
  };

  // 💡 Efeito para carregar produtos na montagem do componente
  useEffect(() => {
    fetchProducts();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    // Para 'price', permite vírgula e ponto, mas salva como string
    if (name === 'price') {
      const sanitizedValue = value.replace(/[^0-9,.]/g, '');
      setFormData(prev => ({ ...prev, [name]: sanitizedValue }));
      return;
    }

    // Para 'quantity', aceita apenas números inteiros e string vazia
    if (name === 'quantity') {
      const parsedValue = parseInt(value);
      setFormData(prev => ({
        ...prev,
        [name]: isNaN(parsedValue) ? '' : parsedValue
      }));
      return;
    }

    // Para 'name' e 'description'
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    // Determina o método e a URL com base no estado de edição
    const isEditing = !!editingProduct; // true se estamos editando
    const method = isEditing ? 'PUT' : 'POST';
    const url = isEditing
      ? `http://localhost:5000/stock/${formData.id}` // Rota de Update (PUT)
      : 'http://localhost:5000/stock/'; // Rota de Adição (POST)

    // Prepara os dados (inclui validação de price e quantity)
    const priceToSend = parseFloat(formData.price.replace(',', '.')) || 0;
    const quantityToSend = parseInt(formData.quantity) || 0;

    const dataToSend = {
      name: formData.name,
      description: formData.description,
      price: priceToSend,
      quantity: quantityToSend
    }

    try {
      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dataToSend)
      });

      if (!response.ok) {
        throw new Error(`Erro ao ${isEditing ? 'atualizar' : 'adicionar'} produto: ` + response.statusText);
      }

      // Após salvar com sucesso, recarrega a lista
      await fetchProducts();

      setSuccess(`Produto ${isEditing ? 'atualizado' : 'adicionado'} com sucesso!`);

      // Reseta o estado
      setFormData({ name: '', description: '', price: '', quantity: '' });
      setShowForm(false);
      setEditingProduct(null); // Reseta o estado de edição

      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Erro ao ${isEditing ? 'atualizar' : 'adicionar'} produto`);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product) => {
    // 1. Define o produto que está sendo editado
    setEditingProduct(product);
    // 2. Preenche o formulário com os dados atuais do produto
    setFormData({
      // Adiciona id ao formData para saber qual rota usar no submit
      id: product.id,
      name: product.name,
      description: product.description || '', // Garantir string vazia se for null
      // Formata o preço para exibição no campo de texto (ex: 99.00 -> '99,00')
      price: String(product.price).replace('.', ','),
      quantity: product.quantity
    });
    // 3. Mostra o formulário
    setShowForm(true);
  };

  // 💡 Função para excluir um produto
  const handleDelete = async (productId) => {
    if (!window.confirm("Tem certeza que deseja deletar este produto?")) {
      return;
    }

    setListLoading(true); // Opcional: mostrar loading na lista enquanto deleta
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`http://localhost:5000/stock/${productId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Erro ao deletar produto: ' + response.statusText);
      }

      // Após deletar, recarrega a lista
      await fetchProducts();
      setSuccess('Produto deletado com sucesso!');
      setTimeout(() => setSuccess(''), 3000);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao deletar produto');
    } finally {
      setListLoading(false);
    }
  };

  // Função auxiliar para formatar preço (simples, sem i18n)
  const formatPrice = (price) => {
    return `R$ ${parseFloat(price).toFixed(2).replace('.', ',')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Cabeçalho */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Package className="w-8 h-8 text-indigo-600" />
              <h1 className="text-3xl font-bold text-gray-800">Gestão de Estoque</h1>
            </div>
            <button
              onClick={() => {
                setShowForm(!showForm);
                // Ao abrir o formulário, reseta o estado de edição
                setEditingProduct(null);
                // Limpa o formData para começar uma adição nova
                setFormData({ name: '', description: '', price: '', quantity: '' });
              }}
              className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Novo Produto
            </button>
          </div>
        </div>


        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg mb-4">
            {success}
          </div>
        )}

        {/* Formulário de Adição de Produto */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              {editingProduct ? 'Editar Produto' : 'Adicionar Produto'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <Package className="w-4 h-4" />
                  Nome do Produto
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Digite o nome do produto"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <FileText className="w-4 h-4" />
                  Descrição
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Digite a descrição do produto"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                    <DollarSign className="w-4 h-4" />
                    Preço
                  </label>
                  <input
                    type="text"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    min="0"
                    placeholder="0,00"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                    <Hash className="w-4 h-4" />
                    Quantidade
                  </label>
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleSubmit}
                  disabled={loading || !formData.name || !formData.price}
                  className="flex-1 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
                >
                  {loading
                    ? (editingProduct ? 'Salvando...' : 'Adicionando...')
                    : (editingProduct ? 'Salvar Alterações' : 'Adicionar Produto')
                  }
                </button>
                <button
                  onClick={() => {
                    setShowForm(false);
                    setEditingProduct(null); // Reseta o estado de edição
                    setFormData({ name: '', description: '', price: '', quantity: '' }); // Limpa o formulário
                  }}
                  className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Seção de Produtos Cadastrados (LISTAGEM EM TABELA) */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Produtos Cadastrados</h2>

          {listLoading ? (
            <div className="text-center py-12 text-gray-500">
              <Loader2 className="w-8 h-8 mx-auto mb-4 animate-spin text-indigo-500" />
              <p>Carregando produtos...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Package className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <p>Nenhum produto cadastrado ainda.</p>
              <p className="text-sm">Clique em "Novo Produto" para começar.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                {/* Cabeçalho da Tabela */}
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/3">
                      Produto
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell w-1/3">
                      Descrição
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Preço
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Qtd
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>

                {/* Corpo da Tabela */}
                <tbody className="bg-white divide-y divide-gray-200">
                  {products.map((product, index) => (
                    <tr key={product.id || index} className="hover:bg-gray-50">

                      {/* Nome do Produto - CORRIGIDO */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {product.name}
                      </td>

                      {/* Descrição - CORRIGIDO */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden sm:table-cell max-w-xs truncate">
                        {product.description || 'N/A'}
                      </td>

                      {/* Preço - CORRIGIDO */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-semibold text-right">
                        {formatPrice(product.price)}
                      </td>

                      {/* Quantidade - CORRIGIDO */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-medium text-center">
                        {product.quantity}
                      </td>

                      {/* Ações (Opcional: Editar/Excluir) */}
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium text-center">
                        <button
                          onClick={() => handleEdit(product)}
                          className="text-indigo-600 hover:text-indigo-900 mr-3"
                        >
                          <Edit className="w-4 h-4 inline" />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}