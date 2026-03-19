import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import groupService from '../../services/groupService';
import './Groups.css';

function CreateGroup() {
  const [formData, setFormData] = useState({
    groupName: '',
    description: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.groupName.trim()) {
      setError('Group name is required');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const newGroup = await groupService.createGroup(formData);
      navigate(`/groups/${newGroup.groupId}`);
    } catch (err) {
      setError(err.message || 'Failed to create group');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-group-page">
      <div className="form-container">
        <div className="form-header">
          <h1>Create New Group</h1>
          <p>Start tracking shared expenses with friends</p>
        </div>

        <form onSubmit={handleSubmit} className="group-form">
          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="groupName">Group Name *</label>
            <input
              id="groupName"
              type="text"
              name="groupName"
              value={formData.groupName}
              onChange={handleChange}
              placeholder="e.g., Roommates, Trip to Goa, Office Lunch"
              maxLength="100"
            />
            <small className="form-hint">Choose a descriptive name for your group</small>
          </div>

          <div className="form-group">
            <label htmlFor="description">Description (Optional)</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              placeholder="What is this group for? (e.g., Sharing apartment expenses)"
              maxLength="500"
            />
            <small className="form-hint">
              {formData.description.length}/500 characters
            </small>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/groups')}
            >
              Cancel
            </button>
            <button type="submit" className="btn" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner-small"></span>
                  Creating...
                </>
              ) : 'Create Group'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateGroup;