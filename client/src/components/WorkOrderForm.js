// D:\cmms\client\src\components\WorkOrderForm.js
import React, { useState, useEffect } from 'react';
import { getMachines, createWorkOrder, createTask, completeWorkOrder } from '../api';

const WorkOrderForm = () => {
  const [machines, setMachines] = useState([]);
  const [machineId, setMachineId] = useState('');
  const [componentId, setComponentId] = useState('');
  const [description, setDescription] = useState('');
  const [taskType, setTaskType] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [workOrders, setWorkOrders] = useState([]);

  useEffect(() => {
    getMachines().then(res => setMachines(res.data));
    fetchWorkOrders();
    const interval = setInterval(fetchWorkOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchWorkOrders = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/workorders');
      const data = await res.json();
      setWorkOrders(data);
    } catch (err) {
      console.error(err);
    }
  };

  const components = machines.find(m => m._id === machineId)?.components || [];

  const handleWO = async () => {
    if (!machineId || !componentId || !description) return alert('Isi semua!');
    setLoading(true);
    try {
      await createWorkOrder({ machine: machineId, component: componentId, description });
      alert('Work Order dibuat!');
      setDescription('');
      fetchWorkOrders();
    } catch (err) {
      alert('Gagal: ' + err.message);
    }
    setLoading(false);
  };

  const handleComplete = async (id) => {
    if (!confirm('Yakin selesai?')) return;
    try {
      await completeWorkOrder(id);
      alert('Work Order selesai → masuk history!');
      fetchWorkOrders();
    } catch (err) {
      alert('Gagal: ' + err.message);
    }
  };

  const handleTask = async () => {
    if (!machineId || !componentId || !taskType || !dueDate) return alert('Isi semua!');
    setLoading(true);
    try {
      await createTask({ machine: machineId, component: componentId, type: taskType, dueDate });
      alert('Jadwal dibuat!');
      setTaskType(''); setDueDate('');
    } catch (err) {
      alert('Gagal: ' + err.message);
    }
    setLoading(false);
  };

  return (
    <div style={{ margin: '30px 0', fontFamily: 'Arial, sans-serif' }}>
      <h2 style={{ color: '#2c3e50', borderBottom: '2px solid #3498db', paddingBottom: '8px' }}>
        Create Work Order / Schedule
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
        {/* FORM CREATE */}
        <div style={cardStyle}>
          <h3 style={{ margin: '0 0 15px', color: '#e74c3c' }}>Work Order</h3>
          <select value={machineId} onChange={e => { setMachineId(e.target.value); setComponentId(''); }} style={selectStyle}>
            <option value="">Pilih Mesin</option>
            {machines.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
          </select>
          <select value={componentId} onChange={e => setComponentId(e.target.value)} style={selectStyle} disabled={!machineId}>
            <option value="">Pilih Komponen</option>
            {components.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <textarea placeholder="Deskripsi..." value={description} onChange={e => setDescription(e.target.value)} style={{ ...inputStyle, height: '80px' }} />
          <button onClick={handleWO} disabled={loading} style={loading ? btnDisabled : btnPrimary}>
            {loading ? 'Membuat...' : 'Create Work Order'}
          </button>
        </div>

        <div style={cardStyle}>
          <h3 style={{ margin: '0 0 15px', color: '#27ae60' }}>Schedule</h3>
          <select value={machineId} onChange={e => { setMachineId(e.target.value); setComponentId(''); }} style={selectStyle}>
            <option value="">Pilih Mesin</option>
            {machines.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
          </select>
          <select value={componentId} onChange={e => setComponentId(e.target.value)} style={selectStyle} disabled={!machineId}>
            <option value="">Pilih Komponen</option>
            {components.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <input type="text" placeholder="Tipe" value={taskType} onChange={e => setTaskType(e.target.value)} style={inputStyle} />
          <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} style={inputStyle} />
          <button onClick={handleTask} disabled={loading} style={loading ? btnDisabled : btnSuccess}>
            {loading ? 'Membuat...' : 'Schedule'}
          </button>
        </div>
      </div>

      {/* LIST WORK ORDER + TOMBOL COMPLETE */}
      <div style={{ marginTop: '30px' }}>
        <h3 style={{ color: '#2c3e50' }}>Daftar Work Order</h3>
        {workOrders.length === 0 ? (
          <p style={{ color: '#7f8c8d' }}>Belum ada Work Order.</p>
        ) : (
          <div style={{ display: 'grid', gap: '10px' }}>
            {workOrders.map(wo => (
              <div key={wo._id} style={{
                padding: '12px',
                background: '#f8f9fa',
                borderRadius: '8px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <strong>{wo.machine.name}</strong> → {wo.component?.name || 'General'}<br />
                  <small>{wo.description}</small>
                </div>
                <div>
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: '4px',
                    background: wo.status === 'Completed' ? '#27ae60' : '#e67e22',
                    color: 'white',
                    fontSize: '12px'
                  }}>
                    {wo.status}
                  </span>
                  {wo.status === 'Pending' && (
                    <button
                      onClick={() => handleComplete(wo._id)}
                      style={{
                        marginLeft: '8px',
                        background: '#e67e22',
                        color: 'white',
                        border: 'none',
                        padding: '6px 10px',
                        borderRadius: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      Complete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const cardStyle = { background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', border: '1px solid #eee' };
const selectStyle = { width: '100%', padding: '10px', marginBottom: '12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '14px' };
const inputStyle = { width: '100%', padding: '10px', marginBottom: '12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '14px' };
const btnPrimary = { background: '#3498db', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', width: '100%', fontSize: '15px', cursor: 'pointer' };
const btnSuccess = { background: '#27ae60', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', width: '100%', fontSize: '15px', cursor: 'pointer' };
const btnDisabled = { ...btnPrimary, background: '#95a5a6', cursor: 'not-allowed' };

export default WorkOrderForm;