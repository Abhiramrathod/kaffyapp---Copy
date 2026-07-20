import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api/client';
import Loading from '../components/Loading';
import type { TopicDetails } from '../types';

export default function TopicDetailsPage() {
  const { topicName } = useParams<{ topicName: string }>();
  const [details, setDetails] = useState<TopicDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!topicName) return;
    setLoading(true);
    api.getTopicDetails(topicName)
      .then(setDetails)
      .catch(() => setError(`Failed to load topic details for ${topicName}`))
      .finally(() => setLoading(false));
  }, [topicName]);

  if (loading) return <Loading />;

  if (error || !details) {
    return (
      <div className="card">
        <div className="card-body">
          <div style={{ textAlign: 'center', color: '#e74c3c', padding: '2rem' }}>
            <h3>Error</h3>
            <p>{error || 'Topic not found'}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        Topic: {details.topicName}
        <Link to="/" className="btn btn-primary" style={{ float: 'right', textDecoration: 'none' }}>
          Back to Dashboard
        </Link>
      </div>
      <div className="card-body">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{details.partitionCount}</div>
            <div className="stat-label">Partitions</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{details.replicationFactor}</div>
            <div className="stat-label">Replication Factor</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{details.consumerGroups ? details.consumerGroups.length : 0}</div>
            <div className="stat-label">Consumer Groups</div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">Partitions</div>
          <div className="card-body">
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Partition</th>
                    <th>Leader</th>
                    <th>Replicas</th>
                    <th>ISR</th>
                    <th>Earliest Offset</th>
                    <th>Latest Offset</th>
                    <th>Messages</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {details.partitions.map(partition => (
                    <tr key={partition.partitionId}>
                      <td><strong>{partition.partitionId}</strong></td>
                      <td>Broker {partition.leaderId}</td>
                      <td>{partition.replicas ? partition.replicas.join(', ') : 'N/A'}</td>
                      <td>{partition.inSyncReplicas ? partition.inSyncReplicas.join(', ') : 'N/A'}</td>
                      <td>{partition.earliestOffset}</td>
                      <td>{partition.latestOffset}</td>
                      <td>{partition.messageCount}</td>
                      <td>
                        <Link
                          to={`/messages/${details.topicName}/${partition.partitionId}`}
                          className="btn btn-primary btn-sm"
                          style={{ textDecoration: 'none' }}
                        >
                          View Messages
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">Configuration</div>
          <div className="card-body">
            <table>
              <tbody>
                {Object.entries(details.configurations || {}).map(([key, value]) => (
                  <tr key={key}>
                    <td><strong>{key}:</strong></td>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
