import { Component, createEffect, createSignal, Show, For } from "solid-js";
import { createStore, unwrap } from "solid-js/store";
import { StatementForm } from "./StatementForm";
import { Select, createOptions } from "@thisbeyond/solid-select";

import "@thisbeyond/solid-select/style.css";
import { BibsonomySelect } from "./BibsonomySelect";
import { path } from "ramda";

const FactoidForm: Component = () => {
  const [formData, setFormData] = createStore({
    source: null,
    has_statements: [{}],
  });

  const setData = (value, ...path) => {
    console.log("Setting data: path:", ...path, "to:", value);
    setFormData(...path, value);
    console.log("Set form data");
    console.log(unwrap(formData));
  };

  {
    /*
  const setStatementData = (index, statementsData) => {
    const updatedStatements = formData().has_statements.map((std, idx) =>
      idx === index ? statementsData : std
    );
    console.log("ff setStatementData", index, statementsData);
    setFormData({ ...formData(), has_statements: updatedStatements });
  };

  const setSource = (sourceData) => {
    setFormData({ ...formData(), source: sourceData });
  };

  createEffect(() => console.log("top level setting form data", formData()));
*/
  }
  const addStatement = () => {
    setData({ ...formData, has_statements: [...formData.has_statements, {}] });
  };

  return (
    <div class="grid grid-cols-12 gap-y-12 mx-3 ">
      <div class="col-span-1 uppercase font-semibold flex items-center">
        Source
      </div>
      <div class="col-span-11  border border-slate-300 shadow-xl rounded-md p-3">
        <BibsonomySelect
          value={formData.source}
          setValue={(value, ...path) => setData(value, "source", ...path)}
        />
      </div>
      <div class="col-span-12 mt-5" />
      <Show when={formData.source}>
        <div class="col-span-1 uppercase font-semibold">Statements</div>
        <div class="col-span-11">
          <For each={formData.has_statements}>
            {(statement, index) => (
              <div class="mb-20 p-3 rounded-md border border-slate-300 shadow-2xl relative">
                <StatementForm
                  statementData={statement}
                  setStatementData={(statementData, ...path) =>
                    setData(statementData, "has_statements", index(), ...path)
                  }
                />
              </div>
            )}
          </For>
        </div>
        <div>
          <button onclick={addStatement} class="btn btn-neutral">
            Add statement
          </button>
        </div>
      </Show>
    </div>
  );
};

export { FactoidForm };
