import type { Component } from "solid-js";
import {
  For,
  Suspense,
  createResource,
  createSignal,
  Show,
  createEffect,
} from "solid-js";

import { basePath } from "./utils/basePath";

import { Route, Routes, A, useLocation } from "@solidjs/router";

import { StatementMenu } from "./components/StatementMenu";
import { getCookies } from "./utils/cookies";
import { FactoidEdit } from "./views/FactoidEdit";
import { FactoidCreate } from "./views/FactoidCreate";
import { fetchRoute } from "./utils/fetchRoute";
import { FactoidList } from "./views/FactoidList";
import { Plus } from "phosphor-solid";

import logo from "./assets/csm_ManMax_logo_4c_c9cbcd8ef1.jpg";

const fetchExistingFactoid = async (id) => {
  console.log("fetching", id);
  const data = await fetchRoute(`manmax/factoids/${id}`, "get", null);
  return data;
};

const existingFactoidData = ({ params, location, navigate, data }) => {
  const [existingFactoid] = createResource(
    () => params.id,
    fetchExistingFactoid
  );
  //existingFactoid["source"] = {id: existingFactoid["id"], text: }
  return existingFactoid;
};

const [showToast, setShowToast] = createSignal(false);
const [toastContent, setToastContent] = createSignal("");

export const toastMessage = (message) => {
  setToastContent(message);
  setShowToast(true);
  setTimeout(() => {
    setShowToast(false);
    setToastContent("");
  }, 3000);
};

const App: Component = () => {
  const location = useLocation();

  return (
    <>
      <div class="pb-10 pr-4">
        <div class="mt-4 ml-4 mb-16 flex items-center h-fit">
          <h1 class="uppercase text-2xl mr-2 font-semibold">
            <A
              href={basePath + "/"}
              class="flex items-center hover:text-accent-focus"
            >
              <img src={logo} class="h-20 w-20 rounded-xl mr-2" /> Factoid
              Editor
            </A>
          </h1>
          <Show when={!location.pathname.includes("create")}>
            <A
              class="btn btn-accent join-item ml-8"
              href={basePath + "/create"}
            >
              <Plus width={16} height={16} />
              Create new Factoid
            </A>
          </Show>
        </div>
        <Routes>
          <Route
            path={basePath + "/edit/:id"}
            component={FactoidEdit}
            data={existingFactoidData}
          />
          <Route path={basePath + "/create"} component={FactoidCreate} />
          <Route path={basePath + "/"} element={FactoidList} />
        </Routes>
      </div>
      <Show when={showToast()}>
        <div class="toast toast-bottom toast-end">
          <div class="alert alert-success text-success-content flex justify-center">
            <span>{toastContent()}</span>
          </div>
        </div>
      </Show>
    </>
  );
};

export default App;
