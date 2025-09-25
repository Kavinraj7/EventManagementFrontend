import { useState } from 'react';
import axios from 'axios';

// Custom hook for API calls with loading states and error handling
export const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const apiCall = async (url, options = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios({
        url,
        method: options.method || 'GET',
        params: options.params,
        data: options.data,
        ...options
      });
      
      setLoading(false);
      return response;
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.message || err.message || 'An error occurred');
      throw err;
    }
  };

  return { apiCall, loading, error };
};
