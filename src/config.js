// Kendi API'mizin adresi. Geliştirirken (npm run dev) bilgisayardaki sunucu, yayında Render kullanılır.
export const API_ADRESI = import.meta.env.DEV
  ? "http://localhost:3000"
  : "https://bpr103-odev2-api-260053001.onrender.com";
