import {
  Component,
  createEffect,
  createSignal,
  Show,
  For,
  Match,
  Switch,
  onMount,
} from "solid-js";
import { createStore, unwrap } from "solid-js/store";
import { StatementForm } from "./StatementForm";
import { Select, createOptions } from "@thisbeyond/solid-select";

import "@thisbeyond/solid-select/style.css";
import { BibsonomySelect } from "./BibsonomySelect";

import { Grid } from "solid-spinner";
import { Plus, FloppyDisk, Flag, CaretDown, CaretUp } from "phosphor-solid";

const FactoidForm: Component = (props) => {
  const formData = props.formData;
  const setFormData = props.setFormData;

  const setData = (value, ...path) => {
    console.log(value, path);
    setFormData(...path, value);
    console.log("FormData", unwrap(formData));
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

  const setReviewField = (field, value) => {
    console.log("setting", field, value);
    setFormData("review", field, value);
    console.log(formData.review[field]);
  };

  const [factoidTextInputFocused, setFactoidTextInputFocused] =
    createSignal(false);

  const [editingOpen, setEditingOpen] = createSignal(false);

  return (
    <>
      <Show when={!props.noSave}>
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
      </Show>
      <Show when={props.editing}>
        <div class="mt-12 mb-10 mx-3 bg-slate-200 relative rounded-md p-3 transition-transform ease-in-out delay-150">
          <h1
            onclick={() => setEditingOpen(!editingOpen())}
            class="mb-3 absolute text-sm bg-accent text-accent-content px-3 py-2 uppercase font-semibold rounded-t-md -top-9 left-3 hover:bg-accent-focus hover:cursor-pointer"
          >
            Zu Überprüfen{" "}
            {editingOpen() ? (
              <CaretUp size="14" weight="fill" class="inline-block" />
            ) : (
              <CaretDown size="14" weight="fill" class="inline-block" />
            )}
          </h1>

          <div class="grid grid-cols-12 gap-4">
            <Show
              when={editingOpen()}
              fallback={
                <>
                  <div class="col-span-9 px-6">
                    <span class="uppercase font-semibold">Geprüft von:</span>{" "}
                    {formData.review.reviewed_by || "Not reviewed"}
                  </div>
                  <div class="col-span-3">
                    <span class="uppercase font-semibold">
                      Status:
                      <Switch
                        fallback={
                          <Flag
                            size={20}
                            color="gray"
                            weight="fill"
                            class="inline-block ml-4"
                          />
                        }
                      >
                        <Match
                          when={
                            formData.review.reviewed &&
                            !formData.review.problem_flagged
                          }
                        >
                          <Flag
                            size={20}
                            color="green"
                            weight="fill"
                            class="inline-block ml-4"
                          />
                        </Match>
                        <Match
                          when={
                            formData.review.reviewed &&
                            formData.review.problem_flagged
                          }
                        >
                          <Flag
                            size={20}
                            color="red"
                            weight="fill"
                            class="inline-block ml-4"
                          />
                        </Match>
                      </Switch>
                    </span>
                  </div>
                </>
              }
            >
              <>
                <div class="col-span-12 pb-3 border-b border-b-slate-500 px-6">
                  <span class="uppercase font-semibold">Geprüft von:</span>{" "}
                  {formData.review.reviewed_by}
                </div>
                <div class="col-span-1">
                  <div class="flex flex-col items-center justify-around">
                    <div class="uppercase font-semibold mb-2">Geprüft?</div>
                    <div>
                      <input
                        type="checkbox"
                        class="toggle toggle-primary toggle-lg mt-1"
                        checked={formData.review.reviewed}
                        onInput={(e) =>
                          setReviewField("reviewed", e.target.checked)
                        }
                      />
                    </div>
                    <label class="text-sm text-slate-600 text-center justify-self-end">
                      Ich habe diesen Factoid überprüft
                    </label>
                  </div>
                </div>
                <div class="col-span-1">
                  <div class="flex flex-col items-center">
                    <div class="uppercase font-semibold mb-2">Probleme?</div>
                    <div>
                      <button
                        class="btn btn-ghost relative -top-1"
                        onclick={() => {
                          const updated = !formData.review.problem_flagged;
                          setReviewField("problem_flagged", updated);
                        }}
                      >
                        <Show
                          when={formData.review.problem_flagged}
                          fallback={
                            <Flag size={36} color="gray" weight="fill" />
                          }
                        >
                          <Flag size={36} color="red" weight="fill" />
                        </Show>
                      </button>
                    </div>
                    <label class="text-sm text-slate-600 text-center justify-self-end">
                      Hier sind Probleme mit diesem Factoid
                    </label>
                  </div>
                </div>
                <div class="col-span-10">
                  <div class="flex flex-col mx-3">
                    <div class="uppercase font-semibold mb-2">Notes</div>
                    <textarea
                      class="w-full h-full  rounded-sm p-2"
                      oninput={(e) =>
                        setReviewField("review_notes", e.target.value)
                      }
                    >
                      {formData.review.review_notes}
                    </textarea>
                  </div>
                  <label class="ml-3 text-sm text-slate-600 text-center justify-self-end">
                    Notizen zum Status des Factoid
                  </label>
                </div>
              </>
            </Show>
          </div>
        </div>
      </Show>
      <div class="mb-20 w-full"> </div>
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
          <div class="col-span-1 uppercase font-semibold mt-3">Statements</div>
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
                    currentFactoidId={formData.id}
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
