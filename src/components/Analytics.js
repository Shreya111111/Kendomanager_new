import React, { useState } from 'react';
import { Chart, ChartSeries, ChartSeriesItem, ChartCategoryAxis, ChartCategoryAxisItem } from '@progress/kendo-react-charts';
import { TabStrip, TabStripTab } from '@progress/kendo-react-layout';
import { DropDownList, MultiSelect } from '@progress/kendo-react-dropdowns';
import { ProgressBar } from '@progress/kendo-react-progressbars';
import { Button } from '@progress/kendo-react-buttons';
import { DateRangePicker } from '@progress/kendo-react-dateinputs';

const Analytics = () => {
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedProject, setSelectedProject] = useState('All Projects');
  const [selectedTeamMembers, setSelectedTeamMembers] = useState([]);
  const [dateRange, setDateRange] = useState({ start: new Date(2024, 0, 1), end: new Date() });
  
  const projects = ['All Projects', 'Website Redesign', 'Mobile App', 'API Development'];
  const teamMembers = ['John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Wilson'];
  
  const taskData = [
    { category: 'To Do', value: 5, color: '#ff6b6b' },
    { category: 'In Progress', value: 8, color: '#4ecdc4' },
    { category: 'Completed', value: 12, color: '#45b7d1' }
  ];

  const projectProgress = [
    { month: 'Jan', completed: 3, inProgress: 2, todo: 5 },
    { month: 'Feb', completed: 5, inProgress: 3, todo: 4 },
    { month: 'Mar', completed: 8, inProgress: 1, todo: 3 },
    { month: 'Apr', completed: 12, inProgress: 4, todo: 2 },
    { month: 'May', completed: 15, inProgress: 3, todo: 1 }
  ];
  
  const kpiData = [
    { name: 'Task Completion Rate', value: 75, target: 80 },
    { name: 'On-Time Delivery', value: 85, target: 90 },
    { name: 'Team Productivity', value: 92, target: 85 },
    { name: 'Quality Score', value: 88, target: 95 }
  ];
  
  const totalTasks = taskData.reduce((sum, item) => sum + item.value, 0);
  const completionRate = Math.round((taskData.find(item => item.category === 'Completed')?.value || 0) / totalTasks * 100);

  return (
    <div className="analytics">
      {/* Filter Controls */}
      <div className="filters" style={{ display: 'flex', gap: '15px', marginBottom: '20px', padding: '15px', backgroundColor: '#f5f5f5' }}>
        <DropDownList
          data={projects}
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.value)}
          label="Project"
        />
        <MultiSelect
          data={teamMembers}
          value={selectedTeamMembers}
          onChange={(e) => setSelectedTeamMembers(e.value)}
          placeholder="Select team members"
          label="Team Members"
        />
        <DateRangePicker
          value={dateRange}
          onChange={(e) => setDateRange(e.value)}
          label="Date Range"
        />
        <Button primary>Apply Filters</Button>
      </div>

      {/* KPI Cards */}
      <div className="kpi-section" style={{ marginBottom: '20px' }}>
        <h3>Key Performance Indicators</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
          {kpiData.map((kpi, index) => (
            <div key={index} className="kpi-card" style={{ padding: '15px', border: '1px solid #ddd', borderRadius: '5px' }} title={`Target: ${kpi.target}%`}>
              <h4>{kpi.name}</h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '24px', fontWeight: 'bold' }}>{kpi.value}%</span>
                <ProgressBar value={kpi.value} style={{ flex: 1 }} />
              </div>
              <small>Target: {kpi.target}%</small>
            </div>
          ))}
        </div>
      </div>

      {/* Tabbed Analytics Views */}
      <TabStrip selected={selectedTab} onSelect={(e) => setSelectedTab(e.selected)}>
        <TabStripTab title="Overview">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="chart-container">
              <h3>Task Status Distribution</h3>
              <Chart style={{ height: '300px' }}>
                <ChartSeries>
                  <ChartSeriesItem type="donut" data={taskData} field="value" categoryField="category" colorField="color" />
                </ChartSeries>
              </Chart>
              <div style={{ textAlign: 'center', marginTop: '10px' }}>
                <strong>Overall Completion: {completionRate}%</strong>
              </div>
            </div>

            <div className="chart-container">
              <h3>Monthly Progress Trend</h3>
              <Chart style={{ height: '300px' }}>
                <ChartCategoryAxis>
                  <ChartCategoryAxisItem categories={projectProgress.map(item => item.month)} />
                </ChartCategoryAxis>
                <ChartSeries>
                  <ChartSeriesItem type="line" data={projectProgress.map(item => item.completed)} name="Completed" />
                  <ChartSeriesItem type="line" data={projectProgress.map(item => item.inProgress)} name="In Progress" />
                  <ChartSeriesItem type="line" data={projectProgress.map(item => item.todo)} name="To Do" />
                </ChartSeries>
              </Chart>
            </div>
          </div>
        </TabStripTab>

        <TabStripTab title="Team Performance">
          <div className="team-stats">
            <h3>Team Member Performance</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
              {teamMembers.map((member, index) => (
                <div key={index} className="member-card" style={{ padding: '15px', border: '1px solid #ddd', borderRadius: '5px' }}>
                  <h4>{member}</h4>
                  <div style={{ marginBottom: '10px' }}>
                    <label>Tasks Completed:</label>
                    <ProgressBar value={Math.random() * 100} />
                  </div>
                  <div style={{ marginBottom: '10px' }}>
                    <label>Quality Score:</label>
                    <ProgressBar value={Math.random() * 100} />
                  </div>
                  <div>
                    <small>Active Tasks: {Math.floor(Math.random() * 10) + 1}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabStripTab>
      </TabStrip>

      {/* Summary Stats */}
      <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px', marginTop: '20px' }}>
        <div className="stat-card" style={{ padding: '15px', textAlign: 'center', border: '1px solid #ddd', borderRadius: '5px' }}>
          <h4>Total Tasks</h4>
          <span className="stat-number" style={{ fontSize: '32px', fontWeight: 'bold', color: '#333' }}>{totalTasks}</span>
        </div>
        <div className="stat-card" style={{ padding: '15px', textAlign: 'center', border: '1px solid #ddd', borderRadius: '5px' }}>
          <h4>Completed</h4>
          <span className="stat-number" style={{ fontSize: '32px', fontWeight: 'bold', color: '#45b7d1' }}>12</span>
        </div>
        <div className="stat-card" style={{ padding: '15px', textAlign: 'center', border: '1px solid #ddd', borderRadius: '5px' }}>
          <h4>In Progress</h4>
          <span className="stat-number" style={{ fontSize: '32px', fontWeight: 'bold', color: '#4ecdc4' }}>8</span>
        </div>
        <div className="stat-card" style={{ padding: '15px', textAlign: 'center', border: '1px solid #ddd', borderRadius: '5px' }}>
          <h4>Pending</h4>
          <span className="stat-number" style={{ fontSize: '32px', fontWeight: 'bold', color: '#ff6b6b' }}>5</span>
        </div>
      </div>
    </div>
  );
};

export default Analytics;