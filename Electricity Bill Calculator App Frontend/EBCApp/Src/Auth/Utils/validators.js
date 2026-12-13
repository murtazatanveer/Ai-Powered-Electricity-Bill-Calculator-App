const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateEmail = (value) => {
  if (!value || !String(value).trim()) return "Email is required";
  if (!EMAIL_REGEX.test(String(value).trim())) {
    return "Enter a valid email address";
  }
  return "";
};
