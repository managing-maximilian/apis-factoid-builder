import { Component, Switch, Match, createEffect } from "solid-js";

import { EditRelationToEntityInput } from "./EditRelationToEntityInput";

const EditRelationRow: Component = (props) => {
  //createEffect(() => console.log("editrelrow value", props.value));

  return (
    <div class="grid grid-cols-12 mb-4">
      <div class="col-span-2 uppercase text-sm font-semibold flex flex-col justify-center">
        {props.fieldName.replaceAll("_", " ")}
      </div>
      <div class="col-span-10">
        <EditRelationToEntityInput
          sourceType={props.sourceType}
          fieldName={props.fieldName}
          fieldDefinition={props.fieldDefinition}
          setValue={props.setValue}
          value={props.value}
        />
      </div>
    </div>
  );
};

export { EditRelationRow };
