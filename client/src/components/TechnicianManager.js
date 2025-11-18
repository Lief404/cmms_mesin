import React, { useState, useEffect } from 'react';

const TechnicianManager = ({ onClose }) => {
  const [machines, setMachines] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchMachines();
  }, []);

  const fetchMachines = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/machines');
      const data = await res.json();
      setMachines(data);
    } catch (err) {
      setMessage('Gagal ambil data');
    }
  };

  const handleSave = async (id) => {
    if (!editEmail.trim()) {
      setMessage('Email wajib diisi!');
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/api/machines/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          technician: editName, 
          technicianEmail: editEmail 
        })
      });

      if (res.ok) {
        setMessage('Teknisi berhasil diperbarui!');
        setEditingId(null);
        fetchMachines();
      } else {
        setMessage('Gagal menyimpan');
      }
    } catch {
      setMessage('Error server');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus teknisi dari mesin ini?')) return;

    try {
      await fetch(`http://localhost:5000/api/machines/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ technician: '', technicianEmail: '' })
      });
      setMessage('Teknisi dihapus');
      fetchMachines();
    } catch {
      setMessage('Gagal hapus');
    }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999
    }}>
      <div style={{
        background: 'white', width: '90%', maxWidth: '900px', maxHeight: '90vh',
        borderRadius: '16px', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.4)'
      }}>
        <div style={{ padding: '20px', background: '#27ae60', color: 'white' }}>
          <h2 style={{ margin: 0, textAlign: 'center', fontSize: '1.8rem' }}>
            Daftar Teknisi Mesin
          </h2>
        </div>

        <div style={{ padding: '20px', overflowY: 'auto', maxHeight: '70vh' }}>
          {message && (
            <div style={{
              padding: '12px', marginBottom: '15px', borderRadius: '8px',
              background: message.includes('berhasil') || message.includes('diperbarui') || message.includes('dihapus') 
                ? '#d4edda' : '#f8d7da',
              color: message.includes('berhasil') || message.includes('diperbarui') || message.includes('dihapus') 
                ? '#155724' : '#721c24',
              textAlign: 'center'
            }}>
              {message}
            </div>
          )}

          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8f9fa' }}>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #dee2e6' }}>Mesin</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #dee2e6' }}>Nama Teknisi</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #dee2e6' }}>Email</th>
                <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {machines.map(m => (
                <tr key={m._id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '12px' }}>
                    <strong>{m.name}</strong><br/>
                    <small style={{ color: '#666' }}>{m.type || 'Mesin'}</small>
                  </td>
                  <td style={{ padding: '12px' }}>
                    {editingId === m._id ? (
                      <input
                        type="text"
                        value={editName}
                        onChange={e => setEditName(e.target.value)}
                        placeholder="Nama teknisi"
                        style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #ccc' }}
                      />
                    ) : (
                      m.technician || <span style={{ color: '#999' }}>Belum diatur</span>
                    )}
                  </td>
                  <td style={{ padding: '12px' }}>
                    {editingId === m._id ? (
                      <input
                        type="email"
                        value={editEmail}
                        onChange={e => setEditEmail(e.target.value)}
                        placeholder="email@contoh.com"
                        style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #ccc' }}
                      />
                    ) : (
                      m.technicianEmail ? (
                        <a href={`mailto:${m.technicianEmail}`} style={{ color: '#27ae60' }}>
                          {m.technicianEmail}
                        </a>
                      ) : <span style={{ color: '#999' }}>Belum diatur</span>
                    )}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    {editingId === m._id ? (
                      <>
                        <button onClick={() => handleSave(m._id)} style={{
                          background: '#27ae60', color: 'white', border: 'none',
                          padding: '8px 12px', margin: '0 4px', borderRadius: '6px', cursor: 'pointer'
                        }}>Simpan</button>
                        <button onClick={() => setEditingId(null)} style={{
                          background: '#6c757d', color: 'white', border: 'none',
                          padding: '8px 12px', margin: '0 4px', borderRadius: '6px', cursor: 'pointer'
                        }}>Batal</button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => {
                          setEditingId(m._id);
                          setEditName(m.technician || '');
                          setEditEmail(m.technicianEmail || '');
                        }} style={{
                          background: '#007bff', color: 'white', border: 'none',
                          padding: '8px 12px', margin: '0 4px', borderRadius: '6px', cursor: 'pointer'
                        }}>Edit</button>
                        {m.technicianEmail && (
                          <button onClick={() => handleDelete(m._id)} style={{
                            background: '#dc3545', color: 'white', border: 'none',
                            padding: '8px 12px', margin: '0 4px', borderRadius: '6px', cursor: 'pointer'
                          }}>Hapus</button>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ padding: '20px', textAlign: 'center', borderTop: '1px solid #eee' }}>
          <button onClick={onClose} style={{
            background: '#6c757d', color: 'white', padding: '12px 30px',
            border: 'none', borderRadius: '8px', fontSize: '1.1rem', cursor: 'pointer'
          }}>
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

export default TechnicianManager;