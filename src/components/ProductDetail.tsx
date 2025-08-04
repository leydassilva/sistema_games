import React, { useState, useEffect } from 'react';
import { X, Plus, Wrench, Calculator, TrendingUp } from 'lucide-react';
import { ApiService } from '../services/api';
import { Product, Maintenance } from '../types';
import { MaintenanceForm } from './MaintenanceForm';
import { SaleForm } from './SaleForm';

interface ProductDetailProps {
  product: Product;
  onClose: () => void;
  onEdit: () => void;
  onMaintenanceAdded: () => void;
}

export const ProductDetail: React.FC<ProductDetailProps> = ({ 
  product, 
  onClose, 
  onEdit, 
  onMaintenanceAdded 
}) => {
  const [maintenances, setMaintenances] = useState<Maintenance[]>([]);
  const [showMaintenanceForm, setShowMaintenanceForm] = useState(false);
  const [showSaleForm, setShowSaleForm] = useState(false);
  const [adjustedValue, setAdjustedValue] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMaintenances();
    if (product.cost_value && product.purchase_date) {
      calculateIPCA();
    }
  }, [product]);

  const loadMaintenances = async () => {
    try {
      const data = await ApiService.getMaintenances(product.id);
      setMaintenances(data);
    } catch (error) {
      console.error('Erro ao carregar manutenções:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateIPCA = async () => {
    if (!product.cost_value || !product.purchase_date) return;
    
    try {
      const result = await ApiService.calculateIPCA(product.cost_value, product.purchase_date);
      setAdjustedValue(result.adjusted_value);
    } catch (error) {
      console.error('Erro ao calcular IPCA:', error);
    }
  };

  const handleMaintenanceAdded = () => {
    setShowMaintenanceForm(false);
    loadMaintenances();
    onMaintenanceAdded();
  };

  const handleSaleCompleted = () => {
    setShowSaleForm(false);
    onClose();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in_stock':
        return 'bg-green-100 text-green-800';
      case 'sold':
        return 'bg-gray-100 text-gray-800';
      case 'in_maintenance':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'in_stock':
        return 'Em Estoque';
      case 'sold':
        return 'Vendido';
      case 'in_maintenance':
        return 'Em Manutenção';
      default:
        return status;
    }
  };

  const totalCostAdjusted = adjustedValue ? adjustedValue + product.total_maintenance : product.total_cost;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Detalhes do Produto</h2>
          <div className="flex items-center space-x-2">
            <button
              onClick={onEdit}
              className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors duration-200"
            >
              Editar
            </button>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Informações Básicas */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-2xl font-bold text-gray-900">{product.name}</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(product.status)}`}>
                    {getStatusLabel(product.status)}
                  </span>
                </div>
                <p className="text-gray-600 text-lg">{product.type}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {product.brand && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Marca</p>
                    <p className="text-gray-900">{product.brand}</p>
                  </div>
                )}
                {product.model && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Modelo</p>
                    <p className="text-gray-900">{product.model}</p>
                  </div>
                )}
                {product.purchase_date && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Data da Compra</p>
                    <p className="text-gray-900">{new Date(product.purchase_date).toLocaleDateString('pt-BR')}</p>
                  </div>
                )}
                {product.supplier && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Fornecedor</p>
                    <p className="text-gray-900">{product.supplier}</p>
                  </div>
                )}
              </div>

              {product.observations && (
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Observações</p>
                  <p className="text-gray-900">{product.observations}</p>
                </div>
              )}
            </div>

            {product.image_url && (
              <div>
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-full h-64 object-cover rounded-lg"
                />
              </div>
            )}
          </div>

          {/* Informações Financeiras */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Informações Financeiras</h4>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {product.cost_value && (
                <div className="bg-white p-4 rounded-lg">
                  <p className="text-sm font-medium text-gray-500">Custo Original</p>
                  <p className="text-xl font-bold text-blue-600">
                    R$ {product.cost_value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </p>
                </div>
              )}
              
              {adjustedValue && (
                <div className="bg-white p-4 rounded-lg">
                  <p className="text-sm font-medium text-gray-500">Custo Ajustado (IPCA)</p>
                  <p className="text-xl font-bold text-green-600">
                    R$ {adjustedValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </p>
                </div>
              )}
              
              <div className="bg-white p-4 rounded-lg">
                <p className="text-sm font-medium text-gray-500">Total Manutenções</p>
                <p className="text-xl font-bold text-orange-600">
                  R$ {product.total_maintenance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
              
              <div className="bg-white p-4 rounded-lg">
                <p className="text-sm font-medium text-gray-500">Custo Total</p>
                <p className="text-xl font-bold text-purple-600">
                  R$ {totalCostAdjusted.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>

          {/* Manutenções */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-900">Histórico de Manutenções</h4>
              <button
                onClick={() => setShowMaintenanceForm(true)}
                className="bg-orange-600 text-white px-3 py-2 rounded-lg hover:bg-orange-700 transition-colors duration-200 flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Nova Manutenção</span>
              </button>
            </div>

            {maintenances.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Wrench className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                <p>Nenhuma manutenção registrada</p>
              </div>
            ) : (
              <div className="space-y-3">
                {maintenances.map((maintenance) => (
                  <div key={maintenance.id} className="bg-white border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h5 className="font-medium text-gray-900">{maintenance.service_type}</h5>
                        <p className="text-sm text-gray-500">
                          {new Date(maintenance.service_date).toLocaleDateString('pt-BR')}
                        </p>
                        {maintenance.observations && (
                          <p className="text-sm text-gray-600 mt-1">{maintenance.observations}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold text-orange-600">
                          R$ {maintenance.service_value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Ações */}
          {product.status === 'in_stock' && (
            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
              <button
                onClick={() => setShowSaleForm(true)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors duration-200 flex items-center space-x-2"
              >
                <TrendingUp className="h-5 w-5" />
                <span>Registrar Venda</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showMaintenanceForm && (
        <MaintenanceForm
          productId={product.id}
          onClose={() => setShowMaintenanceForm(false)}
          onSubmit={handleMaintenanceAdded}
        />
      )}

      {showSaleForm && (
        <SaleForm
          product={product}
          totalCost={totalCostAdjusted}
          onClose={() => setShowSaleForm(false)}
          onSubmit={handleSaleCompleted}
        />
      )}
    </div>
  );
};