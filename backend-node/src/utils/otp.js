export const generateOTP = () => {
  const length = parseInt(process.env.OTP_LENGTH) || 6;
  const min = Math.pow(10, length - 1);
  const max = Math.pow(10, length) - 1;
  return Math.floor(min + Math.random() * (max - min + 1)).toString();
};

export const getOTPExpiry = () => {
  const minutes = parseInt(process.env.OTP_EXPIRE_MINUTES) || 5;
  return new Date(Date.now() + minutes * 60 * 1000);
};

export const isOTPExpired = (expiresAt) => {
  return new Date() > new Date(expiresAt);
};
