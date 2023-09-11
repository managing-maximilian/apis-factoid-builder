import type { Component } from "solid-js";
import { For } from "solid-js";
import { FactoidCreate } from "./components/FactoidCreate";

import { Route, Routes } from "@solidjs/router";

import { StatementMenu } from "./components/StatementMenu";
import { getCookies } from "./utils/cookies";
import { FactoidEdit } from "./components/FactoidEdit";
console.log(getCookies());
const App: Component = () => {
  return (
    <div class="pb-10 pr-4">
      <h1 class="mb-16 uppercase text-2xl ml-3 mt-3 font-semibold">
        Factoid Editor
      </h1>
      <Routes>
        <Route path="/edit/:id" component={FactoidEdit} />
        <Route path="/create" component={FactoidCreate} />
        <Route path="/" element={<h1>Yo</h1>} />
      </Routes>
    </div>
  );
};

export default App;
