// D:\cmms\backend\server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const cron = require('node-cron');

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// === LOAD MODELS ===
require('./models/Machine');
require('./models/component');
require('./models/workorder');
require('./models/MaintenanceTask'); // CASE-SENSITIVE! Pastikan nama file = MaintenanceTask.js
// ========================================

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error('MongoDB Error:', err));

// === AUTO RESET SETIAP 5 DETIK (UNTUK DEMO REAL-TIME) ===
setInterval(async () => {
  try {
    const MaintenanceTask = mongoose.model('MaintenanceTask');
    await MaintenanceTask.updateMany({}, { $set: { reminderSent: false } });
    console.log('RESET: reminderSent = false (setiap 5 detik)');
  } catch (err) {
    console.error('Reset gagal:', err.message);
  }
}, 5000); // 5 detik

// Routes
app.use('/api/machines', require('./routes/machines'));
app.use('/api/workorders', require('./routes/workorders'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/reminder', require('./routes/reminder'));

// === CRON JOB: Kirim reminder otomatis jam 08:00 pagi ===
const { sendReminder } = require('./utils/emailReminder'); // PASTIKAN NAMA FILE: emailReminder.js

cron.schedule('0 8 * * *', () => {
  console.log('CRON: Mengecek reminder harian...');
  sendReminder(); // Kirim ke semua jadwal dalam 30 hari
}, {
  scheduled: true,
  timezone: "Asia/Jakarta"
});

// Start server
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
  console.log(`Auto reset reminderSent setiap 5 detik`);
  console.log(`Cron job aktif: 08:00 WIB setiap hari`);
});