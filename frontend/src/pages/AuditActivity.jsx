
import React, { useEffect, useState } from 'react';
import { getAuditLogs } from '../services/api';

export default function AuditActivity() {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getAuditLogs()
      .then(setLogs)
      .catch(() => setError('Unable to load activity.'))
      .finally(() => setLoading(false));
  }, []);

  const filteredLogs = logs.filter(log =>
    `${log.action} ${log.details || ''} ${log.user || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const campaignActivities = logs.filter(log =>
    log.action.toLowerCase().includes('campaign')
  ).length;

  const loginActivities = logs.filter(log =>
    log.action.toLowerCase() === 'login'
  ).length;

  return (
    <div className="campaign-page">
      <div className="eyebrow">WORKSPACE / ACTIVITY</div>

      <h1>Audit Activity</h1>
      <p>Track actions performed in your campaign workspace.</p>

      <div className="stats-grid">
        <div className="stat-card">
          <span>Total Activities</span>
          <h2>{logs.length}</h2>
        </div>

        <div className="stat-card">
          <span>Campaign Activities</span>
          <h2>{campaignActivities}</h2>
        </div>

        <div className="stat-card">
          <span>Login Activities</span>
          <h2>{loginActivities}</h2>
        </div>
      </div>

      <div className="campaign-list-card">
        <h2>Recent activity ({filteredLogs.length})</h2>

        <input
          type="text"
          placeholder="Search by action, user or details..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        {loading ? (
          <p>Loading activities...</p>
        ) : error ? (
          <p>{error}</p>
        ) : filteredLogs.length === 0 ? (
          <p>No matching activities found.</p>
        ) : (
          filteredLogs.map(log => (
            <div className="approval-item" key={log.id}>
              <strong>{log.action}</strong>
              <p>{log.details || 'No additional details'}</p>
              <p>By: {log.user}</p>
              <small>
                {new Date(log.created_at).toLocaleString()}
              </small>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
