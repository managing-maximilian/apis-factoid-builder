import { toastMessage } from "../App";
import { getCookie, getCookies } from "./cookies";

export const fetchRoute = async (route, method, data) => {
  let url = "";
  if (!method) {
    method = "GET";
  }

  if (data) {
    data = JSON.stringify(data);
  } else {
    data = null;
  }

  if (import.meta.env.DEV) {
    url = import.meta.env.VITE_APIS_URL;
  }

  console.log("URL:", `${url}/${route}`);

  const request = await fetch(`${url}/${route}`, {
    method: method,
    headers: {
      cookie: getCookies(),
      "Content-Type": "application/json",
      "X-CSRFToken": getCookie("csrftoken"),
    },
    body: data,
    mode: "cors",
  });
  if (request.status === 200 || request.status === 201) {
    const return_data = await request.json();
    console.log("RETURN DATA", { return_data });
    return return_data;
  }
  else if (request.status === 504 || request.status === 408) {
    toastMessage("The request timed out", true);
    return false;

  }
  else {
    const error_data = await request.json();
    console.error("Create error:", error_data.message);
    toastMessage(error_data.message, true);
    return false;
  }
};
