import React, { useState } from 'react';
import groupService from '../../services/groupService';
import './Groups.css';

function AddMember({ groupId, existingMembers, onClose, onMemberAdded }) {
  const [userId, setUserId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!userId || isNaN(userId)) {
      setError('Please enter a valid User ID (number)');
      return;
    }

    const userIdNum = parseInt(userId);

    // Check if user is already a member
    if (existingMembers.some(member => member.userId === userIdNum)) {
      setError('This user is already a member of the group');
      return;
    }

    setError('');
    setLoading(true);
    setSuccess(false);

    try {
      await groupService.addMember(groupId, userIdNum);
      setSuccess(true);
      setUserId('');
      
      // Close modal after 1 second
      setTimeout(() => {
        onMemberAdded();
      }, 1000);
    } catch (err) {
      setError(err.message || 'Failed to add member');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add Member to Group</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}

          {success && (
            <div className="alert alert-success">
              Member added successfully!
            </div>
          )}

          <div className="form-group">
            <label htmlFor="userId">User ID *</label>
            <input
              id="userId"
              type="number"
              value={userId}
              onChange={(e) => {
                setUserId(e.target.value);
                setError('');
              }}
              placeholder="Enter user ID (e.g., 2)"
              min="1"
              autoFocus
            />
            <small className="form-hint">
              Enter the numeric User ID of the person you want to add
            </small>
          </div>

          <div className="info-box">
            <h4>💡 How to find User ID?</h4>
            <p>Ask the person to check their profile or dashboard. The User ID is a unique number assigned to each user.</p>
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
              disabled={loading || success}
            >
              {loading ? (
                <>
                  <span className="spinner-small"></span>
                  Adding...
                </>
              ) : success ? '✓ Added' : 'Add Member'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddMember;