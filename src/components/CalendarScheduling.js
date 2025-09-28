import React, { useState, useEffect } from 'react';
import { Calendar, DateRangePicker } from '@progress/kendo-react-dateinputs';
import { Scheduler } from '@progress/kendo-react-scheduler';
import { Button } from '@progress/kendo-react-buttons';
import { Dialog } from '@progress/kendo-react-dialogs';
import { Switch } from '@progress/kendo-react-inputs';
import { Chart, ChartSeries, ChartSeriesItem, ChartCategoryAxis, ChartCategoryAxisItem } from '@progress/kendo-react-charts';
import { Card, CardBody, CardTitle } from '@progress/kendo-react-layout';
import { Badge } from '@progress/kendo-react-indicators';

const CalendarScheduling = ({ onNotify }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [dateRange, setDateRange] = useState({ start: new Date(), end: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) });
  const [showReminderDialog, setShowReminderDialog] = useState(false);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [markedDates, setMarkedDates] = useState([new Date().toDateString()]);
  const [showCharts, setShowCharts] = useState(true);
  const [events, setEvents] = useState([
    {
      id: 1,
      title: 'Team Meeting',
      start: new Date(2024, 11, 15, 10, 0),
      end: new Date(2024, 11, 15, 11, 0),
      description: 'Weekly team sync',
      reminder: 15,
      category: 'Meeting'
    },
    {
      id: 2,
      title: 'Project Review',
      start: new Date(2024, 11, 16, 14, 0),
      end: new Date(2024, 11, 16, 15, 30),
      description: 'Quarterly project review',
      reminder: 30,
      category: 'Review'
    },
    {
      id: 3,
      title: 'Client Call',
      start: new Date(Date.now() + 60 * 60 * 1000),
      end: new Date(Date.now() + 2 * 60 * 60 * 1000),
      description: 'Important client discussion',
      reminder: 10,
      category: 'Call'
    }
  ]);
  

  const filteredEvents = events.filter(event => 
    event.start >= dateRange.start && event.start <= dateRange.end
  );

  // Check for upcoming events and show reminders
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const upcoming = events.filter(event => {
        const timeDiff = event.start.getTime() - now.getTime();
        const minutesDiff = timeDiff / (1000 * 60);
        return minutesDiff > 0 && minutesDiff <= (event.reminder || 15);
      });
      
      if (upcoming.length > 0 && upcoming.length !== upcomingEvents.length) {
        setUpcomingEvents(upcoming);
        setShowReminderDialog(true);
      }
    };
    
    const interval = setInterval(checkReminders, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [events, upcomingEvents.length]);

  const handleEventAdd = (event) => {
    const newEvent = { ...event, id: Date.now(), reminder: 15 };
    setEvents(prev => [...prev, newEvent]);
    onNotify('Event added successfully', 'success');
  };

  const handleEventUpdate = (event) => {
    setEvents(prev => prev.map(e => e.id === event.id ? { ...event, reminder: e.reminder } : e));
    onNotify('Event updated successfully', 'info');
  };

  const handleEventRemove = (event) => {
    setEvents(prev => prev.filter(e => e.id !== event.id));
    onNotify('Event removed successfully', 'warning');
  };

  const handleDateRangeChange = (e) => {
    setDateRange(e.value);
  };
  
  const handleDateMark = (date) => {
    const dateStr = date.toDateString();
    const isCurrentlyMarked = markedDates.includes(dateStr);
    setMarkedDates(prev => 
      prev.includes(dateStr) 
        ? prev.filter(d => d !== dateStr)
        : [...prev, dateStr]
    );
    onNotify(`Date ${isCurrentlyMarked ? 'unmarked' : 'marked'}`, 'info');
  };
  
  const getEventsByCategory = () => {
    const categories = {};
    filteredEvents.forEach(event => {
      const category = event.category || 'Other';
      categories[category] = (categories[category] || 0) + 1;
    });
    return Object.entries(categories).map(([category, count]) => ({ category, count }));
  };
  
  const getEventsByDay = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayCount = {};
    days.forEach(day => dayCount[day] = 0);
    
    filteredEvents.forEach(event => {
      const dayName = days[event.start.getDay()];
      dayCount[dayName]++;
    });
    
    return days.map(day => ({ day, count: dayCount[day] }));
  };

  return (
    <div className="calendar-scheduling">
      {/* Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>📅 Calendar & Scheduling</h2>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <Switch value={showCharts} onChange={(e) => setShowCharts(e.value)} />
          <span>Show Charts</span>
          <Badge>{filteredEvents.length} Events</Badge>
          <Badge>{markedDates.length} Marked</Badge>
        </div>
      </div>
      
      {/* Charts Section */}
      {showCharts && (
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            <Card>
              <CardBody>
                <CardTitle>Events by Category</CardTitle>
                <Chart style={{ height: '200px' }}>
                  <ChartSeries>
                    <ChartSeriesItem type="pie" data={getEventsByCategory()} field="count" categoryField="category" />
                  </ChartSeries>
                </Chart>
              </CardBody>
            </Card>
            
            <Card>
              <CardBody>
                <CardTitle>Events by Day of Week</CardTitle>
                <Chart style={{ height: '200px' }}>
                  <ChartCategoryAxis>
                    <ChartCategoryAxisItem categories={getEventsByDay().map(item => item.day)} />
                  </ChartCategoryAxis>
                  <ChartSeries>
                    <ChartSeriesItem type="column" data={getEventsByDay().map(item => item.count)} />
                  </ChartSeries>
                </Chart>
              </CardBody>
            </Card>
          </div>
        </div>
      )}
      
      <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
        <div className="calendar-container">
          <h3>Calendar (Click to Mark/Unmark)</h3>
          <Calendar
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.value);
              handleDateMark(e.value);
            }}
            cellRender={(props) => {
              const isMarked = markedDates.includes(props.value.toDateString());
              const hasEvent = filteredEvents.some(event => 
                event.start.toDateString() === props.value.toDateString()
              );
              return (
                <div style={{
                  backgroundColor: isMarked ? '#ffeb3b' : hasEvent ? '#e3f2fd' : 'transparent',
                  borderRadius: '3px',
                  padding: '2px'
                }}>
                  {props.value.getDate()}
                  {hasEvent && <div style={{ fontSize: '8px', color: '#1976d2' }}>●</div>}
                </div>
              );
            }}
          />
          <div style={{ marginTop: '10px', fontSize: '12px' }}>
            <div>🟡 Marked dates</div>
            <div>🔵 Event dates</div>
          </div>
        </div>
        
        <div className="filters-container">
          <h3>Date Range Filter</h3>
          <DateRangePicker
            value={dateRange}
            onChange={handleDateRangeChange}
          />
          <div style={{ marginTop: '10px' }}>
            <Button onClick={() => setDateRange({ start: new Date(), end: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) })}>This Week</Button>
            <Button onClick={() => setDateRange({ start: new Date(), end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) })}>This Month</Button>
          </div>
          
          <div style={{ marginTop: '20px' }}>
            <h4>Marked Dates</h4>
            <div style={{ maxHeight: '150px', overflowY: 'auto', border: '1px solid #ddd', padding: '10px', borderRadius: '5px' }}>
              {markedDates.map((dateStr, index) => (
                <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                  <span style={{ fontSize: '12px' }}>{new Date(dateStr).toLocaleDateString()}</span>
                  <Button size="small" onClick={() => handleDateMark(new Date(dateStr))}>Remove</Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      <div className="scheduler-container">
        <h3>Schedule ({filteredEvents.length} events)</h3>
        <Scheduler
          data={filteredEvents}
          onDataAdd={handleEventAdd}
          onDataUpdate={handleEventUpdate}
          onDataRemove={handleEventRemove}
          defaultDate={selectedDate}
          height={500}
          views={[
            { name: 'day' },
            { name: 'week' },
            { name: 'month' },
            { name: 'agenda' }
          ]}
        />
      </div>

      {/* Event Reminders Dialog */}
      {showReminderDialog && (
        <Dialog title="Upcoming Events" onClose={() => setShowReminderDialog(false)}>
          <div>
            <h4>You have {upcomingEvents.length} upcoming event(s):</h4>
            {upcomingEvents.map(event => (
              <div key={event.id} style={{ padding: '10px', border: '1px solid #ccc', margin: '5px 0' }}>
                <strong>{event.title}</strong>
                <p>{event.description}</p>
                <p>Starts at: {event.start.toLocaleString()}</p>
              </div>
            ))}
            <div style={{ marginTop: '15px' }}>
              <Button primary onClick={() => setShowReminderDialog(false)}>OK</Button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
};

export default CalendarScheduling;