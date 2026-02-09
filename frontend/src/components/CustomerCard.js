import React from 'react';
import './CustomerCard.css';

function CustomerCard({ customer, onEdit, onDelete }) {
  return (
    <div className={`customer-card ${customer.is_active === false ? 'inactive' : ''}`}>
      <div className="card-header-section">
        <div className="avatar-large">{customer.name.charAt(0).toUpperCase()}</div>
        <div className="card-title-section">
          <h4 className="card-customer-name">{customer.name}</h4>
          <div className="card-badges">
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
              <span className="badge badge-active">Active</span>
            ) : (
              <span className="badge badge-inactive">Inactive</span>
            )}
          </div>
        </div>
      </div>
      
      <div className="card-content">
        {customer.email && (
          <div className="card-row">
            <span className="card-label">📧 Email:</span>
            <span className="card-value">{customer.email}</span>
          </div>
        )}
        {customer.phone && (
          <div className="card-row">
            <span className="card-label">📱 Phone:</span>
            <span className="card-value">{customer.phone}</span>
          </div>
        )}
        {customer.address && (
          <div className="card-row">
            <span className="card-label">📍 Address:</span>
            <span className="card-value">{customer.address}</span>
          </div>
        )}
        {customer.pan_number && (
          <div className="card-row">
            <span className="card-label">🆔 PAN:</span>
            <span className="card-value mono">{customer.pan_number}</span>
          </div>
        )}
        {customer.gst_number && (
          <div className="card-row">
            <span className="card-label">📋 GST:</span>
            <span className="card-value mono">{customer.gst_number}</span>
          </div>
        )}
      </div>
      
      <div className="card-actions">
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
    </div>
  );
}

export default CustomerCard;
