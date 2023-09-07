import { Component, Switch, Match } from "solid-js";

const EditFieldInput: Component = (props) => {
  return (
    <>
      <Switch>
        <Match when={props.fieldName === "internal_notes"}>
          <textarea class="textarea textarea-bordered"></textarea>
        </Match>
        <Match when={props.fieldDefinition.field_type === "str"}>
          <input
            oninput={(e) => props.setValue(e.currentTarget.value)}
            type="text"
            class="input input-bordered w-full"
            value={props.value}
          />
        </Match>
      </Switch>
    </>
  );
};

export { EditFieldInput };
