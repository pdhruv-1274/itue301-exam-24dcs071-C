const parcelEvents = require("../events/parcelEvents");

let registered = false;

function registerNotificationListener() {
  if (registered) return;
  registered = true;

  parcelEvents.on("parcel-booked", async (payload) => {
    try {
      const startTs = new Date().toISOString();
      console.log(`[NOTIFY] start ${startTs} — ${payload.trackingId} -> ${payload.destinationCity} (${payload.customerEmail})`);

      await new Promise((resolve) => setTimeout(resolve, 2000));

      const doneTs = new Date().toISOString();
      console.log(`[NOTIFY] done ${doneTs} — ${payload.trackingId}`);
    } catch (err) {
      console.error("[NOTIFY] error:", err.message);
    }
  });
}

module.exports = registerNotificationListener;
