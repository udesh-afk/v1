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
  timeouts: {
    api_request: 30000,
    file_upload: 60000,
    image_processing: 10000,
  },
  retry: {
    max_attempts: 3,
    base_delay: 1000,
    max_delay: 10000,
  },
  cache: {
    user_data_ttl: 300000,
    api_response_ttl: 60000,
    image_cache_size: 50,
  },
  ui: {
    theme: 'light',
    primary_color: '#1E56D9',
    secondary_color: '#6B7280',
    error_color: '#EF4444',
    success_color: '#10B981',
    warning_color: '#F59E0B',
  },
  analytics: {
    enabled: true,
    track_errors: true,
    track_performance: true,
    track_user_actions: true,
  },
};

