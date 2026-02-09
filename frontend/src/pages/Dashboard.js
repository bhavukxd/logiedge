import React, { useState, useEffect } from 'react';
import './Dashboard.css';
import { invoicesAPI, customersAPI } from '../services/api';

function Dashboard() {
  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('recent');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [invoicesRes, customersRes] = await Promise.all([
        invoicesAPI.getAll(),
        customersAPI.getAll(),
      ]);
      console.log('Full Customers Response:', customersRes);
      console.log('Customer Data:', customersRes.data);
      if (customersRes.data && customersRes.data.length > 0) {
        console.log('First customer object keys:', Object.keys(customersRes.data[0]));
        console.log('First customer object:', customersRes.data[0]);
      }
      setInvoices(invoicesRes.data);
      setCustomers(customersRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Error fetching data');
    }
    setLoading(false);
  };

  const handleCustomerChange = async (e) => {
    const customerId = e.target.value;
    setSelectedCustomerId(customerId);
    
    if (customerId) {
      setLoading(true);
      try {
        const response = await invoicesAPI.getByCustomerId(customerId);
        setInvoices(response.data);
        setActiveTab('customer');
      } catch (error) {
        console.error('Error fetching customer invoices:', error);
        alert('Error fetching customer invoices');
      }
      setLoading(false);
    } else {
      fetchData();
      setActiveTab('recent');
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!searchQuery.trim()) {
      fetchData();
      setActiveTab('recent');
      return;
    }

    setLoading(true);
    try {
      const response = await invoicesAPI.search(searchQuery);
      setInvoices(response.data);
      setActiveTab('search');
    } catch (error) {
      console.error('Error searching invoices:', error);
      alert('Error searching invoices');
    }
    setLoading(false);
  };

  const handleViewDetails = async (invoiceId) => {
    console.log('View Details clicked for invoice:', invoiceId);
    setLoading(true);
    try {
      const response = await invoicesAPI.getById(invoiceId);
      console.log('Invoice Details Response:', response.data);
      setSelectedInvoice(response.data);
    } catch (error) {
      console.error('Error fetching invoice details:', error);
      alert('Error fetching invoice details: ' + (error.response?.data?.error || error.message));
    }
    setLoading(false);
  };

  const handleCloseDetails = () => {
    setSelectedInvoice(null);
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header-section">
        <h1 className="page-title">Invoice Dashboard</h1>
        <p className="header-subtitle">Manage and track all your invoices in one place</p>
      </div>

      <div className="dashboard-content">
        {selectedInvoice && (
          <div className="invoice-modal-overlay" onClick={handleCloseDetails}>
            <div className="invoice-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Invoice Details - {selectedInvoice.invoice_id}</h2>
                <button className="close-btn" onClick={handleCloseDetails}>×</button>
              </div>
              
              <div className="modal-body">
                {/* Screen View */}
                <div className="invoice-details">
                  {/* Invoice Information */}
                  <div className="detail-section">
                    <h3 className="section-title">Invoice Information</h3>
                    <div className="detail-row">
                      <span className="label">Invoice ID:</span>
                      <span className="value">{selectedInvoice.invoice_id}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Invoice Date:</span>
                      <span className="value">
                        {selectedInvoice.invoice_date && new Date(selectedInvoice.invoice_date).toString() !== 'Invalid Date' 
                          ? new Date(selectedInvoice.invoice_date).toLocaleDateString('en-IN', { 
                              day: '2-digit', 
                              month: 'long', 
                              year: 'numeric' 
                            })
                          : 'N/A'
                        }
                      </span>
                    </div>
                  </div>

                  {/* Customer Information */}
                  <div className="detail-section">
                    <h3 className="section-title">Customer Information</h3>
                    <div className="detail-row">
                      <span className="label">Customer Name:</span>
                      <span className="value">{selectedInvoice.customer_name || 'N/A'}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Email:</span>
                      <span className="value">{selectedInvoice.email || 'N/A'}</span>
                    </div>
                    {selectedInvoice.phone && (
                      <div className="detail-row">
                        <span className="label">Phone:</span>
                        <span className="value">{selectedInvoice.phone}</span>
                      </div>
                    )}
                    {selectedInvoice.address && (
                      <div className="detail-row">
                        <span className="label">Address:</span>
                        <span className="value">{selectedInvoice.address}</span>
                      </div>
                    )}
                  </div>

                  {/* Items Section */}
                  {selectedInvoice.items && selectedInvoice.items.length > 0 && (
                    <div className="detail-section">
                      <h3 className="section-title">Invoice Items</h3>
                      <div className="items-table-container">
                        <table className="items-table">
                          <thead>
                            <tr>
                              <th style={{ width: '8%', textAlign: 'center' }}>#</th>
                              <th style={{ width: '40%' }}>Item Name</th>
                              <th style={{ width: '15%', textAlign: 'right' }}>Quantity</th>
                              <th style={{ width: '18%', textAlign: 'right' }}>Unit Price</th>
                              <th style={{ width: '19%', textAlign: 'right' }}>Line Total</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedInvoice.items.map((item, index) => (
                              <tr key={item.id || index}>
                                <td style={{ textAlign: 'center' }}>{index + 1}</td>
                                <td>{item.item_name}</td>
                                <td style={{ textAlign: 'right' }}>{item.quantity}</td>
                                <td style={{ textAlign: 'right' }}>₹{parseFloat(item.unit_price || 0).toFixed(2)}</td>
                                <td style={{ textAlign: 'right', fontWeight: '600' }}>₹{parseFloat(item.line_total || 0).toFixed(2)}</td>
                              </tr>
                            ))}
                            <tr className="items-total-row">
                              <td colSpan="4" style={{ textAlign: 'right', fontWeight: '700', paddingRight: '20px' }}>
                                Items Subtotal:
                              </td>
                              <td style={{ textAlign: 'right', fontWeight: '700', color: '#27ae60' }}>
                                ₹{parseFloat(selectedInvoice.total_amount || 0).toFixed(2)}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Amount Summary */}
                  <div className="detail-section summary-section">
                    <h3 className="section-title">Payment Summary</h3>
                    <div className="summary-details">
                      <div className="detail-row summary-item">
                        <span className="label">Subtotal (Before Tax):</span>
                        <span className="value amount-value">₹{parseFloat(selectedInvoice.total_amount || 0).toFixed(2)}</span>
                      </div>
                      
                      <div className="detail-row summary-item">
                        <span className="label">GST Status:</span>
                        <span className="value">
                          {selectedInvoice.is_gst_applied === true ? (
                            <span className="badge badge-success">
                              <span className="badge-icon">✓</span>
                              GST Applied (18%)
                            </span>
                          ) : (
                            <span className="badge badge-warning">
                              <span className="badge-icon">⚠</span>
                              No GST
                            </span>
                          )}
                        </span>
                      </div>

                      {selectedInvoice.is_gst_applied === true && (
                        <div className="detail-row summary-item gst-row">
                          <span className="label">GST Amount @ 18%:</span>
                          <span className="value amount-value">₹{parseFloat(selectedInvoice.gst_amount || 0).toFixed(2)}</span>
                        </div>
                      )}
                      
                      <div className="detail-row total-row">
                        <span className="label">Total Payable Amount:</span>
                        <span className="value amount-value final-amount">₹{parseFloat(selectedInvoice.final_amount || 0).toFixed(2)}</span>
                      </div>

                      <div className="amount-breakdown">
                        <div className="breakdown-item">
                          <span>Items Total:</span>
                          <span>₹{parseFloat(selectedInvoice.total_amount || 0).toFixed(2)}</span>
                        </div>
                        {selectedInvoice.is_gst_applied === true && (
                          <div className="breakdown-item">
                            <span>+ Tax (18%):</span>
                            <span>₹{parseFloat(selectedInvoice.gst_amount || 0).toFixed(2)}</span>
                          </div>
                        )}
                        <div className="breakdown-item total-breakdown">
                          <span>= Grand Total:</span>
                          <span>₹{parseFloat(selectedInvoice.final_amount || 0).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Additional Information */}
                  <div className="detail-section">
                    <h3 className="section-title">Additional Information</h3>
                    <div className="detail-row">
                      <span className="label">Created At:</span>
                      <span className="value">
                        {selectedInvoice.created_at ? new Date(selectedInvoice.created_at).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true
                        }) : 'N/A'}
                      </span>
                    </div>
                    {selectedInvoice.updated_at && selectedInvoice.updated_at !== selectedInvoice.created_at && (
                      <div className="detail-row">
                        <span className="label">Last Updated:</span>
                        <span className="value">
                          {new Date(selectedInvoice.updated_at).toLocaleString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true
                          })}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="dashboard-controls">
          <div className="controls-grid">
            <div className="control-group">
              <label htmlFor="customer-filter">
                👤 Customer
              </label>
              <select
                id="customer-filter"
                value={selectedCustomerId}
                onChange={handleCustomerChange}
              >
                <option value="">All Customers</option>
                {Array.isArray(customers) && customers.length > 0 ? (
                  customers.map((customer) => {
                    const displayName = customer.customer_name || 
                                       customer.name || 
                                       customer.customerName ||
                                       customer.full_name ||
                                       `Customer ${customer.id}`;
                    return (
                      <option 
                        key={`customer-${customer.id}`}
                        value={customer.id}
                      >
                        {displayName}
                      </option>
                    );
                  })
                ) : (
                  <option disabled>No customers available</option>
                )}
              </select>
            </div>

            <form className="search-form" onSubmit={handleSearch}>
              <div className="control-group">
                <label htmlFor="search-invoice">
                  🔍 Invoice ID
                </label>
                <input
                  id="search-invoice"
                  type="text"
                  placeholder="Search by invoice ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary btn-sm">
                  Search
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCustomerId('');
                    fetchData();
                  }}
                >
                  Reset
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="tabs-container">
          <div className="tabs">
            <button
              className={`tab-button ${activeTab === 'recent' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('recent');
                fetchData();
              }}
            >
              Recent Invoices
            </button>
            {selectedCustomerId && (
              <button
                className={`tab-button ${activeTab === 'customer' ? 'active' : ''}`}
                onClick={() => setActiveTab('customer')}
              >
                Customer Invoices
              </button>
            )}
            {searchQuery && (
              <button
                className={`tab-button ${activeTab === 'search' ? 'active' : ''}`}
                onClick={() => setActiveTab('search')}
              >
                Search Results
              </button>
            )}
          </div>
        </div>

        <div className="invoices-section">
          {loading ? (
            <p className="loading">Loading...</p>
          ) : invoices.length === 0 ? (
            <p className="empty-message">No invoices found.</p>
          ) : (
            <div className="invoices-grid">
              {invoices.map((invoice) => (
                <div key={invoice.id} className="invoice-card">
                  <div className="card-header">
                    <div className="header-content">
                      <h3>{invoice.invoice_id}</h3>
                      <span className="date">{new Date(invoice.invoice_date).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="card-body">
                    <div className="invoice-info">
                      <p><strong>Customer:</strong> {invoice.customer_name}</p>
                      <p><strong>Email:</strong> {invoice.email}</p>
                    </div>
                    <div className="invoice-amounts">
                      <div className="amount-row">
                        <span>Subtotal:</span>
                        <span>₹{parseFloat(invoice.total_amount).toFixed(2)}</span>
                      </div>
                      {invoice.is_gst_applied && (
                        <div className="amount-row">
                          <span>GST:</span>
                          <span>₹{parseFloat(invoice.gst_amount).toFixed(2)}</span>
                        </div>
                      )}
                      <div className="amount-row total">
                        <span>Total:</span>
                        <span>₹{parseFloat(invoice.final_amount).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="card-footer">
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => handleViewDetails(invoice.invoice_id)}
                    >
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
