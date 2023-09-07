import { getCookies } from "./cookies";

export const fetchRoute = async (route) => {
  let url = "";
  
  if (import.meta.env.DEV) {
     url = import.meta.env.VITE_APIS_URL
  }

  const request = await fetch(
    `${url}/${route}`,
    {
      headers: {
        cookie: getCookies(),
      },
    }
  );
  const data = await request.json();
  return data
}