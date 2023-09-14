import { Component, Switch, Match, For } from "solid-js";

const EditFieldInput: Component = (props) => {
  return (
    <>
      <Switch>
        <Match when={props.fieldDefinition.choices}>
          <fieldset
            onchange={(e) => props.setValue(e.target.value)}
            class="flex items-center"
          >
            <For each={props.fieldDefinition.choices}>
              {([choiceValue, choiceLabel]) =>
                choiceValue.length > 0 && (
                  <>
                    <input
                      type="radio"
                      id={choiceValue}
                      name={props.fieldName}
                      class="radio mr-1"
                      value={choiceValue}
                      checked={props.value === choiceValue}
                    />
                    <label class="mr-4" for={choiceValue}>
                      {choiceLabel}
                    </label>
                  </>
                )
              }
            </For>
          </fieldset>
        </Match>
        <Match when={props.fieldName === "id" && props.value}>
          {props.value.toString()}
        </Match>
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
          <Show
            when={
              props.fieldName === "start_date_written" ||
              props.fieldName === "end_date_written"
            }
          >
            <div class="text-xs text-gray-500 mt-1">
              Enter dates in format YYYY-MM-DD. For date ranges: "ab YYYY-MM-DD
              bis YYYY-MM-DD
            </div>
          </Show>
        </Match>
      </Switch>
    </>
  );
};

export { EditFieldInput };
