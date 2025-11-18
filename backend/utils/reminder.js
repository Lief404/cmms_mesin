// D:\cmms\backend\utils\reminder.js
const MaintenanceTask = require('../models/MaintenanceTask');
const cron = require('node-cron');

const sendReminder = async () => {
  const now = new Date();
  const oneMonthLater = new Date(now);
  oneMonthLater.setMonth(now.getMonth() + 1);

  const tasks = await MaintenanceTask.find({
    dueDate: { $gte: now, $lte: oneMonthLater },
    reminderSent: false
  }).populate('machine component');

  tasks.forEach(async (task) => {
    console.log(`REMINDER: ${task.machine.name} - ${task.component?.name || 'General'} jatuh tempo ${task.dueDate.toLocaleDateString('id-ID')}`);
    // NANTI BISA TAMBAH EMAIL / NOTIFIKASI
    task.reminderSent = true;
    await task.save();
  });
};

// Jalankan setiap hari jam 8 pagi
cron.schedule('0 8 * * *', sendReminder);

module.exports = { sendReminder };