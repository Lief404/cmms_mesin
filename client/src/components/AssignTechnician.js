// D:\cmms\client\src\components\AssignTechnician.js
import React, { useState, useEffect } from 'react';

const AssignTechnician = ({ onClose }) => {
  const [machines, setMachines] = useState([]);
  const [selectedMachine, setSelectedMachine] = useState('');
  const [technicianName, setTechnicianName] = useState('');
  const [technicianEmail, setTechnicianEmail] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('http://localhost:5000/api/machines')
      .then(res => res.json())
      .then(data => setMachines(data))
      .catch(err => console.error('Gagal ambil mesin:', err));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedMachine || !technicianEmail.trim()) {
      setMessage('Pilih mesin dan isi email!');
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/api/machines/${selectedMachine}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ technician: technicianName, technicianEmail })
      });

      if (res.ok) {
        setMessage('Teknisi berhasil disimpan!');
        setTimeout(() => onClose(), 1500);
      } else {
        setMessage('Gagal menyimpan!');
      }
    } catch (err) {
      setMessage('Server error');
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999
    }}>
      <div style={{
        background: 'white', padding: '30px', borderRadius: '16px', width: '90%', maxWidth: '500px',
        boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
      }}>
        <h2 style={{ textAlign: 'center', color: '#2c3e50', marginBottom: '20px', fontSize: '1.8rem' }}>
          Atur Teknisi Mesin
        </h2>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Pilih Mesin</label>
            <select
              value={selectedMachine}
              onChange={e => setSelectedMachine(e.target.value)}
              style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }}
              required
            >
              <option value="">-- Pilih Mesin --</option>
              {machines.map(m => (
                <option key={m._id} value={m._id}>{m.name} ({m.type || 'Mesin'})</option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Nama Teknisi</label>
            <input
              type="text"
              value={technicianName}
              onChange={e => setTechnicianName(e.target.value)}
              placeholder="Budi Santoso"
              style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }}
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Email Teknisi</label>
            <input
              type="email"
              value={technicianEmail}
              onChange={e => setTechnicianEmail(e.target.value)}
              placeholder="budi@perusahaan.com"
              style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }}
              required
            />
          </div>

          {message && (
            <div style={{
              padding: '12px', borderRadius: '8px', textAlign: 'center', marginBottom: '15px',
              background: message.includes('berhasil') ? '#d4edda' : '#f8d7da',
              color: message.includes('berhasil') ? '#155724' : '#721c24'
            }}>
              {message}
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="submit" style={{
              flex: 1, padding: '14px', background: '#27ae60', color: 'white',
              border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer'
            }}>
              Simpan Teknisi
            </button>
            <button type="button" onClick={onClose} style={{
              flex: 1, padding: '14px', background: '#6c757d', color: 'white',
              border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer'
            }}>
              Tutup
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignTechnician;