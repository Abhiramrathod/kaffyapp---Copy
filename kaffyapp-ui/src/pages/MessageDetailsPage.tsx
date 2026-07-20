import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api/client';
import Loading from '../components/Loading';
import type { PartitionMessage } from '../types';

function formatJsonValue(value: string | null): string {
  if (!value) return 'null';
  try {
    const parsed = JSON.parse(value);
    return JSON.stringify(parsed, null, 2);
  } catch {
    return value;
  }
}

export default function MessageDetailsPage() {
  const { topicName, partition, offset } = useParams<{
    topicName: string;
    partition: string;
    offset: string;
  }>();
  const partitionNum = parseInt(partition || '0', 10);
  const offsetNum = parseInt(offset || '0', 10);

  const [message, setMessage] = useState<PartitionMessage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [headersExpanded, setHeadersExpanded] = useState(false);
  const [valueExpanded, setValueExpanded] = useState(false);

  useEffect(() => {
    if (!topicName) return;
    setLoading(true);
    api.getMessageDetails(topicName, partitionNum, offsetNum)
      .then(setMessage)
      .catch(() => setError('Failed to load message details'))
      .finally(() => setLoading(false));
  }, [topicName, partitionNum, offsetNum]);

  if (loading) return <Loading />;

  if (error || !message) {
    return (
      <div className="card">
        <div className="card-body">
          <div style={{ textAlign: 'center', color: '#e74c3c', padding: '2rem' }}>
            <h3>Error</h3>
            <p>{error || 'Message not found'}</p>
          </div>
        </div>
      </div>
    );
  }

  const hasHeaders = message.headers && Object.keys(message.headers).length > 0;

  return (
    <div className="card">
      <div className="card-header">
        Message Details - {message.topic} (Partition {message.partition}, Offset {message.offset})
        <Link to={`/topic/${message.topic}`} className="btn btn-primary" style={{ float: 'right', textDecoration: 'none' }}>
          Back to Topic
        </Link>
      </div>
      <div className="card-body">
        <div className="message-details">
          <div className="detail-section">
            <h4>Message Information</h4>
            <table className="detail-table">
              <tbody>
                <tr><td><strong>Topic:</strong></td><td>{message.topic}</td></tr>
                <tr><td><strong>Partition:</strong></td><td>{message.partition}</td></tr>
                <tr><td><strong>Offset:</strong></td><td>{message.offset}</td></tr>
                <tr><td><strong>Key:</strong></td><td>{message.key || 'null'}</td></tr>
                <tr><td><strong>Timestamp:</strong></td><td>{new Date(message.timestamp).toLocaleString()}</td></tr>
              </tbody>
            </table>
          </div>

          {hasHeaders && (
            <div className="detail-section">
              <h4>Headers</h4>
              <div className="json-viewer">
                <button className="expand-btn" onClick={() => setHeadersExpanded(!headersExpanded)}>
                  {headersExpanded ? 'Collapse JSON' : 'Expand JSON'}
                </button>
                <pre className={`json-content ${headersExpanded ? '' : 'collapsed'}`}>
                  {JSON.stringify(message.headers, null, 2)}
                </pre>
              </div>
            </div>
          )}

          <div className="detail-section">
            <h4>Message Value</h4>
            <div className="json-viewer">
              <button className="expand-btn" onClick={() => setValueExpanded(!valueExpanded)}>
                {valueExpanded ? 'Collapse JSON' : 'Expand JSON'}
              </button>
              <pre className={`json-content ${valueExpanded ? '' : 'collapsed'}`}>
                {formatJsonValue(message.value)}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
