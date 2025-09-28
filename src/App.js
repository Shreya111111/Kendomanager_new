import React, { useState } from 'react';
import { TabStrip, TabStripTab } from '@progress/kendo-react-layout';
import { Switch } from '@progress/kendo-react-inputs';
import { Notification, NotificationGroup } from '@progress/kendo-react-notification';
import TaskManagement from './components/TaskManagement';
import CalendarScheduling from './components/CalendarScheduling';
import Analytics from './components/Analytics';
import TeamCollaboration from './components/TeamCollaboration';
import FileManagement from './components/FileManagement';
import './App.css';

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [selected, setSelected] = useState(0);

  const addNotification = (message, type = 'info') => {
    const notification = {
      id: Date.now(),
      message,
      type,
      closable: true
    };
    setNotifications(prev => [...prev, notification]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== notification.id));
    }, 5000);
  };

  return (
    <div className={`app ${darkMode ? 'dark-theme' : ''}`}>
      <header className="app-header">
        <h1>📈 KendoManage</h1>
        <div className="theme-toggle">
          <label>
            {darkMode ? '🌙' : '☀️'} {darkMode ? 'Dark' : 'Light'} Mode
            <Switch value={darkMode} onChange={(e) => setDarkMode(e.value)} />
          </label>
        </div>
      </header>

      <main className="app-main fade-in-up">
        <TabStrip selected={selected} onSelect={(e) => setSelected(e.selected)}>
          <TabStripTab title="📋 Tasks & Projects">
            <TaskManagement onNotify={addNotification} />
          </TabStripTab>
          <TabStripTab title="📅 Calendar & Scheduling">
            <CalendarScheduling onNotify={addNotification} />
          </TabStripTab>
          <TabStripTab title="📈 Analytics & Reports">
            <Analytics />
          </TabStripTab>
          <TabStripTab title="👥 Team Collaboration">
            <TeamCollaboration onNotify={addNotification} />
          </TabStripTab>
          <TabStripTab title="📁 File Management">
            <FileManagement onNotify={addNotification} />
          </TabStripTab>
        </TabStrip>
      </main>

      <NotificationGroup
        style={{ right: 20, top: 80 }}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {notifications.map(notification => (
          <Notification
            key={notification.id}
            type={{ style: notification.type, icon: true }}
            closable={notification.closable}
            onClose={() => setNotifications(prev => prev.filter(n => n.id !== notification.id))}
          >
            <span>{notification.message}</span>
          </Notification>
        ))}
      </NotificationGroup>
    </div>
  );
}

export default App;