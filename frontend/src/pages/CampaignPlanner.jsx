import React, { useEffect, useState } from 'react';
import { Plus, Search, CalendarDays, Target, Users, IndianRupee, X } from 'lucide-react';


import {
  getCampaigns,
  createCampaign,
  getRecommendations,
  submitCampaign
} from '../services/api';
export default function CampaignPlanner() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    name: '',
    objective: 'Admissions',
    audience: '',
    budget: '',
    start_date: '',
    end_date: '',
    description: '',
    program: '',
    event_date: '',
    event_time: '',
    registration_goal: '',
  });
const [recommendation, setRecommendation] = useState(null);
const [recommendationLoading, setRecommendationLoading] = useState(false);

const [selectedChannels, setSelectedChannels] = useState([]);
const [channelBudgets, setChannelBudgets] = useState({});


async function handleRecommendations(id) {
  setRecommendationLoading(true);
  setRecommendation(null);
  setError('');

  try {
    const data = await getRecommendations(id);

    setRecommendation(data);

    setSelectedChannels(
      data.recommended_channels.map(channel => channel.name)
    );

    setChannelBudgets(
      Object.fromEntries(
        data.recommended_channels.map(channel => [
          channel.name,
          Number(channel.estimated_budget)
        ])
      )
    );

  } catch (err) {
    setError(
      err.response?.data?.detail ||
      'Unable to generate recommendations.'
    );
  } finally {
    setRecommendationLoading(false);
  }
}

async function handleSubmitApproval(id) {
  setError('');

  try {
    await submitCampaign(id);
    await loadCampaigns();
    alert('Campaign submitted for approval!');
  } catch (err) {
    setError(
      err.response?.data?.detail || 'Submission failed.'
    );
  }
}
  async function loadCampaigns() {
    try {
      setCampaigns(await getCampaigns());
    } catch {
      setError('Unable to load campaigns. Please sign in again.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCampaigns();
  }, []);

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    try {
      await createCampaign({
        ...form,
        budget: Number(form.budget),
      });
      setShowForm(false);
      setForm({
        name: '',
        objective: 'Admissions',
        audience: '',
        budget: '',
        start_date: '',
        end_date: '',
        description: '',
      });
      await loadCampaigns();
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not create campaign.');
    }
  }

  const filtered = campaigns.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

const selectedBudget = Object.entries(channelBudgets)
  .filter(([name]) => selectedChannels.includes(name))
  .reduce((sum, [, budget]) => sum + Number(budget || 0), 0);

const remainingBudget = Math.max(
  0,
  Number(recommendation?.total_budget || 0) - selectedBudget
);

