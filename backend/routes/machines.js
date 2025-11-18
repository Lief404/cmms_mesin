// D:\cmms\backend\routes\machines.js
const express = require('express');
const router = express.Router();
const Machine = require('../models/Machine');

// === GET SEMUA MESIN (untuk tabel teknisi & dropdown) ===
router.get('/', async (req, res) => {
  try {
    const machines = await Machine.find()
      .populate('components')
      .sort({ name: 1 }); // Urutkan alfabet
    res.json(machines);
  } catch (err) {
    console.error('Error GET machines:', err);
    res.status(500).json({ message: 'Gagal mengambil data mesin', error: err.message });
  }
});

// === GET SATU MESIN (opsional) ===
router.get('/:id', async (req, res) => {
  try {
    const machine = await Machine.findById(req.params.id).populate('components');
    if (!machine) return res.status(404).json({ error: 'Mesin tidak ditemukan' });
    res.json(machine);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// === UPDATE TEKNISI MESIN (PATCH) ===
// Digunakan oleh: TechnicianManager.js
router.patch('/:id', async (req, res) => {
  try {
    const { technician, technicianEmail } = req.body;

    // Validasi email sederhana
    if (technicianEmail && !technicianEmail.includes('@')) {
      return res.status(400).json({ error: 'Email tidak valid!' });
    }

    const updatedMachine = await Machine.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          technician: technician || '',
          technicianEmail: technicianEmail || ''
        }
      },
      { 
        new: true,          // Kembalikan data terbaru
        runValidators: true // Jalankan validasi schema
      }
    ).populate('components');

    if (!updatedMachine) {
      return res.status(404).json({ error: 'Mesin tidak ditemukan' });
    }

    console.log(`Teknisi diperbarui → ${updatedMachine.name}: ${technician} (${technicianEmail})`);
    res.json({
      message: 'Teknisi berhasil diperbarui!',
      machine: updatedMachine
    });

  } catch (err) {
    console.error('Error PATCH teknisi:', err);
    res.status(500).json({ 
      error: 'Gagal menyimpan teknisi', 
      details: err.message 
    });
  }
});

// === HAPUS TEKNISI (opsional, bisa pakai PATCH juga) ===
router.delete('/:id/technician', async (req, res) => {
  try {
    const updated = await Machine.findByIdAndUpdate(
      req.params.id,
      { $unset: { technician: "", technicianEmail: "" } },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: 'Mesin tidak ditemukan' });
    res.json({ message: 'Teknisi dihapus', machine: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;