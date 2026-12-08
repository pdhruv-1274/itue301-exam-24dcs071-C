const mongoose = require("mongoose");
const Parcel = require("../models/Parcel");
const Hub = require("../models/Hub");
const Customer = require("../models/Customer");
const parcelEvents = require("../events/parcelEvents");

const FLOW = ["booked", "in-transit", "out-for-delivery", "delivered"];

function generateTrackingId() {
  const randomPart = Math.floor(100000 + Math.random() * 900000);
  return `SP${randomPart}`;
}

async function bookParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType = "standard" } = req.body;

    if (!originHubId || !mongoose.Types.ObjectId.isValid(originHubId)) {
      return res.status(400).json({
        success: false,
        message: "Valid originHubId is required.",
      });
    }

    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(400).json({
        success: false,
        message: "Origin hub does not exist.",
      });
    }

    if (!hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: "Selected origin hub is currently not operational.",
      });
    }

    const numericWeight = Number(weightKg);
    const charge = Math.round(
      (50 + 20 * numericWeight) * (serviceType === "express" ? 1.5 : 1)
    );

    let parcel = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        parcel = await Parcel.create({
          trackingId: generateTrackingId(),
          customerId: req.user.id,
          originHubId: hub._id,
          destinationCity: destinationCity.trim(),
          weightKg: numericWeight,
          serviceType,
          charge,
          status: "booked",
        });
        break;
      } catch (err) {
        if (err.code === 11000 && err.keyPattern?.trackingId && attempt < 4) {
          continue;
        }
        throw err;
      }
    }

    const customer = await Customer.findById(req.user.id).select("email");
    parcelEvents.emit("parcel-booked", {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer?.email || "unknown",
    });

    res.status(201).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
}

async function getMyParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate("originHubId", "name city");

    res.status(200).json({ success: true, parcels });
  } catch (err) {
    next(err);
  }
}

async function cancelParcel(req, res, next) {
  try {
    const existing = await Parcel.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Parcel not found.",
      });
    }

    if (existing.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to cancel this parcel.",
      });
    }

    const updated = await Parcel.findOneAndUpdate(
      { _id: req.params.id, customerId: req.user.id, status: "booked" },
      { $set: { status: "cancelled" } },
      { new: true }
    );

    if (!updated) {
      return res.status(400).json({
        success: false,
        message: "Only parcels with 'booked' status can be cancelled.",
      });
    }

    res.status(200).json({ success: true, parcel: updated });
  } catch (err) {
    next(err);
  }
}

async function updateParcelStatus(req, res, next) {
  try {
    const { status: nextStatus } = req.body;
    const identifier = req.params.id;

    if (!FLOW.includes(nextStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid target status.",
      });
    }

    const query = mongoose.Types.ObjectId.isValid(identifier)
      ? { _id: identifier }
      : /^SP\d+$/i.test(identifier)
      ? { trackingId: identifier.toUpperCase() }
      : null;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Invalid parcel ID or tracking ID format.",
      });
    }

    const parcel = await Parcel.findOne(query);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: "Parcel not found.",
      });
    }

    const currentIndex = FLOW.indexOf(parcel.status);
    const nextIndex = FLOW.indexOf(nextStatus);

    if (currentIndex === -1 || nextIndex !== currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: `Cannot transition parcel from '${parcel.status}' to '${nextStatus}'.`,
      });
    }

    const updated = await Parcel.findOneAndUpdate(
      { _id: parcel._id, status: parcel.status },
      { $set: { status: nextStatus } },
      { new: true }
    );

    if (!updated) {
      return res.status(409).json({
        success: false,
        message: "Parcel status was modified concurrently. Please retry.",
      });
    }

    res.status(200).json({ success: true, parcel: updated });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  bookParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
};
