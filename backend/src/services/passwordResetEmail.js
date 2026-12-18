export const isPasswordResetEmailConfigured = () => false;

export const sendPasswordResetEmail = async () => {
  const error = new Error('Password reset email delivery is not configured');
  error.code = 'EMAIL_DELIVERY_NOT_CONFIGURED';
  throw error;
};
