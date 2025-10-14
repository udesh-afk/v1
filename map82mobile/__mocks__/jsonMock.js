module.exports = {
  name: 'MAP HMS Mobile',
  version: '1.0.0',
  API_BASE: 'http://localhost:8000/api/v1',
  environment: 'test',
  features: {
    attendance_module: true,
    laundry_module: false,
    sports_module: false,
    payments_module: false,
    offline_support: true,
    push_notifications: true,
    analytics: true,
  },
};
