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
}> = (props) => {
  const onSelectStatementType = (statementType) => {
    console.log("Setting statement type", statementType);
    props.setStatementData({
      __object_type__: statementType,
      ...getBlankModel(statementType),
    });
  };

  const onDeselectStatementType = () => {
    props.setStatementData({});
  };

  const onSetFieldValue = (fieldName, value) => {
    props.statementData[fieldName] = value;
    props.setStatementData(props.statementData);
  };

  const onSetRelationValue = (fieldName, value) => {
    const newStatementData = { ...props.statementData, [fieldName]: value };
    props.setStatementData(newStatementData);
  };

  const setSubstatementValue = (fieldName, index, statementData) => {
    console.log(
      "calling setSubstatementValue",
      fieldName,
      index,
      statementData
    );

    let newStatementData;

    if (index <= props.statementData[fieldName].length) {
      newStatementData = [statementData];
    } else {
      newStatementData = props.statementData[fieldName].map((item, idx) =>
        idx === index ? statementData : item
      );
    }
    console.log("newStatementData", newStatementData);

    const updatedData = {
      ...props.statementData,
      [fieldName]: newStatementData,
    };
    console.log("updatedDate", updatedData);

    props.setStatementData(updatedData);
  };

  createEffect(() =>
    console.log("modifying statement data", props.statementData)
  );

  console.log("STATEMENTDATA", props.statementData);

  return (
    <Show
      when={props.statementData.__object_type__}
      fallback={
        <>
          <h1 class="mb-3 absolute -top-9 text-sm bg-accent text-accent-content px-3 py-2 uppercase font-semibold rounded-t-md">
            Select a statement type to add...
          </h1>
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
          onclick={onDeselectStatementType}
        >
          <X color="white" weight="bold" />
        </button>
        <div class="uppercase font-semibold mb-8">
          {getVerboseName(props.statementData.__object_type__)}
        </div>
        <div>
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
              <div class="grid grid-cols-12 mt-12">
                <div class="col-span-2 uppercase text-sm font-semibold">
                  {fieldName.replaceAll("_", " ")}
                </div>
                <div class="col-span-10 grid grid-cols-12 relative rounded-md border shadow-xl p-4">
                  <StatementForm
                    allowedTypes={fieldDefinition.allowed_types}
                    statementData={
                      props.statementData[fieldName][index()] || {}
                    }
                    setStatementData={(statementData) =>
                      setSubstatementValue(fieldName, index(), statementData)
                    }
                  />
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
