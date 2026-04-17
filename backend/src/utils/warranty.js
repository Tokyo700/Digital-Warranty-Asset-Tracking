const calculateWarranty = (purchaseDate, warrantyPeriodMonths) => {
  const baseDate = new Date(purchaseDate);
  const expiryDate = new Date(baseDate);
  expiryDate.setMonth(expiryDate.getMonth() + Number(warrantyPeriodMonths));

  const now = new Date();
  const diffDays = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24));

  let status = "active";
  if (diffDays < 0) status = "expired";
  else if (diffDays <= 30) status = "expiring";

  return { expiryDate, status };
};

module.exports = { calculateWarranty };
