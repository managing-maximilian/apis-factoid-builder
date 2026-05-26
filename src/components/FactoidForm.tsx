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
import {
  Plus,
  FloppyDisk,
  Flag,
  CaretDown,
  CaretUp,
  ClipboardText,
  ArrowCounterClockwise,
} from "phosphor-solid";
import {
  getRelationsToStatements,
  getVerboseName,
  modelConfig,
} from "../modelConfig";

function findObjectPaths(obj, criteria) {
  const results = [];

  function matchesCriteria(candidate) {
    return (
      candidate !== null &&
      typeof candidate === "object" &&
      Object.entries(criteria).every(([key, value]) => candidate[key] === value)
    );
  }

  function recurse(current, path = []) {
    if (matchesCriteria(current)) {
      results.push(path);
    }

    if (Array.isArray(current)) {
      current.forEach((item, index) => {
        recurse(item, [...path, index]);
      });
      return;
    }

    if (current !== null && typeof current === "object") {
      for (const [key, value] of Object.entries(current)) {
        if (value !== null && typeof value === "object") {
          recurse(value, [...path, key]);
        }
      }
    }
  }

  recurse(obj);
  return results;
}

const IterateNestedStatementsForOutline = (props) => {
  const relationsToStatements = getRelationsToStatements(
    props.obj.__object_type__,
  );

  return (
    <For each={relationsToStatements}>
      {([fieldName, fieldDefinition]) => (
        <Show when={props.obj[fieldName]}>
          <div class="col-span-12 mt-1 ml-6">
            <div class="font-semibold text-xs flex items-center mr-2">
              {fieldName.toUpperCase().replaceAll("_", " ")}
            </div>
            <div class="grid-cols-12">
              <For each={props.obj[fieldName]}>
                {(statement) => (
                  <Show when={statement.__object_type__}>
                    <div
                      class="col-span-12 mt-1 flex cursor-pointer select-none"
                      onClick={() => {
                        const st = document.querySelector(
                          `#statement-${statement.id}`,
                        );
                        if (st) {
                          st.scrollIntoView();
                        }
                      }}
                    >
                      <div class="bg-primary font-semibold text-xs text-primary-content p-2 rounded-l-md flex items-center">
                        {statement.__object_type__ &&
                          getVerboseName(
                            statement.__object_type__,
                          ).toUpperCase()}
                      </div>
                      <div class="overflow-clip flex items-center bg-white text-xs rounded-r-md px-2">
                        <Show
                          when={statement.name.length > 100}
                          fallback={statement.name}
                        >
                          {statement.name.substring(0, 100)}...
                        </Show>
                      </div>
                    </div>
                    <IterateNestedStatementsForOutline
                      obj={statement}
                      indent={props.indent + 1}
                    />
                  </Show>
                )}
              </For>
            </div>
          </div>
        </Show>
      )}
    </For>
  );
};

export const recursiveDeleteId = (obj) => {
  if (obj.id) {
    delete obj.id;
  }
  if (obj.isCut) {
    delete obj.isCut;
  }

  Object.entries(obj).map(([k, values]) => {
    if (k in modelConfig[obj.__object_type__].relations_to_statements) {
      values.map((value) => recursiveDeleteId(value));
    }
  });
};

export const [cutObject, setCutObject] = createSignal(null);

export const [cutEntity, setCutEntity] = createSignal();

export const onCutEntity = (
  entity: object,
  onPasteFunction: () => void,
  onUncutFunction: () => void,
  fieldIdentifier: string,
) => {
  if (cutEntity()) {
    cutEntity().onUncutFunction();
  }
  setCutEntity({
    currentCutEntity: unwrap(entity),
    onPasteFunction: onPasteFunction,
    onUncutFunction: onUncutFunction,
    fieldIdentifier: fieldIdentifier,
  });
};

export const hyphenate = (text) => {
  const partOne = text.slice(0, text.length / 2);
  const partTwo = text.slice(text.length / 2, text.length);
  return `${partOne}&shy;${partTwo}`;
};

export const hyphenateText = (text) => {
  const textParts = text.split(" ").map((p) => hyphenate(p));
  return textParts.join(" ");
};

