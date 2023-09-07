import type { Component } from "solid-js";
import { For } from "solid-js";
import { FactoidForm } from "./components/FactoidForm";

import { StatementMenu } from "./components/StatementMenu";
import { getCookies } from "./utils/cookies";
console.log(getCookies());
const App: Component = () => {
  return (
    <div class="pb-10 pr-4">
      <h1 class="mb-16 uppercase text-2xl ml-3 mt-3 font-semibold">
        Factoid Editor
      </h1>
      <FactoidForm />
    </div>
  );
};

export default App;
