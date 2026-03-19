import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import groupService from '../../services/groupService';
import { getInitials } from '../../utils/helpers';
import './Groups.css';

function GroupList() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    try {
      setLoading(true);
      const data = await groupService.getAllGroups();
      setGroups(data);
      setError('');
    } catch (error) {
      console.error('Error fetching groups:', error);
      setError('Failed to load groups');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading groups...</p>
      </div>
    );
  }

  return (
    <div className="groups-page">
      <div className="page-header">
        <div>
          <h1>My Groups</h1>
          <p className="page-subtitle">Manage your expense groups</p>
        </div>
        <Link to="/create-group" className="btn">
          ➕ Create New Group
        </Link>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {groups.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <h3>No groups yet</h3>
          <p>Create your first group to start tracking shared expenses</p>
          <Link to="/create-group" className="btn">
            Create Your First Group
          </Link>
        </div>
      ) : (
        <div className="groups-grid-list">
          {groups.map(group => (
            <Link key={group.groupId} to={`/groups/${group.groupId}`} className="group-card-link">
              <div className="group-card">
                <div className="group-card-header">
                  <div className="group-avatar">
                    {getInitials(group.groupName)}
                  </div>
                  <div className="group-details">
                    <h3>{group.groupName}</h3>
                    <p className="group-description">
                      {group.description || 'No description'}
                    </p>
                  </div>
                </div>

                <div className="group-card-footer">
                  <div className="group-meta">
                    <span className="meta-item">
                      <span className="meta-icon">👥</span>
                      {group.members?.length || 0} members
                    </span>
                    <span className="meta-item">
                      <span className="meta-icon">👤</span>
                      Created by {group.createdBy?.fullName}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default GroupList;
