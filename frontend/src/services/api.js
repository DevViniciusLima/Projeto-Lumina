import axios from "axios";

// Aqui configuramos o endereço do nosso backend Java
const api = axios.create({
  baseURL: "https://projeto-lumina-production-28621b68.up.railway.app/api",
});

export default api;
