import { Component, Switch, Match, For } from "solid-js";

const EditFieldInput: Component = (props) => {
  const fieldIdentifier = crypto.randomUUID();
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
                      name={props.fieldName + fieldIdentifier}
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
        <Match when={props.fieldName === "id"}>
          {props.value?.toString() || "[Neue Erklärung]"}
        </Match>
        <Match when={props.fieldName === "internal_notes"}>
          <textarea
            oninput={(e) => props.setValue(e.currentTarget.value)}
            class="textarea textarea-bordered w-full"
            value={props.value}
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
              Daten im Format JJJJ-MM-TT, JJJJ-MM oder JJJJ eingeben. Für
              Zeitspannen: "ab JJJJ-MM-TT bis JJJJ-MM-TT"
            </div>
          </Show>
        </Match>
      </Switch>
      <label class="text-xs text-gray-500 mt-1">
        {props.fieldDefinition.help_text}
      </label>
    </>
  );
};

export { EditFieldInput };
