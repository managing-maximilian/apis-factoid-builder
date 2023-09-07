import { Component, Switch, Match } from "solid-js";

import { EditFieldInput } from "./EditFieldInput";

const EditFieldRow: Component = (props) => {
  return (
    <div class="grid grid-cols-12 mb-4">
      <div class="col-span-2 uppercase text-sm font-semibold flex flex-col justify-center">
        {props.fieldDefinition.verbose_name}
      </div>
      <div class="col-span-10">
        <EditFieldInput
          fieldName={props.fieldName}
          fieldDefinition={props.fieldDefinition}
          setValue={props.setValue}
          value={props.value}
        />
      </div>
    </div>
  );
};

export { EditFieldRow };
