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
} from "phosphor-solid";
import {
  cutObject,
  setCutObject,
  hyphenate,
  hyphenateText,
  recursiveDeleteId,
} from "./FactoidForm";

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
        idx === index ? {} : item
      );
      props.setStatementData(newStatements, fieldName);
      ///setFormData({ ...formData, has_statements: newStatements });
    } else {
      const newStatements = props.statementData[fieldName].filter(
        (item, idx) => idx !== index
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
          (i) => Object.keys(i).length > 0
        ),
        cu,
      ],
      fieldName
    );
    cutObject().onPasteFunction();
    setCutObject(null);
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
      <div class="relative">
        <div class="absolute right-0">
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
              class="btn btn-square btn-neutral  rounded-none "
              onclick={() => onUncut(props.statementData)}
            >
              <ArrowCounterClockwise color="white" weight="bold" />
            </button>
          </Show>

          <button
            class="btn btn-square btn-secondary  rounded-tr-md rounded-none "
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
                  ([k, v]) => k === "certainty"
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
                      value
                    ) => setCertaintyValues(fieldName, certaintyPart, value)}
                  />
                  <div class=" border-b mt-3 mb-4 col-span-12" />
                </Show>
              )}
            </For>
            <div class=" border-b mt-3 mb-4 col-span-12" />
            <For
              each={getRelationsToEntities(props.statementData.__object_type__)}
            >
              {([fieldName, fieldDefinition]) => (
                <>
                  <EditRelationRow
                    sourceType={props.statementData.__object_type__}
                    type="relation"
                    fieldName={fieldName}
                    fieldDefinition={fieldDefinition}
                    setValue={(value) => onSetRelationValue(fieldName, value)}
                    value={props.statementData[fieldName]}
                    currentSource={props.currentSource}
                    certaintyValues={
                      props.statementData["certainty_values"][fieldName]
                    }
                    setCertaintyValues={(
                      certaintyPart: "certainty_score" | "certainty_notes",
                      value
                    ) => setCertaintyValues(fieldName, certaintyPart, value)}
                    currentFactoidId={props.currentFactoidId}
                  />
                  <div class=" border-b mt-3 mb-4 col-span-12" />
                </>
              )}
            </For>
            <div class=" border-b mt-3 mb-4 col-span-12" />
            <For
              each={getRelationsToStatements(
                props.statementData.__object_type__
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
                          cutObject().cutObj.__object_type__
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
                                  cutObject().cutObj.__object_type__
                                ).toUpperCase()
                              )}
                            ></div>
                            <div
                              class="w-full bg-white font-normal normal-case text-black p-2 rounded-b-md"
                              innerHTML={hyphenateText(cutObject().cutObj.name)}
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
                                ...path
                              )
                            }
                            factoidLabel={`←[${getVerboseName(
                              props.statementData.__object_type__
                            ).toUpperCase()}] ${props.factoidLabel}`}
                            startDate={props.statementData.start_date_written}
                            endDate={props.statementData.end_date_written}
                            deleteStatement={() =>
                              deleteStatement(fieldName, index())
                            }
                            currentSource={props.currentSource}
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
    </Show>
  );
};

export { StatementForm };
