import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api', //poora url nhi likhna padega.
  withCredentials: true // ye vo he line hai jo browser se har request ke sath automaticaly cookies bhejti hai. 
  // Jo recieve hogi backend me index.js file me  credentials: true
});

export default api;