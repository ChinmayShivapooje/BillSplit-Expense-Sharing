import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import groupService from '../../services/groupService';
import ExpenseList from '../expenses/ExpenseList';
import AddExpense from '../expenses/AddExpense';
import BalanceSummary from '../balance/BalanceSummary';
import AddMember from './AddMember';
import { getInitials } from '../../utils/helpers';
import './Groups.css';

function GroupDetails() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('expenses');
  const [refreshKey, setRefreshKey] = useState(0);
  const [showAddMember, setShowAddMember] = useState(false);

  useEffect(() => {
    fetchGroupDetails();
  }, [groupId, refreshKey]);

  const fetchGroupDetails = async () => {
    try {
      setLoading(true);
      const data = await groupService.getGroupById(groupId);
      setGroup(data);
      setError('');
    } catch (error) {
      console.error('Error fetching group details:', error);
      setError('Failed to load group details');
    } finally {
      setLoading(false);
    }
  };

  const handleExpenseAdded = () => {
    setRefreshKey(prev => prev + 1);
    setActiveTab('expenses');
  };

  const handleMemberAdded = () => {
    setShowAddMember(false);
    setRefreshKey(prev => prev + 1);
  };

  const handleRemoveMember = async (memberId) => {
    if (!window.confirm('Are you sure you want to remove this member?')) {
      return;
    }

    try {
      await groupService.removeMember(groupId, memberId);
      setRefreshKey(prev => prev + 1);
    } catch (error) {
      alert(error.message || 'Failed to remove member');
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading group...</p>
      </div>
    );
  }

  if (error || !group) {
    return (
      <div className="error-container">
        <div className="empty-state">
          <div className="empty-state-icon">❌</div>
          <h3>{error || 'Group not found'}</h3>
          <button onClick={() => navigate('/groups')} className="btn">
            Back to Groups
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="group-details-page">
      {/* Group Header */}
      <div className="group-header">
        <button onClick={() => navigate('/groups')} className="back-button">
          ← Back to Groups
        </button>
        
        <div className="group-title-section">
          <div className="group-avatar-large">
            {getInitials(group.groupName)}
          </div>
          <div>
            <h1>{group.groupName}</h1>
            <p className="group-description">{group.description || 'No description'}</p>
          </div>
        </div>
      </div>

      {/* Members Section */}
      <div className="card members-card">
        <div className="section-header">
          <h3>Members ({group.members?.length || 0})</h3>
          <button 
            onClick={() => setShowAddMember(true)} 
            className="btn btn-small"
          >
            ➕ Add Member
          </button>
        </div>

        <div className="members-list">
          {group.members?.map(member => (
            <div key={member.userId} className="member-item">
              <div className="member-avatar">
                {getInitials(member.fullName)}
              </div>
              <div className="member-info">
                <h4>{member.fullName}</h4>
                <p>@{member.username}</p>
              </div>
              {/* Only allow removing if not the creator or if removing yourself */}
              {member.userId !== group.createdBy?.userId && (
                <button
                  onClick={() => handleRemoveMember(member.userId)}
                  className="btn-remove"
                  title="Remove member"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Add Member Modal */}
      {showAddMember && (
        <AddMember
          groupId={groupId}
          existingMembers={group.members || []}
          onClose={() => setShowAddMember(false)}
          onMemberAdded={handleMemberAdded}
        />
      )}

      {/* Tabs */}
      <div className="tabs-container">
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'expenses' ? 'active' : ''}`}
            onClick={() => setActiveTab('expenses')}
          >
            <span className="tab-icon">💳</span>
            Expenses
          </button>
          <button
            className={`tab ${activeTab === 'balance' ? 'active' : ''}`}
            onClick={() => setActiveTab('balance')}
          >
            <span className="tab-icon">💰</span>
            Balances
          </button>
          <button
            className={`tab ${activeTab === 'addExpense' ? 'active' : ''}`}
            onClick={() => setActiveTab('addExpense')}
          >
            <span className="tab-icon">➕</span>
            Add Expense
          </button>
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          {activeTab === 'expenses' && (
            <ExpenseList 
              groupId={groupId} 
              key={refreshKey}
              onExpenseDeleted={() => setRefreshKey(prev => prev + 1)}
            />
          )}
          {activeTab === 'balance' && (
            <BalanceSummary 
              groupId={groupId} 
              key={refreshKey}
              members={group.members}
            />
          )}
          {activeTab === 'addExpense' && (
            <AddExpense
              groupId={groupId}
              members={group.members}
              onExpenseAdded={handleExpenseAdded}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default GroupDetails;