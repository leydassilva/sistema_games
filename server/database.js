/*const sqlite3 = require('sqlite3').verbose();
const path = require('path');*/

import sqlite3 from 'sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Setup para ESModules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
//const { verbose } = sqlite3;
const sqlite = sqlite3.verbose();

//export default db;


export class Database {
  constructor() {
    console.log('✅ Classe Database carregada');
    const dbPath = path.join(__dirname, '../data/store.db');
    const dbExists = fs.existsSync(dbPath);
    this.db = new sqlite3.Database(dbPath);
    console.log('Usando banco em:', dbPath);
  

    if (!dbExists) {
      console.log('Primeira inicialização: criando tabelas no banco...');
      this.initTables();
    } else {
      console.log('Banco existente detectado: pulando criação de tabelas.');
    }
  }

/*class Database {
  constructor() {
    this.db = new sqlite3.Database(path.join(__dirname, '../data/store.db'));
    this.initTables();
  }*/
 

  initTables() {
    // Tabela de produtos
    this.db.run(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        brand TEXT,
        model TEXT,
        observations TEXT,
        status TEXT DEFAULT 'in_stock',
        image_url TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Tabela de compras
    this.db.run(`
      CREATE TABLE IF NOT EXISTS purchases (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER,
        cost_value DECIMAL(10,2) NOT NULL,
        purchase_date DATE NOT NULL,
        supplier TEXT,
        observations TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products (id)
      )
    `);

    // Tabela de manutenções
    this.db.run(`
      CREATE TABLE IF NOT EXISTS maintenances (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER,
        service_type TEXT NOT NULL,
        service_date DATE NOT NULL,
        service_value DECIMAL(10,2) NOT NULL,
        observations TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products (id)
      )
    `);

    // Tabela de vendas
    this.db.run(`
      CREATE TABLE IF NOT EXISTS sales (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER,
        customer_name TEXT,
        sale_date DATE NOT NULL,
        final_value DECIMAL(10,2) NOT NULL,
        profit_margin DECIMAL(5,2),
        payment_method TEXT,
        observations TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products (id)
      )
    `);

    // Tabela de configurações IPCA
    this.db.run(`
      CREATE TABLE IF NOT EXISTS ipca_settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        reference_date DATE NOT NULL,
        ipca_value DECIMAL(8,4) NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }

  // Métodos para produtos
  getAllProducts(callback) {
    const query = `
      SELECT p.*, 
             pu.cost_value,
             pu.purchase_date,
             COALESCE(SUM(m.service_value), 0) as total_maintenance,
             (COALESCE(pu.cost_value, 0) + COALESCE(SUM(m.service_value), 0)) as total_cost
      FROM products p
      LEFT JOIN purchases pu ON p.id = pu.product_id
      LEFT JOIN maintenances m ON p.id = m.product_id
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `;
    this.db.all(query, callback);
  }

  getProductById(id, callback) {
    const query = `
      SELECT p.*, 
             pu.cost_value,
             pu.purchase_date,
             pu.supplier,
             COALESCE(SUM(m.service_value), 0) as total_maintenance,
             (COALESCE(pu.cost_value, 0) + COALESCE(SUM(m.service_value), 0)) as total_cost
      FROM products p
      LEFT JOIN purchases pu ON p.id = pu.product_id
      LEFT JOIN maintenances m ON p.id = m.product_id
      WHERE p.id = ?
      GROUP BY p.id
    `;
    this.db.get(query, [id], callback);
  }

  createProduct(productData, callback) {
    const { name, type, brand, model, observations, status, image_url } = productData;
    console.log('Dados recebidos:', productData); // Adicione isso
    const query = `
      INSERT INTO products (name, type, brand, model, observations, status, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    this.db.run(query, [name, type, brand, model, observations, status || 'in_stock', image_url], callback);
  }

  updateProduct(id, productData, callback) {
    const { name, type, brand, model, observations, status, image_url } = productData;
    const query = `
      UPDATE products 
      SET name = ?, type = ?, brand = ?, model = ?, observations = ?, status = ?, image_url = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;
    this.db.run(query, [name, type, brand, model, observations, status, image_url, id], callback);
  }

  deleteProduct(id, callback) {
    this.db.run('DELETE FROM products WHERE id = ?', [id], callback);
  }

  // Métodos para compras
  createPurchase(purchaseData, callback) {
    const { product_id, cost_value, purchase_date, supplier, observations } = purchaseData;
    const query = `
      INSERT INTO purchases (product_id, cost_value, purchase_date, supplier, observations)
      VALUES (?, ?, ?, ?, ?)
    `;
    this.db.run(query, [product_id, cost_value, purchase_date, supplier, observations], callback);
  }

  // Métodos para manutenções
  getMaintenancesByProduct(product_id, callback) {
    const query = 'SELECT * FROM maintenances WHERE product_id = ? ORDER BY service_date DESC';
    this.db.all(query, [product_id], callback);
  }

  createMaintenance(maintenanceData, callback) {
    const { product_id, service_type, service_date, service_value, observations } = maintenanceData;
    const query = `
      INSERT INTO maintenances (product_id, service_type, service_date, service_value, observations)
      VALUES (?, ?, ?, ?, ?)
    `;
    this.db.run(query, [product_id, service_type, service_date, service_value, observations], callback);
  }

  // Métodos para vendas
  createSale(saleData, callback) {
    const { product_id, customer_name, sale_date, final_value, profit_margin, payment_method, observations } = saleData;
    const query = `
      INSERT INTO sales (product_id, customer_name, sale_date, final_value, profit_margin, payment_method, observations)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    this.db.run(query, [product_id, customer_name, sale_date, final_value, profit_margin, payment_method, observations], callback);
  }

  getSales(callback) {
    const query = `
      SELECT s.*, p.name as product_name, p.type as product_type,
             pu.cost_value,
             COALESCE(SUM(m.service_value), 0) as total_maintenance,
             (COALESCE(pu.cost_value, 0) + COALESCE(SUM(m.service_value), 0)) as total_cost,
             (s.final_value - (COALESCE(pu.cost_value, 0) + COALESCE(SUM(m.service_value), 0))) as profit
      FROM sales s
      LEFT JOIN products p ON s.product_id = p.id
      LEFT JOIN purchases pu ON p.id = pu.product_id
      LEFT JOIN maintenances m ON p.id = m.product_id
      GROUP BY s.id
      ORDER BY s.sale_date DESC
    `;
    this.db.all(query, callback);
  }

  // Métodos para dashboard
  getDashboardStats(callback) {
    const queries = {
      totalProducts: 'SELECT COUNT(*) as count FROM products',
      inStock: "SELECT COUNT(*) as count FROM products WHERE status = 'in_stock'",
      inMaintenance: "SELECT COUNT(*) as count FROM products WHERE status = 'in_maintenance'",
      sold: "SELECT COUNT(*) as count FROM products WHERE status = 'sold'",
      monthSales: `
        SELECT COUNT(*) as count, COALESCE(SUM(final_value), 0) as total 
        FROM sales 
        WHERE strftime('%Y-%m', sale_date) = strftime('%Y-%m', 'now')
      `,
      totalProfit: `
        SELECT COALESCE(SUM(s.final_value - (COALESCE(pu.cost_value, 0) + COALESCE(mt.total_maintenance, 0))), 0) as profit
        FROM sales s
        LEFT JOIN purchases pu ON s.product_id = pu.product_id
        LEFT JOIN (
          SELECT product_id, SUM(service_value) as total_maintenance
          FROM maintenances
          GROUP BY product_id
        ) mt ON s.product_id = mt.product_id
      `
    };

    const stats = {};
    let completed = 0;
    const total = Object.keys(queries).length;

    Object.entries(queries).forEach(([key, query]) => {
      this.db.get(query, (err, result) => {
        if (!err) {
          stats[key] = result;
        }
        completed++;
        if (completed === total) {
          callback(null, stats);
        }
      });
    });
  }

  // Método para IPCA
  updateIPCA(ipca_value, reference_date, callback) {
    const query = 'INSERT INTO ipca_settings (ipca_value, reference_date) VALUES (?, ?)';
    this.db.run(query, [ipca_value, reference_date], callback);
  }

  getLatestIPCA(callback) {
    const query = 'SELECT * FROM ipca_settings ORDER BY reference_date DESC LIMIT 1';
    this.db.get(query, callback);
  }
}

const dbInstance = new Database();
export default dbInstance;