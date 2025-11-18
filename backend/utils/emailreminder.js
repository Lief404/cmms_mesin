// D:\cmms\backend\utils\emailReminder.js
const nodemailer = require('nodemailer');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

// === KONEKSI DB ===
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Terhubung (Reminder)');
  } catch (err) {
    console.error('MongoDB Gagal:', err.message);
    process.exit(1);
  }
};

// === LOAD MODEL ===
require('../models/Machine');
require('../models/component');
require('../models/MaintenanceTask');

const MaintenanceTask = mongoose.model('MaintenanceTask');
const Machine = mongoose.model('Machine');

// === TRANSPORTER (PAKAI EMAIL KAMU) ===
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'aliefmuhammad916@gmail.com',
    pass: 'naiu qxvf ecbh qyyn'  // SUDAH BENAR!
  }
});

// === FUNGSI UTAMA: KIRIM REMINDER ===
const sendReminder = async (forceMachineId = null) => {
  try {
    await connectDB();

    const now = new Date();
    const oneMonthLater = new Date(now);
    oneMonthLater.setMonth(now.getMonth() + 1);

    console.log(`Reminder: Mulai kirim pada ${now.toLocaleString('id-ID')}`);

    let query = {
      dueDate: { $gte: now, $lte: oneMonthLater },
      reminderSent: { $ne: true }  // Hanya yang belum dikirim
    };

    if (forceMachineId) {
      query.machine = forceMachineId;
      console.log(`FORCE: Kirim untuk mesin ID: ${forceMachineId}`);
    }

    const tasks = await MaintenanceTask.find(query)
      .populate({
        path: 'machine',
        populate: { path: 'components' }
      })
      .populate('component');

    if (tasks.length === 0) {
      console.log('Tidak ada jadwal yang perlu reminder.');
      mongoose.connection.close();
      return { sent: 0 };
    }

    let sent = 0;

    for (const task of tasks) {
      const machine = task.machine;
      const dueDate = new Date(task.dueDate);
      const daysLeft = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));
      const isUrgent = daysLeft <= 7 && daysLeft > 0;
      const isOverdue = daysLeft <= 0;

      // Cek email teknisi
      const recipientEmail = machine.technicianEmail || 'aliefmuhammad916@gmail.com'; // fallback ke kamu
      const recipientName = machine.technician || 'Teknisi';

      let urgencyText = '';
      if (isOverdue) {
        urgencyText = `TELAH TERLEWAT ${Math.abs(daysLeft)} HARI!\n\nLAKUKAN MAINTENANCE SEKARANG JUGA!`;
      } else if (isUrgent) {
        urgencyText = `HANYA TERSISA ${daysLeft} HARI!\n\nSEGERA LAKUKAN MAINTENANCE!`;
      } else {
        urgencyText = `Tersisa ${daysLeft} hari.\n\nSilakan persiapkan tim dan peralatan.`;
      }

      const emailText = `Halo ${recipientName},

REMINDER MAINTENANCE - SISTEM CMSS

Mesin: ${machine.name}
Komponen: ${task.component?.name || 'General'}
Tipe: ${task.type}
Jatuh tempo: ${dueDate.toLocaleDateString('id-ID')} (${dueDate.toLocaleString('id-ID', { weekday: 'long' })})

${urgencyText}

Mohon segera dijadwalkan dan dilaporkan setelah selesai.

Terima kasih,
Admin CMSS Otomasi`;

      const subject = `[REMINDER] ${machine.name} - ${task.component?.name || 'General'} (${isOverdue ? 'TERLEWAT!' : daysLeft + ' hari lagi'})`;

      await transporter.sendMail({
        from: '"Admin CMSS" <aliefmuhammad916@gmail.com>',
        to: recipientEmail,  // KE EMAIL TEKNISI!
        subject,
        text: emailText
      });

      console.log(`Email terkirim ke: ${recipientEmail} | ${machine.name} (${daysLeft} hari)`);

      // Tandai sudah dikirim
      task.reminderSent = true;
      await task.save();
      sent++;
    }

    console.log(`Total ${sent} reminder terkirim!`);
    mongoose.connection.close();
    return { sent };

  } catch (err) {
    console.error('Error reminder:', err.message);
    return { sent: 0, error: err.message };
  }
};

// === TES LANGSUNG (node utils/emailReminder.js) ===
if (require.main === module) {
  console.log('TES: Kirim reminder manual...');
  const FORCE_ID = null; // null = kirim semua, atau isi ID mesin
  sendReminder(FORCE_ID).then(result => {
    console.log('SELESAI:', result);
    process.exit(0);
  });
}

module.exports = { sendReminder };