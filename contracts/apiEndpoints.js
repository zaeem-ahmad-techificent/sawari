module.exports = {
  auth: {
    login: '/api/auth/login',
    register: '/api/auth/register',
    refreshToken: '/api/auth/refresh',
  },
  users: {
    profile: '/api/users/me',
    updateProfile: '/api/users/me',
  },
  rides: {
    request: '/api/rides/request',
    status: '/api/rides/:id/status',
    history: '/api/rides/history',
    detail: '/api/rides/:id',
  },
  admin: {
    zones: '/api/zones',
    fares: '/api/fares',
    drivers: '/api/admin/drivers',
  },
};
