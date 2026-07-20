import { useState } from 'react';
import { api } from '../api/client';
import { useNotification } from './Notification';

interface Props {
  onClose: () => void;
  onCreated: () => void;
}

export default function CreateTopicModal({ onClose, onCreated }: Props) {
  const [name, setName] = useState('');
  const [partitions, setPartitions] = useState(1);
  const [replication, setReplication] = useState(1);
  const { showNotification } = useNotification();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createTopic({ topicName: name, noOfPartitions: partitions, replicas: replication });
      showNotification('Topic created successfully!', 'success');
      onCreated();
      onClose();
    } catch {
      showNotification('Failed to create topic', 'error');
    }
  };

  return (
    <div className="modal" style={{ display: 'block' }}>
      <div className="modal-content">
        <div className="modal-header">
          <h3>Create Topic</h3>
          <span className="close" onClick={onClose}>&times;</span>
        </div>
        <div className="modal-body">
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
          </form>
        </div>
        <div className="modal-footer">
          <button className="btn btn-success" onClick={handleSubmit}>Create</button>
          <button className="btn" onClick={onClose} style={{ marginLeft: '1rem' }}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
