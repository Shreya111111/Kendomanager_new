import React, { useState } from 'react';
import { Grid, GridColumn } from '@progress/kendo-react-grid';
import { Button } from '@progress/kendo-react-buttons';
import { Dialog } from '@progress/kendo-react-dialogs';
import { Form, Field } from '@progress/kendo-react-form';
import { Input, TextArea, Slider, Switch } from '@progress/kendo-react-inputs';
import { DatePicker } from '@progress/kendo-react-dateinputs';
import { DropDownList, ComboBox } from '@progress/kendo-react-dropdowns';
import { Card, CardBody, CardTitle, Avatar } from '@progress/kendo-react-layout';
import { Badge } from '@progress/kendo-react-indicators';
import { ProgressBar } from '@progress/kendo-react-progressbars';
import { Chart, ChartSeries, ChartSeriesItem } from '@progress/kendo-react-charts';

const TaskManagement = ({ onNotify, assigneeOptions = ['John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Wilson'] }) => {
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Setup Project', description: 'Initialize project structure', status: 'In Progress', priority: 3, progress: 60, done: false, dueDate: new Date(), assignee: 'John Doe', parentId: null, files: [] },
    { id: 2, title: 'Design UI', description: 'Create user interface mockups', status: 'Completed', priority: 2, progress: 100, done: true, dueDate: new Date(), assignee: 'Jane Smith', parentId: 1, files: [] },
    { id: 3, title: 'Backend API', description: 'Develop REST API', status: 'To Do', priority: 3, progress: 0, done: false, dueDate: new Date(), assignee: 'Mike Johnson', parentId: null, files: [] }
  ]);
  const [assignees, setAssignees] = useState(assigneeOptions);
  const [showDialog, setShowDialog] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [viewMode, setViewMode] = useState('grid');

  
  const statusOptions = ['To Do', 'In Progress', 'Completed'];
  const priorityOptions = [{ text: 'Low', value: 1 }, { text: 'Medium', value: 2 }, { text: 'High', value: 3 }];

  const handleSubmit = (dataItem) => {
    if (editTask) {
      setTasks(prev => prev.map(task => task.id === editTask.id ? { ...task, ...dataItem } : task));
      onNotify('Task updated successfully', 'success');
    } else {
      const newTask = { ...dataItem, id: Date.now(), parentId: null, files: dataItem.files || [] };
      setTasks(prev => [...prev, newTask]);
      onNotify('Task created successfully', 'success');
    }
    setShowDialog(false);
    setEditTask(null);
  };

  const handleFileChange = (event, formRenderProps) => {
    const fileList = Array.from(event.target.files);
    const files = fileList.map(file => ({ name: file.name, size: file.size, uid: Date.now() + Math.random() }));
    formRenderProps.onChange('files', { value: files });
  };

  const handleEdit = (task) => {
    setEditTask(task);
    setShowDialog(true);
  };

  const handleDelete = (id) => {
    setTasks(prev => prev.filter(task => task.id !== id));
    onNotify('Task deleted successfully', 'warning');
  };

  const chartData = [
    { status: 'To Do', count: tasks.filter(t => t.status === 'To Do').length },
    { status: 'In Progress', count: tasks.filter(t => t.status === 'In Progress').length },
    { status: 'Completed', count: tasks.filter(t => t.status === 'Completed').length }
  ];

  return (
    <div className="task-management">
      <div className="toolbar" style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <Button primary onClick={() => setShowDialog(true)}>Add Task</Button>
        <Button onClick={() => {
          const modes = ['grid', 'cards', 'tree'];
          const currentIndex = modes.indexOf(viewMode);
          const nextIndex = (currentIndex + 1) % modes.length;
          setViewMode(modes[nextIndex]);
        }}>
          {viewMode === 'grid' ? '📋 Card View' : viewMode === 'cards' ? '🌳 Tree View' : '📊 Grid View'}
        </Button>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        {chartData.map(item => (
          <Card key={item.status} style={{ minWidth: '150px' }}>
            <CardBody>
              <CardTitle>{item.status}</CardTitle>
              <Badge size="large">{item.count}</Badge>
            </CardBody>
          </Card>
        ))}
      </div>

      <Chart style={{ height: '200px', marginBottom: '20px' }}>
        <ChartSeries>
          <ChartSeriesItem type="donut" data={chartData} field="count" categoryField="status" />
        </ChartSeries>
      </Chart>

      {viewMode === 'grid' ? (
        <Grid data={tasks} style={{ height: '400px' }}>
          <GridColumn field="title" title="Title" />
          <GridColumn field="assignee" title="Assignee" cell={(props) => (
            <td><Avatar type="text" size="small">{props.dataItem.assignee.charAt(0)}</Avatar> {props.dataItem.assignee}</td>
          )} />
          <GridColumn field="status" title="Status" />
          <GridColumn field="priority" title="Priority" cell={(props) => (
            <td><Badge fillMode={props.dataItem.priority === 3 ? 'solid' : 'outline'}>{priorityOptions.find(p => p.value === props.dataItem.priority)?.text}</Badge></td>
          )} />
          <GridColumn field="progress" title="Progress" cell={(props) => (
            <td><ProgressBar value={props.dataItem.progress} /></td>
          )} />
          <GridColumn field="files" title="Files" cell={(props) => (
            <td><Badge>{props.dataItem.files?.length || 0} files</Badge></td>
          )} />
          <GridColumn title="Actions" cell={(props) => (
            <td>
              <Button size="small" onClick={() => handleEdit(props.dataItem)}>Edit</Button>
              <Button size="small" onClick={() => handleDelete(props.dataItem.id)}>Delete</Button>
            </td>
          )} />
        </Grid>
      ) : viewMode === 'cards' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {tasks.map(task => (
            <Card key={task.id} style={{ padding: '15px' }}>
              <CardBody>
                <CardTitle>{task.title}</CardTitle>
                <p style={{ fontSize: '14px', color: '#666', marginBottom: '10px' }}>{task.description}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                  <Avatar type="text" size="small">{task.assignee.charAt(0)}</Avatar>
                  <span>{task.assignee}</span>
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <Badge fillMode={task.priority === 3 ? 'solid' : 'outline'}>
                    {priorityOptions.find(p => p.value === task.priority)?.text}
                  </Badge>
                  <Badge style={{ marginLeft: '5px' }}>{task.status}</Badge>
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <small>Progress: {task.progress}%</small>
                  <ProgressBar value={task.progress} style={{ marginTop: '5px' }} />
                </div>
                <div style={{ display: 'flex', gap: '5px' }}>
                  <Button size="small" onClick={() => handleEdit(task)}>Edit</Button>
                  <Button size="small" onClick={() => handleDelete(task.id)}>Delete</Button>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      ) : (
        <div style={{ border: '1px solid #ddd', borderRadius: '5px', height: '400px', overflow: 'auto' }}>
          {tasks.filter(task => !task.parentId).map(parentTask => (
            <div key={parentTask.id}>
              <Card style={{ margin: '10px', padding: '10px' }}>
                <CardBody>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span>📁</span>
                      <strong>{parentTask.title}</strong>
                      <Avatar type="text" size="small">{parentTask.assignee.charAt(0)}</Avatar>
                      <Badge fillMode={parentTask.priority === 3 ? 'solid' : 'outline'}>
                        {priorityOptions.find(p => p.value === parentTask.priority)?.text}
                      </Badge>
                      <Badge>{parentTask.status}</Badge>
                    </div>
                    <div style={{ display: 'flex', gap: '5px' }}>
                      <Button size="small" onClick={() => handleEdit(parentTask)}>Edit</Button>
                      <Button size="small" onClick={() => handleDelete(parentTask.id)}>Delete</Button>
                    </div>
                  </div>
                  <ProgressBar value={parentTask.progress} style={{ marginTop: '10px' }} />
                </CardBody>
              </Card>
              {tasks.filter(task => task.parentId === parentTask.id).map(childTask => (
                <Card key={childTask.id} style={{ margin: '10px 10px 10px 40px', padding: '8px', backgroundColor: '#f8f9fa' }}>
                  <CardBody>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span>📄</span>
                        <span>{childTask.title}</span>
                        <Avatar type="text" size="small">{childTask.assignee.charAt(0)}</Avatar>
                        <Badge fillMode={childTask.priority === 3 ? 'solid' : 'outline'}>
                          {priorityOptions.find(p => p.value === childTask.priority)?.text}
                        </Badge>
                        <Badge>{childTask.status}</Badge>
                      </div>
                      <div style={{ display: 'flex', gap: '5px' }}>
                        <Button size="small" onClick={() => handleEdit(childTask)}>Edit</Button>
                        <Button size="small" onClick={() => handleDelete(childTask.id)}>Delete</Button>
                      </div>
                    </div>
                    <ProgressBar value={childTask.progress} style={{ marginTop: '8px' }} />
                  </CardBody>
                </Card>
              ))}
            </div>
          ))}
        </div>
      )}

      {showDialog && (
        <Dialog title={editTask ? 'Edit Task' : 'Add Task'} onClose={() => setShowDialog(false)} width={500}>
          <Form
            initialValues={editTask || { title: '', description: '', status: 'To Do', priority: 2, progress: 0, done: false, dueDate: new Date(), assignee: '', files: [] }}
            onSubmit={handleSubmit}
            render={(formRenderProps) => (
              <form onSubmit={formRenderProps.onSubmit}>
                <Field name="title" component={Input} label="Title" required />
                <Field name="description" component={TextArea} label="Description" />
                <Field name="status" component={DropDownList} data={statusOptions} label="Status" />
                <Field name="priority" component={DropDownList} data={priorityOptions} textField="text" valueField="value" label="Priority" />
                <Field name="assignee" component={ComboBox} data={assignees} allowCustom={true} onCustom={(e) => setAssignees(prev => [...prev, e.value])} label="Assignee" />
                <Field name="progress" component={Slider} min={0} max={100} label="Progress (%)" />
                <Field name="dueDate" component={DatePicker} label="Due Date" />
                <Field name="done" component={Switch} label="Completed" />
                <div>
                  <label>Attachments</label>
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.txt,.jpg,.png"
                    onChange={(e) => handleFileChange(e, formRenderProps)}
                    style={{ display: 'block', marginTop: '5px' }}
                  />
                </div>
                <div style={{ marginTop: '20px' }}>
                  <Button primary type="submit">Save</Button>
                  <Button onClick={() => setShowDialog(false)}>Cancel</Button>
                </div>
              </form>
            )}
          />
        </Dialog>
      )}
    </div>
  );
};

export default TaskManagement;