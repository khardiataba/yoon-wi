const APP_COMMISSION_PERCENT = 10

const roundToNearestHundred = (value) => Math.max(0, Math.round(value / 100) * 100)

const STUDENT_BUS_FARES = {
  marche: 150,
  ville: 200
}

const VEHICLE_FARE_CONFIG = {
  Moto: { multiplier: 0.72, minimum: 1200 },
  Voiture: { multiplier: 1, minimum: 1800 },
  Utilitaire: { multiplier: 1.35, minimum: 2800 }
}

const normalizeStudentBusZone = (value) => {
  const zone = String(value || "").trim().toLowerCase()
  if (!zone) return null
  if (zone.includes("marche") || zone.includes("march") || zone.includes("police")) return "marche"
  if (zone.includes("ville") || zone.includes("city")) return "ville"
  return null
}

const computeStudentBusFare = (zone) => {
  const normalized = normalizeStudentBusZone(zone)
  if (!normalized) return null
  return STUDENT_BUS_FARES[normalized]
}

const normalizeVehicleType = (vehicleType) => {
  const normalized = String(vehicleType || "").trim()
  return VEHICLE_FARE_CONFIG[normalized] ? normalized : "Voiture"
}

const computeRideFare = (distanceKm = 0, durationMin = 0, vehicleType = "Voiture") => {
  const safeDistance = Math.max(0, Number(distanceKm) || 0)
  const safeDuration = Math.max(0, Number(durationMin) || 0)
  const normalizedVehicle = normalizeVehicleType(vehicleType)
  const config = VEHICLE_FARE_CONFIG[normalizedVehicle]

  const baseFare = 900
  const includedKm = 1.2
  const extraKm = Math.max(0, safeDistance - includedKm)
  const distanceComponent = extraKm * 220
  const timeComponent = safeDuration * 18
  const rawFare = (baseFare + distanceComponent + timeComponent) * config.multiplier

  return Math.max(config.minimum, roundToNearestHundred(rawFare))
}

const attachCommission = (grossAmount, percent) => {
  const safeGross = Math.max(0, Number(grossAmount) || 0)
  const safePercent = Math.max(0, Number(percent) || 0)
  const appCommissionAmount = Math.max(0, Math.round((safeGross * safePercent) / 100))

  return {
    appCommissionPercent: safePercent,
    appCommissionAmount,
    providerNetAmount: Math.max(0, safeGross - appCommissionAmount)
  }
}

const rideCommission = (price) => attachCommission(price, APP_COMMISSION_PERCENT)
const serviceCommission = (price) => attachCommission(price, APP_COMMISSION_PERCENT)


module.exports = {
  computeRideFare,
  computeStudentBusFare,
  normalizeStudentBusZone,
  rideCommission,
  serviceCommission,
  STUDENT_BUS_FARES,
  APP_COMMISSION_PERCENT
}
