// D:\cmms\client\src\components\History.js
import React, { useState, useEffect } from 'react';
import { getMachines, getHistory } from '../api';

const History = () => {
  const [machines, setMachines] = useState([]);
  const [selected, setSelected] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getMachines().then(r => setMachines(r.data));
  }, []);

  // AUTO-FETCH HISTORY SETIAP 5 DETIK JIKA MESIN DIPILIH
  useEffect(() => {
    if (!selected) {
      setHistory([]);
      return;
    }

    const fetchHistory = async () => {
      setLoading(true);
      try {
        const res = await getHistory(selected);
        setHistory(res.data);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };

    fetchHistory(); // Pertama kali

    const interval = setInterval(fetchHistory, 5000); // Setiap 5 detik

    return () => clearInterval(interval); // Bersihkan saat ganti mesin
  }, [selected]);

  return (
    <div style={{ margin: '30px 0', fontFamily: 'Arial, sans-serif' }}>
      <h2 style={{ color: '#2c3e50', borderBottom: '2px solid #9b59b6', paddingBottom: '8px' }}>
        Maintenance History <small style={{ color: '#7f8c8d' }}>(Auto-refresh setiap 5 detik)</small>
      </h2>

      <select
        value={selected}
        onChange={e => setSelected(e.target.value)}
        style={{
          padding: '12px',
          borderRadius: '8px',
          border: '1px solid #ccc',
          fontSize: '15px',
          width: '320px'
        }}
      >
        <option value="">Pilih Mesin untuk Lihat History</option>
        {machines.map(m => (
          <option key={m._id} value={m._id}>{m.name} ({m.type})</option>
        ))}
      </select>

      {loading && <p style={{ color: '#3498db', fontStyle: 'italic' }}>Updating history...</p>}

      {history.length > 0 && !loading && (
        <div style={{ marginTop: '20px', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            <thead>
              <tr style={{ background: '#9b59b6', color: 'white' }}>
                <th style={thStyle}>Waktu</th>
                <th style={thStyle}>Aksi</th>
                <th style={thStyle}>Detail</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h, i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? '#f8f9fa' : '#fff' }}>
                  <td style={tdStyle}>{new Date(h.date).toLocaleString('id-ID')}</td>
                  <td style={tdStyle}><strong>{h.action}</strong></td>
                  <td style={tdStyle}>{h.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && history.length === 0 && !loading && (
        <p style={{ color: '#7f8c8d', fontStyle: 'italic' }}>Belum ada riwayat. Coba buat Work Order dulu!</p>
      )}
    </div>
  );
};

const thStyle = { padding: '14px', textAlign: 'left', fontWeight: 'bold' };
const tdStyle = { padding: '12px 14px', borderBottom: '1px solid #eee' };

export default History;