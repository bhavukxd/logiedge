const express = require('express');
const router = express.Router();
const pool = require('../db');

// Function to generate unique invoice ID
async function generateInvoiceId() {
  const prefix = 'INVC';
  let isUnique = false;
  let invoiceId = '';
  
  while (!isUnique) {
    // Generate 6 random digits
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    invoiceId = `${prefix}${randomNum}`;
    
    // Check if this ID already exists
    const result = await pool.query(
      'SELECT invoice_id FROM invoices WHERE invoice_id = $1',
      [invoiceId]
    );
    
    if (result.rows.length === 0) {
      isUnique = true;
    }
  }
  
  return invoiceId;
}

// Get all invoices
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM invoices ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get invoice by ID - Fixed to ensure is_gst_applied is always boolean
router.get('/:invoiceId', async (req, res) => {
  const { invoiceId } = req.params;
  
  try {
    const invoiceResult = await pool.query(
      'SELECT * FROM invoices WHERE invoice_id = $1',
      [invoiceId]
    );
    
    if (invoiceResult.rows.length === 0) {
      return res.status(404).json({ error: 'Invoice not found' });
    }
    
    const invoice = invoiceResult.rows[0];
    
    const itemsResult = await pool.query(
      'SELECT * FROM invoice_items WHERE invoice_id = $1 ORDER BY id',
      [invoice.id]
    );
    
    let calculatedTotal = 0;
    const formattedItems = itemsResult.rows.map(item => {
      const quantity = parseInt(item.quantity) || 0;
      const unitPrice = parseFloat(item.unit_price) || 0;
      const lineTotal = parseFloat(item.total_price) || (quantity * unitPrice);
      calculatedTotal += lineTotal;
      
      return {
        id: item.id,
        item_id: item.item_id,
        item_name: item.item_name,
        quantity: quantity,
        unit_price: unitPrice,
        line_total: lineTotal
      };
    });
    
    const isGstApplied = invoice.is_gst_applied === true || invoice.is_gst_applied === 'true' || invoice.is_gst_applied === 1;
    const totalAmount = calculatedTotal;
    const gstAmount = isGstApplied ? totalAmount * 0.18 : 0;
    const finalAmount = totalAmount + gstAmount;
    
    console.log('Invoice Details:', {
      invoice_id: invoice.invoice_id,
      totalAmount,
      gstAmount,
      finalAmount,
      is_gst_applied: isGstApplied,
      itemCount: formattedItems.length
    });
    
    const response = {
      id: invoice.id,
      invoice_id: invoice.invoice_id,
      customer_id: invoice.customer_id,
      customer_name: invoice.customer_name,
      email: invoice.email,
      phone: invoice.phone,
      address: invoice.address,
      invoice_date: invoice.invoice_date,
      total_amount: totalAmount,
      gst_amount: gstAmount,
      final_amount: finalAmount,
      is_gst_applied: isGstApplied,
      created_at: invoice.created_at,
      updated_at: invoice.updated_at,
      items: formattedItems
    };
    
    res.json(response);
  } catch (err) {
    console.error('Error fetching invoice:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get invoices by customer ID
router.get('/customer/:customerId', async (req, res) => {
  const { customerId } = req.params;
  
  try {
    const result = await pool.query(
      'SELECT * FROM invoices WHERE customer_id = $1 ORDER BY created_at DESC',
      [customerId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Search invoices by invoice_id
router.get('/search/:query', async (req, res) => {
  const { query } = req.params;
  
  try {
    const result = await pool.query(
      'SELECT * FROM invoices WHERE invoice_id ILIKE $1 ORDER BY created_at DESC',
      [`%${query}%`]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create invoice - Validate GST against customer
router.post('/', async (req, res) => {
  const {
    customer_id,
    customer_name,
    email,
    phone,
    address,
    items,
    is_gst_applied
  } = req.body;
  
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    // Validate required fields
    if (!customer_id || !customer_name || !email) {
      throw new Error('Customer information is required');
    }
    
    if (!items || items.length === 0) {
      throw new Error('At least one item is required');
    }
    
    // Verify customer GST status matches
    const customerResult = await client.query(
      'SELECT gst_registered FROM customers WHERE id = $1',
      [customer_id]
    );
    
    if (customerResult.rows.length === 0) {
      throw new Error('Customer not found');
    }
    
    const customerGstStatus = customerResult.rows[0].gst_registered === true;
    
    // Validate that GST application matches customer registration
    if (is_gst_applied !== customerGstStatus) {
      console.warn('GST mismatch:', {
        requested: is_gst_applied,
        customer_gst_registered: customerGstStatus
      });
      // Override with customer's actual GST status
    }
    
    // Use customer's GST registration status
    const actualGstApplied = customerGstStatus;
    
    // Generate unique invoice ID
    const invoiceId = await generateInvoiceId();
    
    // Calculate totals with proper number handling
    let totalAmount = 0;
    const processedItems = items.map(item => {
      const quantity = parseFloat(item.quantity);
      const unitPrice = parseFloat(item.unit_price);
      const lineTotal = quantity * unitPrice;
      
      totalAmount += lineTotal;
      
      return {
        item_id: item.item_id,
        item_name: item.item_name,
        quantity: quantity,
        unit_price: unitPrice,
        line_total: lineTotal
      };
    });
    
    const gstAmount = actualGstApplied ? totalAmount * 0.18 : 0;
    const finalAmount = totalAmount + gstAmount;
    
    console.log('Creating invoice with validated GST:', {
      invoiceId,
      customer_id,
      customer_name,
      customer_gst_registered: customerGstStatus,
      is_gst_applied: actualGstApplied,
      totalAmount,
      gstAmount,
      finalAmount,
      itemsCount: processedItems.length
    });
    
    // Insert invoice with validated GST status
    const invoiceResult = await client.query(
      `INSERT INTO invoices 
       (invoice_id, customer_id, customer_name, email, phone, address, 
        total_amount, gst_amount, final_amount, is_gst_applied, 
        invoice_date, created_at, updated_at) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CURRENT_DATE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) 
       RETURNING *`,
      [
        invoiceId,
        customer_id,
        customer_name,
        email,
        phone || null,
        address || null,
        totalAmount,
        gstAmount,
        finalAmount,
        actualGstApplied
      ]
    );
    
    const invoice = invoiceResult.rows[0];
    
    // Insert invoice items using total_price instead of line_total
    for (const item of processedItems) {
      await client.query(
        `INSERT INTO invoice_items 
         (invoice_id, item_id, item_name, quantity, unit_price, total_price, created_at, updated_at) 
         VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
        [invoice.id, item.item_id, item.item_name, item.quantity, item.unit_price, item.line_total]
      );
    }
    
    await client.query('COMMIT');
    
    const response = {
      id: invoice.id,
      invoice_id: invoice.invoice_id,
      customer_id: invoice.customer_id,
      customer_name: invoice.customer_name,
      email: invoice.email,
      phone: invoice.phone,
      address: invoice.address,
      invoice_date: invoice.invoice_date,
      total_amount: parseFloat(invoice.total_amount),
      gst_amount: parseFloat(invoice.gst_amount),
      final_amount: parseFloat(invoice.final_amount),
      is_gst_applied: invoice.is_gst_applied,
      created_at: invoice.created_at,
      updated_at: invoice.updated_at,
      items: processedItems
    };
    
    res.status(201).json(response);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error creating invoice:', err);
    res.status(500).json({ error: err.message || 'Server error' });
  } finally {
    client.release();
  }
});

// Update invoice - FIXED to use total_price
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { customer_name, email, phone, address, items, is_gst_applied } = req.body;
  
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    const totalAmount = items.reduce((sum, item) => sum + parseFloat(item.line_total), 0);
    const gstAmount = is_gst_applied ? totalAmount * 0.18 : 0;
    const finalAmount = totalAmount + gstAmount;
    
    const invoiceResult = await client.query(
      `UPDATE invoices 
       SET customer_name = $1, email = $2, phone = $3, address = $4,
           total_amount = $5, gst_amount = $6, final_amount = $7,
           is_gst_applied = $8, updated_at = CURRENT_TIMESTAMP
       WHERE id = $9 RETURNING *`,
      [customer_name, email, phone, address, totalAmount, gstAmount, finalAmount, is_gst_applied, id]
    );
    
    if (invoiceResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Invoice not found' });
    }
    
    await client.query('DELETE FROM invoice_items WHERE invoice_id = $1', [id]);
    
    for (const item of items) {
      await client.query(
        `INSERT INTO invoice_items 
         (invoice_id, item_id, item_name, quantity, unit_price, total_price, created_at, updated_at) 
         VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
        [id, item.item_id, item.item_name, item.quantity, item.unit_price, item.line_total]
      );
    }
    
    await client.query('COMMIT');
    
    const invoice = invoiceResult.rows[0];
    invoice.items = items;
    res.json(invoice);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// Delete invoice
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM invoice_items WHERE invoice_id = $1', [id]);
    
    const result = await client.query('DELETE FROM invoices WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Invoice not found' });
    }
    
    await client.query('COMMIT');
    res.json({ message: 'Invoice deleted successfully' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

module.exports = router;