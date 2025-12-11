// /config/config.ts
export const config = {
  midcode: process.env.NEXT_PUBLIC_MIDCODE || "default_midcode",  
  midsecret: process.env.NEXT_PUBLIC_MIDSECRET || "default_midsecret",  
  apiKey: process.env.NEXT_PUBLIC_APIKEY || "default_api_key",  
  apiUrl: process.env.NEXT_PUBLIC_APIURL || "https://sandboxwebapi.paygate10.com/api/process/request",  
  clientUrl: process.env.NEXT_PUBLIC_CLIENTURL || "http://localhost:3000",
  serverUrl: process.env.NEXT_PUBLIC_SERVERURL || "http://localhost:5000"
};
  