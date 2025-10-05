import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '', // String para melhor controle de input decimal
    quantity: '' // String ou Number (mantido como string para consistência no input)
  });

  useEffect(() => {
    if (id) {
      fetchProduct(id);
    }
  }, [id]);

  const fetchProduct = async (productId) => {
    try {
      const response = await fetch(`http://localhost:5000/stock/${productId}`);
      if (response.ok) {
        const data = await response.json();
        setFormData({
          ...data,
          // Garante que price é uma string formatada corretamente (com ponto) para o formulário
          price: data.price ? String(data.price).replace('.', ',') : '', 
          quantity: data.quantity ?? ''
        });
      }
    } catch (err) {
      setError('Erro ao carregar produto');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === 'price') {
      const sanitizedValue = value.replace(/[^0-9,.]/g, '');
      setFormData(prev => ({ ...prev, [name]: sanitizedValue }));
      return;
    }

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // 💡 MUDANÇA: Tratamento de valores para envio
    const priceString = String(formData.price).replace(',', '.');
    const priceToSend = parseFloat(priceString) || 0; 
    const quantityToSend = parseInt(formData.quantity) || 0;

    const productData = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      price: priceToSend, // 👈 Usando parseFloat
      quantity: quantityToSend, // 👈 Usando parseInt
    };

    try {
      const method = id ? 'PUT' : 'POST';
      const url = id ? `http://localhost:5000/stock/${id}` : 'http://localhost:5000/stock/';
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData),
      });
      
      if (!response.ok) {
        throw new Error('Erro ao salvar produto: ' + response.statusText);
      }
      
      const data = await response.json();
      console.log('✅ Produto salvo:', data);
      navigate('/product');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar produto');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow p-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">
            {id ? 'Editar Produto' : 'Novo Produto'}
          </h1>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          <div className="space-y-4">
            {/* ... (Nome e Descrição) ... */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome do Produto 
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Digite o nome do produto"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Descrição
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Digite a descrição do produto"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Preço 
                </label>
                <input
                  type="text" // 👈 MUDANÇA: type="text"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  min="0"
                  placeholder="0,00" // Indicando o formato
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quantidade
                </label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  min="0"
                  placeholder="quantidade"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
              >
                {loading ? 'Salvando...' : (id ? 'Atualizar' : 'Adicionar')}
              </button>
              <button
                onClick={() => navigate('/product')}
                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}