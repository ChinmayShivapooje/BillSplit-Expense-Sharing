import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import balanceService from '../../services/balanceService';
import { formatCurrency } from '../../utils/helpers';
import './Balance.css';

function SettleUp({ groupId, paidToId, paidToName, amount, onClose, onSettleComplete }) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    amount: amount.toFixed(2),
    settlementDate: new Date().toISOString().split('T')[0],
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    if (parseFloat(formData.amount) > amount) {
      setError('Amount cannot be more than what you owe');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const settlementData = {
        groupId: parseInt(groupId),
        paidById: user.userId,
        paidToId: parseInt(paidToId),
        amount: parseFloat(formData.amount),
        settlementDate: formData.settlementDate,
        notes: formData.notes
      };

      await balanceService.settleUp(settlementData);
      onSettleComplete();
    } catch (err) {
      setError(err.message || 'Failed to record settlement');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Settle Up with {paidToName}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}

          <div className="settle-info">
            <p>You owe <strong>{paidToName}</strong> a total of <strong>{formatCurrency(amount)}</strong></p>
          </div>

          <div className="form-group">
            <label htmlFor="amount">Settlement Amount (₹) *</label>
            <input
              id="amount"
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              step="0.01"
              min="0.01"
              max={amount}
              placeholder="0.00"
            />
            <small className="form-hint">
              Maximum: {formatCurrency(amount)}
            </small>
          </div>

          <div className="form-group">
            <label htmlFor="settlementDate">Settlement Date *</label>
            <input
              id="settlementDate"
              type="date"
              name="settlementDate"
              value={formData.settlementDate}
              onChange={handleChange}
              max={new Date().toISOString().split('T')[0]}
            />
          </div>

          <div className="form-group">
            <label htmlFor="notes">Notes (Optional)</label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows="3"
              placeholder="Add any notes about this payment..."
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-small"></span>
                  Recording...
                </>
              ) : '✓ Record Payment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SettleUp;