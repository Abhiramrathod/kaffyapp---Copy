import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useNotification } from '../components/Notification';
import CreateTopicModal from '../components/CreateTopicModal';
import Loading from '../components/Loading';
import type { ClusterInfo, TopicInfo, BrokerInfo } from '../types';

export default function Dashboard() {
  const [clusterInfo, setClusterInfo] = useState<ClusterInfo | null>(null);
  const [topics, setTopics] = useState<TopicInfo[]>([]);
  const [brokers, setBrokers] = useState<BrokerInfo[]>([]);
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { showNotification } = useNotification();

  const loadData = useCallback(async () => {
    try {
      const [ci, t, b] = await Promise.all([
        api.getClusterInfo(),
        api.getTopics(),
        api.getBrokers(),
      ]);
      setClusterInfo(ci);
      setTopics(t);
      setBrokers(b);
      setLoading(false);
    } catch {
      setError('Failed to load dashboard data');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, [loadData]);

  const handleDeleteTopic = async (topicName: string) => {
    if (window.confirm(`Are you sure you want to delete topic "${topicName}"?`)) {
      try {
        await api.deleteTopic(topicName);
        showNotification('Topic deleted successfully!', 'success');
        loadData();
      } catch {
        showNotification('Failed to delete topic', 'error');
      }
    }
  };

  const getHealthClass = (topic: TopicInfo): string => {
    if (topic.underReplicatedPartitions > 0) return 'health-error';
    if (topic.preferredPercentage < 100) return 'health-warning';
    return 'health-good';
  };

  const filteredTopics = topics.filter(t =>
    t.topicName.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <Loading />;

  if (error) {
    return (
      <div className="card">
        <div className="card-body">
          <div style={{ textAlign: 'center', color: '#e74c3c', padding: '2rem' }}>
            <h3>Error</h3>
            <p>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-entrance">
      {clusterInfo && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{clusterInfo.totalTopics}</div>
            <div className="stat-label">Total Topics</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{clusterInfo.totalPartitions}</div>
            <div className="stat-label">Total Partitions</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{brokers.length}</div>
            <div className="stat-label">Brokers</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{clusterInfo.preferredLeaderPercentage.toFixed(1)}%</div>
            <div className="stat-label">Preferred Leader %</div>
          </div>
        </div>
      )}

      {clusterInfo && (
        <div className="card">
          <div className="card-header">Cluster Information</div>
          <div className="card-body">
            <table>
              <tbody>
                <tr><td><strong>Cluster ID:</strong></td><td>{clusterInfo.clusterId}</td></tr>
                <tr><td><strong>Bootstrap Servers:</strong></td><td>{clusterInfo.bootstrapServers}</td></tr>
                <tr>
                  <td><strong>Controller:</strong></td>
                  <td>Broker {clusterInfo.controller.id} ({clusterInfo.controller.host}:{clusterInfo.controller.port})</td>
                </tr>
                <tr>
                  <td><strong>Under Replicated Partitions:</strong></td>
                  <td>{clusterInfo.underReplicatedPartitions}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          Controller Broker
          <Link to="/brokers" className="btn btn-primary" style={{ float: 'right', textDecoration: 'none' }}>
            View All Brokers
          </Link>
        </div>
        <div className="card-body">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Broker ID</th>
                  <th>Host</th>
                  <th>Port</th>
                  <th>Partitions</th>
                  <th>Partition %</th>
                </tr>
              </thead>
              <tbody>
                {brokers.filter(b => b.isController).map(broker => (
                  <tr key={broker.brokerId}>
                    <td>{broker.brokerId}</td>
                    <td>{broker.hostname}</td>
                    <td>{broker.port}</td>
                    <td>{broker.partitionCount}</td>
                    <td>{broker.partitionPercentage.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">Topics</div>
        <div className="card-body">
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.5rem' }}>
            <input
              type="text"
              className="search-input"
              placeholder="Search topics..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ flex: 1 }}
            />
            <button className="btn btn-success" onClick={() => setShowCreateModal(true)}>
              Create Topic
            </button>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Topic Name</th>
                  <th>Partitions</th>
                  <th>Preferred %</th>
                  <th>Under Replicated</th>
                  <th>Custom Config</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTopics.slice(0, 10).map(topic => (
                  <tr key={topic.topicName} style={{ cursor: 'pointer' }}>
                    <td>
                      <Link to={`/topic/${topic.topicName}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                        <span className={`health-indicator ${getHealthClass(topic)}`}></span>
                        <strong>{topic.topicName}</strong>
                      </Link>
                    </td>
                    <td>{topic.partitionCount}</td>
                    <td>{topic.preferredPercentage.toFixed(1)}%</td>
                    <td>{topic.underReplicatedPartitions}</td>
                    <td>{topic.hasCustomConfig ? <span className="badge badge-info">Yes</span> : 'No'}</td>
                    <td>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={(e) => { e.stopPropagation(); handleDeleteTopic(topic.topicName); }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showCreateModal && (
        <CreateTopicModal
          onClose={() => setShowCreateModal(false)}
          onCreated={loadData}
        />
      )}
    </div>
  );
}
