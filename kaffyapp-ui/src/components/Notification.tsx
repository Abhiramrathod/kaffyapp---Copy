import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface NotificationContextType {
  showNotification: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const NotificationContext = createContext<NotificationContextType>({
  showNotification: () => {},
});

export function useNotification() {
  return useContext(NotificationContext);
}

interface NotificationItem {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

let nextId = 0;

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const showNotification = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = nextId++;
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  }, []);

  return (
    <NotificationContext.Provider value={{ showNotification }}>
      {children}
      {notifications.map(n => (
        <div
          key={n.id}
          className={`notification notification-${n.type}`}
          style={{
            position: 'fixed',
            top: 20,
            right: 20,
            padding: '1rem 1.5rem',
            borderRadius: 4,
            color: 'white',
            zIndex: 1001,
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            maxWidth: 400,
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            background: n.type === 'success' ? '#27ae60' : n.type === 'error' ? '#e74c3c' : '#3498db',
          }}
        >
          <span>{n.message}</span>
          <button
            onClick={() => setNotifications(prev => prev.filter(item => item.id !== n.id))}
            style={{
              background: 'none',
              border: 'none',
              color: 'white',
              fontSize: '1.2rem',
              cursor: 'pointer',
            }}
          >
            &times;
          </button>
        </div>
      ))}
    </NotificationContext.Provider>
  );
}

export default NotificationContext;
