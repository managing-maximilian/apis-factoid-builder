import { Component, Switch, Match, For, Show } from "solid-js";

const noCertaintyFieldNames = new Set(["id", "name", "internal_notes"]);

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
      <Show when={!noCertaintyFieldNames.has(props.fieldName)}>
        <div class="col-span-full flex items-center mt-4 text-slate-500 bg-slate-100 rounded-md p-1 px-3">
          <span class="uppercase text-xs font-semibold mr-8">Certainty</span>

          <fieldset
            onchange={(e) =>
              props.setCertaintyValues("certainty", e.target.value)
            }
            class="flex items-center  p-1 pl-3 justify-center mr-8"
          >
            <For
              each={Object.entries({
                4: "Certain",
                3: "Very Likely",
                2: "Possible",
                1: "Not Likely",
              }).reverse()}
            >
              {([choiceValue, choiceLabel]) =>
                choiceValue.length > 0 && (
                  <>
                    <input
                      type="radio"
                      id={choiceValue + "certainty" + fieldIdentifier}
                      name={props.fieldName + "certainty" + fieldIdentifier}
                      class="radio mr-1 h-4 w-4"
                      value={choiceValue}
                      checked={props.certaintyValues.certainty == choiceValue}
                    />
                    <label
                      class="mr-4 text-xs"
                      for={choiceValue + "certainty" + fieldIdentifier}
                    >
                      {choiceLabel}
                    </label>
                  </>
                )
              }
            </For>
          </fieldset>
          <span class="uppercase text-xs font-semibold mr-3">Notes</span>
          <input
            oninput={(e) =>
              props.setCertaintyValues("notes", e.currentTarget.value)
            }
            type="text"
            class="input input-bordered w-full h-6 px-2 text-xs"
            value={props.certaintyValues?.notes || ""}
          />
        </div>
      </Show>
    </>
  );
};

export { EditFieldInput };
