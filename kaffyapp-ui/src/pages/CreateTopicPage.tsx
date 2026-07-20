import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useNotification } from '../components/Notification';

export default function CreateTopicPage() {
  const [name, setName] = useState('');
  const [partitions, setPartitions] = useState(1);
  const [replication, setReplication] = useState(1);
  const { showNotification } = useNotification();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createTopic({ topicName: name, noOfPartitions: partitions, replicas: replication });
      showNotification('Topic created successfully!', 'success');
      navigate('/');
    } catch {
      showNotification('Failed to create topic', 'error');
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        Create New Topic
        <Link to="/" className="btn btn-primary" style={{ float: 'right', textDecoration: 'none' }}>
          Back to Dashboard
        </Link>
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Topic Name</label>
            <input
              type="text"
              className="form-control"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Partitions</label>
            <input
              type="number"
              className="form-control"
              value={partitions}
              onChange={e => setPartitions(Number(e.target.value))}
              min={1}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Replication Factor</label>
            <input
              type="number"
              className="form-control"
              value={replication}
              onChange={e => setReplication(Number(e.target.value))}
              min={1}
              required
            />
          </div>
          <button type="submit" className="btn btn-success">Create Topic</button>
          <Link to="/" className="btn" style={{ marginLeft: '1rem', textDecoration: 'none' }}>Cancel</Link>
        </form>
      </div>
    </div>
  );
}
