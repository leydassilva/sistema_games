const API_BASE_URL = 'http://localhost:3001/api';

export class ApiService {
  private static async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Erro desconhecido' }));
      throw new Error(error.error || 'Erro na requisição');
    }

    return response.json();
  }

  // Produtos
  static async getProducts() {
    return this.request('/products');
  }

  static async getProduct(id: number) {
    return this.request(`/products/${id}`);
  }

  static async createProduct(product: any) {
    return this.request('/products', {
      method: 'POST',
      body: JSON.stringify(product),
    });
  }

  static async updateProduct(id: number, product: any) {
    return this.request(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(product),
    });
  }

  static async deleteProduct(id: number) {
    return this.request(`/products/${id}`, {
      method: 'DELETE',
    });
  }

  // Compras
  static async createPurchase(purchase: any) {
    return this.request('/purchases', {
      method: 'POST',
      body: JSON.stringify(purchase),
    });
  }

  // Manutenções
  static async getMaintenances(productId: number) {
    return this.request(`/products/${productId}/maintenances`);
  }

  static async createMaintenance(maintenance: any) {
    return this.request('/maintenances', {
      method: 'POST',
      body: JSON.stringify(maintenance),
    });
  }

  // Vendas
  static async createSale(sale: any) {
    return this.request('/sales', {
      method: 'POST',
      body: JSON.stringify(sale),
    });
  }

  static async getSales() {
    return this.request('/sales');
  }

  // Dashboard
  static async getDashboardStats() {
    return this.request('/dashboard');
  }

  // IPCA
  static async updateIPCA(ipca_value: number, reference_date: string) {
    return this.request('/ipca', {
      method: 'POST',
      body: JSON.stringify({ ipca_value, reference_date }),
    });
  }

  static async getLatestIPCA() {
    return this.request('/ipca/latest');
  }

  static async calculateIPCA(original_value: number, purchase_date: string) {
    return this.request('/calculate-ipca', {
      method: 'POST',
      body: JSON.stringify({ original_value, purchase_date }),
    });
  }
}