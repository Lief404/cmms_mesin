// D:\cmms\backend\routes\reminder.js
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const MaintenanceTask = mongoose.model('MaintenanceTask');
const Machine = mongoose.model('Machine');

router.post('/send', async (req, res) => {
  try {
    const { machineId } = req.body;
    if (!machineId) return res.status(400).json({ error: 'machineId diperlukan' });

    const machine = await Machine.findById(machineId);
    if (!machine) return res.status(404).json({ error: 'Mesin tidak ditemukan' });
    if (!machine.technicianEmail) {
      return res.status(400).json({ error: 'Email teknisi belum diatur!' });
    }

    const tasks = await MaintenanceTask.find({ machine: machineId })
      .populate('component')
      .sort({ dueDate: 1 });

    if (tasks.length === 0) {
      return res.json({ sent: 0, message: 'Tidak ada jadwal.' });
    }

    const nodemailer = require('nodemailer');
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'aliefmuhammad916@gmail.com',     // EMAIL KAMU (tetap)
        pass: 'naiu qxvf ecbh qyyn'              // APP PASSWORD KAMU (SUDAH BENAR!)
      }
    });

    const now = new Date();
    let sent = 0;

    for (const task of tasks) {
      const dueDate = new Date(task.dueDate);
      const daysLeft = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));
      const isUrgent = daysLeft <= 7 && daysLeft > 0;
      const isOverdue = daysLeft <= 0;

      let urgencyText = '';
      if (isOverdue) {
        urgencyText = `TELAH TERLEWAT ${Math.abs(daysLeft)} HARI!\n\nLAKUKAN MAINTENANCE SEKARANG JUGA!`;
      } else if (isUrgent) {
        urgencyText = `HANYA TERSISA ${daysLeft} HARI!\n\nSEGERA LAKUKAN MAINTENANCE!`;
      } else if (daysLeft <= 30) {
        urgencyText = `Tersisa ${daysLeft} hari.\n\nSegera persiapkan maintenance.`;
      } else {
        urgencyText = `Tersisa ${daysLeft} hari.\n\nJadwal terencana.`;
      }

      const emailText = `Halo ${machine.technician || 'Teknisi'},

REMINDER MAINTENANCE - SISTEM CMSS

Mesin: ${machine.name}
Komponen: ${task.component?.name || 'General'}
Tipe: ${task.type}
Jatuh tempo: ${dueDate.toLocaleDateString('id-ID')} (${dueDate.toLocaleString('id-ID', { weekday: 'long' })})

${urgencyText}

Mohon segera dijadwalkan dan dilaporkan setelah selesai.

Terima kasih,
Admin CMSS
${new Date().toLocaleDateString('id-ID')}`;

      const subject = `[REMINDER] ${machine.name} - ${task.component?.name || 'General'} (${isOverdue ? 'TERLEWAT!' : daysLeft + ' hari lagi'})`;

      await transporter.sendMail({
        from: '"Admin CMSS" <aliefmuhammad916@gmail.com>',
        to: machine.technicianEmail,           // KE EMAIL TEKNISI!
        subject,
        text: emailText
      });

      sent++;
    }

    res.json({
      sent,
      message: `Berhasil kirim ${sent} email ke ${machine.technicianEmail}`
    });

  } catch (err) {
    console.error('Error kirim email:', err.message);
    res.status(500).json({ error: 'Gagal kirim email: ' + err.message });
  }
});

module.exports = router;