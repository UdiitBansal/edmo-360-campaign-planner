import React, { useEffect, useState } from 'react';
import { getPendingCampaigns, decideCampaign } from '../services/api';

export default function Approvals() {
  const [campaigns, setCampaigns] = useState([]);
  const [error, setError] = useState('');

  async function load() {
    try {
      setCampaigns(await getPendingCampaigns());
      setError('');
    } catch (err) {
      setError(err.response?.data?.detail || 'Unable to load approvals.');
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function decide(id, decision) {
    try {
      await decideCampaign(id, decision);
      await load();
    } catch (err) {
      setError(err.response?.data?.detail || 'Unable to update campaign.');
    }
  }

  return (
    <div className="campaign-page">
      <div className="eyebrow">MARKETING WORKSPACE / REVIEW</div>
      <h1>Campaign approvals</h1>
      <p>Review campaigns submitted by the marketing team.</p>

      {error && <div className="campaign-error">{error}</div>}

      <div className="campaign-list-card" style={{ marginTop: 25 }}>
        <h2>Pending campaigns ({campaigns.length})</h2>

        {campaigns.length === 0 ? (
          <div className="empty-state">
            <h3>No pending campaigns</h3>
            <p>Submitted campaigns will appear here for review.</p>
          </div>
        ) : campaigns.map(c => (
          <div className="approval-item" key={c.id}>
            <div>
              <strong>{c.name}</strong>
              <p>{c.objective} · {c.audience}</p>
              <p>Budget: ₹{Number(c.budget).toLocaleString('en-IN')}</p>
            </div>

            <div className="approval-actions">
              <button
                className="approve-button"
                onClick={() => decide(c.id, 'Approved')}
              >
                Approve
              </button>
              <button
                className="reject-button"
                onClick={() => decide(c.id, 'Rejected')}
              >
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}