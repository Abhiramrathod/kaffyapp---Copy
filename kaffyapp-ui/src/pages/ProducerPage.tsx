import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useNotification } from '../components/Notification';
import Loading from '../components/Loading';
import type { TopicInfo } from '../types';

export default function ProducerPage() {
  const [topics, setTopics] = useState<TopicInfo[]>([]);
  const [selectedTopic, setSelectedTopic] = useState('');
  const [key, setKey] = useState('');
  const [value, setValue] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const { showNotification } = useNotification();

  useEffect(() => {
    api.getTopics()
      .then(setTopics)
      .catch(() => showNotification('Failed to load topics', 'error'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await api.publishMessage({
        topicName: selectedTopic,
        key: key || null,
        value,
      });
      showNotification('Message sent successfully!', 'success');
      setKey('');
      setValue('');
    } catch {
      showNotification('Failed to send message', 'error');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="card">
      <div className="card-header">
        Message Producer
        <Link to="/" className="btn btn-primary" style={{ float: 'right', textDecoration: 'none' }}>
          Back to Dashboard
        </Link>
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Topic Name</label>
            <select
              className="form-control"
              value={selectedTopic}
              onChange={e => setSelectedTopic(e.target.value)}
              required
            >
              <option value="">Select a topic...</option>
              {topics.map(topic => (
                <option key={topic.topicName} value={topic.topicName}>
                  {topic.topicName}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Key (Optional)</label>
            <input
              type="text"
              className="form-control"
              value={key}
              onChange={e => setKey(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Message Value</label>
            <textarea
              className="form-control"
              rows={5}
              value={value}
              onChange={e => setValue(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-success" disabled={sending}>
            {sending ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}
