module.exports = {
  success: (data = null, message = 'OK') => ({
    success: true,
    message,
    data,
  }),
  error: (message = 'Error', errors = null) => ({
    success: false,
    message,
    errors,
  }),
};
