import axios from 'axios';
// import dotenv from 'dotenv';
// dotenv.config();

const instance = axios.create({
  baseURL: 'http://192.168.205.93:5001', // Adjust this if your backend is on a different port
});

export default instance;
