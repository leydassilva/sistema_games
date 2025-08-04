import React, { useState } from 'react';
import { X } from 'lucide-react';
import { ApiService } from '../services/api';

interface MaintenanceFormProps {
  productId: number;
  onClose: () => void;
  onSubmit: () => void;
}

export const MaintenanceForm: React.FC<MaintenanceFormProps> = ({ productId, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    service_type: '',
    service_date: new Date().toISOString().split('T')[0],
    service_value: '',
    observations: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await ApiService.createMaintenance({
        product_id: productId,
        service_type: formData.service_type,
        service_date: formData.service_date,
        service_value: parseFloat(formData.service_value),
        observations: formData.observations || null
      });

      onSubmit();
    } catch (error) {
      console.error('Erro ao registrar manutenção:', error);
      alert('Erro ao registrar manutenção');
    } finally {
      setLoading(false);
    }
  };

  const serviceTypes = [
    'Limpeza',
    'Reparo de Controle',
    'Troca de Peças',
    'Reparo de Laser',
    'Troca de HD',
    'Reparo de Fonte',
    'Outro'
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Nova Manutenção</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tipo de Serviço *
            </label>
            <select
              required
              value={formData.service_type}
              onChange={(e) => setFormData({ ...formData, service_type: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            >
              <option value="">Selecione um tipo</option>
              {serviceTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Data do Serviço *
            </label>
            <input
              type="date"
              required
              value={formData.service_date}
              onChange={(e) => setFormData({ ...formData, service_date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Valor do Serviço *
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={formData.service_value}
              onChange={(e) => setFormData({ ...formData, service_value: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Observações
            </label>
            <textarea
              rows={3}
              value={formData.observations}
              onChange={(e) => setFormData({ ...formData, observations: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="Detalhes sobre o serviço realizado..."
            />
          </div>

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
              className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              {loading ? 'Salvando...' : 'Registrar Manutenção'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};