import React, { useEffect, useState } from 'react';
import balanceService from '../../services/balanceService';
import SettleUp from './SettleUp';
import { formatCurrency } from '../../utils/helpers';
import './Balance.css';

function BalanceSummary({ groupId, members }) {
  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showSettleUp, setShowSettleUp] = useState(false);
  const [settlementData, setSettlementData] = useState(null);

  useEffect(() => {
    fetchBalance();
  }, [groupId]);

  const fetchBalance = async () => {
    try {
      setLoading(true);
      const data = await balanceService.getGroupBalance(groupId);
      setBalance(data);
      setError('');
    } catch (error) {
      console.error('Error fetching balance:', error);
      setError('Failed to load balance');
    } finally {
      setLoading(false);
    }
  };

  const handleSettle = (detail) => {
    setSettlementData({
      groupId,
      paidToId: detail.userId,
      amount: detail.amount,
      paidToName: detail.userName
    });
    setShowSettleUp(true);
  };

  const handleSettleComplete = () => {
    setShowSettleUp(false);
    setSettlementData(null);
    fetchBalance();
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading balances...</p>
      </div>
    );
  }

  return (
    <div className="balance-summary-container">
      <h2>Group Balance</h2>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      <div className="balance-overview">
        <div className="balance-box owe">
          <span className="balance-label">You Owe</span>
          <span className="balance-value">{formatCurrency(balance?.totalOwed || 0)}</span>
        </div>
        <div className="balance-box get">
          <span className="balance-label">You Get Back</span>
          <span className="balance-value">{formatCurrency(balance?.totalLent || 0)}</span>
        </div>
        <div className={`balance-box net ${(balance?.netBalance || 0) >= 0 ? 'positive' : 'negative'}`}>
          <span className="balance-label">Net Balance</span>
          <span className="balance-value">{formatCurrency(balance?.netBalance || 0)}</span>
        </div>
      </div>

      {balance?.balanceDetails && balance.balanceDetails.length > 0 && (
        <div className="balance-details">
          <h3>Detailed Balances</h3>
          {balance.balanceDetails.map((detail, index) => (
            <div key={index} className={`balance-detail-item ${detail.type}`}>
              <div className="balance-detail-info">
                <span className="detail-name">{detail.userName}</span>
                <span className="detail-type">
                  {detail.type === 'owes' ? 'You owe' : 'Owes you'}
                </span>
              </div>
              <div className="balance-detail-actions">
                <span className="detail-amount">{formatCurrency(detail.amount)}</span>
                {detail.type === 'owes' && (
                  <button
                    onClick={() => handleSettle(detail)}
                    className="btn btn-small btn-settle"
                  >
                    Settle Up
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {(!balance?.balanceDetails || balance.balanceDetails.length === 0) && (
        <div className="empty-state">
          <div className="empty-state-icon">✓</div>
          <h3>All Settled!</h3>
          <p>No pending balances in this group</p>
        </div>
      )}

      {showSettleUp && (
        <SettleUp
          {...settlementData}
          onClose={() => {
            setShowSettleUp(false);
            setSettlementData(null);
          }}
          onSettleComplete={handleSettleComplete}
        />
      )}
    </div>
  );
}

export default BalanceSummary;