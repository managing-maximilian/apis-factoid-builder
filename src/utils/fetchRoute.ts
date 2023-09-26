import { getCookie, getCookies } from "./cookies";

export const fetchRoute = async (route, method, data) => {
  let url = "";
  if (!method) {
    method = "GET"
  }

  if (data) {
    data = JSON.stringify(data);
  }
  else {
    data = null;
  }

  if (import.meta.env.DEV) {
     url = import.meta.env.VITE_APIS_URL
  }

  console.log("URL:", `${url}/${route}`)

  const request = await fetch(
    `${url}/${route}`,
    {
      method: method,
      headers: {
        cookie: getCookies(),
        'Content-Type': 'application/json',
        "X-CSRFToken": getCookie("csrftoken")
      },
      body: data,
      mode: 'cors',
    }
  );
  const return_data = await request.json();
  console.log(return_data);
  return return_data
}