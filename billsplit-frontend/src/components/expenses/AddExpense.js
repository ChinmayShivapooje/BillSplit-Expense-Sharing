import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import expenseService from '../../services/expenseService';
import { calculateSplitAmount } from '../../utils/helpers';
import './Expenses.css';

function AddExpense({ groupId, members, onExpenseAdded }) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    description: '',
    totalAmount: '',
    paidById: user?.userId || '',
    expenseDate: new Date().toISOString().split('T')[0],
    category: '',
    splitType: 'EQUAL',
    splitAmongUserIds: members?.map(m => m.userId) || []
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleMemberToggle = (userId) => {
    setFormData(prev => ({
      ...prev,
      splitAmongUserIds: prev.splitAmongUserIds.includes(userId)
        ? prev.splitAmongUserIds.filter(id => id !== userId)
        : [...prev.splitAmongUserIds, userId]
    }));
  };

  const handleSelectAll = () => {
    setFormData(prev => ({
      ...prev,
      splitAmongUserIds: members?.map(m => m.userId) || []
    }));
  };

  const handleSelectNone = () => {
    setFormData(prev => ({
      ...prev,
      splitAmongUserIds: []
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.description.trim()) {
      setError('Please enter a description');
      return;
    }

    if (!formData.totalAmount || parseFloat(formData.totalAmount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    if (formData.splitAmongUserIds.length === 0) {
      setError('Please select at least one member to split with');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const expenseData = {
        ...formData,
        groupId: parseInt(groupId),
        totalAmount: parseFloat(formData.totalAmount),
        paidById: parseInt(formData.paidById)
      };

      await expenseService.addExpense(expenseData);

      // Reset form
      setFormData({
        description: '',
        totalAmount: '',
        paidById: user?.userId || '',
        expenseDate: new Date().toISOString().split('T')[0],
        category: '',
        splitType: 'EQUAL',
        splitAmongUserIds: members?.map(m => m.userId) || []
      });

      if (onExpenseAdded) {
        onExpenseAdded();
      }
    } catch (err) {
      setError(err.message || 'Failed to add expense');
    } finally {
      setLoading(false);
    }
  };

  const splitAmount = formData.totalAmount && formData.splitAmongUserIds.length > 0
    ? calculateSplitAmount(formData.totalAmount, formData.splitAmongUserIds.length)
    : '0.00';

  return (
    <div className="add-expense-container">
      <h2>Add New Expense</h2>

      <form onSubmit={handleSubmit} className="expense-form">
        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="description">Description *</label>
            <input
              id="description"
              type="text"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="e.g., Dinner at restaurant"
              maxLength="255"
            />
          </div>

          <div className="form-group">
            <label htmlFor="totalAmount">Amount (₹) *</label>
            <input
              id="totalAmount"
              type="number"
              name="totalAmount"
              value={formData.totalAmount}
              onChange={handleChange}
              placeholder="0.00"
              step="0.01"
              min="0.01"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="paidById">Paid By *</label>
            <select
              id="paidById"
              name="paidById"
              value={formData.paidById}
              onChange={handleChange}
            >
              {members?.map(member => (
                <option key={member.userId} value={member.userId}>
                  {member.fullName}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="expenseDate">Date *</label>
            <input
              id="expenseDate"
              type="date"
              name="expenseDate"
              value={formData.expenseDate}
              onChange={handleChange}
              max={new Date().toISOString().split('T')[0]}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="category">Category (Optional)</label>
          <input
            id="category"
            type="text"
            name="category"
            value={formData.category}
            onChange={handleChange}
            placeholder="e.g., Food, Transport, Entertainment"
            list="category-suggestions"
          />
          <datalist id="category-suggestions">
            <option value="Food" />
            <option value="Transport" />
            <option value="Entertainment" />
            <option value="Shopping" />
            <option value="Utilities" />
            <option value="Rent" />
            <option value="Other" />
          </datalist>
        </div>

        <div className="form-group">
          <div className="split-header">
            <label>Split Among *</label>
            <div className="split-actions">
              <button type="button" onClick={handleSelectAll} className="link-button">
                Select All
              </button>
              <button type="button" onClick={handleSelectNone} className="link-button">
                Select None
              </button>
            </div>
          </div>
          
          <div className="members-checkboxes">
            {members?.map(member => (
              <label key={member.userId} className="checkbox-label">
                <input
                  type="checkbox"
                  checked={formData.splitAmongUserIds.includes(member.userId)}
                  onChange={() => handleMemberToggle(member.userId)}
                />
                <span className="checkbox-text">{member.fullName}</span>
              </label>
            ))}
          </div>
          
          {formData.splitAmongUserIds.length > 0 && (
            <div className="split-info">
              <p>Each person pays: <strong>₹{splitAmount}</strong></p>
            </div>
          )}
        </div>

        <button type="submit" className="btn btn-submit" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner-small"></span>
              Adding Expense...
            </>
          ) : '✓ Add Expense'}
        </button>
      </form>
    </div>
  );
}

export default AddExpense;