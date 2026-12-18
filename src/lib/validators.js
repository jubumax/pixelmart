export const PASSWORD_RULES = [
    { id: "length", label: "At least 6 characters", test: (p) => p.length >= 6 },
    { id: "lower", label: "One lowercase letter", test: (p) => /[a-z]/.test(p) },
    { id: "upper", label: "One uppercase letter", test: (p) => /[A-Z]/.test(p) },
];

export const isStrongPassword = (password = "") =>
    PASSWORD_RULES.every((rule) => rule.test(password));

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidImageUrl(value) {
    try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
}

export function validateRegister({ name, email, photo, password }) {
    const errors = {};

    if (!name.trim()) errors.name = "Name is required";
    else if (name.trim().length < 2)
        errors.name = "Name must be at least 2 characters";

    if (!email.trim()) errors.email = "Email is required";
    else if (!EMAIL_REGEX.test(email.trim()))
        errors.email = "Enter a valid email address";

    if (photo && !isValidImageUrl(photo))
        errors.photo = "Enter a valid image link (https://...)";

    if (!password) errors.password = "Password is required";
    else if (!isStrongPassword(password))
        errors.password = "Password must meet all the rules below";

    return errors;
}


export function validateLogin({ email, password }) {
  const errors = {};

  if (!email.trim()) errors.email = "Email is required";
  else if (!EMAIL_REGEX.test(email.trim()))
    errors.email = "Enter a valid email address";

  if (!password) errors.password = "Password is required";

  return errors;
}