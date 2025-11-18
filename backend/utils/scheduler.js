const MaintenanceTask = require('../models/MaintenanceTask');

async function sendReminders() {
  const now = new Date();
  const due = await MaintenanceTask.find({
    dueDate: { $lte: now },
    reminderSent: false
  }).populate('machine component');

  for (const task of due) {
    console.log(`REMINDER: Maintenance due!`);
    console.log(`   Machine: ${task.machine.name}`);
    console.log(`   Component: ${task.component?.name || 'N/A'}`);
    console.log(`   Type: ${task.type}, Due: ${task.dueDate.toLocaleString()}`);
    console.log('---');

    task.reminderSent = true;
    await task.save();
  }
}

module.exports = { sendReminders };