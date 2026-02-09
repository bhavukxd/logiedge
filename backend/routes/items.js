const express = require('express');
const router = express.Router();
const pool = require('../db');

// Get all items
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM items ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching items:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get only active items
router.get('/active', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM items WHERE is_active = true ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching active items:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get item by ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM items WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching item:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create item
router.post('/', async (req, res) => {
  const { name, price, hsn_code, description, is_active } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO items (name, price, hsn_code, description, is_active, created_at, updated_at) 
       VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) 
       RETURNING *`,
      [name, price, hsn_code || null, description || null, is_active !== false]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error creating item:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update item
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { name, price, hsn_code, description, is_active } = req.body;
  try {
    const result = await pool.query(
      `UPDATE items 
       SET name = $1, price = $2, hsn_code = $3, description = $4, is_active = $5, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $6 
       RETURNING *`,
      [name, price, hsn_code, description, is_active, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating item:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete item
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM items WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }
    res.json({ message: 'Item deleted successfully' });
  } catch (err) {
    console.error('Error deleting item:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;