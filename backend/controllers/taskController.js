const Task = require('../models/Task');
const taskEmitter = require('../utils/eventEmitter');
const {
  cache,
  getTaskCacheKey,
  invalidateUserTasksCache,
} = require('../utils/cache');

async function getTasks(req, res, next) {
  const startNs = process.hrtime.bigint();
  try {
    const cacheKey = getTaskCacheKey(req.user._id);
    const cachedTasks = cache.get(cacheKey);

    if (cachedTasks) {
      const responseTimeMs = Number(process.hrtime.bigint() - startNs) / 1e6;
      console.log(
        `[CACHE HIT] GET /api/tasks for user ${req.user._id} in ${responseTimeMs.toFixed(2)} ms`
      );
      return res.status(200).json({
        success: true,
        source: 'cache',
        responseTimeMs: Number(responseTimeMs.toFixed(2)),
        count: cachedTasks.length,
        tasks: cachedTasks,
      });
    }

    const tasks = await Task.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();
    cache.set(cacheKey, tasks);

    const responseTimeMs = Number(process.hrtime.bigint() - startNs) / 1e6;
    console.log(
      `[CACHE MISS / DB] GET /api/tasks for user ${req.user._id} in ${responseTimeMs.toFixed(2)} ms`
    );

    res.status(200).json({
      success: true,
      source: 'database',
      responseTimeMs: Number(responseTimeMs.toFixed(2)),
      count: tasks.length,
      tasks,
    });
  } catch (err) {
    next(err);
  }
}

async function createTask(req, res, next) {
  try {
    const { title, description, priority, status, dueDate } = req.body;

    const task = await Task.create({
      title,
      description,
      priority,
      status,
      dueDate,
      userId: req.user._id,
    });

    invalidateUserTasksCache(req.user._id);

    taskEmitter.emit('taskCreated', {
      taskId: task._id.toString(),
      title: task.title,
      userId: req.user._id.toString(),
    });

    res.status(201).json({
      success: true,
      task,
    });
  } catch (err) {
    next(err);
  }
}

async function updateTask(req, res, next) {
  try {
    const { title, description, priority, status, dueDate } = req.body;

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { title, description, priority, status, dueDate },
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found or you are not authorized to update it.',
      });
    }

    invalidateUserTasksCache(req.user._id);

    res.status(200).json({
      success: true,
      task,
    });
  } catch (err) {
    next(err);
  }
}

async function deleteTask(req, res, next) {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found or you are not authorized to delete it.',
      });
    }

    invalidateUserTasksCache(req.user._id);

    taskEmitter.emit('taskDeleted', {
      taskId: task._id.toString(),
      title: task.title,
      userId: req.user._id.toString(),
    });

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getTasks, createTask, updateTask, deleteTask };
