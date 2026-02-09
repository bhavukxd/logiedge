import React from 'react';
import './ItemCard.css';

function ItemCard({ item, onEdit, onDelete }) {
  return (
    <div className={`item-card ${item.is_active === false ? 'inactive' : ''}`}>
      <div className="card-header-section">
        <div className="item-icon-large">📦</div>
        <div className="card-title-section">
          <h4 className="card-item-name">{item.name}</h4>
          {item.hsn_code && (
            <div className="card-hsn-code">HSN: {item.hsn_code}</div>
          )}
          <div className="card-status">
            {item.is_active !== false ? (
              <span className="badge badge-success">
                <span className="badge-icon">✓</span>
                Active
              </span>
            ) : (
              <span className="badge badge-inactive">
                <span className="badge-icon">✕</span>
                Inactive
              </span>
            )}
          </div>
        </div>
      </div>
      
      <div className="card-content">
        <div className="card-row">
          <span className="card-label">💰 Price:</span>
          <span className="card-price">₹{parseFloat(item.price).toFixed(2)}</span>
        </div>
        {item.description && (
          <div className="card-row">
            <span className="card-label">📝 Description:</span>
            <span className="card-value">{item.description}</span>
          </div>
        )}
      </div>
      
      <div className="card-actions">
        <button
          className="btn-action btn-edit"
          onClick={() => onEdit(item)}
          title="Edit item"
        >
          <span className="btn-icon">✏️</span>
          <span className="btn-text">Edit</span>
        </button>
        <button
          className="btn-action btn-delete"
          onClick={() => onDelete(item.id)}
          title="Delete item"
        >
          <span className="btn-icon">🗑️</span>
          <span className="btn-text">Delete</span>
        </button>
      </div>
    </div>
  );
}

export default ItemCard;
