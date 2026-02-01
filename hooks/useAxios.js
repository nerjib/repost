import { useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const useAxios = () => {
  const { token } = useContext(AuthContext);

  const instance = axios.create({
    baseURL1: 'http://192.168.18.93:5003', // Adjust this if your backend is on a different port
    baseURL: 'https://ruwassa-69889b243ddb.herokuapp.com/api/v1/repurpose', // Adjust this if your backend is on a different port
  });

  instance.interceptors.request.use(
    (config) => {
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  return instance;
};

export default useAxios;
