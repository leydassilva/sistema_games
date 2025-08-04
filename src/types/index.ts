export interface Product {
  id: number;
  name: string;
  type: string;
  brand?: string;
  model?: string;
  observations?: string;
  status: 'in_stock' | 'sold' | 'in_maintenance';
  image_url?: string;
  cost_value?: number;
  purchase_date?: string;
  supplier?: string;
  total_maintenance: number;
  total_cost: number;
  created_at: string;
  updated_at: string;
}

export interface Purchase {
  id: number;
  product_id: number;
  cost_value: number;
  purchase_date: string;
  supplier?: string;
  observations?: string;
  created_at: string;
}

export interface Maintenance {
  id: number;
  product_id: number;
  service_type: string;
  service_date: string;
  service_value: number;
  observations?: string;
  created_at: string;
}

export interface Sale {
  id: number;
  product_id: number;
  product_name: string;
  product_type: string;
  customer_name?: string;
  sale_date: string;
  final_value: number;
  profit_margin?: number;
  payment_method?: string;
  observations?: string;
  cost_value: number;
  total_maintenance: number;
  total_cost: number;
  profit: number;
  created_at: string;
}

export interface DashboardStats {
  totalProducts: { count: number };
  inStock: { count: number };
  inMaintenance: { count: number };
  sold: { count: number };
  monthSales: { count: number; total: number };
  totalProfit: { profit: number };
}

export interface IPCA {
  id: number;
  ipca_value: number;
  reference_date: string;
  created_at: string;
}