import React, { useState } from 'react';
import './CustomerList.css';
import CustomerCard from './CustomerCard';

function CustomerList({ customers, onEdit, onDelete }) {
  const [viewMode, setViewMode] = useState('list');
  const [filterActive, setFilterActive] = useState('all'); // 'all', 'active', 'inactive'

  if (customers.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">👥</div>
        <h3>No customers found</h3>
        <p>Start by adding your first customer using the button above</p>
      </div>
    );
  }

  // Filter customers based on active status
  const filteredCustomers = customers.filter(customer => {
    if (filterActive === 'active') return customer.is_active !== false;
    if (filterActive === 'inactive') return customer.is_active === false;
    return true; // 'all'
  });

  return (
    <div className="customer-list">
      <div className="list-header">
        <div className="header-content">
          <h3>Customer Directory ({filteredCustomers.length})</h3>
          <div className="header-actions">
            <div className="filter-group">
              <select 
                value={filterActive} 
                onChange={(e) => setFilterActive(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Customers</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
              </select>
            </div>
            <div className="view-toggle">
              <button
                className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                title="List View"
              >
                📋 List
              </button>
              <button
                className={`toggle-btn ${viewMode === 'card' ? 'active' : ''}`}
                onClick={() => setViewMode('card')}
                title="Card View"
              >
                🃏 Cards
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {viewMode === 'list' ? (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th className="col-id">#</th>
                <th className="col-name">Customer Name</th>
                <th className="col-contact">Contact Info</th>
                <th className="col-address">Address</th>
                <th className="col-pan">PAN</th>
                <th className="col-gst-num">GST Number</th>
                <th className="col-status">Status</th>
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map((customer, index) => (
                <tr key={customer.id} className={`customer-row ${customer.is_active === false ? 'inactive-row' : ''}`}>
                  <td className="col-id">
                    <span className="row-number">{index + 1}</span>
                  </td>
                  <td className="col-name">
                    <div className="customer-name-cell">
                      <div className="avatar">{customer.name.charAt(0).toUpperCase()}</div>
                      <div className="name-details">
                        <div className="customer-name">{customer.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="col-contact">
                    <div className="contact-info">
                      <div className="email">
                        <span className="icon">📧</span>
                        {customer.email}
                      </div>
                      {customer.phone && (
                        <div className="phone">
                          <span className="icon">📱</span>
                          {customer.phone}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="col-address">
                    <div className="address-cell">
                      {customer.address ? (
                        <>
                          <span className="icon">📍</span>
                          {customer.address}
                        </>
                      ) : (
                        <span className="no-data">-</span>
                      )}
                    </div>
                  </td>
                  <td className="col-pan">
                    {customer.pan_number ? (
                      <span className="pan-badge">{customer.pan_number}</span>
                    ) : (
                      <span className="no-data">-</span>
                    )}
                  </td>
                  <td className="col-gst-num">
                    {customer.gst_number ? (
                      <span className="gst-number-badge">{customer.gst_number}</span>
                    ) : (
                      <span className="no-data">-</span>
                    )}
                  </td>
                  <td className="col-status">
                    <div className="status-badges">
                      {customer.gst_registered ? (
                        <span className="badge badge-success">
                          <span className="badge-icon">✓</span>
                          GST
                        </span>
                      ) : (
                        <span className="badge badge-warning">
                          <span className="badge-icon">⚠</span>
                          No GST
                        </span>
                      )}
                      {customer.is_active !== false ? (
                        <span className="badge badge-active">
                          <span className="badge-icon">●</span>
                          Active
                        </span>
                      ) : (
                        <span className="badge badge-inactive">
                          <span className="badge-icon">●</span>
                          Inactive
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="col-actions">
                    <div className="action-buttons">
                      <button
                        className="btn-action btn-edit"
                        onClick={() => onEdit(customer)}
                        title="Edit customer"
                      >
                        <span className="btn-icon">✏️</span>
                        <span className="btn-text">Edit</span>
                      </button>
                      <button
                        className="btn-action btn-delete"
                        onClick={() => onDelete(customer.id)}
                        title="Delete customer"
                      >
                        <span className="btn-icon">🗑️</span>
                        <span className="btn-text">Delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="cards-container">
          {filteredCustomers.map((customer) => (
            <CustomerCard
              key={customer.id}
              customer={customer}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default CustomerList;