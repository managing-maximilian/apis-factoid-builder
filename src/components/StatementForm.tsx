import { Component, createSignal, Show, createEffect, For } from "solid-js";
import {
  modelConfig,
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
import { X } from "phosphor-solid";

type statementDataType = {
  __object_type__: string;
};

const StatementForm: Component<{
  statementData: statementDataType;
  setStatementData: any;
  deleteStatement: () => null;
}> = (props) => {
  const onSelectStatementType = (statementType) => {
    console.log("Setting statement type", statementType);
    props.setStatementData({
      __object_type__: statementType,
      ...getBlankModel(statementType),
      name: `[${getVerboseName(statementType).toUpperCase()}] ${
        props.factoidLabel
      }`,
    });
  };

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
          <h1 class="mb-3 absolute -top-9 text-sm bg-accent text-accent-content px-3 py-2 uppercase font-semibold rounded-t-md">
            Select a statement type to add...
          </h1>
          <div class="mb-4" />
          <StatementMenu
            selectType={onSelectStatementType}
            allowedTypes={props.allowedTypes}
          />
        </>
      }
    >
      <div class="relative">
        <button
          class="btn btn-square btn-secondary btn-sm absolute -top-3  rounded-t-none rounded-r-none -right-3"
          onclick={props.deleteStatement}
        >
          <X color="white" weight="bold" />
        </button>
        <div class="uppercase font-semibold mb-8">
          {getVerboseName(props.statementData.__object_type__)}
        </div>
        <div class="grid grid-cols-12">
          <For each={getFields(props.statementData.__object_type__)}>
            {([fieldName, fieldDefinition]) => (
              <>
                <EditFieldRow
                  type="field"
                  fieldName={fieldName}
                  fieldDefinition={fieldDefinition}
                  setValue={(value) => onSetFieldValue(fieldName, value)}
                  value={props.statementData[fieldName]}
                />
                <div class=" border-b mt-3 mb-4 col-span-12" />
              </>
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
                />
                <div class=" border-b mt-3 mb-4 col-span-12" />
              </>
            )}
          </For>
          <div class=" border-b mt-3 mb-4 col-span-12" />
          <For
            each={getRelationsToStatements(props.statementData.__object_type__)}
          >
            {([fieldName, fieldDefinition], index) => (
              <div class="col-span-12 grid grid-cols-12">
                <div class="col-span-2 uppercase text-sm font-semibold">
                  {fieldName.replaceAll("_", " ")}
                  {console.log(fieldName)}
                </div>
                <div class="col-span-10 relative rounded-md border shadow-xl p-4">
                  <StatementForm
                    allowedTypes={fieldDefinition.allowed_types}
                    statementData={
                      props.statementData[fieldName][index()] || {}
                    }
                    setStatementData={(value, ...path) =>
                      setSubstatementValue(value, fieldName, index(), ...path)
                    }
                    factoidLabel={`←[${getVerboseName(
                      props.statementData.__object_type__
                    ).toUpperCase()}] ${props.factoidLabel}`}
                  />
                </div>
                <div class="col-span-2"></div>
                <div class="col-span-10 mt-4 flex justify-center">
                  <button class="btn btn-neutral">
                    + Additional {fieldName.replaceAll("_", " ")}
                  </button>
                </div>

                <div class=" border-b mt-3 mb-4 col-span-12" />
              </div>
            )}
          </For>
        </div>
      </div>
    </Show>
  );
};

export { StatementForm };
