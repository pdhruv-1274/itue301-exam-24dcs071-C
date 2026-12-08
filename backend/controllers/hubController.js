const Hub = require("../models/Hub");
const cache = require("../config/cache");

const HUBS_CACHE_KEY = "hubs:all";

async function getHubs(req, res, next) {
  try {
    const cachedHubs = cache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set("X-Cache", "HIT");
      return res.status(200).json({ success: true, hubs: cachedHubs });
    }

    const hubs = await Hub.find().sort({ name: 1 });
    cache.set(HUBS_CACHE_KEY, hubs);
    res.set("X-Cache", "MISS");
    res.status(200).json({ success: true, hubs });
  } catch (err) {
    next(err);
  }
}

async function toggleHubStatus(req, res, next) {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: "Hub not found.",
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();
    cache.del(HUBS_CACHE_KEY);

    res.status(200).json({ success: true, hub });
  } catch (err) {
    next(err);
  }
}

module.exports = { getHubs, toggleHubStatus };
