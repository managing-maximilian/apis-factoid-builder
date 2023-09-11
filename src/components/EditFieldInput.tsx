import { Component, Switch, Match } from "solid-js";

const EditFieldInput: Component = (props) => {
  return (
    <>
      <Switch>
        <Match when={props.fieldName === "id"}>{props.value.toString()}</Match>
        <Match when={props.fieldName === "internal_notes"}>
          <textarea
            oninput={(e) => props.setValue(e.currentTarget.value)}
            class="textarea textarea-bordered w-full"
          ></textarea>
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
