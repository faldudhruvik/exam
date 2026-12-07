const NodeCache = require('node-cache');

const ttlSeconds = Number(process.env.CACHE_TTL_SECONDS) || 60;
const cache = new NodeCache({ stdTTL: ttlSeconds, checkperiod: 120 });

function getTaskCacheKey(userId) {
  return `tasks_${userId.toString()}`;
}

function invalidateUserTasksCache(userId) {
  const key = getTaskCacheKey(userId);
  cache.del(key);
}

module.exports = {
  cache,
  getTaskCacheKey,
  invalidateUserTasksCache,
};
