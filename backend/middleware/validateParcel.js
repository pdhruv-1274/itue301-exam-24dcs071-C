function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (typeof destinationCity !== "string" || !destinationCity.trim()) {
    return res.status(400).json({
      success: false,
      message: "destinationCity must be a non-empty string.",
    });
  }

  const weight = Number(weightKg);
  if (Number.isNaN(weight) || typeof weightKg === "boolean" || weightKg === "" || weightKg === null) {
    return res.status(400).json({
      success: false,
      message: "weightKg must be a valid number.",
    });
  }

  if (serviceType !== undefined && !["standard", "express"].includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: "serviceType must be either 'standard' or 'express'.",
    });
  }

  next();
}

module.exports = validateParcel;
