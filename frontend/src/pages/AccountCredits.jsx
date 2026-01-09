// src/pages/AccountCredits.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Common/Icon';
import Button from '../components/Common/Button';
import './AccountCredits.css';

const AccountCredits = () => {
  const navigate = useNavigate();
  const [balance] = useState(250); // Mock balance
  const [transactions] = useState([
    { id: 1, date: '2026-01-03', type: 'usage', amount: -15, description: 'Route Planning - Lagos to Abuja' },
    { id: 2, date: '2026-01-02', type: 'purchase', amount: 100, description: 'Credit Top-up' },
    { id: 3, date: '2026-01-01', type: 'usage', amount: -10, description: 'Route Planning - VI to Lekki' },
    { id: 4, date: '2025-12-30', type: 'bonus', amount: 50, description: 'Welcome Bonus' }
  ]);

  const topUpOptions = [
    { amount: 100, bonus: 0, price: '₦5,000' },
    { amount: 250, bonus: 25, price: '₦12,000', popular: true },
    { amount: 500, bonus: 75, price: '₦22,500' },
    { amount: 1000, bonus: 200, price: '₦42,000' }
  ];

  const handleTopUp = (amount) => {
    console.log('Top up:', amount);
    // TODO: Integrate payment gateway
  };

  const getTransactionIcon = (type) => {
    switch(type) {
      case 'purchase': return 'plus';
      case 'usage': return 'minus';
      case 'bonus': return 'star';
      default: return 'credit';
    }
  };

  const getTransactionColor = (type) => {
    switch(type) {
      case 'purchase': return 'var(--color-success)';
      case 'usage': return 'var(--color-error)';
      case 'bonus': return 'var(--color-warning)';
      default: return 'var(--color-text-secondary)';
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <button className="back-button" onClick={() => navigate('/dashboard')}>
          <Icon name="chevronLeft" size={24} />
        </button>
        <h1>Account Credits</h1>
        <div style={{ width: '40px' }} />
      </div>

      <div className="page-content">
        {/* Balance Card */}
        <div className="balance-card">
          <div className="balance-header">
            <Icon name="credit" size={32} color="var(--color-primary)" />
            <span className="balance-label">Available Credits</span>
          </div>
          <div className="balance-amount">{balance}</div>
          <p className="balance-note">1 credit = 1 route optimization</p>
        </div>

        {/* Top-up Options */}
        <div className="credits-section">
          <h3>Top-up Options</h3>
          <div className="topup-grid">
            {topUpOptions.map((option, index) => (
              <div 
                key={index} 
                className={`topup-card ${option.popular ? 'popular' : ''}`}
              >
                {option.popular && <span className="popular-badge">Most Popular</span>}
                <div className="topup-amount">{option.amount}</div>
                <div className="topup-label">Credits</div>
                {option.bonus > 0 && (
                  <div className="topup-bonus">+{option.bonus} Bonus</div>
                )}
                <div className="topup-price">{option.price}</div>
                <Button 
                  variant={option.popular ? 'primary' : 'outline'}
                  fullWidth
                  size="sm"
                  onClick={() => handleTopUp(option.amount)}
                >
                  Buy Now
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* Transaction History */}
        <div className="credits-section">
          <h3>Transaction History</h3>
          <div className="transactions-list">
            {transactions.map((transaction) => (
              <div key={transaction.id} className="transaction-item">
                <div 
                  className="transaction-icon"
                  style={{ backgroundColor: `${getTransactionColor(transaction.type)}20` }}
                >
                  <Icon 
                    name={getTransactionIcon(transaction.type)} 
                    size={20} 
                    color={getTransactionColor(transaction.type)}
                  />
                </div>
                <div className="transaction-details">
                  <div className="transaction-description">{transaction.description}</div>
                  <div className="transaction-date">
                    {new Date(transaction.date).toLocaleDateString()}
                  </div>
                </div>
                <div 
                  className="transaction-amount"
                  style={{ color: transaction.amount > 0 ? 'var(--color-success)' : 'var(--color-error)' }}
                >
                  {transaction.amount > 0 ? '+' : ''}{transaction.amount}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Usage Stats */}
        <div className="credits-section">
          <h3>Usage Statistics</h3>
          <div className="stats-grid">
            <div className="stat-card">
              <Icon name="route" size={24} color="var(--color-primary)" />
              <div className="stat-value">47</div>
              <div className="stat-label">Routes This Month</div>
            </div>
            <div className="stat-card">
              <Icon name="credit" size={24} color="var(--color-warning)" />
              <div className="stat-value">35</div>
              <div className="stat-label">Credits Used</div>
            </div>
            <div className="stat-card">
              <Icon name="heart" size={24} color="var(--color-success)" />
              <div className="stat-value">12</div>
              <div className="stat-label">Avg. Per Week</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountCredits;