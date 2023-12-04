import {
  Component,
  For,
  createSignal,
  Show,
  createEffect,
  Switch,
  Match,
} from "solid-js";
import { Portal, Dynamic } from "solid-js/web";

import {
  statementTypes,
  getFields,
  getRelationsToEntities,
  getRelationsToStatements,
  modelConfig,
} from "../modelConfig";
import { filter } from "ramda";

import { documentationEntity, setDocumentationEntity } from "../App";
import { BibsonomySelect } from "./BibsonomySelect";
import { createKeyHold } from "@solid-primitives/keyboard";

import {
  BracketsCurly,
  UsersThree,
  Baby,
  Palette,
  MusicNotes,
  Sword,
  PenNib,
  Question,
} from "phosphor-solid";

const StatementMenu: Component = (props) => {
  const [filterText, setFilterText] = createSignal("");
  const [modalTitle, setModalTitle] = createSignal("");
  const [modalText, setModalText] = createSignal("");
  const [modalModelName, setModalModelName] = createSignal("");

  const [menuView, setMenuView] = createSignal("grouped");

  const hoveredEntity = documentationEntity;
  const setHoveredEntity = setDocumentationEntity;

  createEffect(() => console.log(hoveredEntity()));

  let descriptionModal;

  const currentStatementTypesList = () => {
    return statementTypes(props.allowedTypes, false, filterText());
  };

  const searchKeyPress = (e) => {
    const stTypes = currentStatementTypesList();
    if (e.key === "Enter" && stTypes.length === 1) {
      props.selectType(stTypes[0][0]);
    }
  };

  const standardFields = new Set([
    "id",
    "name",
    "start_date_written",
    "end_date_written",
    "internal_notes",
  ]);

  const pressing = createKeyHold("Alt", { preventDefault: false });

  return (
    <>
      <Show when={pressing() && hoveredEntity() !== ""}>
        <Portal>
          <div class="fixed top-4 left-4 bg-accent text-accent-content max-w-7xl rounded-md shadow-2xl drop-shadow-2xl p-4">
            <h2 class="font-semibold uppercase text-xs">
              {modelConfig[hoveredEntity()].parent_classes
                .map((c) => modelConfig[c].verbose_name)
                .join(" > ")}{" "}
              &gt;
            </h2>
            <h1 class="font-semibold uppercase mb-2">
              {modelConfig[hoveredEntity()].verbose_name}
            </h1>
            <p>{modelConfig[hoveredEntity()].description}</p>
            <div class="m-3 bg-accent-focus rounded-md p-2">
              <div class="grid grid-cols-10 first:border-t-0 gap-2 border-t border-t-black pb-2 pt-3">
                <dd class="col-span-2">Standard fields</dd>
                <dt class="col-span-8">
                  ID, Label, Start Date, End Date, Internal Notes
                </dt>
              </div>
              <dl>
                <For each={getFields(hoveredEntity())}>
                  {([fieldName, fieldDefinition]) => (
                    <Show when={!standardFields.has(fieldName)}>
                      <div class="grid grid-cols-10 gap-2 border-t border-t-black pb-2 pt-3">
                        <dd class="col-span-2">
                          {fieldDefinition.verbose_name}
                        </dd>
                        <dt class="col-span-8">{fieldDefinition.help_text}</dt>
                      </div>
                    </Show>
                  )}
                </For>

                <For each={getRelationsToEntities(hoveredEntity())}>
                  {([fieldName, fieldDefinition]) => (
                    <div class="grid grid-cols-10 gap-2 border-t border-t-black pb-2 pt-3">
                      <dd class="col-span-2">
                        {fieldName.replaceAll("_", " ")}{" "}
                      </dd>
                      <dt class="col-span-8">
                        <For
                          each={fieldDefinition.allowed_types.map(
                            (t) => modelConfig[t].verbose_name
                          )}
                        >
                          {(entityType) => (
                            <div class="mr-2 mb-2 inline-block p-1 bg-primary text-primary-content rounded-md uppercase text-sm font-semibold">
                              {entityType}
                            </div>
                          )}
                        </For>
                      </dt>
                    </div>
                  )}
                </For>
                <For each={getRelationsToStatements(hoveredEntity())}>
                  {([fieldName, fieldDefinition]) => (
                    <div class="grid grid-cols-10 gap-2 border-t border-t-black pb-2 pt-3">
                      <dd class="col-span-2">
                        {fieldName.replaceAll("_", " ")}{" "}
                      </dd>
                      <dt class="col-span-8">
                        <For
                          each={fieldDefinition.allowed_types.map(
                            (t) => modelConfig[t].verbose_name
                          )}
                        >
                          {(entityType) => (
                            <div class="mr-2 mb-2 inline-block p-1 bg-accent border-white text-accent-content rounded-md uppercase text-sm font-semibold">
                              {entityType}
                            </div>
                          )}
                        </For>
                      </dt>
                    </div>
                  )}
                </For>
              </dl>
            </div>
          </div>
        </Portal>
      </Show>

      <div class="mb-6">
        <input
          type="text"
          onInput={(e) => setFilterText(e.target.value)}
          onKeyPress={(e) => searchKeyPress(e)}
          class="input input-bordered w-full"
          value={filterText()}
          placeholder="Statement-Typ filtern..."
        />
      </div>
      <Switch>
        <Match when={menuView() === "grouped"}>
          <div class="flex flex-row">
            <For
              each={Object.entries(
                statementTypes(props.allowedTypes, true, filterText())
              )}
            >
              {([modelGroupName, modelGroupItems]) => (
                <div>
                  <div class="text-center uppercase text-sm font-semibold mb-2">
                    {modelGroupName}
                  </div>
                  <ul class="join join-vertical">
                    <For each={modelGroupItems}>
                      {([modelName, modelDefinition]) => (
                        <button
                          onMouseEnter={() => {
                            setHoveredEntity(modelName);
                          }}
                          onClick={() => props.selectType(modelName)}
                          /*onContextMenu={(e) => {
                        e.preventDefault();
                        descriptionModal.showModal();
                        setModalModelName(modelName);
                        setModalTitle(modelDefinition.verbose_name);
                        setModalText(modelDefinition.description);
                      }}*/
                          class="btn btn-nav rounded-md even:bg-slate-400 odd:bg-slate-300 text-slate-900 text-xs join-item hover:bg-slate-800 hover:text-slate-50"
                          classList={{
                            "even:bg-secondary odd:bg-secondary text-secondary-content before:content-['↗']":
                              currentStatementTypesList().length === 1,
                          }}
                        >
                          {modelDefinition.verbose_name}
                        </button>
                      )}
                    </For>
                  </ul>
                </div>
              )}
            </For>
            {/*        <dialog ref={descriptionModal} class="modal">
          <div class="modal-box bg-accent text-accent-content">
            <h3 class="font-bold text-md uppercase">{modalTitle()}</h3>
            <p class="py-4">{modalText()}</p>
            <div class="flex justify-center">
              <button
                class="btn btn-secondary"
                onClick={() => props.selectType(modalModelName())}
              >
                Select
              </button>
            </div>
          </div>
          <form method="dialog" class="modal-backdrop">
            <button>close</button>
          </form>
                    </dialog> */}
          </div>
        </Match>
        <Match when={menuView() === "tree"}>
          <div class="grid grid-cols-6 gap-1" style="display: grid;">
            <For
              each={modelConfig["genericstatement"].subclasses.sort(
                sortByVerboseName
              )}
            >
              {(subclass) => (
                <>
                  <IconButton item={subclass} />
                  <NestedRender
                    items={modelConfig[subclass].subclasses}
                    n={1}
                  />
                  <div class={`col-span-6 `}></div>
                </>
              )}
            </For>
          </div>
        </Match>
      </Switch>
    </>
  );
};

