import React, { useState } from 'react';
import './ItemList.css';
import ItemCard from './ItemCard';

function ItemList({ items, onEdit, onDelete }) {
  const [viewMode, setViewMode] = useState('list');
  const [filterActive, setFilterActive] = useState('all'); // 'all', 'active', 'inactive'

  if (items.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📦</div>
        <h3>No items found</h3>
        <p>Start by adding your first item using the button above</p>
      </div>
    );
  }

  // Filter items based on active status
  const filteredItems = items.filter(item => {
    if (filterActive === 'active') return item.is_active !== false;
    if (filterActive === 'inactive') return item.is_active === false;
    return true; // 'all'
  });

  return (
    <div className="item-list">
      <div className="list-header">
        <div className="header-content">
          <h3>Item Catalog ({filteredItems.length})</h3>
          <div className="header-actions">
            <div className="filter-group">
              <select 
                value={filterActive} 
                onChange={(e) => setFilterActive(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Items</option>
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
                <th className="col-name">Item Details</th>
                <th className="col-price">Price</th>
                <th className="col-hsn">HSN Code</th>
                <th className="col-status">Status</th>
                <th className="col-description">Description</th>
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item, index) => (
                <tr key={item.id} className="item-row">
                  <td className="col-id">
                    <span className="row-number">{index + 1}</span>
                  </td>
                  <td className="col-name">
                    <div className="item-name-cell">
                      <div className="item-icon">📦</div>
                      <div className="name-details">
                        <div className="item-name">{item.name}</div>
                        {item.hsn_code && (
                          <div className="item-code">Code: {item.hsn_code}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="col-price">
                    <div className="price-cell">
                      <span className="currency">₹</span>
                      <span className="amount">{parseFloat(item.price).toFixed(2)}</span>
                    </div>
                  </td>
                  <td className="col-hsn">
                    {item.hsn_code ? (
                      <span className="hsn-badge">{item.hsn_code}</span>
                    ) : (
                      <span className="no-data">-</span>
                    )}
                  </td>
                  <td className="col-status">
                    <div className="status-cell">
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
                  </td>
                  <td className="col-description">
                    <div className="description-cell">
                      {item.description ? (
                        <span className="description-text">{item.description}</span>
                      ) : (
                        <span className="no-data">No description</span>
                      )}
                    </div>
                  </td>
                  <td className="col-actions">
                    <div className="action-buttons">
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="cards-container">
          {filteredItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default ItemList;