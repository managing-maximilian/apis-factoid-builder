import type { Component } from "solid-js";
import { For, Suspense, createResource } from "solid-js";

import { Route, Routes } from "@solidjs/router";

import { StatementMenu } from "./components/StatementMenu";
import { getCookies } from "./utils/cookies";
import { FactoidEdit } from "./components/FactoidEdit";
import { FactoidCreate } from "./components/FactoidCreate";
import { fetchRoute } from "./utils/fetchRoute";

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

const App: Component = () => {
  return (
    <div class="pb-10 pr-4">
      <h1 class="mb-16 uppercase text-2xl ml-3 mt-3 font-semibold">
        Factoid Editor
      </h1>
      <Routes>
        <Route
          path="/edit/:id"
          component={FactoidEdit}
          data={existingFactoidData}
        />
        <Route path="/create" component={FactoidCreate} />
        <Route path="/" element={<h1>Yo</h1>} />
      </Routes>
    </div>
  );
};

export default App;
