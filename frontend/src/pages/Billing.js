import React, { useState, useEffect } from 'react';
import './Billing.css';
import { invoicesAPI, customersAPI, itemsAPI } from '../services/api';

function Billing() {
  const [customers, setCustomers] = useState([]);
  const [items, setItems] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    customer_id: '',
    customer_name: '',
    email: '',
    phone: '',
    address: '',
    is_gst_applied: false,
  });

  const [invoiceItems, setInvoiceItems] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [customersRes, itemsRes] = await Promise.all([
        customersAPI.getAll(),
        itemsAPI.getAll(),
      ]);
      setCustomers(customersRes.data);
      setItems(itemsRes.data.filter(item => item.is_active !== false));
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Error fetching data');
    }
  };

  const handleCustomerSelect = (e) => {
    const customerId = e.target.value;
    const customer = customers.find(c => c.id === parseInt(customerId));
    
    if (customer) {
      setSelectedCustomer(customer);
      
      // Auto-set GST based on customer's registration status
      const isGstApplicable = customer.gst_registered === true;
      
      setFormData({
        customer_id: customer.id,
        customer_name: customer.name,
        email: customer.email,
        phone: customer.phone || '',
        address: customer.address || '',
        is_gst_applied: isGstApplicable, // Auto-set based on customer
      });
      
      console.log('Customer selected:', {
        name: customer.name,
        gst_registered: customer.gst_registered,
        is_gst_applied: isGstApplicable
      });
    } else {
      setSelectedCustomer(null);
      setFormData({
        customer_id: '',
        customer_name: '',
        email: '',
        phone: '',
        address: '',
        is_gst_applied: false,
      });
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const addInvoiceItem = () => {
    setInvoiceItems([
      ...invoiceItems,
      {
        item_id: '',
        item_name: '',
        quantity: 1,
        unit_price: 0,
        line_total: 0,
      }
    ]);
  };

  const removeInvoiceItem = (index) => {
    setInvoiceItems(invoiceItems.filter((_, i) => i !== index));
  };

  const handleQuantityChange = (index, e) => {
    const quantity = parseInt(e.target.value) || 1;
    const newItems = [...invoiceItems];
    const unitPrice = parseFloat(newItems[index].unit_price) || 0;
    const lineTotal = unitPrice * quantity;
    
    newItems[index] = {
      ...newItems[index],
      quantity: quantity,
      line_total: lineTotal,
    };
    
    console.log('Updated item:', {
      quantity,
      unitPrice,
      lineTotal,
      item: newItems[index]
    });
    
    setInvoiceItems(newItems);
  };

  const handleItemSelect = (index, e) => {
    const itemId = e.target.value;
    const item = items.find(i => i.id === parseInt(itemId));
    
    if (item) {
      const newItems = [...invoiceItems];
      const quantity = newItems[index].quantity || 1;
      const unitPrice = parseFloat(item.price) || 0;
      const lineTotal = unitPrice * quantity;
      
      newItems[index] = {
        ...newItems[index],
        item_id: item.id,
        item_name: item.name,
        unit_price: unitPrice,
        line_total: lineTotal,
      };
      
      console.log('Selected item:', {
        itemId,
        itemName: item.name,
        quantity,
        unitPrice,
        lineTotal
      });
      
      setInvoiceItems(newItems);
    }
  };

  const calculateSubtotal = () => {
    return invoiceItems.reduce((sum, item) => sum + parseFloat(item.line_total || 0), 0);
  };

  const calculateGST = () => {
    return formData.is_gst_applied ? calculateSubtotal() * 0.18 : 0;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateGST();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.customer_id) {
      alert('Please select a customer');
      return;
    }
    
    if (!formData.customer_name || !formData.email) {
      alert('Customer name and email are required');
      return;
    }
    
    if (invoiceItems.length === 0) {
      alert('Please add at least one item');
      return;
    }

    // Validate all items have been selected
    const hasInvalidItems = invoiceItems.some(item => !item.item_id || !item.item_name);
    if (hasInvalidItems) {
      alert('Please ensure all items are properly selected');
      return;
    }
    
    setLoading(true);
    
    try {
      // Ensure all calculations are correct before sending
      const processedItems = invoiceItems.map(item => ({
        item_id: item.item_id,
        item_name: item.item_name,
        quantity: parseInt(item.quantity),
        unit_price: parseFloat(item.unit_price),
        line_total: parseFloat(item.line_total) || (parseInt(item.quantity) * parseFloat(item.unit_price))
      }));
      
      const invoiceData = {
        customer_id: parseInt(formData.customer_id),
        customer_name: formData.customer_name,
        email: formData.email,
        phone: formData.phone || null,
        address: formData.address || null,
        is_gst_applied: Boolean(formData.is_gst_applied),
        items: processedItems
      };
      
      console.log('Submitting invoice data:', invoiceData);
      
      const response = await invoicesAPI.create(invoiceData);
      
      console.log('Invoice created successfully:', response.data);
      
      const invoiceDetails = `
Invoice Created Successfully!

Invoice ID: ${response.data.invoice_id}
Customer: ${response.data.customer_name}
Email: ${response.data.email}

Subtotal: ₹${parseFloat(response.data.total_amount).toFixed(2)}
${response.data.is_gst_applied ? `GST (18%): ₹${parseFloat(response.data.gst_amount).toFixed(2)}\n` : ''}Total: ₹${parseFloat(response.data.final_amount).toFixed(2)}
      `.trim();
      
      alert(invoiceDetails);
      
      // Reset form
      setFormData({
        customer_id: '',
        customer_name: '',
        email: '',
        phone: '',
        address: '',
        is_gst_applied: false,
      });
      setInvoiceItems([]);
      setSelectedCustomer(null);
      
    } catch (error) {
      console.error('Error creating invoice:', error);
      const errorMsg = error.response?.data?.error || error.message || 'Unknown error';
      alert(`Error creating invoice: ${errorMsg}`);
    }
    
    setLoading(false);
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset the form?')) {
      setFormData({
        customer_id: '',
        customer_name: '',
        email: '',
        phone: '',
        address: '',
        is_gst_applied: false,
      });
      setInvoiceItems([]);
      setSelectedCustomer(null);
    }
  };

  return (
    <div className="billing-container">
      <div className="billing-header">
        <h1>Create Invoice</h1>
        <p>Generate professional invoices for your customers</p>
      </div>

      <form onSubmit={handleSubmit} className="billing-form">
        {/* Customer Details Section */}
        <div className="form-section">
          <h2>Customer Information</h2>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="customer">
                Select Customer <span className="required">*</span>
              </label>
              <select
                id="customer"
                value={formData.customer_id}
                onChange={handleCustomerSelect}
                required
              >
                <option value="">-- Choose a customer --</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="customer_name">
                Customer Name <span className="required">*</span>
              </label>
              <input
                type="text"
                id="customer_name"
                name="customer_name"
                value={formData.customer_name}
                onChange={handleInputChange}
                disabled
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">
                Email Address <span className="required">*</span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                disabled
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                disabled
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="address">Address</label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                disabled
                rows="2"
              />
            </div>
          </div>
        </div>

        {/* Invoice Items Section */}
        <div className="form-section">
          <div className="items-header">
            <h2>Invoice Items</h2>
            <button
              type="button"
              className="add-item-btn"
              onClick={addInvoiceItem}
            >
              ➕ Add Item
            </button>
          </div>

          {invoiceItems.length === 0 ? (
            <div className="empty-items">
              <div className="empty-items-icon">📦</div>
              <p>No items added yet. Click "Add Item" to start building your invoice.</p>
            </div>
          ) : (
            <div className="items-table-container">
              <table className="items-table">
                <thead>
                  <tr>
                    <th style={{ width: '5%' }}>#</th>
                    <th style={{ width: '35%' }}>Item</th>
                    <th style={{ width: '15%' }}>Quantity</th>
                    <th style={{ width: '20%' }}>Unit Price</th>
                    <th style={{ width: '20%' }}>Total</th>
                    <th style={{ width: '5%' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {invoiceItems.map((item, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>
                        <select
                          value={item.item_id}
                          onChange={(e) => handleItemSelect(index, e)}
                          required
                        >
                          <option value="">-- Select Item --</option>
                          {items.map((itm) => (
                            <option key={itm.id} value={itm.id}>
                              {itm.name} - ₹{parseFloat(itm.price).toFixed(2)}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(index, e)}
                          required
                        />
                      </td>
                      <td>₹{parseFloat(item.unit_price).toFixed(2)}</td>
                      <td>₹{parseFloat(item.line_total).toFixed(2)}</td>
                      <td>
                        <button
                          type="button"
                          className="remove-item-btn"
                          onClick={() => removeInvoiceItem(index)}
                          title="Remove item"
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* GST and Summary Section */}
        <div className="form-section">
          <div className="gst-info-section">
            <h3>Tax Information</h3>
            <div className="gst-status-display">
              <div className="gst-icon">
                {formData.is_gst_applied ? '✅' : '❌'}
              </div>
              <div className="gst-details">
                <h4>
                  {formData.is_gst_applied ? 'GST Applicable' : 'GST Not Applicable'}
                </h4>
                <p>
                  {formData.is_gst_applied 
                    ? `18% GST will be applied to this invoice (Customer is GST registered)`
                    : 'GST will not be applied (Customer is not GST registered)'}
                </p>
                {selectedCustomer?.gst_number && (
                  <p className="gst-number-display">
                    <strong>GST Number:</strong> {selectedCustomer.gst_number}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="invoice-summary">
            <h3>Invoice Summary</h3>
            <div className="summary-row">
              <span>Subtotal:</span>
              <span className="amount">₹{calculateSubtotal().toFixed(2)}</span>
            </div>
            {formData.is_gst_applied && (
              <div className="summary-row">
                <span>GST (18%):</span>
                <span className="amount">₹{calculateGST().toFixed(2)}</span>
              </div>
            )}
            <div className="summary-row total">
              <span>Total Amount:</span>
              <span className="amount">₹{calculateTotal().toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleReset}
          >
            🔄 Reset
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || invoiceItems.length === 0}
          >
            {loading ? '⏳ Creating...' : '✅ Create Invoice'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default Billing;