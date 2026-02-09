import React, { useState, useEffect } from 'react';
import './ItemForm.css';

function ItemForm({ initialData, onSubmit, onCancel, isEditing }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    hsn_code: '',
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price) {
      alert('Please fill in all required fields');
      return;
    }
    onSubmit(formData);
  };

  return (
    <form className="item-form" onSubmit={handleSubmit}>
      <h3>{isEditing ? 'Edit Item' : 'Add New Item'}</h3>
      
      <div className="form-group">
        <label htmlFor="name">Item Name *</label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Enter item name"
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Enter item description"
          rows="3"
        ></textarea>
      </div>

      <div className="form-group">
        <label htmlFor="price">Price *</label>
        <input
          type="number"
          id="price"
          name="price"
          value={formData.price}
          onChange={handleChange}
          placeholder="Enter price"
          step="0.01"
          min="0"
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="hsn_code">HSN Code</label>
        <input
          type="text"
          id="hsn_code"
          name="hsn_code"
          value={formData.hsn_code}
          onChange={handleChange}
          placeholder="Enter HSN code (optional)"
        />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-success">
          {isEditing ? 'Update' : 'Add'} Item
        </button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default ItemForm;