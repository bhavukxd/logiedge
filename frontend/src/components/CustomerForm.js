import React, { useState, useEffect } from 'react';
import './CustomerForm.css';

function CustomerForm({ initialData, onSubmit, onCancel, isEditing }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    gst_registered: false,
    gst_number: '',
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      alert('Please fill in all required fields');
      return;
    }
    onSubmit(formData);
  };

  return (
    <form className="customer-form" onSubmit={handleSubmit}>
      <h3>{isEditing ? 'Edit Customer' : 'Add New Customer'}</h3>
      
      <div className="form-group">
        <label htmlFor="name">Customer Name *</label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Enter customer name"
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="email">Email *</label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Enter email"
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="phone">Phone</label>
        <input
          type="text"
          id="phone"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          placeholder="Enter phone number"
        />
      </div>

      <div className="form-group">
        <label htmlFor="address">Address</label>
        <textarea
          id="address"
          name="address"
          value={formData.address}
          onChange={handleChange}
          placeholder="Enter address"
          rows="3"
        ></textarea>
      </div>

      <div className="form-group checkbox">
        <input
          type="checkbox"
          id="gst_registered"
          name="gst_registered"
          checked={formData.gst_registered}
          onChange={handleChange}
        />
        <label htmlFor="gst_registered">GST Registered</label>
      </div>

      {formData.gst_registered && (
        <div className="form-group">
          <label htmlFor="gst_number">GST Number</label>
          <input
            type="text"
            id="gst_number"
            name="gst_number"
            value={formData.gst_number}
            onChange={handleChange}
            placeholder="Enter GST number"
          />
        </div>
      )}

      <div className="form-actions">
        <button type="submit" className="btn btn-success">
          {isEditing ? 'Update' : 'Add'} Customer
        </button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default CustomerForm;