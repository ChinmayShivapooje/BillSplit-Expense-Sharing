import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import expenseService from '../../services/expenseService';
import { formatCurrency, formatDate } from '../../utils/helpers';
import './Expenses.css';

function ExpenseList({ groupId, onExpenseDeleted }) {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedExpense, setExpandedExpense] = useState(null);

  useEffect(() => {
    fetchExpenses();
  }, [groupId]);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const data = await expenseService.getGroupExpenses(groupId);
      setExpenses(data);
      setError('');
    } catch (error) {
      console.error('Error fetching expenses:', error);
      setError('Failed to load expenses');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (expenseId, paidByUserId) => {
    if (user.userId !== paidByUserId) {
      alert('Only the person who paid can delete this expense');
      return;
    }

    if (!window.confirm('Are you sure you want to delete this expense?')) {
      return;
    }

    try {
      await expenseService.deleteExpense(expenseId);
      fetchExpenses(); // Refresh list
      if (onExpenseDeleted) {
        onExpenseDeleted();
      }
    } catch (error) {
      alert(error.message || 'Failed to delete expense');
    }
  };

  const toggleExpand = (expenseId) => {
    setExpandedExpense(expandedExpense === expenseId ? null : expenseId);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading expenses...</p>
      </div>
    );
  }

  return (
    <div className="expense-list-container">
      <h2>Group Expenses</h2>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {expenses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📝</div>
          <h3>No expenses yet</h3>
          <p>Add your first expense to start tracking</p>
        </div>
      ) : (
        <div className="expenses-list">
          {expenses.map(expense => (
            <div key={expense.expenseId} className="expense-card">
              <div className="expense-header" onClick={() => toggleExpand(expense.expenseId)}>
                <div className="expense-main">
                  <div className="expense-category-icon">
                    {expense.category === 'Food' ? '🍔' :
                     expense.category === 'Transport' ? '🚗' :
                     expense.category === 'Entertainment' ? '🎬' :
                     expense.category === 'Shopping' ? '🛍️' : '💳'}
                  </div>
                  <div className="expense-details">
                    <h3>{expense.description}</h3>
                    <p className="expense-meta">
                      Paid by <strong>{expense.paidBy.fullName}</strong> • {formatDate(expense.expenseDate)}
                      {expense.category && <span className="category-badge">{expense.category}</span>}
                    </p>
                  </div>
                </div>
                <div className="expense-amount">
                  {formatCurrency(expense.totalAmount)}
                </div>
              </div>

              {expandedExpense === expense.expenseId && (
                <div className="expense-splits">
                  <h4>Split Details ({expense.splitType})</h4>
                  <div className="splits-list">
                    {expense.splits?.map(split => (
                      <div key={split.userId} className="split-item">
                        <span className="split-name">{split.userName}</span>
                        <div className="split-right">
                          <span className="split-amount">{formatCurrency(split.amountOwed)}</span>
                          <span className={`split-status ${split.isPaid ? 'paid' : 'unpaid'}`}>
                            {split.isPaid ? '✓ Paid' : '⏳ Pending'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {expense.paidBy.userId === user.userId && (
                    <button
                      onClick={() => handleDelete(expense.expenseId, expense.paidBy.userId)}
                      className="btn btn-danger btn-small"
                    >
                      🗑️ Delete Expense
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ExpenseList;