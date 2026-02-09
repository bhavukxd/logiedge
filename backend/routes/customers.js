const express = require('express');
const customersRouter = express.Router();
const pool = require('../db'); // Updated path

// Get all customers
customersRouter.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM customers ORDER BY id DESC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get only active customers
customersRouter.get('/active', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM customers WHERE is_active = true ORDER BY id DESC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get customer by ID
customersRouter.get('/:id', async (req, res) => {
  const { id } = req.params;
  
  try {
    const result = await pool.query(
      'SELECT * FROM customers WHERE id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create customer
customersRouter.post('/', async (req, res) => {
  const { name, email, phone, address, pan_number, gst_number, gst_registered, is_active } = req.body;
  
  try {
    const result = await pool.query(
      `INSERT INTO customers 
       (name, email, phone, address, pan_number, gst_number, gst_registered, is_active, created_at, updated_at) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) 
       RETURNING *`,
      [name, email, phone || null, address || null, pan_number || null, gst_number || null, gst_registered || false, is_active !== false]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update customer
customersRouter.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { name, email, phone, address, pan_number, gst_number, gst_registered, is_active } = req.body;
  
  try {
    const result = await pool.query(
      `UPDATE customers 
       SET name = $1, email = $2, phone = $3, address = $4, 
           pan_number = $5, gst_number = $6, gst_registered = $7, is_active = $8, 
           updated_at = CURRENT_TIMESTAMP 
       WHERE id = $9 
       RETURNING *`,
      [name, email, phone, address, pan_number, gst_number, gst_registered, is_active, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete customer
customersRouter.delete('/:id', async (req, res) => {
  const { id } = req.params;
  
  try {
    const result = await pool.query(
      'DELETE FROM customers WHERE id = $1 RETURNING *',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    
    res.json({ message: 'Customer deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = customersRouter;