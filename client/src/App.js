// D:\cmms\client\src\App.js
import React, { useState } from 'react';
import MachineList from './components/MachineList';
import WorkOrderForm from './components/WorkOrderForm';
import History from './components/History';
import ScheduleList from './components/ScheduleList';
import TechnicianManager from './components/TechnicianManager'; // GANTI INI!

function App() {
  const [showTechnicianManager, setShowTechnicianManager] = useState(false);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f0f4f8 0%, #d9e2ec 100%)',
      fontFamily: 'Arial, sans-serif',
      padding: '30px 20px'
    }}>
      <div style={{ maxWidth: '1300px', margin: '0 auto' }}>

        {/* HEADER */}
        <header style={{
          textAlign: 'center',
          marginBottom: '40px',
          padding: '30px',
          background: 'white',
          borderRadius: '16px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
        }}>
          <h1 style={{ 
            fontSize: '2.8rem', 
            color: '#2c3e50', 
            margin: '0 0 10px 0',
            fontWeight: '700'
          }}>
            CMSS - Maintenance System
          </h1>
          <p style={{ color: '#7f8c8d', fontSize: '1.2rem' }}>
            Sistem Otomasi Jadwal, Reminder & Penugasan Teknisi
          </p>
        </header>

        {/* TOMBOL KELOLA TEKNISI */}
        <div style={{ textAlign: 'center', marginBottom: '50px' }}>
          <button
            onClick={() => setShowTechnicianManager(true)}
            style={{
              background: '#27ae60',
              color: 'white',
              border: 'none',
              padding: '20px 50px',
              fontSize: '1.5rem',
              fontWeight: 'bold',
              borderRadius: '14px',
              cursor: 'pointer',
              boxShadow: '0 12px 30px rgba(39,174,96,0.4)',
              transition: 'all 0.3s',
              transform: 'translateY(0)'
            }}
            onMouseEnter={(e) => e.target.style.transform = 'translateY(-5px)'}
            onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
          >
            Kelola Teknisi Mesin
          </button>
        </div>

        {/* KOMPONEN UTAMA */}
        <div style={{ display: 'grid', gap: '30px' }}>
          <div style={{ background: 'white', padding: '30px', borderRadius: '16px', boxShadow: '0 8px 25px rgba(0,0,0,0.1)' }}>
            <MachineList />
          </div>
          <div style={{ background: 'white', padding: '30px', borderRadius: '16px', boxShadow: '0 8px 25px rgba(0,0,0,0.1)' }}>
            <WorkOrderForm />
          </div>
          <div style={{ background: 'white', padding: '30px', borderRadius: '16px', boxShadow: '0 8px 25px rgba(0,0,0,0.1)' }}>
            <ScheduleList />
          </div>
          <div style={{ background: 'white', padding: '30px', borderRadius: '16px', boxShadow: '0 8px 25px rgba(0,0,0,0.1)' }}>
            <History />
          </div>
        </div>

        {/* TABEL TEKNISI (INI YANG BARU!) */}
        {showTechnicianManager && (
          <TechnicianManager 
            onClose={() => setShowTechnicianManager(false)} 
          />
        )}

        {/* FOOTER */}
        <footer style={{
          textAlign: 'center',
          marginTop: '60px',
          color: '#95a5a6',
          fontSize: '1rem',
          padding: '20px'
        }}>
          © 2025 CMSS Otomasi | Dibuat oleh [Nama Kamu] — Tugas Akhir
        </footer>
      </div>
    </div>
  );
}

export default App;