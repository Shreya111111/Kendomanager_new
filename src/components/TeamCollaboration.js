import React, { useState } from 'react';
import { Grid, GridColumn } from '@progress/kendo-react-grid';
import { Button } from '@progress/kendo-react-buttons';
import { TextArea } from '@progress/kendo-react-inputs';
import { AutoComplete, MultiSelect } from '@progress/kendo-react-dropdowns';
import { Avatar, Card, CardBody } from '@progress/kendo-react-layout';
import { Badge } from '@progress/kendo-react-indicators';

const TeamCollaboration = ({ onNotify }) => {
  const [messages, setMessages] = useState([
    { id: 1, user: 'John Doe', message: 'Project kickoff meeting scheduled for tomorrow', timestamp: new Date(), taskId: 1, mentions: [] },
    { id: 2, user: 'Jane Smith', message: 'Updated the design mockups @Mike Johnson please review', timestamp: new Date(), taskId: 2, mentions: ['Mike Johnson'] }
  ]);
  const [newMessage, setNewMessage] = useState('');
  const [selectedTask, setSelectedTask] = useState(null);
  const [notifications, setNotifications] = useState([
    { id: 1, message: 'You were mentioned in a comment', read: false, timestamp: new Date() },
    { id: 2, message: 'Task "Setup Project" was updated', read: true, timestamp: new Date() }
  ]);
  
  const [teamMembers] = useState([
    { id: 1, name: 'John Doe', role: 'Project Manager', status: 'Online', lastActive: new Date() },
    { id: 2, name: 'Jane Smith', role: 'Designer', status: 'Away', lastActive: new Date(Date.now() - 30 * 60 * 1000) },
    { id: 3, name: 'Mike Johnson', role: 'Developer', status: 'Busy', lastActive: new Date() }
  ]);
  
  const tasks = [
    { id: 1, title: 'Setup Project' },
    { id: 2, title: 'Design UI' },
    { id: 3, title: 'Backend API' }
  ];

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      const mentions = extractMentions(newMessage);
      const message = {
        id: Date.now(),
        user: 'You',
        message: newMessage,
        timestamp: new Date(),
        taskId: selectedTask,
        mentions
      };
      setMessages(prev => [...prev, message]);
      setNewMessage('');
      
      // Create notifications for mentions
      mentions.forEach(mention => {
        const notification = {
          id: Date.now() + Math.random(),
          message: `You were mentioned in a comment by You`,
          read: false,
          timestamp: new Date()
        };
        setNotifications(prev => [...prev, notification]);
      });
      
      onNotify('Message sent', 'success');
    }
  };
  
  const extractMentions = (text) => {
    const mentionRegex = /@([\w\s]+)/g;
    const mentions = [];
    let match;
    while ((match = mentionRegex.exec(text)) !== null) {
      mentions.push(match[1]);
    }
    return mentions;
  };
  
  const markNotificationRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };
  
  const getStatusIcon = (status) => {
    switch (status) {
      case 'Online': return '🟢';
      case 'Away': return '🟡';
      case 'Busy': return '🔴';
      case 'Offline': return '⚫';
      default: return '⚫';
    }
  };

  return (
    <div className="team-collaboration fade-in-up">
      {/* Notifications Panel */}
      <div className="notifications-section" style={{ marginBottom: '20px' }}>
        <h3>🔔 Notifications ({notifications.filter(n => !n.read).length} unread)</h3>
        <div style={{ maxHeight: '150px', overflowY: 'auto', border: '1px solid #ddd', borderRadius: '5px', padding: '10px' }}>
          {notifications.map(notification => (
            <div key={notification.id} style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              padding: '8px',
              backgroundColor: notification.read ? '#f8f9fa' : '#fff3cd',
              marginBottom: '5px',
              borderRadius: '3px'
            }}>
              <span style={{ fontSize: '14px' }}>{notification.message}</span>
              {!notification.read && (
                <Button size="small" onClick={() => markNotificationRead(notification.id)}>Mark Read</Button>
              )}
            </div>
          ))}
        </div>
      </div>
      
      <div className="team-section">
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={{ margin: 0, marginRight: '1rem' }}>👥 Team Members</h3>
          <Badge>{teamMembers.filter(m => m.status === 'Online').length} Online</Badge>
        </div>
        <Grid data={teamMembers} style={{ height: '200px', borderRadius: '12px', overflow: 'hidden' }}>
          <GridColumn title="Member" cell={(props) => (
            <td style={{ padding: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Avatar 
                  type="text" 
                  size="medium"
                  style={{ 
                    background: 'linear-gradient(45deg, #667eea, #764ba2)',
                    color: 'white',
                    fontWeight: 'bold'
                  }}
                  title={`${props.dataItem.role} - Last active: ${props.dataItem.lastActive.toLocaleString()}`}
                >
                  {props.dataItem.name.charAt(0)}
                </Avatar>
                <div style={{ marginLeft: '12px' }}>
                  <div style={{ fontWeight: '600', fontSize: '1rem' }}>{props.dataItem.name}</div>
                  <div style={{ fontSize: '0.875rem', color: '#6c757d' }}>{props.dataItem.role}</div>
                  <div style={{ fontSize: '0.75rem', color: '#999' }}>Last active: {props.dataItem.lastActive.toLocaleTimeString()}</div>
                </div>
              </div>
            </td>
          )} />
          <GridColumn field="status" title="Status" cell={(props) => (
            <td style={{ padding: '1rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                {getStatusIcon(props.dataItem.status)}
                {props.dataItem.status}
              </span>
            </td>
          )} />
        </Grid>
      </div>

      {/* Task Comments Section */}
      <div className="comments-section">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0 }}>💬 Task Comments</h3>
          <MultiSelect
            data={tasks}
            textField="title"
            dataItemKey="id"
            value={selectedTask ? [selectedTask] : []}
            onChange={(e) => setSelectedTask(e.value[0] || null)}
            placeholder="Select task to comment on"
            style={{ width: '200px' }}
          />
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          {/* Comments Display */}
          <Card>
            <CardBody>
              <h4>Comments {selectedTask && `for ${tasks.find(t => t.id === selectedTask)?.title}`}</h4>
              <div style={{ height: '250px', overflowY: 'auto', border: '1px solid #eee', padding: '10px', borderRadius: '5px' }}>
                {messages.filter(msg => !selectedTask || msg.taskId === selectedTask).map(msg => (
                  <div key={msg.id} style={{ marginBottom: '15px', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '5px' }}>
                      <Avatar type="text" size="small">{msg.user.charAt(0)}</Avatar>
                      <strong>{msg.user}</strong>
                      <small>{msg.timestamp.toLocaleTimeString()}</small>
                      {msg.mentions.length > 0 && <Badge size="small">@{msg.mentions.length}</Badge>}
                    </div>
                    <div>{msg.message}</div>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
          
          {/* Comment Input */}
          <Card>
            <CardBody>
              <h4>Add Comment</h4>
              <AutoComplete
                data={teamMembers.map(m => `@${m.name}`)}
                value={newMessage}
                onChange={(e) => setNewMessage(e.value)}
                placeholder="Type @ to mention teammates..."
                style={{ marginBottom: '10px', width: '100%' }}
              />
              <TextArea
                value={newMessage}
                onChange={(e) => setNewMessage(e.value)}
                placeholder="💭 Type your comment... Use @username to mention"
                rows={4}
                style={{ marginBottom: '10px' }}
              />
              <div style={{ display: 'flex', gap: '10px' }}>
                <Button primary onClick={handleSendMessage} disabled={!newMessage.trim()}>
                  📤 Post Comment
                </Button>
                <MultiSelect
                  data={teamMembers.map(m => m.name)}
                  placeholder="Tag teammates"
                  style={{ width: '150px' }}
                />
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default TeamCollaboration;