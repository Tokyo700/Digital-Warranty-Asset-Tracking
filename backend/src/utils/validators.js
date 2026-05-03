/**
 * Shared regex-based validation (keep in sync with frontend/src/utils/validation.js).
 */

const OBJECT_ID = /^[a-f\d]{24}$/i;
const EMAIL = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i;
const PASSWORD = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&._\-]{8,128}$/;
const NAME = /^[A-Za-z][A-Za-z\s'.-]{1,79}$/;
const PRODUCT_NAME = /^[A-Za-z0-9][A-Za-z0-9\s\-_.,&()]{1,119}$/;
const WARRANTY_MONTHS = /^(?:[1-9]|1[0-9]|2[0-4])$/;
const DATE_YYYY_MM_DD = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const REQUIREMENT = /^[\s\S]{1,500}$/;
const REQUIREMENT_OPTIONAL = /^[\s\S]{0,500}$/;
const MAINT_DESC = /^[\s\S]{5,2000}$/;
const ROLE = /^(user|admin)$/;

const isValidCalendarDate = (ymd) => {
  if (!DATE_YYYY_MM_DD.test(ymd)) return false;
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
};

const validateObjectId = (id) => (typeof id === "string" && OBJECT_ID.test(id) ? null : "Invalid id");

const validateRegisterBody = ({ name, email, password, role }) => {
  if (!name || !NAME.test(name.trim())) return "Name must be 2–80 letters (spaces, apostrophe, period, hyphen allowed)";
  if (!email || !EMAIL.test(email.trim())) return "Invalid email format";
  if (!password || !PASSWORD.test(password)) return "Password must be 8–128 chars and include at least one letter and one number";
  if (role != null && role !== "" && !ROLE.test(String(role))) return "Invalid role";
  return null;
};

const validateLoginBody = ({ email, password }) => {
  if (!email || !EMAIL.test(String(email).trim())) return "Invalid email format";
  if (typeof password !== "string" || password.trim().length < 1 || password.length > 128) {
    return "Password is required";
  }
  return null;
};

const validateProductCreate = ({ productName, purchaseDate, warrantyPeriod, currentRequirement }) => {
  if (!productName || !PRODUCT_NAME.test(String(productName).trim())) {
    return "Product name must be 2–120 characters (letters, numbers, basic punctuation)";
  }
  const pd = String(purchaseDate || "").trim();
  if (!pd || !DATE_YYYY_MM_DD.test(pd) || !isValidCalendarDate(pd)) return "Invalid purchase date (use YYYY-MM-DD)";
  const wp = String(warrantyPeriod ?? "").trim();
  if (!WARRANTY_MONTHS.test(wp)) return "Warranty must be 1–24 months";
  const cr = String(currentRequirement ?? "").trim();
  if (!REQUIREMENT.test(cr)) return "Current requirement must be 1–500 characters";
  return null;
};

const validateProductUpdate = (body) => {
  const { productName, purchaseDate, warrantyPeriod, currentRequirement, editedRequirement, clearEdited } = body;
  if (productName != null && productName !== "") {
    if (!PRODUCT_NAME.test(String(productName).trim())) return "Invalid product name";
  }
  if (purchaseDate != null && purchaseDate !== "") {
    const pd = String(purchaseDate).trim();
    if (!DATE_YYYY_MM_DD.test(pd) || !isValidCalendarDate(pd)) return "Invalid purchase date";
  }
  if (warrantyPeriod != null && warrantyPeriod !== "") {
    if (!WARRANTY_MONTHS.test(String(warrantyPeriod).trim())) return "Invalid warranty period";
  }
  if (currentRequirement != null) {
    const cr = String(currentRequirement).trim();
    if (!REQUIREMENT_OPTIONAL.test(cr)) return "Requirement too long (max 500)";
    if (cr.length > 0 && !REQUIREMENT.test(cr)) return "Current requirement must be 1–500 characters when provided";
  }
  if (editedRequirement != null && editedRequirement !== "") {
    const er = String(editedRequirement).trim();
    if (!REQUIREMENT.test(er)) return "Edited requirement must be 1–500 characters";
  }
  if (clearEdited != null && clearEdited !== "" && typeof clearEdited !== "boolean" && clearEdited !== "true" && clearEdited !== "false") {
    return "clearEdited must be boolean";
  }
  return null;
};

const validateMaintenanceBody = ({ serviceDate, description }) => {
  const sd = String(serviceDate || "").trim();
  if (!sd || !DATE_YYYY_MM_DD.test(sd) || !isValidCalendarDate(sd)) return "Invalid service date";
  const desc = String(description || "").trim();
  if (!MAINT_DESC.test(desc)) return "Description must be 5–2000 characters";
  return null;
};

module.exports = {
  OBJECT_ID,
  EMAIL,
  PASSWORD,
  NAME,
  PRODUCT_NAME,
  WARRANTY_MONTHS,
  DATE_YYYY_MM_DD,
  REQUIREMENT,
  validateObjectId,
  validateRegisterBody,
  validateLoginBody,
  validateProductCreate,
  validateProductUpdate,
  validateMaintenanceBody,
  isValidCalendarDate,
};
