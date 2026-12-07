const EventEmitter = require('events');

const taskEmitter = new EventEmitter();

function scheduleNotification(action, payload) {
  console.log(`[EVENT QUEUED] ${action} for task "${payload.title}" (${payload.taskId})`);
  const timer = setTimeout(() => {
    console.log(
      `[BACKGROUND NOTIFICATION] ${action}: "${payload.title}" (User: ${payload.userId}) delivered at ${new Date().toISOString()}`
    );
  }, 2500);
  if (typeof timer.unref === 'function') {
    timer.unref();
  }
}

taskEmitter.on('taskCreated', (payload) => {
  scheduleNotification('Task Created', payload);
});

taskEmitter.on('taskDeleted', (payload) => {
  scheduleNotification('Task Deleted', payload);
});

module.exports = taskEmitter;
