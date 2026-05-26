import {
  Component,
  createSignal,
  Show,
  createEffect,
  For,
  onMount,
} from "solid-js";
import {
  modelConfig,
  getDefinition,
  getVerboseName,
  getFields,
  getBlankModel,
  getRelationsToEntities,
  getRelationsToStatements,
} from "../modelConfig";
import { StatementMenu } from "./StatementMenu";
import { EditFieldRow } from "./EditFieldRow";
import { EditRelationRow } from "./EditRelationRow";
import { Key } from "@solid-primitives/keyed";
import {
  X,
  Scissors,
  ArrowCounterClockwise,
  ClipboardText,
  GitMerge,
  Plus,
  Wrench,
} from "phosphor-solid";
import {
  cutObject,
  setCutObject,
  hyphenate,
  hyphenateText,
  recursiveDeleteId,
} from "./FactoidForm";
import { EditRelationToEntityInput } from "./EditRelationToEntityInput";
import { unwrap } from "solid-js/store";
import { Portal } from "solid-js/web";

type statementDataType = {
  __object_type__: string;
};

const StatementForm: Component<{
  statementData: statementDataType;
  setStatementData: any;
  deleteStatement: () => null;
}> = (props) => {
  const onSelectStatementType = (statementType) => {
    //console.log("Setting statement type", statementType);
    props.setStatementData({
      __object_type__: statementType,
      ...getBlankModel(statementType),
      name: `[${getVerboseName(statementType).toUpperCase()}] ${
        props.factoidLabel
      }`,
      start_date_written: props.startDate || "",
      end_date_written: props.endDate || "",
    });
  };

  onMount(() => {
    if (
      !props.statementData.length === 0 &&
      props.allowedTypes &&
      props.allowedTypes.length === 1
    ) {
      onSelectStatementType(props.allowedTypes[0]);
    }
  });

  const [
    unknownStatementTypeStatementNotExist,
    setUnknownStatementTypeStatementNotExist,
  ] = createSignal(
    props.statementData.suggested_statement &&
      props.statementData.suggested_statement?.length > 0
      ? true
      : false,
  );

  const onDeselectStatementType = () => {
    props.deleteStatement();
  };

  const onSetFieldValue = (fieldName, value) => {
    props.setStatementData(value, fieldName);
  };

  const onSetRelationValue = (fieldName, value) => {
    props.setStatementData(value, fieldName);
  };

  const setSubstatementValue = (value, fieldName, index, ...path) => {
    props.setStatementData(value, fieldName, index, ...path);
  };

  const setCertaintyValues = (fieldName, certaintyPart, value) => {
    props.setStatementData(value, "certainty_values", fieldName, certaintyPart);
  };

  const deleteStatement = (fieldName, index) => {
    if (props.statementData[fieldName].length === 1) {
      const newStatements = props.statementData[fieldName].map((item, idx) =>
        idx === index ? {} : item,
      );
      props.setStatementData(newStatements, fieldName);
      ///setFormData({ ...formData, has_statements: newStatements });
    } else {
      const newStatements = props.statementData[fieldName].filter(
        (item, idx) => idx !== index,
      );
      props.setStatementData(newStatements, fieldName);
    }
  };

  const addStatement = (fieldName) => {
    props.setStatementData([...props.statementData[fieldName], {}], fieldName);
  };

  const onCut = (statementData) => {
    setCutObject({
      cutObj: statementData,
      isCut: true,
      onPasteFunction: props.deleteStatement,
      onUncutFunction: () => onUncut(statementData),
    });
    props.setStatementData(true, "isCut");
  };

  const onUncut = (statementData) => {
    setCutObject(null);
    props.setStatementData(null, "isCut");
  };

  const onPasteObject = (fieldName) => {
    const cu = JSON.parse(JSON.stringify(cutObject().cutObj));
    recursiveDeleteId(cu);
    props.setStatementData(
      [
        ...props.statementData[fieldName].filter(
          (i) => Object.keys(i).length > 0,
        ),
        cu,
      ],
      fieldName,
    );
    cutObject().onPasteFunction();
    setCutObject(null);
  };

  const statementFormReplaceUnknownStatement = (
    newStatements,
    fieldName: string,
    index: number,
  ) => {
    const update = unwrap(props.statementData[fieldName])
      .slice(0, index)
      .concat(
        unwrap(newStatements).concat(
          unwrap(props.statementData[fieldName].slice(index + 1)),
        ),
      );
    props.setStatementData(update, fieldName);
  };

  const unknownGroupByType = (entities) => {
    const groups: { [key: string]: any } = {};
    const indexedEntities = entities.map((e, index) => ({
      ...e,
      index: index,
    }));
    for (const entity of indexedEntities) {
      const objectType: string =
        unwrap(entity).__object_type__ === "unreconciled"
          ? unwrap(entity).unreconciled_type
          : unwrap(entity).__object_type__;

      if (!(objectType in groups)) {
        groups[objectType] = [entity];
      } else {
        groups[objectType].push(entity);
      }
    }

    return groups;
  };

  const [wrenchClicked, setWrenchClicked] = createSignal(false);

  let wrenchDialogRef!: HTMLDivElement;
  const onUnclickWrench = (e) => {
    if (!wrenchDialogRef.contains(e.target)) {
      setWrenchClicked(false);
      document.removeEventListener("click", onUnclickWrench);
    }
  };
  const onClickWrench = () => {
    setWrenchClicked(true);
    document.addEventListener("click", onUnclickWrench);
  };

  const recurseForEntities = (obj) => {
    const entities = [];
    for (const [k1, v1] of Object.entries(obj)) {
      if (Array.isArray(v1)) {
        for (const item of v1) {
          if (
            (item.__object_type__ &&
              modelConfig[item.__object_type__]?.entity_type === "Entities") ||
            item.__object_type__ === "unreconciled"
          ) {
            entities.push(unwrap(item));
          } else if (
            item.__object_type__ &&
            modelConfig[item.__object_type__]?.entity_type === "Statements"
          ) {
            for (const i of recurseForEntities(item)) {
              entities.push(unwrap(i));
            }
          }
        }
      }
    }

    return entities;
  };

  const convertToUnknown = () => {
    const newUnknown = {
      __object_type__: "unknownstatementtype",
      id: null,
      name: props.statementData.name,
      start_date_written: "",
      end_date_written: "",
      notes: null,
      internal_notes: "",
      reconcile_text: "",
      head_statement: true,
      certainty: {
        notes: "",
        certainty: 4,
      },
      certainty_values: {
        certainty: {
          notes: "",
          certainty: 4,
        },
        end_date_written: {
          notes: "",
          certainty: 4,
        },
        start_date_written: {
          notes: "",
          certainty: 4,
        },
      },
      autosuggested_statement_name: null,
      suggested_statement: "",
      unknown_relation: recurseForEntities(props.statementData),
      corrected_statements: [{}],
    };
    //props.statementData

    props.replaceUnknownStatement([newUnknown], props.index);
  };

  return (
    <Show
      when={props.statementData.__object_type__}
      fallback={
        <>
          <Show when={props.index !== 0}>
            <button
              class="btn btn-square btn-secondary btn-sm absolute top-0  rounded-t-none rounded-r-none right-0"
              onclick={props.deleteStatement}
            >
              <X color="white" weight="bold" />
            </button>
          </Show>
          <h1 class="mb-3 absolute -top-10 left-2 text-sm bg-accent text-accent-content px-3 py-2 uppercase font-semibold rounded-t-md">
            Statement-Typ auswählen{" "}
            <span class="ml-4 text-xs font-normal text-accent-content normal-case bg-accent-focus px-1 py-1 rounded-sm">
              Bewegen Sie den Mauszeiger über die Statement-TypenHalten und
              Halten Sie <span class="kbd kbd-sm">Alt</span> oder{" "}
              <span class="kbd kbd-sm">⌥</span> gedrückt, um die Dokumentation
              anzuzeigen
            </span>
          </h1>

          <div class="p-3">
            <StatementMenu
              selectType={onSelectStatementType}
              allowedTypes={props.allowedTypes}
            />
          </div>
        </>
      }
    >
      <Show
        when={props.statementData.__object_type__ === "unknownstatementtype"}
        fallback={
          <div class="relative" id={`statement-${props.statementData.id}`}>
            <div class="absolute right-0">
              <Show when={!props.isInUnknown}>
                <button
                  disabled={props.statementData.isCut}
                  class="btn btn-square btn-info  rounded-none disabled:bg-gray-500"
                  onclick={onClickWrench}
                >
                  <GitMerge color="black" weight="bold" />
                </button>
                <Show when={wrenchClicked()}>
                  <div
                    class="absolute top-12 rounded-b-md bg-info text-info-content shadow-2xl p-3 text-sm"
                    ref={wrenchDialogRef}
                  >
                    <p>
                      Convert this statement into an Unknown Statement type?
                    </p>{" "}
                    <p class="mt-1">
                      This cannot be undone. Are you totally sure?
                    </p>
                    <div>
                      <button
                        class="btn bg-error mt-2"
                        onclick={convertToUnknown}
                      >
                        I am sure
                      </button>
                    </div>
                  </div>
                </Show>
              </Show>
              <Show
                when={props.statementData.isCut}
                fallback={
                  <button
                    disabled={cutObject() !== null}
                    class="btn btn-square btn-neutral  rounded-none "
                    onclick={() => onCut(props.statementData)}
                  >
                    <Scissors color="white" weight="bold" />
                  </button>
                }
              >
                <button
                  class="btn btn-square btn-neutral  rounded-none"
                  onclick={() => onUncut(props.statementData)}
                >
                  <ArrowCounterClockwise color="white" weight="bold" />
                </button>
              </Show>

              <button
                disabled={props.statementData.isCut}
                class="btn btn-square btn-secondary  rounded-tr-md rounded-none disabled:bg-gray-600"
                onclick={props.deleteStatement}
              >
                <X color="white" weight="bold" />
              </button>
            </div>
            <div
              class="uppercase font-semibold mb-2 bg-accent p-3 text-accent-content rounded-t-md"
              classList={{
                "text-gray-500": props.statementData.isCut,
              }}
            >
              {getVerboseName(props.statementData.__object_type__)}
            </div>
            <div
              classList={{
                "opacity-25 pointer-events-none": props.statementData.isCut,
              }}
            >
              <div class="mb-6 text-xs text-gray-500 px-4">
                {getDefinition(props.statementData.__object_type__)}
              </div>
              <div class="grid grid-cols-12 p-3">
                <div class="col-span-12 grid grid-cols-12 bg-slate-200 mb-12 p-6 rounded-md">
                  <For
                    each={getFields(props.statementData.__object_type__).filter(
                      ([k, v]) => k === "certainty",
                    )}
                  >
                    {([fieldName, fieldDefinition]) => (
                      <EditFieldRow
                        type="field"
                        fieldName={fieldName}
                        fieldDefinition={fieldDefinition}
                        setValue={(value) => onSetFieldValue(fieldName, value)}
                        value={props.statementData[fieldName]}
                      />
                    )}
                  </For>
                </div>
                <For each={getFields(props.statementData.__object_type__)}>
                  {([fieldName, fieldDefinition]) => (
                    <Show
                      when={
                        fieldName !== "certainty_values" &&
                        fieldName !== "certainty" &&
                        fieldName !== "reconcile_text"
                      }
                    >
                      <EditFieldRow
                        type="field"
                        fieldName={fieldName}
                        fieldDefinition={fieldDefinition}
                        setValue={(value) => onSetFieldValue(fieldName, value)}
                        value={props.statementData[fieldName]}
                        certaintyValues={
                          props.statementData["certainty_values"][fieldName]
                        }
                        setCertaintyValues={(
                          certaintyPart: "certainty_score" | "certainty_notes",
                          value,
                        ) =>
                          setCertaintyValues(fieldName, certaintyPart, value)
                        }
                      />
                      <div class=" border-b mt-3 mb-4 col-span-12" />
                    </Show>
                  )}
                </For>
                <div class=" border-b mt-3 mb-4 col-span-12" />
                <For
                  each={getRelationsToEntities(
                    props.statementData.__object_type__,
                  )}
                >
                  {([fieldName, fieldDefinition]) => (
                    <>
                      <EditRelationRow
                        sourceType={props.statementData.__object_type__}
                        type="relation"
                        fieldName={fieldName}
                        fieldDefinition={fieldDefinition}
                        setValue={(value) =>
                          onSetRelationValue(fieldName, value)
                        }
                        value={props.statementData[fieldName]}
                        currentSource={props.currentSource}
                        certaintyValues={
                          props.statementData["certainty_values"][fieldName]
                        }
                        setCertaintyValues={(
                          certaintyPart: "certainty_score" | "certainty_notes",
                          value,
                        ) =>
                          setCertaintyValues(fieldName, certaintyPart, value)
                        }
                        currentFactoidId={props.currentFactoidId}
                        replaceAllReconciled={props.replaceAllReconciled}
                      />
                      <div class=" border-b mt-3 mb-4 col-span-12" />
                    </>
                  )}
                </For>
                <div class=" border-b mt-3 mb-4 col-span-12" />
                <For
                  each={getRelationsToStatements(
                    props.statementData.__object_type__,
                  )}
                >
                  {([fieldName, fieldDefinition]) => (
                    <div class="col-span-12 grid grid-cols-12">
                      <div class="col-span-2 uppercase text-sm font-semibold">
                        {fieldName.replaceAll("_", " ")}

                        <Show
                          when={
                            cutObject() !== null &&
                            fieldDefinition.allowed_types.includes(
                              cutObject().cutObj.__object_type__,
                            ) &&
                            !props.statementData[fieldName].some((s) => s.isCut)
                          }
                        >
                          <div class="mt-10 pr-4">
                            <button
                              class=" btn btn-neutral flex w-fit h-fit  justify-start p-3 items-center"
                              onClick={() => onPasteObject(fieldName)}
                            >
                              <div class="flex items-center mt-2 justify-center flex-1 mb-2">
                                <ClipboardText size={24} />
                              </div>
                              <div class="max-w-xs">
                                <div
                                  class="join-item flex items-center flex-1 justify-center bg-accent text-accent-content p-2 rounded-t-md"
                                  innerHTML={hyphenateText(
                                    getVerboseName(
                                      cutObject().cutObj.__object_type__,
                                    ).toUpperCase(),
                                  )}
                                ></div>
                                <div
                                  class="w-full bg-white font-normal normal-case text-black p-2 rounded-b-md"
                                  innerHTML={hyphenateText(
                                    cutObject().cutObj.name,
                                  )}
                                ></div>
                              </div>
                            </button>
                          </div>
                        </Show>
                      </div>
                      <div class="col-span-10 relative">
                        <For each={props.statementData[fieldName]}>
                          {(statement, index) => (
                            <div
                              class="relative rounded-md border shadow-xl"
                              classList={{
                                "mb-16":
                                  index() <
                                  props.statementData[fieldName].length - 1,
                                "mt-8": index() === 0,
                              }}
                            >
                              <StatementForm
                                index={index()}
                                allowedTypes={fieldDefinition.allowed_types}
                                statementData={
                                  props.statementData[fieldName][index()]
                                }
                                setStatementData={(value, ...path) =>
                                  setSubstatementValue(
                                    value,
                                    fieldName,
                                    index(),
                                    ...path,
                                  )
                                }
                                factoidLabel={`←[${getVerboseName(
                                  props.statementData.__object_type__,
                                ).toUpperCase()}] ${props.factoidLabel}`}
                                startDate={
                                  props.statementData.start_date_written
                                }
                                endDate={props.statementData.end_date_written}
                                deleteStatement={() =>
                                  deleteStatement(fieldName, index())
                                }
                                currentSource={props.currentSource}
                                replaceUnknownStatement={(newStatements) =>
                                  statementFormReplaceUnknownStatement(
                                    /// HERE!!!!!
                                    newStatements,
                                    fieldName,
                                    index(),
                                  )
                                }
                                replaceAllReconciled={
                                  props.replaceAllReconciled
                                }
                                currentFactoidId={props.currentFactoidId}
                              />
                            </div>
                          )}
                        </For>
                      </div>
                      <div class="col-span-2"></div>
                      <div class="col-span-10 mt-8 mb-8 flex justify-center">
                        <button
                          class="btn btn-neutral"
                          onclick={() => addStatement(fieldName)}
                        >
                          + {fieldName.replaceAll("_", " ")} Hinzufügen
                        </button>
                      </div>

                      <div class=" border-b mt-3 mb-4 col-span-12" />
                    </div>
                  )}
                </For>
              </div>
            </div>
          </div>
        }
      >
        <div class="relative border-[0.5px] border-info rounded-md bg-info/10 pb-6">
          <div class="bg-info rounded-t-md w-fit absolute -top-10 h-10 left-2 px-4 text-sm text-info-content uppercase font-semibold flex items-center">
            Unknown or incorrect statement type
          </div>
          <button
            disabled={
              (props.statementData.unknown_relation &&
                props.statementData.unknown_relation.length > 0) ||
              props.statementData.corrected_statements?.[0]?.__object_type__ ===
                undefined
            }
            class="bg-info hover:bg-info/90 rounded-t-md w-fit absolute -top-10 h-10 right-2 px-4 text-sm text-info-content uppercase font-semibold flex items-center disabled:hover:bg-info/50 disabled:bg-info/50 disabled:text-info/90"
            onclick={() =>
              props.replaceUnknownStatement(
                props.statementData.corrected_statements.map((cs) => ({
                  ...cs,
                  id: null,
                })),
              )
            }
          >
            <GitMerge color="black" size="18" class="mr-2" /> Replace unknown
            statement with corrected statements
          </button>
          <div class="grid grid-cols-12 gap-y-10 px-4 mb-4 ">
            <div class="pb-6 pt-2 text-xs text-info-content/80 col-span-12">
              <p>
                A statement type has not been found for this content. Select one
                or more statement types below, and move the Identified Entities
                into the correct fields of the new statements, or delete them.
              </p>
              <p class="mt-1">
                Once the Identified Entities have been accounted for, it will be
                possible to "complete" the Unknown Statement. This will replace
                the Unknown Statement with the new statements you create.
              </p>
            </div>
            <div class="col-span-1 font-semibold uppercase text-sm flex flex-col justify-center">
              Label
            </div>
            <div class="col-span-11">
              {props.statementData.name.replace(
                "[UNKNOWN STATEMENT TYPE] ",
                "",
              )}
            </div>

            <div class="rounded-md border-info mx-3 relative border col-span-12 mt-10 shadow-xl">
              <div class="rounded-t-md bg-info text-info-content uppercase font-semibold text-sm absolute -top-9 left-2 p-2 w-fit">
                Identified Entities
              </div>
              <div class="px-3 pt-6 pb-6 grid grid-cols-12 gap-y-6 ">
                <Show
                  when={
                    props.statementData.unknown_relation &&
                    props.statementData.unknown_relation.length > 0
                  }
                  fallback={
                    <div class="uppercase text-sm font-semibold col-span-12 ml-3">
                      All identified items accounted for
                    </div>
                  }
                >
                  <For
                    each={Object.entries(
                      unknownGroupByType(props.statementData.unknown_relation),
                    )}
                  >
                    {([groupName, items]) => (
                      <>
                        <div class="col-span-1 uppercase text-sm font-semibold flex flex-col justify-center">
                          {modelConfig[groupName]?.verbose_name_plural}
                        </div>
                        <div class="col-span-11">
                          <EditRelationToEntityInput
                            sourceType={props.statementData.__object_type__}
                            fieldName="unknown_relation"
                            fieldDefinition={
                              modelConfig.unknownstatementtype
                                .relations_to_entities.unknown_relation
                            }
                            setValue={(value) =>
                              onSetRelationValue("unknown_relation", value)
                            }
                            value={items}
                            currentSource={props.currentSource}
                            certaintyValues={props.certaintyValues}
                            setCertaintyValues={(certaintyPart, value) =>
                              props.setCertaintyValues(certaintyPart, value)
                            }
                            currentSource={props.currentSource}
                            currentFactoidId={props.currentFactoidId}
                            hideInput={true}
                            inUnknownStatementType={true}
                            fullUnknowStatementValues={
                              props.statementData.unknown_relation
                            }
                          />
                        </div>
                      </>
                    )}
                  </For>
                </Show>
              </div>
            </div>

            <div class=" uppercase font-semibold text-sm col-span-12 flex mt-4 mb-6 items-center">
              <span
                class="mr-3"
                classList={{
                  "text-slate-600": !unknownStatementTypeStatementNotExist(),
                  "text-slate-300": unknownStatementTypeStatementNotExist(),
                }}
              >
                Corrected Statements
              </span>{" "}
              <i>or</i>{" "}
              <input
                type="checkbox"
                class="toggle toggle-primary toggle-lg ml-3 mr-2"
                checked={unknownStatementTypeStatementNotExist()}
                onInput={(e) =>
                  setUnknownStatementTypeStatementNotExist(e.target.checked)
                }
              />
              <label
                class="text-sm  text-center justify-self-end"
                classList={{
                  "text-slate-600": !unknownStatementTypeStatementNotExist(),
                  "text-primary": unknownStatementTypeStatementNotExist(),
                }}
              >
                The statement type I need is not available
              </label>
            </div>
            <Show
              when={!unknownStatementTypeStatementNotExist()}
              fallback={
                <>
                  <div class="col-span-1 text-sm uppercase font-semibold flex items-center">
                    Suggested Statement Type
                  </div>
                  <div class="col-span-11">
                    {props.statementData.autosuggested_statement_name ||
                      "None suggested"}

                    <div class="text-xs text-slate-500">
                      <p>
                        This is the Statement Type suggested by AutoAPIS.
                        Suggest an alternative Statement Name type in the field
                        below if necessary.
                      </p>
                    </div>
                  </div>
                  <div class="col-span-1 text-sm uppercase font-semibold flex items-center">
                    New statement type proposal
                  </div>
                  <div class="col-span-11">
                    <textarea
                      rows="10"
                      oninput={(e) =>
                        props.setStatementData(
                          e.currentTarget.value,
                          "suggested_statement",
                        )
                      }
                      class="input h-36 input-bordered w-full px-2 text-md"
                      value={props.statementData.suggested_statement || ""}
                    ></textarea>
                    <div class="text-xs text-slate-500">
                      <p>
                        Describe the Statement Type that would need to be added
                        (in English please; though also provide a German name
                        for the Statement Type).
                      </p>
                      <p>
                        Try to describe the fields that this Statement Type
                        should have, and the types of Entity it should relate to
                        (e.g. "action carried out by" should point to a person,
                        a group of persons, or an organisation).
                      </p>
                      <p>
                        n.b. if you have multiple Factoids with the same type of
                        "missing" statement, you only need to complete this for
                        one Factoid.
                      </p>
                    </div>
                  </div>
                </>
              }
            >
              <For each={props.statementData["corrected_statements"] || []}>
                {(statement, index) => (
                  <div class="mx-3 border-gray-300 border rounded-md shadow-2xl col-span-12 bg-slate-50 relative">
                    <StatementForm
                      index={index()}
                      allowedTypes={
                        props.allowedTypes ||
                        modelConfig.unknownstatementtype.relations_to_statements
                          .allowed_types
                      }
                      statementData={
                        props.statementData["corrected_statements"][index()]
                      }
                      setStatementData={(value, ...path) =>
                        setSubstatementValue(
                          value,
                          "corrected_statements",
                          index(),
                          ...path,
                        )
                      }
                      factoidLabel={`${props.factoidLabel}`}
                      startDate={props.statementData.start_date_written}
                      endDate={props.statementData.end_date_written}
                      deleteStatement={() =>
                        deleteStatement("corrected_statements", index())
                      }
                      currentSource={props.currentSource}
                      isInUnknown={true}
                    />
                  </div>
                )}
              </For>
            </Show>
          </div>
          <Show when={!unknownStatementTypeStatementNotExist()}>
            <div class="ml-3 mr-3 mt-6 flex justify-center">
              <button
                onclick={() => addStatement("corrected_statements")}
                class="btn btn-neutral"
              >
                <Plus /> Statement hinzufügen
              </button>
            </div>
          </Show>
        </div>
      </Show>
    </Show>
  );
};

export { StatementForm };
