import { Component, Switch, Match } from "solid-js";

import { EditFieldInput } from "./EditFieldInput";

const EditFieldRow: Component = (props) => {
  return (
    <>
      <div class="col-span-2 uppercase text-sm font-semibold flex flex-col justify-center">
        <Switch fallback={props.fieldDefinition.verbose_name}>
          <Match when={props.fieldName === "start_date_written"}>
            Date <span class="text-xs normal-case italic">or</span> start date
            of period
            <div class="text-xs text-gray-500 normal-case font-normal mr-4">
              The date of the event (e.g. birth of Maximilian){" "}
              <span class="text-xs normal-case font-semibold italic">or</span>{" "}
              start date of a period (e.g. "was Archbishop from...")
            </div>
          </Match>
          <Match when={props.fieldName === "end_date_written"}>
            End date of period
            <div class="text-xs text-gray-500 normal-case font-normal mr-4">
              The end date of a period (e.g. "was Archbishop until... "). Leave
              blank for an event rather than a time period
            </div>
          </Match>
          <Match when={props.fieldName === "certainty"}>
            Certainty of Statement
            <div class="text-xs text-gray-500 normal-case font-normal mr-4">
              Mark uncertainty with the overall Statement: e.g. to suggest that
              an action that was ordered may not have been completed. For
              granualar uncertainty, use the{" "}
              <span class="uppercase font-semibold">Certainty</span> flags on
              the relevant field.
            </div>
          </Match>
        </Switch>
      </div>
      <div class="col-span-10">
        <EditFieldInput
          fieldName={props.fieldName}
          fieldDefinition={props.fieldDefinition}
          setValue={(value) => props.setValue(value, props.fieldName)}
          value={props.value}
          certaintyValues={props.certaintyValues}
          setCertaintyValues={(certaintyPart, value) =>
            props.setCertaintyValues(certaintyPart, value)
          }
        />
      </div>
    </>
  );
};

export { EditFieldRow };
