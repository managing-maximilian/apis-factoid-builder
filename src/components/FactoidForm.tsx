import {
  Component,
  createEffect,
  createSignal,
  Show,
  For,
  onMount,
} from "solid-js";
import { createStore, unwrap } from "solid-js/store";
import { StatementForm } from "./StatementForm";
import { Select, createOptions } from "@thisbeyond/solid-select";

import "@thisbeyond/solid-select/style.css";
import { BibsonomySelect } from "./BibsonomySelect";

import { Grid } from "solid-spinner";
import { Plus, FloppyDisk } from "phosphor-solid";

const FactoidForm: Component = (props) => {
  const formData = props.formData;
  const setFormData = props.setFormData;

  const setData = (value, ...path) => {
    setFormData(...path, value);
    //console.log("FormData", formData);
    //("SETTING DATA", unwrap(formData));
  };

  const addStatement = () => {
    setFormData({
      ...formData,
      has_statements: [...formData.has_statements, {}],
    });
  };

  const deleteStatement = (index) => {
    if (formData.has_statements.length === 1) {
      const newStatements = formData.has_statements.map((item, idx) =>
        idx === index ? {} : item
      );
      setFormData({ ...formData, has_statements: newStatements });
    } else {
      const newStatements = formData.has_statements.filter(
        (item, idx) => idx !== index
      );
      setFormData({ ...formData, has_statements: newStatements });
    }
  };

  const onSetFactoidText = (text) => {
    setFormData({ ...formData, name: text });
  };

  const [factoidTextInputFocused, setFactoidTextInputFocused] =
    createSignal(false);

  return (
    <>
      <button
        disabled={
          props.disableSave || !formData.has_statements[0].__object_type__
        }
        onclick={props.submitData}
        class="ml-4 btn btn-secondary fixed top-4 right-8 z-50 w-32"
      >
        {props.disableSave ? (
          <Grid height={12} width={12} />
        ) : (
          <div class="flex px-2 justify-center items-center">
            <FloppyDisk weight="bold" size={20} class="mr-2" /> Speichern
          </div>
        )}
      </button>
      <div class="grid grid-cols-12 gap-y-12 mx-3 ">
        <div class="mb-12 col-span-1 uppercase font-semibold flex items-center">
          Factoid Text
        </div>
        <div class="mb-12 col-span-11 relative">
          <Show when={!factoidTextInputFocused() && !formData.name.length > 0}>
            <h1 class="mb-3 absolute text-sm bg-accent text-accent-content px-3 py-2 uppercase font-semibold rounded-t-md -top-9 left-3">
              Factoid Text eingeben...
            </h1>
          </Show>

          <textarea
            rows="1"
            oninput={(e) => onSetFactoidText(e.currentTarget.value)}
            class="input input-bordered w-full flex flex-col items-center align-middle"
            value={formData.name}
            onFocusIn={() => setFactoidTextInputFocused(true)}
            onFocusOut={() => setFactoidTextInputFocused(false)}
          />
        </div>
        <div class="col-span-1 uppercase font-semibold flex items-center">
          Quelle
        </div>
        <div class="col-span-11  border border-slate-300 shadow-xl rounded-md p-3">
          <BibsonomySelect
            value={formData.source}
            setValue={(value, ...path) => setData(value, "source", ...path)}
          />
        </div>

        <div class="col-span-12 mt-5" />
        <Show when={formData.source && formData.name.length > 0}>
          <div class="col-span-1 uppercase font-semibold">Statements</div>
          <div class="col-span-11">
            <For each={formData.has_statements}>
              {(statement, index) => (
                <div
                  class="rounded-md border border-slate-300 shadow-2xl relative"
                  classList={{
                    "mb-16": index() < formData.has_statements.length - 1,
                  }}
                >
                  <StatementForm
                    index={index()}
                    statementData={statement}
                    setStatementData={(statementData, ...path) =>
                      setData(statementData, "has_statements", index(), ...path)
                    }
                    deleteStatement={() => deleteStatement(index())}
                    factoidLabel={formData.name}
                    currentSource={formData.source}
                  />
                </div>
              )}
            </For>
          </div>
          <div class="col-span-12 flex justify-center mb-20">
            <button onclick={addStatement} class="btn btn-neutral">
              <Plus /> Statement hinzufügen
            </button>
          </div>
        </Show>
      </div>
    </>
  );
};

export { FactoidForm };
