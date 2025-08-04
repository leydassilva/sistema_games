import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, TrendingUp, Calendar, Save } from 'lucide-react';
import { ApiService } from '../services/api';

export const Settings: React.FC = () => {
  const [ipcaData, setIpcaData] = useState({
    ipca_value: '',
    reference_date: new Date().toISOString().split('T')[0]
  });
  const [currentIPCA, setCurrentIPCA] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadCurrentIPCA();
  }, []);

  const loadCurrentIPCA = async () => {
    setLoading(true);
    try {
      const data = await ApiService.getLatestIPCA();
      setCurrentIPCA(data);
    } catch (error) {
      console.error('Erro ao carregar IPCA:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      await ApiService.updateIPCA(
        parseFloat(ipcaData.ipca_value),
        ipcaData.reference_date
      );
      
      alert('IPCA atualizado com sucesso!');
      loadCurrentIPCA();
      setIpcaData({
        ipca_value: '',
        reference_date: new Date().toISOString().split('T')[0]
      });
    } catch (error) {
      console.error('Erro ao atualizar IPCA:', error);
      alert('Erro ao atualizar IPCA');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Configurações</h2>
        <p className="text-gray-600">Gerencie as configurações do sistema</p>
      </div>

      {/* IPCA Settings */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <TrendingUp className="h-6 w-6 text-blue-500" />
          <h3 className="text-lg font-semibold text-gray-900">Configuração do IPCA</h3>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <>
            {/* IPCA Atual */}
            {currentIPCA && (
              <div className="bg-blue-50 rounded-lg p-4 mb-6">
                <h4 className="text-sm font-medium text-blue-900 mb-2">IPCA Atual</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-blue-700">Valor</p>
                    <p className="text-xl font-bold text-blue-900">
                      {currentIPCA.ipca_value}% ao ano
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-blue-700">Data de Referência</p>
                    <p className="text-xl font-bold text-blue-900">
                      {new Date(currentIPCA.reference_date).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Formulário de Atualização */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Novo Valor do IPCA (% ao ano)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={ipcaData.ipca_value}
                    onChange={(e) => setIpcaData({ ...ipcaData, ipca_value: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: 4.75"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Data de Referência
                  </label>
                  <input
                    type="date"
                    required
                    value={ipcaData.reference_date}
                    onChange={(e) => setIpcaData({ ...ipcaData, reference_date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex items-center space-x-2"
              >
                <Save className="h-5 w-5" />
                <span>{saving ? 'Salvando...' : 'Atualizar IPCA'}</span>
              </button>
            </form>

            <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
              <h4 className="text-sm font-medium text-yellow-800 mb-2">
                📊 Como obter o IPCA atualizado
              </h4>
              <p className="text-sm text-yellow-700">
                Você pode consultar o IPCA oficial no site do IBGE ou em portais financeiros como:
              </p>
              <ul className="list-disc list-inside text-sm text-yellow-700 mt-2 space-y-1">
                <li>Portal do IBGE (www.ibge.gov.br)</li>
                <li>Banco Central do Brasil</li>
                <li>Portais de notícias econômicas</li>
              </ul>
              <p className="text-sm text-yellow-700 mt-2">
                O sistema usa este valor para calcular o reajuste dos custos dos produtos com base na data de compra.
              </p>
            </div>
          </>
        )}
      </div>

      {/* Sistema Info */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-4">
          <SettingsIcon className="h-6 w-6 text-gray-500" />
          <h3 className="text-lg font-semibold text-gray-900">Informações do Sistema</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-2">Versão</h4>
            <p className="text-gray-900">GameStore Pro v1.0.0</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-2">Banco de Dados</h4>
            <p className="text-gray-900">SQLite Local</p>
          </div>
        </div>

        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-700 mb-2">
            💡 Dicas de Uso
          </h4>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• Mantenha o IPCA sempre atualizado para cálculos precisos</li>
            <li>• Registre manutenções para controle completo dos custos</li>
            <li>• Use margens de lucro consistentes para padronizar preços</li>
            <li>• Faça backup regular dos dados exportando relatórios</li>
          </ul>
        </div>
      </div>
    </div>
  );
};