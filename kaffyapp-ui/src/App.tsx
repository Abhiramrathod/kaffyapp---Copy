import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useState } from 'react';
import IntroVideo from './components/IntroVideo';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import TopicDetailsPage from './pages/TopicDetailsPage';
import PartitionMessagesPage from './pages/PartitionMessagesPage';
import MessageDetailsPage from './pages/MessageDetailsPage';
import CreateTopicPage from './pages/CreateTopicPage';
import BrokersPage from './pages/BrokersPage';
import ProducerPage from './pages/ProducerPage';

function App() {
  const [showIntro, setShowIntro] = useState(true);

  return (
    <BrowserRouter>
      {showIntro && <IntroVideo onSkip={() => setShowIntro(false)} />}
      <Header />
      <div className="container">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/topic/:topicName" element={<TopicDetailsPage />} />
          <Route path="/messages/:topicName/:partition" element={<PartitionMessagesPage />} />
          <Route path="/message/:topicName/:partition/:offset" element={<MessageDetailsPage />} />
          <Route path="/create-topic" element={<CreateTopicPage />} />
          <Route path="/brokers" element={<BrokersPage />} />
          <Route path="/producer" element={<ProducerPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
