import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api/client';
import Loading from '../components/Loading';
import type { PartitionMessage } from '../types';

function truncateText(text: string | null, maxLength: number): string {
  if (!text) return 'null';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

export default function PartitionMessagesPage() {
  const { topicName, partition } = useParams<{ topicName: string; partition: string }>();
  const partitionNum = parseInt(partition || '0', 10);
  const [messages, setMessages] = useState<PartitionMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!topicName) return;
    setLoading(true);
    api.getPartitionMessages(topicName, partitionNum)
      .then(setMessages)
      .catch(() => setError(`Failed to load messages for ${topicName} partition ${partitionNum}`))
      .finally(() => setLoading(false));
  }, [topicName, partitionNum]);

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
    <div className="card">
      <div className="card-header">
        Messages - {topicName} (Partition {partitionNum})
        <Link to={`/topic/${topicName}`} className="btn btn-primary" style={{ float: 'right', textDecoration: 'none' }}>
          Back to Topic
        </Link>
      </div>
      <div className="card-body">
        <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
          <div className="stat-card">
            <div className="stat-value">{messages.length}</div>
            <div className="stat-label">Total Messages</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{partitionNum}</div>
            <div className="stat-label">Partition</div>
          </div>
        </div>

        <div className="message-list">
          {messages.length > 0 ? messages.map(msg => (
            <Link
              key={msg.offset}
              to={`/message/${topicName}/${partitionNum}/${msg.offset}`}
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <div className="message-item">
                <div className="message-header">
                  <span className="message-offset">Offset: {msg.offset}</span>
                  <span className="message-timestamp">{new Date(msg.timestamp).toLocaleString()}</span>
                </div>
                <div className="message-key">
                  <strong>Key:</strong> {msg.key || 'null'}
                </div>
                <div className="message-preview">
                  <strong>Value:</strong> {truncateText(msg.value, 200)}
                </div>
                <div className="message-click-hint">
                  <small>Click to view full message details</small>
                </div>
              </div>
            </Link>
          )) : (
            <div className="empty-state">
              <h3>No Messages Found</h3>
              <p>This partition contains no messages.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
