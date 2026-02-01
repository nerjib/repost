import axios from 'axios';
// import dotenv from 'dotenv';
// dotenv.config();

const instance1 = axios.create({
  baseURL: 'http://192.168.18.93:5003/api/v1/repurpose', // Adjust this if your backend is on a different port
});
const instance = axios.create({
  baseURL: 'https://ruwassa-69889b243ddb.herokuapp.com/api/v1/repurpose', // Adjust this if your backend is on a different port
});
export default instance;
