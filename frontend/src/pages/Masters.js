import React, { useState, useEffect, useCallback } from 'react';
import './Masters.css';
import { customersAPI, itemsAPI } from '../services/api';
import CustomerForm from '../components/CustomerForm';
import ItemForm from '../components/ItemForm';
import CustomerList from '../components/CustomerList';
import ItemList from '../components/ItemList';

function Masters() {
  const [activeTab, setActiveTab] = useState('customers');
  const [customers, setCustomers] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingData, setEditingData] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Wrap fetchData in useCallback to avoid the warning
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [customersRes, itemsRes] = await Promise.all([
        customersAPI.getAll(),
        itemsAPI.getAll(),
      ]);
      setCustomers(customersRes.data);
      setItems(itemsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Error fetching data');
    }
    setLoading(false);
  }, []); // Empty dependency array since it doesn't depend on any props or state

  useEffect(() => {
    fetchData();
  }, [fetchData]); // Now fetchData is in the dependency array

  const handleAddCustomer = async (formData) => {
    try {
      await customersAPI.create(formData);
      setShowAddForm(false);
      fetchData();
      alert('✓ Customer added successfully!');
    } catch (error) {
      console.error('Error adding customer:', error);
      alert('Error adding customer: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleUpdateCustomer = async (formData) => {
    try {
      await customersAPI.update(editingId, formData);
      setEditingId(null);
      setEditingData(null);
      fetchData();
      alert('✓ Customer updated successfully!');
    } catch (error) {
      console.error('Error updating customer:', error);
      alert('Error updating customer: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDeleteCustomer = async (id) => {
    if (window.confirm('⚠️ Are you sure you want to delete this customer?\n\nThis action cannot be undone.')) {
      try {
        await customersAPI.delete(id);
        fetchData();
        alert('✓ Customer deleted successfully!');
      } catch (error) {
        console.error('Error deleting customer:', error);
        alert('Error deleting customer: ' + (error.response?.data?.message || 'This customer may have associated invoices.'));
      }
    }
  };

  const handleAddItem = async (formData) => {
    try {
      await itemsAPI.create(formData);
      setShowAddForm(false);
      fetchData();
      alert('✓ Item added successfully!');
    } catch (error) {
      console.error('Error adding item:', error);
      alert('Error adding item: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleUpdateItem = async (formData) => {
    try {
      await itemsAPI.update(editingId, formData);
      setEditingId(null);
      setEditingData(null);
      fetchData();
      alert('✓ Item updated successfully!');
    } catch (error) {
      console.error('Error updating item:', error);
      alert('Error updating item: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDeleteItem = async (id) => {
    if (window.confirm('⚠️ Are you sure you want to delete this item?\n\nThis action cannot be undone.')) {
      try {
        await itemsAPI.delete(id);
        fetchData();
        alert('✓ Item deleted successfully!');
      } catch (error) {
        console.error('Error deleting item:', error);
        alert('Error deleting item: ' + (error.response?.data?.message || 'This item may be used in invoices.'));
      }
    }
  };

  const handleEditClick = (item) => {
    setEditingId(item.id);
    setEditingData(item);
    setShowAddForm(false);
  };

  // Filter data based on search
  const filteredCustomers = customers.filter(customer =>
    customer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredItems = items.filter(item =>
    item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.hsn_code?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate statistics
  const customerStats = {
    total: customers.length,
    gstRegistered: customers.filter(c => c.gst_registered).length,
    nonGstRegistered: customers.filter(c => !c.gst_registered).length,
  };

  const itemStats = {
    total: items.length,
    avgPrice: items.length > 0 
      ? (items.reduce((sum, item) => sum + parseFloat(item.price || 0), 0) / items.length).toFixed(2)
      : 0,
    totalValue: items.reduce((sum, item) => sum + parseFloat(item.price || 0), 0).toFixed(2),
  };

  return (
    <div className="masters-container">
      <div className="masters-header">
        <h1 className="page-title">Master Data Management</h1>
        <p className="page-subtitle">Manage your customers and inventory items</p>
      </div>
      
      <div className="tabs">
        <button
          className={`tab-button ${activeTab === 'customers' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('customers');
            setShowAddForm(false);
            setEditingId(null);
            setSearchTerm('');
          }}
        >
          <span className="tab-icon">👥</span>
          <span className="tab-text">Customers</span>
          <span className="tab-count">{customers.length}</span>
        </button>
        <button
          className={`tab-button ${activeTab === 'items' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('items');
            setShowAddForm(false);
            setEditingId(null);
            setSearchTerm('');
          }}
        >
          <span className="tab-icon">📦</span>
          <span className="tab-text">Items</span>
          <span className="tab-count">{items.length}</span>
        </button>
      </div>

      <div className="content-area">
        {activeTab === 'customers' && (
          <div className="tab-content">
            {/* Statistics Cards */}
            <div className="stats-container">
              <div className="stat-card">
                <div className="stat-icon">👥</div>
                <div className="stat-info">
                  <div className="stat-value">{customerStats.total}</div>
                  <div className="stat-label">Total Customers</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">✅</div>
                <div className="stat-info">
                  <div className="stat-value">{customerStats.gstRegistered}</div>
                  <div className="stat-label">GST Registered</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">❌</div>
                <div className="stat-info">
                  <div className="stat-value">{customerStats.nonGstRegistered}</div>
                  <div className="stat-label">Non-GST Registered</div>
                </div>
              </div>
            </div>

            {/* Action Bar */}
            <div className="action-bar">
              <div className="search-box">
                <input
                  type="text"
                  placeholder="🔍 Search customers by name, email, or phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
                {searchTerm && (
                  <button 
                    className="clear-search"
                    onClick={() => setSearchTerm('')}
                  >
                    ✕
                  </button>
                )}
              </div>
              <button
                className={`btn ${showAddForm ? 'btn-secondary' : 'btn-primary'}`}
                onClick={() => {
                  setShowAddForm(!showAddForm);
                  setEditingId(null);
                  setEditingData(null);
                }}
              >
                {showAddForm ? '✕ Cancel' : '+ Add Customer'}
              </button>
            </div>

            {/* Add/Edit Forms */}
            {showAddForm && (
              <div className="form-container">
                <CustomerForm
                  onSubmit={handleAddCustomer}
                  onCancel={() => setShowAddForm(false)}
                />
              </div>
            )}

            {editingId && editingData && (
              <div className="form-container editing">
                <CustomerForm
                  initialData={editingData}
                  onSubmit={handleUpdateCustomer}
                  onCancel={() => {
                    setEditingId(null);
                    setEditingData(null);
                  }}
                  isEditing={true}
                />
              </div>
            )}

            {/* Customer List */}
            {loading ? (
              <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading customers...</p>
              </div>
            ) : (
              <>
                {searchTerm && (
                  <div className="search-results-info">
                    Found {filteredCustomers.length} of {customers.length} customers
                  </div>
                )}
                <CustomerList
                  customers={filteredCustomers}
                  onEdit={handleEditClick}
                  onDelete={handleDeleteCustomer}
                />
              </>
            )}
          </div>
        )}

        {activeTab === 'items' && (
          <div className="tab-content">
            {/* Statistics Cards */}
            <div className="stats-container">
              <div className="stat-card">
                <div className="stat-icon">📦</div>
                <div className="stat-info">
                  <div className="stat-value">{itemStats.total}</div>
                  <div className="stat-label">Total Items</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">💰</div>
                <div className="stat-info">
                  <div className="stat-value">₹{itemStats.avgPrice}</div>
                  <div className="stat-label">Average Price</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">💵</div>
                <div className="stat-info">
                  <div className="stat-value">₹{itemStats.totalValue}</div>
                  <div className="stat-label">Total Catalog Value</div>
                </div>
              </div>
            </div>

            {/* Action Bar */}
            <div className="action-bar">
              <div className="search-box">
                <input
                  type="text"
                  placeholder="🔍 Search items by name, description, or HSN code..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
                {searchTerm && (
                  <button 
                    className="clear-search"
                    onClick={() => setSearchTerm('')}
                  >
                    ✕
                  </button>
                )}
              </div>
              <button
                className={`btn ${showAddForm ? 'btn-secondary' : 'btn-primary'}`}
                onClick={() => {
                  setShowAddForm(!showAddForm);
                  setEditingId(null);
                  setEditingData(null);
                }}
              >
                {showAddForm ? '✕ Cancel' : '+ Add Item'}
              </button>
            </div>

            {/* Add/Edit Forms */}
            {showAddForm && (
              <div className="form-container">
                <ItemForm
                  onSubmit={handleAddItem}
                  onCancel={() => setShowAddForm(false)}
                />
              </div>
            )}

            {editingId && editingData && (
              <div className="form-container editing">
                <ItemForm
                  initialData={editingData}
                  onSubmit={handleUpdateItem}
                  onCancel={() => {
                    setEditingId(null);
                    setEditingData(null);
                  }}
                  isEditing={true}
                />
              </div>
            )}

            {/* Item List */}
            {loading ? (
              <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading items...</p>
              </div>
            ) : (
              <>
                {searchTerm && (
                  <div className="search-results-info">
                    Found {filteredItems.length} of {items.length} items
                  </div>
                )}
                <ItemList
                  items={filteredItems}
                  onEdit={handleEditClick}
                  onDelete={handleDeleteItem}
                />
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Masters;