const estimatedRegistrations = recommendation
  ? recommendation.recommended_channels
      .filter(channel => selectedChannels.includes(channel.name))
      .reduce((sum, channel) => {
        const cost = channel.cost_per_registration || 1;
        return sum + Math.floor(
          Number(channelBudgets[channel.name] || 0) / cost
        );
      }, 0)
  : 0;

 
  return (
    <div className="campaign-page">
      <div className="campaign-heading">
        <div>
          <div className="eyebrow">MARKETING WORKSPACE / PLANNING</div>
          <h1>Campaign planner</h1>
          <p>Plan, organize and track your university marketing campaigns.</p>
        </div>
        <button className="primary-button" onClick={() => setShowForm(true)}>
          <Plus size={17} /> Create campaign
        </button>
      </div>

      <div className="campaign-stats">
        <div className="stat-card">
          <span>Total campaigns</span>
          <strong>{campaigns.length}</strong>
        </div>
        <div className="stat-card">
          <span>Draft campaigns</span>
          <strong>{campaigns.filter(c => c.status === 'Draft').length}</strong>
        </div>
        <div className="stat-card">
          <span>Total planned budget</span>
          <strong>₹{campaigns.reduce((sum, c) => sum + Number(c.budget), 0).toLocaleString('en-IN')}</strong>
        </div>
      </div>

      <div className="campaign-list-card">
        <div className="list-heading">
          <div>
            <h2>All campaigns</h2>
            <p>Manage your campaign pipeline.</p>
          </div>
          <div className="search-box">
            <Search size={16} />
            <input
              placeholder="Search campaigns..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {error && <div className="campaign-error">{error}</div>}

        {loading ? (
          <p className="empty-state">Loading campaigns...</p>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <Target size={32} />
            <h3>No campaigns found</h3>
            <p>Create your first campaign to get started.</p>
            <button className="primary-button" onClick={() => setShowForm(true)}>
              <Plus size={16} /> Create campaign
            </button>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="campaign-table">
              <thead>
                <tr>
                  <th>Campaign</th>
                  <th>Objective</th>
                  <th>Audience</th>
                  <th>Budget</th>
                  <th>Timeline</th>
                  <th>Status</th>
                  <th>Recommendations</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.id}>
                    <td><strong>{c.name}</strong></td>
                    <td>{c.objective}</td>
                    <td>{c.audience}</td>
                    <td>₹{Number(c.budget).toLocaleString('en-IN')}</td>
                    <td>{c.start_date} – {c.end_date}</td>
                    <td><span className="status-badge">{c.status}</span></td>
                    <td>
                        {c.status === 'Draft' ? (
                            <button
                            className="recommend-button"
                            onClick={() => handleSubmitApproval(c.id)}
                            >
                                Submit
                            </button>
                            ) : (
                            <span>{c.status}</span>
                        )}
                    </td>
                    <td>
                        <button
                        className="recommend-button"
                        onClick={() => handleRecommendations(c.id)}
                        disabled={recommendationLoading}
                        >
                            Generate
                        </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {recommendationLoading && (
        <div className="recommendation-panel">
    Generating campaign recommendations...
        </div>
    )}

    {recommendation && (
        <div className="recommendation-panel">
        <div className="recommendation-heading">
            <div>
                <span className="eyebrow">EDMO 360 INTELLIGENCE</span>
                <h2>Campaign recommendations</h2>
                <p>{recommendation.campaign_name}</p>
            </div>
            <button
              className="secondary-button"
              onClick={() => setRecommendation(null)}
            >
                Close
            </button>
        </div>
        <h3>Recommended marketing channels</h3>
        <div className="campaign-stats">
            <div className="stat-card">
                <span>Selected budget</span>
                <strong>₹{selectedBudget.toLocaleString('en-IN')}</strong>
            </div>
            <div className="stat-card">
                <span>Remaining budget</span>
                <strong>₹{remainingBudget.toLocaleString('en-IN')}</strong>
            </div>

            <div className="stat-card">
                <span>Estimated registrations</span>
                <strong>{estimatedRegistrations}</strong>
            </div>
            <div className="stat-card">
                <span>Registration goal</span>
                <strong>{recommendation.registration_goal}</strong>
            </div>
        </div>

        {recommendation.recommended_channels.map(channel => {
            const selected = selectedChannels.includes(channel.name);
            const budget = Number(channelBudgets[channel.name] || 0);
            const maxBudget = Math.max(
                0,
                Number(recommendation.total_budget) -
                (selectedBudget - (selected ? budget : 0))
            );
            const registrations = Math.floor(
                budget / channel.cost_per_registration
            );
            return (
            <div className="channel-row" key={channel.name}>
                <div style={{ flex: 1 }}>
                    <label>
                        <input
                        type="checkbox"
                        checked={selected}
                        onChange={e => {
                            setSelectedChannels(old =>
                                e.target.checked
                                ? [...old, channel.name]
                                : old.filter(name => name !== channel.name)
                            );
                        }}
                        />
                        <strong>{channel.name}</strong>
                    </label>
                    <p>{channel.audience}</p>
                    <p>{channel.reason}</p>
                    <label>Channel budget (₹)</label>
                    
                    <input
                    type="number"
                    min="0"
                    max={maxBudget}
                    value={channelBudgets[channel.name] ?? 0}
                    onChange={e =>
                    setChannelBudgets(old => ({
                        ...old,
                        [channel.name]: Math.min(
                            maxBudget,
                            Math.max(0, Number(e.target.value))
                        )
                    }))
                    }
                    />


                    <p>Estimated registrations: {registrations}</p>
                    <small>Cost per registration: ₹{channel.cost_per_registration}</small>
                </div>
            </div>
            );
        })}

        <h3>Registration goal progress</h3>

        <p>
         {estimatedRegistrations} / {recommendation.registration_goal} registrations
        </p>
        <div style={{
            background: '#e5e7eb',
            height: '10px',
            borderRadius: '10px',
            overflow: 'hidden'
        }}>
        <div style={{
            background: '#16a34a',
            height: '10px',
            width: `${
                recommendation.registration_goal > 0
                ? Math.min(
                    100,
                    estimatedRegistrations /
                    recommendation.registration_goal * 100
                )
                : 0
            }%`
        }} />
        </div>


        <h3>Content ideas</h3>
        <ul>
            {recommendation.content_ideas.map((idea, index) => (
                <li key={index}>{idea}</li>
            ))}
        </ul>

        <h3>Audience strategy</h3>
        <p>{recommendation.audience_tip}</p>

        <p className="recommendation-note">{recommendation.note}</p>
    </div>
    )}

      {showForm && (
        <div className="modal-backdrop">
          <div className="campaign-modal">
            <div className="modal-heading">
              <div>
                <h2>Create campaign</h2>
                <p>Enter the details for your new campaign.</p>
              </div>
              <button className="close-button" onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Campaign name</label>
              <input name="name" value={form.name} onChange={updateField} required placeholder="e.g. Spring Admissions 2027" />

              <div className="form-grid">
                <div>
                  <label>Objective</label>
                  <select name="objective" value={form.objective} onChange={updateField}>
                    <option>Admissions</option>
                    <option>Brand Awareness</option>
                    <option>Event Promotion</option>
                    <option>Student Engagement</option>
                  </select>
                </div>
                <div>
                  <label>Target audience</label>
                  <input name="audience" value={form.audience} onChange={updateField} required placeholder="e.g. Class 12 students" />
                </div>
                
                <div>
                    <label>Budget (₹)</label>
                    <input
                    type="number"
                    min="0"
                    name="budget"
                    value={form.budget}
                    onChange={updateField}
                    required
                    />
                </div>

                <div>
                  <label>Start date</label>
                  <input type="date" name="start_date" value={form.start_date} onChange={updateField} required />
                </div>
                <div>
                  <label>End date</label>
                  <input type="date" name="end_date" value={form.end_date} onChange={updateField} required />
                </div>
              </div>
              
              <div className="form-grid">
                <div>
                    <label>Program</label>
                    <input
                    name="program"
                    value={form.program}
                    onChange={updateField}
                    placeholder="e.g. Online MBA"
                    required
                    />
                </div>
                <div>
                    <label>Event date</label>
                    <input
                    type="date"
                    name="event_date"
                    value={form.event_date}
                    onChange={updateField}
                    required
                    />
                </div>

                <div>
                    <label>Event time</label>
                    <input
                    type="time"
                    name="event_time"
                    value={form.event_time}
                    onChange={updateField}
                    required
                    />
                </div>

                <div>
                    <label>Registration goal</label>
                    <input
                    type="number"
                    min="1"
                    name="registration_goal"
                    value={form.registration_goal}
                    onChange={updateField}
                    placeholder="e.g. 200"
                    required
                    />
                </div>
            </div>

              <label>Description</label>
              <textarea name="description" value={form.description} onChange={updateField} rows="3" placeholder="Describe the campaign..." />

              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="primary-button">Save campaign</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}