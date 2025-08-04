import React, { useState } from 'react';
import { X, Calculator } from 'lucide-react';
import { ApiService } from '../services/api';
import { Product } from '../types';

interface SaleFormProps {
  product: Product;
  totalCost: number;
  onClose: () => void;
  onSubmit: () => void;
}

export const SaleForm: React.FC<SaleFormProps> = ({ product, totalCost, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    customer_name: '',
    sale_date: new Date().toISOString().split('T')[0],
    profit_margin: '',
    final_value: '',
    payment_method: '',
    observations: ''
  });
  const [loading, setLoading] = useState(false);

  const calculatePrice = () => {
    const margin = parseFloat(formData.profit_margin);
    if (margin && margin > 0) {
      const finalValue = totalCost * (1 + margin / 100);
      setFormData({ ...formData, final_value: finalValue.toFixed(2) });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await ApiService.createSale({
        product_id: product.id,
        customer_name: formData.customer_name || null,
        sale_date: formData.sale_date,
        final_value: parseFloat(formData.final_value),
        profit_margin: formData.profit_margin ? parseFloat(formData.profit_margin) : null,
        payment_method: formData.payment_method || null,
        observations: formData.observations || null
      });

      onSubmit();
    } catch (error) {
      console.error('Erro ao registrar venda:', error);
      alert('Erro ao registrar venda');
    } finally {
      setLoading(false);
    }
  };

  const paymentMethods = [
    'Dinheiro',
    'PIX',
    'Cartão de Débito',
    'Cartão de Crédito',
    'Transferência',
    'Outro'
  ];

  const suggestedMargins = [20, 30, 40, 50];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-lg w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Registrar Venda</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Produto Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-2">{product.name}</h3>
            <p className="text-sm text-gray-600">
              Custo Total: R$ {totalCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nome do Cliente
            </label>
            <input
              type="text"
              value={formData.customer_name}
              onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Nome do cliente (opcional)"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Data da Venda *
            </label>
            <input
              type="date"
              required
              value={formData.sale_date}
              onChange={(e) => setFormData({ ...formData, sale_date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          {/* Margem de Lucro */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Margem de Lucro (%)
            </label>
            <div className="flex space-x-2 mb-2">
              {suggestedMargins.map(margin => (
                <button
                  key={margin}
                  type="button"
                  onClick={() => setFormData({ ...formData, profit_margin: margin.toString() })}
                  className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-colors duration-200"
                >
                  {margin}%
                </button>
              ))}
            </div>
            <div className="flex space-x-2">
              <input
                type="number"
                step="0.1"
                min="0"
                value={formData.profit_margin}
                onChange={(e) => setFormData({ ...formData, profit_margin: e.target.value })}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="0"
              />
              <button
                type="button"
                onClick={calculatePrice}
                className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                title="Calcular preço"
              >
                <Calculator className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Valor Final da Venda *
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={formData.final_value}
              onChange={(e) => setFormData({ ...formData, final_value: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Forma de Pagamento
            </label>
            <select
              value={formData.payment_method}
              onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="">Selecione a forma de pagamento</option>
              {paymentMethods.map(method => (
                <option key={method} value={method}>{method}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Observações
            </label>
            <textarea
              rows={2}
              value={formData.observations}
              onChange={(e) => setFormData({ ...formData, observations: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Observações sobre a venda..."
            />
          </div>

          {/* Preview do Lucro */}
          {formData.final_value && (
            <div className="bg-green-50 rounded-lg p-4">
              <p className="text-sm text-green-700">
                Lucro: R$ {(parseFloat(formData.final_value) - totalCost).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors duration-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              {loading ? 'Salvando...' : 'Confirmar Venda'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};