const FactoidForm: Component = (props) => {
  const formData = props.formData;
  const setFormData = props.setFormData;

  const setData = (value, ...path) => {
    setFormData(...path, value);
    console.log("Updating data", unwrap(formData));
  };

  const addStatement = () => {
    setFormData({
      ...formData,
      has_statements: [...formData.has_statements, {}],
    });
    console.log("Updating data", unwrap(formData));
  };

  const deleteStatement = (index) => {
    if (formData.has_statements.length === 1) {
      const newStatements = formData.has_statements.map((item, idx) =>
        idx === index ? {} : item,
      );
      setFormData({ ...formData, has_statements: newStatements });
    } else {
      const newStatements = formData.has_statements.filter(
        (item, idx) => idx !== index,
      );
      setFormData({ ...formData, has_statements: newStatements });
    }
    console.log("Updating data", unwrap(formData));
  };

  const [nameTooLong, setNameTooLong] = createSignal(false);

  const onSetFactoidText = (text: string) => {
    if (text.length > 997 && formData.factoid_text.length === 0) {
      setFormData({ ...formData, name: text, factoid_text: text });
    } else {
      setFormData({ ...formData, name: text });
    }
  };

  const onSetFullFactoidText = (text) => {
    setFormData({ ...formData, factoid_text: text });
  };

  const setReviewField = (field, value) => {
    setFormData("review", field, value);
  };

  const [factoidTextInputFocused, setFactoidTextInputFocused] =
    createSignal(false);

  const [editingOpen, setEditingOpen] = createSignal(false);

  const onPasteObject = () => {
    const cu = JSON.parse(JSON.stringify(cutObject().cutObj));
    recursiveDeleteId(cu);
    setFormData({
      ...formData,
      has_statements: [...formData.has_statements, cu],
    });
    cutObject().onPasteFunction();
    setCutObject(null);
  };

  const restoreFromClipboard = () => {
    cutObject().onUncutFunction();
  };

  const replaceUnknownStatement = (newStatements, index: number) => {
    const updatedStatements = formData.has_statements
      .slice(0, index)
      .concat(
        unwrap(newStatements).concat(
          unwrap(formData.has_statements.slice(index + 1)),
        ),
      );

    setFormData({ ...formData, has_statements: updatedStatements });
    console.log("Updated data", unwrap(formData));
  };

  const [showOutline, setShowOutline] = createSignal(false);

  const replaceAllReconciled = (
    unreconciledType: string,
    unreconciledName: string,
    newItem: object,
  ) => {
    console.log(
      "calling replaceAllReconciled",
      unreconciledType,
      unreconciledName,
    );
    const paths = findObjectPaths(unwrap(formData), {
      label: unreconciledName,
      unreconciled_type: unreconciledType,
    });
    for (let path of paths) {
      setFormData(...path, newItem);
    }
  };

  return (
    <>
      <Show when={!props.noSave}>
        <button
          disabled={
            props.disableSave ||
            !formData.has_statements[0].__object_type__ ||
            cutObject() !== null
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
      <Show when={props.editing && formData["has_statements"]}>
        <div class="mt-16 mb-10 mx-3 bg-slate-200 relative rounded-md p-3 transition-transform ease-in-out delay-150">
          <h1
            onclick={() => setShowOutline(!showOutline())}
            class="mb-3 absolute text-sm bg-accent text-accent-content px-3 py-2 uppercase font-semibold rounded-t-md -top-9 left-3 hover:bg-accent-focus hover:cursor-pointer"
          >
            View Outline
            {showOutline() ? (
              <CaretUp size="14" weight="fill" class="inline-block" />
            ) : (
              <CaretDown size="14" weight="fill" class="inline-block" />
            )}
          </h1>

          <div class="grid grid-cols-12">
            <Show when={showOutline()} fallback={<p>...</p>}>
              <For each={formData["has_statements"]}>
                {(statement) => (
                  <Show when={statement.__object_type__}>
                    <div
                      class="col-span-12 flex mt-2 cursor-pointer select-none"
                      onClick={() => {
                        const st = document.querySelector(
                          `#statement-${statement.id}`,
                        );
                        if (st) {
                          st.scrollIntoView();
                        }
                      }}
                    >
                      <div class="bg-primary font-semibold text-xs text-primary-content p-2 rounded-l-md flex items-center">
                        {getVerboseName(
                          statement.__object_type__,
                        ).toUpperCase()}
                      </div>
                      <div class="overflow-clip flex items-center bg-white text-xs rounded-r-md px-2">
                        {statement.name}
                      </div>
                    </div>
                    <IterateNestedStatementsForOutline
                      obj={statement}
                      indent={1}
                    />
                  </Show>
                )}
              </For>
            </Show>
          </div>
        </div>
      </Show>
      <div class="mb-20 w-full"> </div>
      <div class="grid grid-cols-12 gap-y-12 mx-3 ">
        <div class="mb-12 col-span-1 uppercase font-semibold flex items-center">
          Factoid Label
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
            classList={{ "border border-red-500": nameTooLong() }}
            value={formData.name}
            onFocusIn={() => setFactoidTextInputFocused(true)}
            onFocusOut={() => setFactoidTextInputFocused(false)}
          />
        </div>

        <Show
          when={
            formData.name.length > 999 ||
            formData.name.endsWith("...") ||
            (formData.factoid_text && formData.factoid_text.length > 0)
          }
        >
          <div class="mb-12 col-span-1 uppercase font-semibold flex items-center flex-col">
            <div class="w-full">Full Factoid Text</div>
            <div class="text-xs text-gray-500">
              (if Factoid text is too long)
            </div>
          </div>
          <div class="mb-12 col-span-11 relative">
            <textarea
              rows="10"
              oninput={(e) => onSetFullFactoidText(e.currentTarget.value)}
              class="input input-bordered w-full flex flex-col items-center align-middle field-sizing-content h-fit"
              value={formData.factoid_text || ""}
            />
          </div>
        </Show>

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
          <div class="col-span-1 uppercase font-semibold mt-3">
            Statements
            <Show
              when={
                cutObject() !== null &&
                !props.formData["has_statements"].some((s) => s.isCut)
              }
            >
              <div class="mt-10 pr-2">
                <button
                  class=" btn btn-neutral flex flex-col  h-fit  w-full  p-3 items-center justify-center"
                  onClick={() => onPasteObject()}
                >
                  <div class="flex  items-center mt-2 justify-center flex-1 mb-2">
                    <ClipboardText size={24} class="block" />
                  </div>
                  <div class="">
                    <div
                      class="join-item flex items-center justify-center bg-accent text-accent-content p-2 rounded-t-md hyphens-auto  text-xs text-wrap"
                      innerHTML={hyphenateText(
                        getVerboseName(
                          cutObject().cutObj.__object_type__,
                        ).toUpperCase(),
                      )}
                    ></div>
                    <div
                      class="w-full bg-white font-normal normal-case text-black p-2 rounded-b-md hyphens-auto"
                      innerHTML={hyphenateText(cutObject().cutObj.name)}
                    ></div>
                  </div>
                </button>
              </div>
            </Show>
          </div>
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
                    replaceUnknownStatement={(newStatementData, ...path) =>
                      replaceUnknownStatement(
                        newStatementData,
                        index(),
                        ...path,
                      )
                    }
                    replaceAllReconciled={replaceAllReconciled}
                  />
                </div>
              )}
            </For>
          </div>
          <div class="col-span-12 flex justify-center mb-20 items-center">
            <button onclick={addStatement} class="btn btn-neutral">
              <Plus /> Statement hinzufügen
            </button>
            <Show
              when={
                cutObject() !== null &&
                !props.formData["has_statements"].some((s) => s.isCut)
              }
            >
              <button
                class=" btn btn-neutral flex w-fit h-fit  justify-start p-3 ml-6 items-center"
                onClick={() => onPasteObject()}
              >
                <div class="flex items-center mt-2">
                  <ClipboardText size={24} />
                </div>
                <div class="max-w-xs">
                  <div class="join-item flex items-center flex-1 justify-center bg-accent text-accent-content p-2 rounded-t-md">
                    {getVerboseName(
                      cutObject().cutObj.__object_type__,
                    ).toUpperCase()}
                  </div>
                  <div class="w-full bg-white font-normal normal-case text-black p-2 rounded-b-md">
                    {cutObject().cutObj.name}
                  </div>
                </div>
              </button>
            </Show>
          </div>
        </Show>
      </div>

      <Show when={cutObject() !== null}>
        <div class="fixed bottom-2 right-4 bg-neutral rounded-md text-neutral-content p-2 w-64">
          <div class="flex justify-between items-center">
            <div>Statement in clipboard</div>{" "}
            <button
              class="btn btn-circle btn-neutral btn-sm"
              onclick={restoreFromClipboard}
            >
              <ArrowCounterClockwise color="white" size={16} />
            </button>
          </div>
          <span class="join-item flex items-center flex-1 justify-center mt-2 uppercase font-semibold bg-accent p-2 rounded-t-md text-sm text-accent-content">
            {getVerboseName(cutObject().cutObj.__object_type__).toUpperCase()}
          </span>
          <div class=" bg-white font-normal normal-case text-black p-2 rounded-b-md text-xs">
            {cutObject().cutObj.name}
          </div>
        </div>
      </Show>
    </>
  );
};

export { FactoidForm };
