import {
  Component,
  Switch,
  Match,
  createSignal,
  createEffect,
  For,
  Show,
} from "solid-js";
import { Portal } from "solid-js/web";
import { fetchRoute } from "../utils/fetchRoute";
import { Plus, X } from "phosphor-solid";
import {
  modelConfig,
  getFieldsForEntities,
  getBlankEntityModel,
} from "../modelConfig";
import * as R from "ramda";
import { EditFieldRow } from "./EditFieldRow";

const EditRelationToEntityInput: Component = (props) => {
  const [currentText, setCurrentText] = createSignal("");
  const [options, setOptions] = createSignal([]);

  const OPTIONS = [{ id: 1, label: "John Smith", __entity_type__: "Person" }];

  const onChangeInputText = (text) => {
    setCurrentText(text);
    fetchAndSetOptions();
  };

  function debounce(func, timeout = 300) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        func.apply(this, args);
      }, timeout);
    };
  }

  const fetchAndSetOptions = debounce(async () => {
    if (currentText().length > 0) {
      console.log("searching...", currentText());

      const data = await fetchRoute(
        `manmax/autocomplete/${props.sourceType}/${
          props.fieldName
        }?q=${currentText()}`
      );

      setOptions(data);
    }
  });

  const onSelectOption = (option) => {
    props.setValue([...props.value, option]);
    setOptions([]);
    setCurrentText("");
  };

  const [showMenu, setShowMenu] = createSignal(false);
  const [menuHovered, setMenuHovered] = createSignal(false);
  const [focusedItem, setFocusedItem] = createSignal(0);

  let focusedElement;
  let unfocusedElement;

  const onInputKeyDown = (e) => {
    console.log(e.key);
    if (e.key === "ArrowUp") {
      if (focusedItem() !== 0) {
        setFocusedItem(focusedItem() - 1);
        if (focusedElement) {
          focusedElement.scrollIntoView({
            block: "nearest",
            inline: "start",
          });
        }
      }
    }
    if (e.key === "ArrowDown") {
      if (focusedItem() < options().length) {
        setFocusedItem(focusedItem() + 1);
        if (focusedElement) {
          focusedElement.scrollIntoView({
            block: "nearest",
            inline: "start",
          });
        }
      }
    }
    if (e.key === "Enter") {
      e.preventDefault();
      onSelectOption(options()[focusedItem()]);
    }
  };

  const removeSelection = (index) => {
    props.setValue(props.value.filter((item, idx) => idx !== index));
  };

  let modalDialog;

  const onClickAdd = () => {
    modalDialog.showModal();
  };

  const possibleTypeNames =
    modelConfig[props.sourceType]["relations_to_entities"][props.fieldName][
      "allowed_types"
    ];

  const possibleTypes = possibleTypeNames.map((possibleTypeName) => [
    possibleTypeName,
    modelConfig[possibleTypeName],
  ]);

  const groupBySubproject = R.groupBy(function ([modelName, modelDefinition]) {
    return modelDefinition.entity_group;
  });

  const groupedPossibleTypes = groupBySubproject(possibleTypes);

  const [selectedTypeForCreation, setSelectedTypeForCreation] = createSignal(
    possibleTypeNames.length === 1 ? possibleTypeNames[0] : null
  );

  const onSetSelectedTypeForCreation = (selectedType) => {
    setSelectedTypeForCreation(selectedType);
    setModalFormData(getBlankEntityModel(selectedType));
  };

  const [modalFormData, setModalFormData] = createSignal(
    selectedTypeForCreation()
      ? getBlankEntityModel(selectedTypeForCreation())
      : {}
  );

  createEffect(() => console.log("modalFormData", modalFormData()));

  const onSetFieldValue = (fieldName, value) => {
    console.log("setting", fieldName, value);

    setModalFormData({ ...modalFormData(), [fieldName]: value });
  };

  const onClickCreate = async () => {
    const data = await fetchRoute(
      `manmax/${selectedTypeForCreation()}/create`,
      "post",
      modalFormData()
    );
    if (data.id) {
      onSelectOption(data);
      modalDialog.close();
    }
  };

  return (
    <>
      <dialog ref={modalDialog} class="modal">
        <div class="modal-box border-none w-11/12 max-w-full rounded-md p-0 relative bg-transparent">
          <Show
            when={selectedTypeForCreation()}
            fallback={
              <>
                <h1 class="w-fit ml-4 text-sm bg-accent text-accent-content px-3 py-2 uppercase font-semibold rounded-t-md z-50">
                  Select a type to create...
                </h1>
                <div class="bg-white rounded-md p-3 relative">
                  <div class="absolute top-0 right-0">
                    <form method="dialog">
                      {/* if there is a button, it will close the modal */}
                      <button class="btn btn-secondary btn-sm btn-square rounded-t-none rounded-r-none">
                        <X />
                      </button>
                    </form>
                  </div>
                  <div class="flex">
                    <For each={Object.entries(groupedPossibleTypes)}>
                      {([groupName, possibleTypes]) => (
                        <div class="mr-4">
                          <div class="uppercase font-semibold">{groupName}</div>
                          <ul class="join join-vertical flex flex-col">
                            <For each={possibleTypes}>
                              {([typeName, typeDefinition]) => (
                                <li
                                  class="join-item btn btn-nav odd:bg-slate-400 even:bg-slate-300"
                                  onclick={() =>
                                    onSetSelectedTypeForCreation(typeName)
                                  }
                                >
                                  {typeDefinition.verbose_name}
                                </li>
                              )}
                            </For>
                          </ul>
                        </div>
                      )}
                    </For>
                  </div>
                </div>
              </>
            }
          >
            <div class="bg-white rounded-md p-3 pt-6">
              <div class="absolute top-0 right-0">
                <form method="dialog">
                  {/* if there is a button, it will close the modal */}
                  <button class="btn btn-secondary btn-sm btn-square rounded-t-none rounded-r-none">
                    <X />
                  </button>
                </form>
              </div>
              <span class="uppercase font-semibold">Create New</span>{" "}
              <span class="ml-1 rounded-md bg-accent text-accent-content p-3 uppercase font-semibold">
                {modelConfig[selectedTypeForCreation()].verbose_name}
              </span>
              <div class="grid grid-cols-12 mt-12">
                <For each={getFieldsForEntities(selectedTypeForCreation())}>
                  {([fieldName, fieldDefinition]) => (
                    <>
                      <EditFieldRow
                        type="field"
                        fieldName={fieldName}
                        fieldDefinition={fieldDefinition}
                        setValue={(value) => onSetFieldValue(fieldName, value)}
                        value={modalFormData()[fieldName]}
                      />
                      <div class=" border-b mt-3 mb-4 col-span-12" />
                    </>
                  )}
                </For>
              </div>
              <div class="flex justify-center">
                <div class="btn btn-accent" onclick={onClickCreate}>
                  Create
                </div>
              </div>
            </div>
          </Show>
        </div>
      </dialog>
      <div class="w-full">
        <ul>
          <For each={props.value}>
            {(item, index) => (
              <li>
                <div class="join mb-2">
                  <div class="join-item btn btn-accent btn-sm hover:bg-accent text-xs">
                    {item.__object_type__}
                  </div>
                  <div class="join-item flex items-center text-primary-content btn-primary btn-sm hover:bg-primary">
                    {item.label}
                  </div>
                  <button
                    class="join-item btn btn-secondary btn-sm"
                    onclick={() => removeSelection(index())}
                  >
                    X
                  </button>
                </div>
              </li>
            )}
          </For>
        </ul>
        <div class="flex items-center join">
          <input
            oninput={(e) => onChangeInputText(e.currentTarget.value)}
            type="text"
            class="input input-bordered w-full join-item"
            value={currentText()}
            onFocusIn={() => setShowMenu(true)}
            onFocusOut={() => {
              !menuHovered() && setShowMenu(false);
            }}
            onkeydown={onInputKeyDown}
          />
          <button
            onclick={onClickAdd}
            class="btn btn-secondary btn btn-square join-item"
          >
            <Plus />
          </button>
        </div>
        <Show when={options().length > 0 && showMenu()}>
          <ul
            class="max-h-40 overflow-y-scroll border rounded-sm shadow-md mt-2 p-2"
            onmouseenter={() => setMenuHovered(true)}
            onmouseleave={() => setMenuHovered(false)}
          >
            <For each={options()}>
              {(option, index) => (
                <Switch>
                  <Match when={index() === focusedItem()}>
                    <li
                      class="block join rounded-md mb-5 cursor-pointer"
                      onclick={() => onSelectOption(option)}
                      ref={focusedElement}
                    >
                      <span
                        class="join-item bg-accent p-3 uppercase text-xs text-accent-content font-semibold"
                        classList={{
                          "bg-accent-focus": index() === focusedItem(),
                          "bg-accent": index() !== focusedItem(),
                        }}
                      >
                        {option.__object_type__}
                      </span>
                      <span
                        class="join-item max-w-fit p-3 text-xs text-primary-content"
                        classList={{
                          "bg-primary-focus": index() === focusedItem(),
                          "bg-primary": index() !== focusedItem(),
                        }}
                      >
                        {option.label}
                      </span>
                    </li>
                  </Match>
                  <Match when={index() !== focusedItem()}>
                    <li
                      class="block join rounded-md mb-5 cursor-pointer"
                      onclick={() => onSelectOption(option)}
                    >
                      <span
                        class="join-item bg-accent p-3 uppercase text-xs text-accent-content font-semibold"
                        classList={{
                          "bg-accent-focus": index() === focusedItem(),
                          "bg-accent": index() !== focusedItem(),
                        }}
                      >
                        {option.__object_type__}
                      </span>
                      <span
                        class="join-item max-w-full p-3 text-xs text-primary-content"
                        classList={{
                          "bg-primary-focus": index() === focusedItem(),
                          "bg-primary": index() !== focusedItem(),
                        }}
                      >
                        {option.label}
                      </span>
                    </li>
                  </Match>
                </Switch>
              )}
            </For>
          </ul>
        </Show>
      </div>
    </>
  );
};

export { EditRelationToEntityInput };
