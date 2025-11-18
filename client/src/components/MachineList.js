// D:\cmms\client\src\components\MachineList.js
import React, { useEffect, useState } from 'react';
import { getMachines, downloadReport } from '../api';

const MachineList = () => {
  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMachines()
      .then(res => {
        setMachines(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleDownload = async (id, name) => {
    try {
      const res = await downloadReport(id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `CMSS_${name}_FULL.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Download gagal!');
    }
  };

  if (loading) return <p style={{ textAlign: 'center', color: '#3498db' }}>Loading mesin...</p>;

  return (
    <div style={{ margin: '20px 0', fontFamily: 'Arial, sans-serif' }}>
      <h2 style={{ color: '#2c3e50', textAlign: 'center' }}>4 Mesin Otomasi</h2>
      {machines.length === 0 ? (
        <p style={{ color: '#7f8c8d', textAlign: 'center' }}>
          Tidak ada mesin. Jalankan <code>npm run seed</code> di backend.
        </p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '15px' }}>
          {machines.map(m => {
            // Cek status komponen
            const hasBroken = m.components.some(c => c.status === 'Broken');
            const hasNeedsMaintenance = m.components.some(c => c.status === 'Needs Maintenance');
            const hasOverdue = m.components.some(c => {
              if (!c.lastMaintenance) return false;
              const daysSince = Math.floor((new Date() - new Date(c.lastMaintenance)) / (1000 * 60 * 60 * 24));
              return daysSince > 365; // 1 tahun
            });

            return (
              <div key={m._id} style={{
                border: hasBroken ? '3px solid #e74c3c' : 
                        hasNeedsMaintenance || hasOverdue ? '3px solid #f39c12' : 
                        '1px solid #ddd',
                borderRadius: '12px',
                padding: '16px',
                background: '#f9f9f9',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                position: 'relative'
              }}>
                {/* ALERT DI ATAS KARTU */}
                {hasBroken && (
                  <div style={{ 
                    position: 'absolute', top: '-12px', right: '10px', 
                    background: '#e74c3c', color: 'white', 
                    padding: '4px 10px', borderRadius: '12px', 
                    fontSize: '12px', fontWeight: 'bold', 
                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                  }}>
                    BROKEN!
                  </div>
                )}
                {hasNeedsMaintenance && (
                  <div style={{ 
                    position: 'absolute', top: '-12px', right: '10px', 
                    background: '#f39c12', color: 'white', 
                    padding: '4px 10px', borderRadius: '12px', 
                    fontSize: '12px', fontWeight: 'bold'
                  }}>
                    MAINTENANCE!
                  </div>
                )}
                {hasOverdue && (
                  <div style={{ 
                    position: 'absolute', top: '-12px', right: '10px', 
                    background: '#e67e22', color: 'white', 
                    padding: '4px 10px', borderRadius: '12px', 
                    fontSize: '12px', fontWeight: 'bold'
                  }}>
                    OVERDUE!
                  </div>
                )}

                <h3 style={{ margin: '0 0 8px', color: '#2c3e50' }}>
                  {m.name} <small style={{ color: '#7f8c8d', fontWeight: 'normal' }}>({m.type})</small>
                </h3>

                <button
                  onClick={() => handleDownload(m._id, m.name)}
                  style={{
                    background: '#3498db',
                    color: 'white',
                    border: 'none',
                    padding: '10px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    width: '100%',
                    fontWeight: 'bold'
                  }}
                >
                  Download PDF Report
                </button>

                <details style={{ marginTop: '12px' }}>
                  <summary style={{ cursor: 'pointer', color: '#2980b9', fontWeight: 'bold', fontSize: '15px' }}>
                    10 Komponen
                  </summary>
                  <ul style={{ margin: '10px 0', paddingLeft: '20px' }}>
                    {m.components.map(c => {
                      const daysSinceLast = c.lastMaintenance 
                        ? Math.floor((new Date() - new Date(c.lastMaintenance)) / (1000 * 60 * 60 * 24))
                        : null;
                      const overdue = daysSinceLast && daysSinceLast > 365;

                      return (
                        <li key={c._id} style={{ 
                          fontSize: '14px', 
                          margin: '6px 0',
                          display: 'flex',
                          alignItems: 'center',
                          color: c.status === 'Broken' ? '#e74c3c' : 
                                 c.status === 'Needs Maintenance' || overdue ? '#f39c12' : 'inherit',
                          fontWeight: c.status === 'Broken' || overdue ? 'bold' : 'normal'
                        }}>
                          {c.status === 'Broken' && <span style={{ marginRight: '8px', fontSize: '16px' }}>BROKEN!</span>}
                          {c.status === 'Needs Maintenance' && <span style={{ marginRight: '8px', fontSize: '16px' }}>MAINTENANCE!</span>}
                          {overdue && <span style={{ marginRight: '8px', fontSize: '16px' }}>OVERDUE!</span>}
                          <strong>{c.name}</strong>: 
                          <span style={{ marginLeft: '4px', color: c.status === 'Operational' ? '#27ae60' : '#e74c3c' }}>
                            {c.status}
                          </span>
                          {overdue && <span style={{ marginLeft: '6px', fontSize: '12px', color: '#e74c3c' }}>
                            ({daysSinceLast} hari)
                          </span>}
                        </li>
                      );
                    })}
                  </ul>
                </details>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MachineList;