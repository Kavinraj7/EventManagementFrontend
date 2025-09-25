// API Configuration
const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080',
  ENDPOINTS: {
    CLIENT: process.env.REACT_APP_CLIENT_ENDPOINT || '/client',
    PLANNER: process.env.REACT_APP_PLANNER_ENDPOINT || '/planner',
    STAFF: process.env.REACT_APP_STAFF_ENDPOINT || '/staff'
  }
};

export default API_CONFIG;
