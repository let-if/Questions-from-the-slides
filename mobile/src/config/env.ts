// export const ENV = {
//   API_URL: process.env.EXPO_PUBLIC_API_URL ?? "http://10.240.216.217:5000/api/v1",
// };
const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? "https://YOUR-SERVICE.onrender.com/api/v1").replace(/\/+$/, "");

if (!__DEV__ && !API_URL.startsWith("https://")) {
  console.warn("The API URL should use HTTPS in production builds.");
}

export const ENV = { API_URL };