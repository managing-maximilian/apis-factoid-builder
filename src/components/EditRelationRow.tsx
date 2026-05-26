import { Component, Switch, Match, createEffect } from "solid-js";

import { EditRelationToEntityInput } from "./EditRelationToEntityInput";

const EditRelationRow: Component = (props) => {
  //createEffect(() => console.log("editrelrow value", props.value));
  //createEffect(() => console.log("ERR", props.fieldName, props.value));

  return (
    <>
      <div class="col-span-2 uppercase text-sm font-semibold flex flex-col justify-center">
        {props.fieldDefinition?.verbose_name?.replaceAll("_", " ") ||
          props.fieldName.replaceAll("_", " ")}
      </div>

      <div class="col-span-10">
        <EditRelationToEntityInput
          sourceType={props.sourceType}
          fieldName={props.fieldName}
          fieldDefinition={props.fieldDefinition}
          setValue={(value) => props.setValue(value, props.fieldName)}
          value={props.value}
          currentSource={props.currentSource}
          certaintyValues={props.certaintyValues}
          setCertaintyValues={(certaintyPart, value) =>
            props.setCertaintyValues(certaintyPart, value)
          }
          currentSource={props.currentSource}
          currentFactoidId={props.currentFactoidId}
          replaceAllReconciled={props.replaceAllReconciled}
        />
      </div>
    </>
  );
};

export { EditRelationRow };
