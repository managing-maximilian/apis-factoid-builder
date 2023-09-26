import { Component, For } from "solid-js";

import { statementTypes } from "../modelConfig";

const StatementMenu: Component = (props) => {
  return (
    <>
      <div class="flex flex-row">
        <For each={Object.entries(statementTypes(props.allowedTypes, true))}>
          {([modelGroupName, modelGroupItems]) => (
            <div>
              <div class="text-center uppercase text-sm font-semibold mb-2">
                {modelGroupName}
              </div>
              <ul class="join join-vertical">
                <For each={modelGroupItems}>
                  {([modelName, modelDefinition]) => (
                    <button
                      onClick={() => props.selectType(modelName)}
                      class="btn btn-nav even:bg-slate-400 odd:bg-slate-300 text-slate-900 join-item text-xs"
                    >
                      {modelDefinition.verbose_name}
                    </button>
                  )}
                </For>
              </ul>
            </div>
          )}
        </For>
      </div>
    </>
  );
};

export { StatementMenu };
