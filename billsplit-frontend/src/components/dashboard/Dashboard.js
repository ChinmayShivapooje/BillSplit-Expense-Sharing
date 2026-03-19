import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import balanceService from '../../services/balanceService';
import groupService from '../../services/groupService';
import { formatCurrency } from '../../utils/helpers';
import './Dashboard.css';

function Dashboard() {
  const { user } = useAuth();
  const [balance, setBalance] = useState(null);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [balanceData, groupsData] = await Promise.all([
        balanceService.getUserBalance().catch(() => ({ totalOwed: 0, totalLent: 0, netBalance: 0 })),
        groupService.getAllGroups().catch(() => [])
      ]);
      
      setBalance(balanceData);
      setGroups(groupsData);
      setError('');
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome back, {user?.fullName}! 👋</h1>
        <p className="dashboard-subtitle">Here's your expense summary</p>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {/* Balance Summary Cards */}
      <div className="balance-cards">
        <div className="balance-card balance-owe">
          <div className="balance-icon">💸</div>
          <div className="balance-content">
            <p className="balance-label">You Owe</p>
            <h2 className="balance-amount">{formatCurrency(balance?.totalOwed || 0)}</h2>
          </div>
        </div>

        <div className="balance-card balance-get">
          <div className="balance-icon">💰</div>
          <div className="balance-content">
            <p className="balance-label">You Get Back</p>
            <h2 className="balance-amount">{formatCurrency(balance?.totalLent || 0)}</h2>
          </div>
        </div>

        <div className={`balance-card balance-net ${(balance?.netBalance || 0) >= 0 ? 'positive' : 'negative'}`}>
          <div className="balance-icon">📊</div>
          <div className="balance-content">
            <p className="balance-label">Net Balance</p>
            <h2 className="balance-amount">{formatCurrency(balance?.netBalance || 0)}</h2>
          </div>
        </div>
      </div>

      {/* Groups Section */}
      <div className="card dashboard-groups">
        <div className="section-header">
          <h3>Your Groups ({groups.length})</h3>
          <Link to="/groups" className="view-all-link">View All →</Link>
        </div>

        {groups.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <h3>No groups yet</h3>
            <p>Create your first group to start splitting bills</p>
            <Link to="/create-group" className="btn btn-small">
              Create Group
            </Link>
          </div>
        ) : (
          <div className="groups-grid">
            {groups.slice(0, 6).map(group => (
              <Link key={group.groupId} to={`/groups/${group.groupId}`} className="group-card-link">
                <div className="group-card-mini">
                  <div className="group-icon">👥</div>
                  <div className="group-info">
                    <h4>{group.groupName}</h4>
                    <p>{group.members?.length || 0} members</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {groups.length > 6 && (
          <div className="view-more">
            <Link to="/groups">View {groups.length - 6} more groups →</Link>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <Link to="/create-group" className="btn">
          ➕ Create New Group
        </Link>
      </div>
    </div>
  );
}

export default Dashboard;