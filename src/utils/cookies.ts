export function getCookie(name: string) {
    if (import.meta.env.MODE === "development" && name == "csrftoken") {
        const val = import.meta.env.VITE_CSRF
       
        return val
    }

    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
  }
  

export const getCookies = () => {
    if (import.meta.env.MODE === "development") {
        return import.meta.env.VITE_COOKIES
    }
    else {
        return `csrftoken=${getCookie("csrftoken")}; sessionid=${getCookie("sessionid")}; userid=${getCookie("userid")}; username=${getCookie("username")}`
    }

}