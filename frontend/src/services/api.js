import axios from "axios";

// Aqui configuramos o endereço do nosso backend Java
const api = axios.create({
  baseURL: "http://localhost:8080/api",
});

export default api;