const ICONS = {
  Allgemein: BracketsCurly,
  "Ämter/Körperschaften": UsersThree,
  "Leben/Familie": Baby,
  Kunst: Palette,
  Musik: MusicNotes,
  "Harnische/Waffen": Sword,
  Text: PenNib,
  Andere: Question,
};

const RenderIcon = (props) => (
  <Switch>
    <Match when={props.group === "Allgemein"}>
      <BracketsCurly color="black" size={16} />
    </Match>
    <Match when={props.group === "Ämter/Körperschaften"}>
      <UsersThree color="black" size={16} />
    </Match>
    <Match when={props.group === "Leben/Familie"}>
      <Baby color="black" size={16} />
    </Match>
    <Match when={props.group === "Kunst"}>
      <Palette color="black" size={16} />
    </Match>
    <Match when={props.group === "Musik"}>
      <MusicNotes color="black" size={16} />
    </Match>
    <Match when={props.group === "Harnische/Waffen"}>
      <Sword color="black" size={16} />
    </Match>
    <Match when={props.group === "Text"}>
      <PenNib color="black" size={16} />
    </Match>
    <Match when={props.group === "Andere"}>
      <Question color="black" size={16} />
    </Match>
  </Switch>
);

const IconButton = (props) => {
  const hoveredEntity = documentationEntity;
  const setHoveredEntity = setDocumentationEntity;
  return (
    <div
      onMouseEnter={() => {
        setHoveredEntity(props.item);
      }}
      onClick={() => props.selectType(props.item)}
      class="col-span-1 join w-full flex flex-row bg-slate-400 h-auto text-md uppercase font-semibold items-center mb-1 cursor-pointer hover:bg-slate-500"
    >
      <div class="join-item p-5 bg-slate-300 mr-4">
        <RenderIcon group={modelConfig[props.item].entity_group} />
      </div>
      <div class="join-item text-xs flex-grow">
        {modelConfig[props.item].verbose_name}
      </div>
    </div>
  );
};

const sortByVerboseName = (a, b) => {
  if (modelConfig[a].verbose_name < modelConfig[b].verbose_name) {
    return -1;
  }
  if (modelConfig[a].verbose_name > modelConfig[b].verbose_name) {
    return 1;
  }
  return 0;
};

const NestedRender: Component = (props) => {
  return (
    <>
      <For each={props.items.sort(sortByVerboseName)}>
        {(item, index) => (
          <>
            {index() === 0 ? (
              <IconButton item={item} />
            ) : (
              <>
                <div class={`col-span-${props.n}`}></div>
                <IconButton item={item} />
              </>
            )}
            {modelConfig[item].subclasses.length > 0 ? (
              <NestedRender
                items={modelConfig[item].subclasses}
                n={props.n + 1}
              />
            ) : (
              <div class={`col-span-${5 - props.n}`}></div>
            )}
          </>
        )}
      </For>
    </>
  );
};

export { StatementMenu };
