/*const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');
const db = require('./database');*/

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import db from './database.js'; // Note o .js no final aqui
//import db from './db.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

console.log('🔧 Banco carregado:', db);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 3001;

// Criar diretório de dados se não existir
const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

console.log('db:', db);
if (!db) {
  console.error('ERRO: database.js não foi carregado corretamente!');
}


// Middlewares
app.use(helmet());
app.use(morgan('combined'));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir arquivos estáticos
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Rotas de produtos
app.get('/api/products', (req, res) => {
  db.getAllProducts((err, products) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(products);
  });
});

app.get('/api/products/:id', (req, res) => {
  db.getProductById(req.params.id, (err, product) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }
    res.json(product);
  });
});

app.post('/api/products', (req, res) => {
  db.createProduct(req.body, function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ id: this.lastID, message: 'Produto criado com sucesso' });
  });
});

app.put('/api/products/:id', (req, res) => {
  db.updateProduct(req.params.id, req.body, function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'Produto atualizado com sucesso' });
  });
});

app.delete('/api/products/:id', (req, res) => {
  db.deleteProduct(req.params.id, function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'Produto excluído com sucesso' });
  });
});

// Rotas de compras
app.post('/api/purchases', (req, res) => {
  db.createPurchase(req.body, function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ id: this.lastID, message: 'Compra registrada com sucesso' });
  });
});

// Rotas de manutenções
app.get('/api/products/:id/maintenances', (req, res) => {
  db.getMaintenancesByProduct(req.params.id, (err, maintenances) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(maintenances);
  });
});

app.post('/api/maintenances', (req, res) => {
  db.createMaintenance(req.body, function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ id: this.lastID, message: 'Manutenção registrada com sucesso' });
  });
});

// Rotas de vendas
app.post('/api/sales', (req, res) => {
  const saleData = req.body;
  
  // Primeiro, criar a venda
  db.createSale(saleData, function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    // Depois, atualizar o status do produto para "vendido"
    db.updateProduct(saleData.product_id, { status: 'sold' }, (updateErr) => {
      if (updateErr) {
        console.error('Erro ao atualizar status do produto:', updateErr);
      }
    });
    
    res.status(201).json({ id: this.lastID, message: 'Venda registrada com sucesso' });
  });
});

app.get('/api/sales', (req, res) => {
  db.getSales((err, sales) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(sales);
  });
});

// Rota do dashboard
app.get('/api/dashboard', (req, res) => {
  db.getDashboardStats((err, stats) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(stats);
  });
});

// Rotas IPCA
app.post('/api/ipca', (req, res) => {
  const { ipca_value, reference_date } = req.body;
  db.updateIPCA(ipca_value, reference_date, function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ message: 'IPCA atualizado com sucesso' });
  });
});

app.get('/api/ipca/latest', (req, res) => {
  db.getLatestIPCA((err, ipca) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(ipca || { ipca_value: 0, reference_date: new Date().toISOString().split('T')[0] });
  });
});

// Rota para calcular valor ajustado pelo IPCA
app.post('/api/calculate-ipca', (req, res) => {
  const { original_value, purchase_date } = req.body;
  
  db.getLatestIPCA((err, ipca) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    if (!ipca) {
      return res.json({ adjusted_value: original_value, adjustment: 0 });
    }
    
    // Cálculo simples do IPCA (pode ser refinado)
    const purchaseYear = new Date(purchase_date).getFullYear();
    const currentYear = new Date().getFullYear();
    const yearsDiff = currentYear - purchaseYear;
    
    const adjustmentFactor = Math.pow(1 + (ipca.ipca_value / 100), yearsDiff);
    const adjusted_value = original_value * adjustmentFactor;
    const adjustment = adjusted_value - original_value;
    
    res.json({ 
      adjusted_value: parseFloat(adjusted_value.toFixed(2)), 
      adjustment: parseFloat(adjustment.toFixed(2)) 
    });
  });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});