/**
 * Client-side regex validation — mirror backend/src/utils/validators.js.
 */

export const PATTERNS = {
  objectId: /^[a-f\d]{24}$/i,
  email: /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i,
  password: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&._\-]{8,128}$/,
  name: /^[A-Za-z][A-Za-z\s'.-]{1,79}$/,
  productName: /^[A-Za-z0-9][A-Za-z0-9\s\-_.,&()]{1,119}$/,
  warrantyMonths: /^(?:[1-9]|1[0-9]|2[0-4])$/,
  dateYmd: /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,
  requirement: /^[\s\S]{1,500}$/,
  requirementOptional: /^[\s\S]{0,500}$/,
  maintenanceDescription: /^[\s\S]{5,2000}$/,
  role: /^(user|admin)$/,
};

export const isValidCalendarDate = (ymd) => {
  if (!PATTERNS.dateYmd.test(ymd)) return false;
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
};

export const validateEmail = (v) => (PATTERNS.email.test(String(v).trim()) ? null : "Invalid email format");
export const validatePassword = (v) =>
  PATTERNS.password.test(v) ? null : "Password must be 8–128 chars with at least one letter and one number";
export const validateLoginPassword = (v) => {
  const s = typeof v === "string" ? v : "";
  if (s.trim().length < 1 || s.length > 128) return "Password is required";
  return null;
};
export const validateName = (v) =>
  PATTERNS.name.test(String(v).trim()) ? null : "Name must be 2–80 letters (spaces, apostrophe, period, hyphen allowed)";
export const validateProductName = (v) =>
  PATTERNS.productName.test(String(v).trim()) ? null : "Product name must be 2–120 valid characters";
export const validatePurchaseDate = (v) => {
  const s = String(v).trim();
  if (!PATTERNS.dateYmd.test(s) || !isValidCalendarDate(s)) return "Invalid date (YYYY-MM-DD)";
  return null;
};
export const validateWarrantyMonths = (v) =>
  PATTERNS.warrantyMonths.test(String(v).trim()) ? null : "Warranty must be 1–24 months";
export const validateRequirement = (v) =>
  PATTERNS.requirement.test(String(v)) ? null : "Requirement must be 1–500 characters";
export const validateEditedRequirement = (v) =>
  PATTERNS.requirement.test(String(v).trim()) ? null : "Edited text must be 1–500 characters";
export const validateMaintenanceDescription = (v) =>
  PATTERNS.maintenanceDescription.test(String(v).trim()) ? null : "Description must be 5–2000 characters";
export const validateRole = (v) => (PATTERNS.role.test(String(v)) ? null : "Invalid role");
