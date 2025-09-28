import React, { useState } from 'react';
import { Grid, GridColumn } from '@progress/kendo-react-grid';
import { Button } from '@progress/kendo-react-buttons';
import { Upload } from '@progress/kendo-react-upload';
import { Dialog, Window } from '@progress/kendo-react-dialogs';
import { Input } from '@progress/kendo-react-inputs';
import { DropDownList } from '@progress/kendo-react-dropdowns';
import { Badge } from '@progress/kendo-react-indicators';

const FileManagement = ({ onNotify }) => {
  const [files, setFiles] = useState([
    { id: 1, name: 'project-spec.pdf', size: '2.5 MB', type: 'PDF', uploadDate: '2024-01-15', taskId: 1, tags: ['specification', 'important'] },
    { id: 2, name: 'design-mockup.png', size: '1.8 MB', type: 'Image', uploadDate: '2024-01-14', taskId: 2, tags: ['design', 'ui'] },
    { id: 3, name: 'api-documentation.docx', size: '3.2 MB', type: 'Document', uploadDate: '2024-01-13', taskId: 3, tags: ['documentation', 'api'] }
  ]);
  const [showUpload, setShowUpload] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All Types');
  
  const fileTypes = ['All Types', 'PDF', 'Image', 'Document'];
  const filteredFiles = files.filter(file => {
    const matchesSearch = file.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         file.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = filterType === 'All Types' || file.type === filterType;
    return matchesSearch && matchesType;
  });

  const handleFileUpload = (event) => {
    const uploadedFiles = event.newState.map(file => ({
      id: Date.now() + Math.random(),
      name: file.name,
      size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
      type: getFileType(file.name),
      uploadDate: new Date().toISOString().split('T')[0],
      taskId: null,
      tags: []
    }));
    
    setFiles(prev => [...prev, ...uploadedFiles]);
    onNotify(`${uploadedFiles.length} file(s) uploaded successfully`, 'success');
    setShowUpload(false);
  };

  const getFileType = (fileName) => {
    const extension = fileName.split('.').pop().toLowerCase();
    if (['pdf'].includes(extension)) return 'PDF';
    if (['png', 'jpg', 'jpeg', 'gif'].includes(extension)) return 'Image';
    if (['doc', 'docx', 'txt'].includes(extension)) return 'Document';
    return 'Unknown';
  };

  const handlePreview = (file) => {
    setPreviewFile(file);
    setShowPreview(true);
  };

  const handleDownload = (file) => {
    onNotify(`Downloading ${file.name}`, 'info');
  };

  const handleDelete = (id) => {
    setFiles(prev => prev.filter(file => file.id !== id));
    onNotify('File deleted successfully', 'warning');
  };

  const getFileIcon = (type) => {
    switch (type) {
      case 'PDF': return '📄';
      case 'Image': return '🖼️';
      case 'Document': return '📝';
      default: return '📁';
    }
  };

  return (
    <div className="file-management">
      {/* Toolbar with Search and Filters */}
      <div className="toolbar" style={{ display: 'flex', gap: '15px', marginBottom: '20px', padding: '15px', backgroundColor: '#f5f5f5' }}>
        <Button primary onClick={() => setShowUpload(true)}>Upload Files</Button>
        <Input
          placeholder="Search files or tags..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.value)}
          style={{ width: '250px' }}
        />
        <DropDownList
          data={fileTypes}
          value={filterType}
          onChange={(e) => setFilterType(e.value)}
          style={{ width: '150px' }}
        />
        <div style={{ marginLeft: 'auto' }}>
          <span>Total Files: <Badge>{filteredFiles.length}</Badge></span>
        </div>
      </div>

      {/* File Statistics */}
      <div className="file-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px', marginBottom: '20px' }}>
        {fileTypes.slice(1).map(type => {
          const count = files.filter(f => f.type === type).length;
          return (
            <div key={type} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '5px', textAlign: 'center' }}>
              <div style={{ fontSize: '24px' }}>{getFileIcon(type)}</div>
              <div><strong>{count}</strong></div>
              <div><small>{type}</small></div>
            </div>
          );
        })}
      </div>

      {/* Files Grid */}
      <Grid data={filteredFiles} style={{ height: '400px' }}>
        <GridColumn field="name" title="File Name" cell={(props) => (
          <td>
            <span style={{ marginRight: '8px' }}>{getFileIcon(props.dataItem.type)}</span>
            {props.dataItem.name}
          </td>
        )} />
        <GridColumn field="size" title="Size" />
        <GridColumn field="type" title="Type" cell={(props) => (
          <td><Badge fillMode="outline">{props.dataItem.type}</Badge></td>
        )} />
        <GridColumn field="uploadDate" title="Upload Date" />
        <GridColumn field="tags" title="Tags" cell={(props) => (
          <td>
            {props.dataItem.tags.map((tag, index) => (
              <Badge key={index} size="small" style={{ marginRight: '4px' }}>{tag}</Badge>
            ))}
          </td>
        )} />
        <GridColumn title="Actions" cell={(props) => (
          <td>
            <Button size="small" onClick={() => handlePreview(props.dataItem)}>Preview</Button>
            <Button size="small" onClick={() => handleDownload(props.dataItem)}>Download</Button>
            <Button size="small" onClick={() => handleDelete(props.dataItem.id)}>Delete</Button>
          </td>
        )} />
      </Grid>

      {/* Upload Dialog */}
      {showUpload && (
        <Dialog title="Upload Files" onClose={() => setShowUpload(false)} width={500}>
          <div style={{ marginBottom: '15px' }}>
            <p>Drag and drop files here or click to browse</p>
            <small>Supported formats: PDF, DOC, DOCX, PNG, JPG, JPEG (Max: 10MB)</small>
          </div>
          <Upload
            batch={false}
            multiple={true}
            onAdd={handleFileUpload}
            restrictions={{
              allowedExtensions: ['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg', '.txt'],
              maxFileSize: 10485760
            }}
            showFileList={true}
          />
          <div className="dialog-actions" style={{ marginTop: '20px' }}>
            <Button onClick={() => setShowUpload(false)}>Close</Button>
          </div>
        </Dialog>
      )}

      {/* File Preview Window */}
      {showPreview && previewFile && (
        <Window
          title={`Preview: ${previewFile.name}`}
          onClose={() => setShowPreview(false)}
          initialWidth={600}
          initialHeight={500}
          modal={true}
        >
          <div style={{ padding: '20px', textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>
              {getFileIcon(previewFile.type)}
            </div>
            <h3>{previewFile.name}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '20px' }}>
              <div><strong>Size:</strong> {previewFile.size}</div>
              <div><strong>Type:</strong> {previewFile.type}</div>
              <div><strong>Upload Date:</strong> {previewFile.uploadDate}</div>
              <div><strong>Task ID:</strong> {previewFile.taskId || 'Unassigned'}</div>
            </div>
            <div style={{ marginTop: '15px' }}>
              <strong>Tags:</strong>
              {previewFile.tags.map((tag, index) => (
                <Badge key={index} style={{ marginLeft: '5px' }}>{tag}</Badge>
              ))}
            </div>
            {previewFile.type === 'Image' && (
              <div style={{ marginTop: '20px' }}>
                <div style={{ width: '100%', height: '200px', backgroundColor: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  Image Preview Placeholder
                </div>
              </div>
            )}
            <div style={{ marginTop: '20px' }}>
              <Button primary onClick={() => handleDownload(previewFile)}>Download</Button>
              <Button onClick={() => setShowPreview(false)}>Close</Button>
            </div>
          </div>
        </Window>
      )}
    </div>
  );
};

export default FileManagement;