import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Loading from '../components/Loading';
import type { BrokerInfo } from '../types';

export default function BrokersPage() {
  const [brokers, setBrokers] = useState<BrokerInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getBrokers()
      .then(setBrokers)
      .catch(() => setError('Failed to load brokers'))
      .finally(() => setLoading(false));
  }, []);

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
        Brokers ({brokers.length})
        <Link to="/" className="btn btn-primary" style={{ float: 'right', textDecoration: 'none' }}>
          Back to Dashboard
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
                <th>Rack</th>
                <th>Controller</th>
                <th>Partitions</th>
                <th>Partition %</th>
              </tr>
            </thead>
            <tbody>
              {brokers.map(broker => (
                <tr key={broker.brokerId}>
                  <td>{broker.brokerId}</td>
                  <td>{broker.hostname}</td>
                  <td>{broker.port}</td>
                  <td>{broker.rack || 'N/A'}</td>
                  <td>{broker.isController ? <span className="badge badge-success">Yes</span> : 'No'}</td>
                  <td>{broker.partitionCount}</td>
                  <td>{broker.partitionPercentage.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
