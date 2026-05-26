import type { Component } from "solid-js";
import {
  For,
  Suspense,
  createResource,
  createSignal,
  Show,
  createEffect,
  ErrorBoundary,
} from "solid-js";

import { basePath } from "./utils/basePath";

import { Route, Routes, A, useLocation } from "@solidjs/router";

import { StatementMenu } from "./components/StatementMenu";
import { getCookies } from "./utils/cookies";
import { FactoidEdit } from "./views/FactoidEdit";
import { FactoidCreate } from "./views/FactoidCreate";
import { fetchRoute } from "./utils/fetchRoute";
import { FactoidList } from "./views/FactoidList";
import { ExampleList } from "./views/ExampleList";
import { ExampleView } from "./views/ExampleView";
import { Plus } from "phosphor-solid";

import logo from "./assets/csm_ManMax_logo_4c_c9cbcd8ef1.jpg";
import { ExampleCreator } from "./views/ExampleCreator";
import { Leaderboard } from "./views/Leaderboard";

const fetchExistingFactoid = async (id) => {
  console.log("fetching", id);
  const data = await fetchRoute(`manmax/factoids/${id}`, "get", null);
  return data;
};

const fetchLeaderboardData = async () => {
  console.log("fetching leaderboard");
  const data = await fetchRoute(`manmax/leaderboard/`, "get", null);
  return data;
};

const existingFactoidData = ({ params, location, navigate, data }) => {
  const [existingFactoid] = createResource(
    () => params.id,
    fetchExistingFactoid,
  );
  //existingFactoid["source"] = {id: existingFactoid["id"], text: }
  return existingFactoid;
};

const fetchFactoidList = async (search) => {
  let route = `manmax/factoids/${search}`;
  console.log(route);

  const data = await fetchRoute(route, "get", null);
  return data;
};

const factoidListData = ({ params, location, navigate, data }) => {
  const [factoidList] = createResource(() => location.search, fetchFactoidList);
  return factoidList;
};

const fetchExampleList = async (search) => {
  let route = `manmax/example/${search}`;
  console.log(route);

  const data = await fetchRoute(route, "get", null);
  return data;
};

const exampleListData = ({ params, location, navigate, data }) => {
  const [factoidList] = createResource(() => location.search, fetchExampleList);
  return factoidList;
};

const fetchExistingExample = async (id) => {
  console.log("fetching", id);
  const data = await fetchRoute(`manmax/example/${id}`, "get", null);
  return data;
};

const existingExampleData = ({ params, location, navigate, data }) => {
  const [existingFactoid] = createResource(
    () => params.id,
    fetchExistingExample,
  );
  //existingFactoid["source"] = {id: existingFactoid["id"], text: }
  return existingFactoid;
};

const leaderboardData = ({ params, location, navigate, data }) => {
  const [leaderboardData] = createResource(fetchLeaderboardData);
  return leaderboardData;
};

export const [documentationEntity, setDocumentationEntity] = createSignal("");
const [showToast, setShowToast] = createSignal(false);
const [toastContent, setToastContent] = createSignal("");
const [toastSuccess, setToastSuccess] = createSignal(true);

export const toastMessage = (message, error) => {
  setToastContent(message);
  setShowToast(true);
  if (error) {
    setToastSuccess(false);
  } else {
    setToastSuccess(true);
  }
  setTimeout(() => {
    setShowToast(false);
    setToastContent("");
  }, 3000);
};

const App: Component = () => {
  const location = useLocation();

  return (
    <>
      <div class="pr-4 pb-6 pt-2 mb-24  mt-0 border-b border-b-gray-400 shadow-2xl">
        <h6 class=" ml-4 text-xs  text-gray-500">Verison 13: 12/05/2026</h6>
        <div class="mt-4 ml-4 flex flex-row items-center h-fit ">
          <h1 class="uppercase text-2xl mr-2 font-semibold">
            <A
              href={basePath + "/"}
              class="flex items-center hover:text-accent-focus"
            >
              <img src={logo} class="h-20 w-20 rounded-xl mr-2" /> Factoid
              Editor
            </A>
          </h1>
          <Show
            when={
              !location.pathname.includes("create") &&
              !location.pathname.includes("build-example")
            }
          >
            <A class="btn btn-accent ml-8" href={basePath + "/create"}>
              <Plus width={16} height={16} />
              Neues Factoid erstellen
            </A>

            <A
              class="btn btn-primary ml-8"
              href={basePath + "/example"}
              target="_blank"
            >
              View Examples
            </A>
            <A
              class="btn btn-primary ml-8"
              href={basePath + "/example/create"}
              target="_blank"
            >
              <Plus width={16} height={16} />
              Create New Example
            </A>
          </Show>
        </div>
      </div>
      <div class="pr-4">
        <Routes>
          <Route
            path={basePath + "/edit/:id"}
            component={FactoidEdit}
            data={existingFactoidData}
          />
          <Route path={basePath + "/create"} component={FactoidCreate} />
          <Route
            path={basePath + "/example"}
            component={ExampleList}
            data={exampleListData}
          />
          <Route
            path={basePath + "/example/:id"}
            component={ExampleView}
            data={existingExampleData}
          />
          <Route
            path={basePath + "/example/create"}
            component={ExampleCreator}
          />
          <Route
            path={basePath + "/leaderboard"}
            component={Leaderboard}
            data={leaderboardData}
          />
          <Route
            path={basePath + "/"}
            component={FactoidList}
            data={factoidListData}
          />
        </Routes>
      </div>
      <Show when={showToast()}>
        <div class="toast toast-bottom toast-end">
          <div
            class="alert flex justify-center"
            classList={{
              "alert-success text-success-content": toastSuccess(),
              "alert-error text-error-content": !toastSuccess(),
            }}
          >
            <span>{toastContent()}</span>
          </div>
        </div>
      </Show>
    </>
  );
};

export default App;
