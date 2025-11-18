// D:\cmms\client\src\components\ScheduleList.js
import React, { useState, useEffect } from 'react';
import { getMachines } from '../api';

const ScheduleList = () => {
  const [machines, setMachines] = useState([]);
  const [selected, setSelected] = useState('');
  const [tasks, setTasks] = useState([]);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    getMachines().then(r => setMachines(r.data));
  }, []);

  useEffect(() => {
    if (selected) {
      fetch(`http://localhost:5000/api/workorders/tasks`)
        .then(res => res.json())
        .then(data => {
          const filtered = data.filter(t => t.machine._id === selected);
          setTasks(filtered);
        })
        .catch(() => setTasks([]));
    } else {
      setTasks([]);
    }
  }, [selected]);

  // === KIRIM EMAIL REAL-TIME ===
  const handleSendReminder = async () => {
    if (!selected) {
      setMessage('Pilih mesin terlebih dahulu.');
      return;
    }

    setSending(true);
    setMessage('');

    try {
      const res = await fetch('http://localhost:5000/api/reminder/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ machineId: selected })
      });

      const data = await res.json();

      if (res.ok && data.sent > 0) {
        setMessage(`Email terkirim! (${data.sent} jadwal)`);
      } else if (data.sent === 0) {
        setMessage('Tidak ada jadwal dalam 30 hari.');
      } else {
        setMessage(`Gagal: ${data.error || 'Server error'}`);
      }
    } catch (err) {
      setMessage('Gagal terhubung ke server.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={{ margin: '30px 0', fontFamily: 'Arial, sans-serif' }}>
      <h2 style={{ color: '#2c3e50', borderBottom: '2px solid #27ae60', paddingBottom: '8px' }}>
        Jadwal Maintenance
      </h2>

      {/* SELECT MESIN */}
      <select
        value={selected}
        onChange={e => setSelected(e.target.value)}
        style={{
          padding: '12px',
          borderRadius: '8px',
          border: '1px solid #ccc',
          fontSize: '15px',
          width: '320px',
          marginBottom: '15px'
        }}
      >
        <option value="">Pilih Mesin</option>
        {machines.map(m => (
          <option key={m._id} value={m._id}>{m.name}</option>
        ))}
      </select>

      {tasks.length > 0 && (
        <div>
          {/* TOMBOL KIRIM EMAIL */}
          <div style={{ marginBottom: '15px' }}>
            <button
              onClick={handleSendReminder}
              disabled={sending || !selected}
              style={{
                background: sending ? '#95a5a6' : '#e67e22',
                color: 'white',
                border: 'none',
                padding: '12px 20px',
                borderRadius: '8px',
                cursor: sending || !selected ? 'not-allowed' : 'pointer',
                fontWeight: 'bold',
                fontSize: '15px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
              }}
            >
              {sending ? 'Mengirim...' : 'Kirim Reminder Email'}
            </button>
          </div>

          {/* PESAN STATUS */}
          {message && (
            <p style={{
              margin: '10px 0 15px',
              padding: '10px 14px',
              borderRadius: '6px',
              background: message.includes('terkirim') ? '#d5f5e3' : '#fadbd8',
              color: message.includes('terkirim') ? '#27ae60' : '#e74c3c',
              fontWeight: 'bold',
              border: `1px solid ${message.includes('terkirim') ? '#27ae60' : '#e74c3c'}`
            }}>
              {message}
            </p>
          )}

          {/* TABEL JADWAL */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              background: '#fff',
              borderRadius: '10px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}>
              <thead>
                <tr style={{ background: '#27ae60', color: 'white' }}>
                  <th style={th}>Komponen</th>
                  <th style={th}>Tipe</th>
                  <th style={th}>Jadwal</th>
                  <th style={th}>Status</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map(t => {
                  const daysLeft = Math.ceil((new Date(t.dueDate) - new Date()) / (1000 * 60 * 60 * 24));
                  const isSoon = daysLeft <= 30 && daysLeft > 0;
                  const isOverdue = daysLeft < 0;

                  return (
                    <tr key={t._id} style={{ background: '#f8f9fa' }}>
                      <td style={td}>{t.component?.name || 'General'}</td>
                      <td style={td}><strong>{t.type}</strong></td>
                      <td style={td}>{new Date(t.dueDate).toLocaleDateString('id-ID')}</td>
                      <td style={td}>
                        <span style={{
                          padding: '6px 10px',
                          borderRadius: '6px',
                          background: isOverdue ? '#e74c3c' : isSoon ? '#f39c12' : '#27ae60',
                          color: 'white',
                          fontSize: '13px',
                          fontWeight: 'bold',
                          display: 'inline-block',
                          minWidth: '100px',
                          textAlign: 'center'
                        }}>
                          {isOverdue
                            ? `Terlewat ${Math.abs(daysLeft)} hari`
                            : isSoon
                              ? `Reminder: ${daysLeft} hari lagi`
                              : 'Terjadwal'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selected && tasks.length === 0 && (
        <p style={{ color: '#7f8c8d', fontStyle: 'italic', marginTop: '15px' }}>
          Belum ada jadwal untuk mesin ini.
        </p>
      )}
    </div>
  );
};

const th = { padding: '14px', textAlign: 'left', fontWeight: 'bold' };
const td = { padding: '12px 14px', borderBottom: '1px solid #eee' };

export default ScheduleList;