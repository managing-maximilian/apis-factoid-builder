import {
  Component,
  Switch,
  Match,
  createSignal,
  createEffect,
  For,
  Show,
  onMount,
} from "solid-js";
import { Portal } from "solid-js/web";
import { fetchRoute } from "../utils/fetchRoute";
import {
  Plus,
  X,
  Wrench,
  ArrowLeft,
  Scissors,
  ArrowCounterClockwise,
  ClipboardText,
} from "phosphor-solid";
import {
  modelConfig,
  getFieldsForEntities,
  getBlankEntityModel,
  getRelationsToEntities,
} from "../modelConfig";
import * as R from "ramda";
import { EditFieldRow } from "./EditFieldRow";
import { EditRelationRow } from "./EditRelationRow";
import { unwrap } from "solid-js/store";
import { BibsonomySelect } from "./BibsonomySelect";
import { Grid } from "solid-spinner";
import { cutEntity, onCutEntity, setCutEntity } from "./FactoidForm";

function removeKeys(obj, keysToRemove) {
  return Object.keys(obj)
    .filter((key) => !keysToRemove.includes(key))
    .reduce((newObj, key) => {
      newObj[key] = obj[key];
      return newObj;
    }, {});
}

const EditRelationToEntityInput: Component = (props) => {
  const [currentText, setCurrentText] = createSignal("");
  const [options, setOptions] = createSignal([]);

  //createEffect(() => console.log(props.fieldName, "PROPSVALUE", props.value));

  onMount(() => {
    if (props.reconcileMode) {
      setCurrentText(props.reconcileValue);
      fetchAndSetOptions();
      setShowMenu(true);
    }
  });

  const onChangeInputText = (text) => {
    if (props.reconcileMode) {
      setReconcileTextChanged(true);
    }
    setCurrentText(text);
    fetchAndSetOptions();
  };

  const [reconcileTextChanged, setReconcileTextChanged] = createSignal(false);

  const [showLoadingState, setShowLoadingState] = createSignal(false);

  const setReconcileSelection = async (newItem, reconcileValue, index) => {
    setShowLoadingState(true);

    const data = {
      reconcile_to_object: newItem,
      reconciliations: otherReconcilable(),
    };

    const request = await fetchRoute(
      "manmax/api/unreconciled/update",
      "post",
      data,
    );

    const original_label = props.value[index].label;
    const original_type = props.value[index].unreconciled_type;

    if (request) {
      const updatedData = [];
      for (let i = 0; i < props.value.length; i++) {
        if (i === index) {
          updatedData.push({ ...newItem, reconcileValue: reconcileValue });
        } else {
          updatedData.push(props.value[i]);
        }
        props.replaceAllReconciled(original_type, original_label, newItem);
      }

      props.setValue(updatedData);
    } else {
      setReconcileSelected(null);
    }

    setShowLoadingState(false);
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
      const data = await fetchRoute(
        `manmax/autocomplete/${props.sourceType}/${
          props.fieldName
        }?q=${currentText()}`,
      );

      setOptions(data);
    }
  });

  const [reconcileSelected, setReconcileSelected] = createSignal();

  const onSelectOption = (option) => {
    if (props.reconcileMode) {
      setReconcileSelected(option);
      return;
    }

    if (props.value) {
      props.setValue([...props.value, option]);
    } else {
      props.setValue([option]);
    }
    setOptions([]);
    setCurrentText("");
    setModalFormData({});
    setSelectedTypeForCreation(undefined);
  };

  const [showMenu, setShowMenu] = createSignal(false);
  const [menuHovered, setMenuHovered] = createSignal(false);
  const [focusedItem, setFocusedItem] = createSignal(0);

  let focusedElement;
  let unfocusedElement;

  const onInputKeyDown = (e) => {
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
    if (props.inUnknownStatementType) {
      props.setValue(
        props.fullUnknowStatementValues.filter((item, idx) => idx !== index),
      );
    } else {
      props.setValue(props.value.filter((item, idx) => idx !== index));
    }
  };

  let modalDialog;

  const [showingModalDialog, setShowingModalDialog] = createSignal(false);

  const closeModalDialog = () => {
    setShowingModalDialog(false);
    modalDialog.close();
  };

  const onClickAdd = () => {
    setShowingModalDialog(true);
    modalDialog.showModal();
  };

  const possibleTypeNames = modelConfig[props.sourceType][
    "relations_to_entities"
  ][props.fieldName]["allowed_types"].filter((t) => t !== "unreconciled");

  const possibleTypes = possibleTypeNames.map((possibleTypeName) => [
    possibleTypeName,
    modelConfig[possibleTypeName],
  ]);

  const groupBySubproject = R.groupBy(function ([modelName, modelDefinition]) {
    if (modelDefinition) {
      return modelDefinition.entity_group;
    }
  });

  const groupedPossibleTypes = groupBySubproject(possibleTypes);

  const [selectedTypeForCreation, setSelectedTypeForCreation] = createSignal(
    possibleTypeNames.length === 1 ? possibleTypeNames[0] : null,
  );

  const onSetSelectedTypeForCreation = (selectedType) => {
    setModalFormData(createBlankModalFormData(selectedType));
    setSelectedTypeForCreation(selectedType);
  };

  const createBlankModalFormData = (selectedType) => {
    const blankFormData = getBlankEntityModel(
      selectedType,
      modelConfig[selectedType].reified_relation,
    );

    if (props.reconcileMode) {
      blankFormData["name"] = props.reconcileValue;
    }

    if (modelConfig[selectedType].zotero_reference) {
      blankFormData.source = null;
    }
    if (
      selectedType === "person" &&
      (props.sourceType !== "gendering" || props.sourceType == "naming")
    ) {
      blankFormData.source = unwrap(props.currentSource);
    }
    if (selectedType === "person" && props.sourceType !== "gendering") {
      blankFormData.gendering = { gender: null };
    }
    if (selectedType === "person" && props.sourceType !== "naming") {
      blankFormData.naming = {
        forename: "",
        surname: "",
        role_name: "",
        add_name: "",
      };
    }

    return blankFormData;
  };

  const createInitialModalFormData = () => {
    //console.log("callingCreateItinialModalFormDAta");
    if (selectedTypeForCreation()) {
      return createBlankModalFormData(selectedTypeForCreation());
    } else {
      return {};
    }
  };

  const [modalFormData, setModalFormData] = createSignal(
    createInitialModalFormData(),
  );

  //createEffect(() => console.log("modalFormData", modalFormData()));

  const onSetFieldValue = (fieldName, value) => {
    setModalFormData({ ...modalFormData(), [fieldName]: value });
  };

  const onSetRelationValue = (fieldName, value) => {
    setModalFormData({
      ...modalFormData(),
      [fieldName]: value,
    });
  };

  const onClickCreate = async () => {
    const data = await fetchRoute(
      `manmax/${selectedTypeForCreation()}/create`,
      "post",
      modalFormData(),
    );
    if (data.id) {
      setModalFormData(createInitialModalFormData());
      onSelectOption(data);
      modalDialog.close();
      setShowingModalDialog(false);
    }
  };

  const [reconcileModalIndex, setReconcileModalIndex] = createSignal<
    number | null
  >(null);

  let reconcileModalDialog;

  const [otherReconcilable, setOtherReconcilable] = createSignal({});

  const openReconcileModalDialogFor = async (i) => {
    console.log("CURRENT FACTOID ID", props.currentFactoidId);
    setReconcileModalIndex(i);
    reconcileModalDialog.showModal();

    const item = props.value[i];

    const data = await fetchRoute(
      `manmax/api/unreconciled?source=${props.currentSource.id}&id=${item.id}&currentFactoidId=${props.currentFactoidId}`,
    );

    const dataWithCurrentFactoidSelected = Object.fromEntries(
      Object.entries(data).map(([ur, factoidObj]) => {
        if (factoidObj.id === props.currentFactoidId) {
          return [ur, { ...factoidObj, isSelected: true }];
        } else {
          return [ur, factoidObj];
        }
      }),
    );

    setOtherReconcilable(dataWithCurrentFactoidSelected);
  };

  const selectOtherReconcileOption = (unreconciled_id, value) => {
    const update = Object.fromEntries(
      Object.entries(otherReconcilable()).map(([ur, factoidObj]) => {
        if (unreconciled_id === ur) {
          return [ur, { ...factoidObj, isSelected: value }];
        } else {
          return [ur, factoidObj];
        }
      }),
    );

    setOtherReconcilable(update);
  };

  const cancelReconcileModalDialog = () => {
    setReconcileModalIndex(null);
    reconcileModalDialog.close();
    setOtherReconcilable({});
  };

  const fieldIdentifier = crypto.randomUUID();

  const doCutEntity = (index) => {
    if (props.inUnknownStatementType) {
      const itemToCut = props.fullUnknowStatementValues[index];
      onCutEntity(
        itemToCut,
        () => {
          props.setValue(
            props.fullUnknowStatementValues.filter(
              (item) => item.id !== itemToCut.id,
            ),
          );
          setCutEntity(null);
        },
        () => {
          props.setValue(
            props.fullUnknowStatementValues.map((item) =>
              item.id === itemToCut.id ? removeKeys(item, ["isCut"]) : item,
            ),
          );
          setCutEntity(null);
        },
        fieldIdentifier,
      );
      const updatedVal = props.fullUnknowStatementValues.map((item) =>
        item.id === itemToCut.id ? { ...item, isCut: true } : item,
      );
      props.setValue(updatedVal);
    } else {
      const itemToCut = props.value[index];

      onCutEntity(
        itemToCut,
        () => {
          props.setValue(
            props.value.filter((item) => item.id !== itemToCut.id),
          );
          setCutEntity(null);
        },
        () => {
          props.setValue(
            props.value.map((item) =>
              item.id === itemToCut.id ? removeKeys(item, ["isCut"]) : item,
            ),
          );
          setCutEntity(null);
        },
        fieldIdentifier,
      );
      const updatedVal = props.value.map((item) =>
        item.id === itemToCut.id ? { ...item, isCut: true } : item,
      );
      props.setValue(updatedVal);
    }
  };

  const onPasteEntity = () => {
    const pastedItem = { ...cutEntity().currentCutEntity };
    delete pastedItem.isCut;
    if (pastedItem.index) {
      delete pastedItem.index;
    }
    props.setValue([...props.value, pastedItem]);
    cutEntity().onPasteFunction();
  };

  return (
    <>
      <dialog ref={modalDialog} class="modal">
        <Show when={showingModalDialog()}>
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
                            <div class="uppercase font-semibold">
                              {groupName}
                            </div>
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
                    <button
                      class="btn btn-secondary btn-sm btn-square rounded-t-none rounded-r-none"
                      onclick={closeModalDialog}
                    >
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
                      <Show
                        when={
                          fieldName !== "certainty" &&
                          fieldName !== "certainty_values" &&
                          fieldName !== "reconcile_text"
                        }
                      >
                        <EditFieldRow
                          type="field"
                          fieldName={fieldName}
                          fieldDefinition={fieldDefinition}
                          setValue={(value) =>
                            onSetFieldValue(fieldName, value)
                          }
                          value={modalFormData()[fieldName]}
                        />
                        <div class=" border-b mt-3 mb-4 col-span-12" />
                      </Show>
                    )}
                  </For>

                  <For each={getRelationsToEntities(selectedTypeForCreation())}>
                    {([fieldName, fieldDefinition]) => (
                      <>
                        <EditRelationRow
                          fieldName={fieldName}
                          sourceType={selectedTypeForCreation()}
                          fieldDefinition={fieldDefinition}
                          setValue={(value) =>
                            onSetRelationValue(fieldName, value)
                          }
                          value={modalFormData()[fieldName]}
                          currentSource={props.currentSource}
                        />
                        <div class=" border-b mt-3 mb-4 col-span-12" />
                      </>
                    )}
                  </For>
                </div>
                <Show
                  when={modelConfig[selectedTypeForCreation()].zotero_reference}
                >
                  <div class="mt-3">
                    <h2 class="mb-6 text-sm">
                      Eine Zotero-Referenz zu diesem Objekt hinzufügen
                      (optional)
                    </h2>
                    <div class="p-3 border border-slate-300 shadow-xl rounded-md mb-3 pt-6">
                      <BibsonomySelect
                        value={modalFormData().source}
                        setValue={(value) =>
                          setModalFormData({
                            ...modalFormData(),
                            source: value,
                          })
                        }
                        referenceOnly={true}
                      />
                    </div>
                  </div>
                </Show>
                <Show
                  when={
                    selectedTypeForCreation() === "person" &&
                    (props.sourceType !== "gendering" ||
                      props.sourceType !== "naming")
                  }
                >
                  <div class="rounded-md border shadow-xl w-full mb-6">
                    <div class="flex rounded-md">
                      <div class="bg-accent text-accent-content uppercase text-sm font-semibold flex flex-col justify-center px-2 rounded-tl-md">
                        aus der Quelle
                      </div>
                      <div
                        class="bg-primary text-primary-content p-2 flex-grow rounded-tr-md"
                        innerHTML={props.currentSource.text}
                      />
                    </div>
                    <div class="p-5 pt-6">
                      <Show
                        when={
                          selectedTypeForCreation() === "person" &&
                          props.sourceType !== "gendering"
                        }
                      >
                        <div class="rounded-md border border-slate-300 shadow-2xl relative mb-6">
                          <div class="bg-accent text-accent-content uppercase font-semibold text-sm p-2">
                            Gendering
                          </div>
                          <div class="grid grid-cols-12 p-4">
                            <EditFieldRow
                              type="field"
                              fieldName={"gender"}
                              fieldDefinition={
                                modelConfig["gendering"]["fields"]["gender"]
                              }
                              setValue={(value) =>
                                setModalFormData({
                                  ...modalFormData(),
                                  gendering: { gender: value },
                                })
                              }
                              value={modalFormData().gendering?.gender || ""}
                            />
                          </div>
                        </div>
                      </Show>
                      <Show
                        when={
                          selectedTypeForCreation() === "person" &&
                          props.sourceType !== "naming"
                        }
                      >
                        <div class="rounded-md border border-slate-300 shadow-2xl relative mb-6">
                          <div class="bg-accent text-accent-content uppercase font-semibold text-sm p-2">
                            Nennung
                          </div>
                          <div class="grid grid-cols-12 p-4">
                            <For
                              each={[
                                "forename",
                                "surname",
                                "role_name",
                                "add_name",
                              ]}
                            >
                              {(fieldName) => (
                                <>
                                  <EditFieldRow
                                    type="field"
                                    fieldName={fieldName}
                                    fieldDefinition={
                                      modelConfig["naming"]["fields"][fieldName]
                                    }
                                    setValue={(value) =>
                                      setModalFormData({
                                        ...modalFormData(),
                                        naming: {
                                          ...modalFormData().naming,
                                          [fieldName]: value,
                                        },
                                      })
                                    }
                                    value={modalFormData().naming?.[fieldName]}
                                  />
                                  <div class="mb-2 col-span-12"></div>
                                </>
                              )}
                            </For>
                          </div>
                        </div>
                      </Show>
                    </div>
                  </div>
                </Show>
                <div class="flex justify-center">
                  <div class="btn btn-secondary" onclick={onClickCreate}>
                    Erstellen
                  </div>
                </div>
              </div>
            </Show>
          </div>
        </Show>
      </dialog>
      <div class="w-full">
        <ul>
          <For each={props.value}>
            {(item, index) => (
              <Show
                when={item.__object_type__ === "unreconciled"}
                fallback={
                  <li>
                    {/* Not reconcile list item */}
                    <div class="join mb-2 w-full max-w-full relative">
                      <div
                        class="join-item btn btn-accent btn-sm hover:bg-accent text-xs min-w-fit"
                        classList={{ "opacity-50": item.isCut }}
                      >
                        {modelConfig[item.__object_type__]?.verbose_name}
                      </div>
                      <div
                        classList={{ "opacity-50": item.isCut }}
                        class="max-w-fit join-item flex items-center text-primary-content btn-primary btn-sm hover:bg-primary text-ellipsis overflow-hidden whitespace-nowrap w-fit"
                      >
                        {item.label}
                      </div>
                      <Show
                        when={item.isCut}
                        fallback={
                          <button
                            class="join-item btn btn-warning btn-sm btn-square hover:bg-warning/80"
                            onclick={() =>
                              doCutEntity(
                                props.inUnknownStatementType
                                  ? item.index
                                  : index(),
                              )
                            }
                          >
                            <Scissors color="black" />
                          </button>
                        }
                      >
                        <button
                          class="join-item btn btn-warning btn-sm btn-square"
                          onclick={() => cutEntity().onUncutFunction()}
                        >
                          <ArrowCounterClockwise color="black" />
                        </button>
                      </Show>

                      <button
                        classList={{ "opacity-50": item.isCut }}
                        class="join-item btn btn-secondary btn-sm btn-square"
                        onclick={() =>
                          removeSelection(
                            props.inUnknownStatementType ? item.index : index(),
                          )
                        }
                        disabled={item.isCut === true}
                      >
                        <X color="white" />
                      </button>
                    </div>
                  </li>
                }
              >
                <li class="">
                  {/* reconcile list option */}
                  <Show when={reconcileModalIndex() === index()}>
                    <dialog ref={reconcileModalDialog} class="modal">
                      <div class="modal-box border-none w-11/12 max-w-full rounded-md p-0 relative bg-transparent">
                        <div class="bg-white rounded-md p-3 pt-6">
                          <div class="absolute top-0 right-0">
                            <form method="dialog">
                              {/* if there is a button, it will close the modal */}
                              <button
                                class="btn btn-secondary btn-sm btn-square rounded-t-none rounded-r-none"
                                onclick={cancelReconcileModalDialog}
                              >
                                <X />
                              </button>
                            </form>
                          </div>
                          <span class="uppercase font-semibold">Reconcile</span>{" "}
                          <span class="ml-1 mr-2 rounded-md bg-accent text-accent-content p-3 uppercase font-semibold">
                            {modelConfig[item.unreconciled_type].verbose_name}
                          </span>
                          &ldquo;<i>{item.label}</i>&rdquo;
                          <div class="mt-6 m-4">
                            <EditRelationToEntityInput
                              reconcileMode={true}
                              sourceType={props.sourceType}
                              fieldName={props.fieldName}
                              fieldDefinition={props.fieldDefinition}
                              setValue={(value) =>
                                props.setValue(value, props.fieldName)
                              }
                              value={[]}
                              currentSource={props.currentSource}
                              certaintyValues={props.certaintyValues}
                              setCertaintyValues={(certaintyPart, value) => {}}
                              currentSource={props.currentSource}
                              reconcileValue={item.label}
                              index={index()}
                              setReconcileSelection={setReconcileSelection}
                              otherReconcileOptions={otherReconcilable()}
                              currentFactoidId={props.currentFactoidId}
                              selectOtherReconcileOption={
                                selectOtherReconcileOption
                              }
                              loadingSetUnreconcileds={showLoadingState()}
                            />
                          </div>
                        </div>
                      </div>
                    </dialog>
                  </Show>
                  <div class="join mb-2 w-full max-w-full relative">
                    <button
                      class="join-item btn btn-warning btn-sm btn-square"
                      onclick={() => openReconcileModalDialogFor(index())}
                      classList={{ "opacity-50": item.isCut }}
                      disabled={item.isCut}
                    >
                      <Wrench color="black" />
                    </button>
                    <div
                      class="join-item btn btn-error btn-sm hover:bg-error text-xs min-w-fit"
                      classList={{ "opacity-50": item.isCut }}
                    >
                      Unreconciled
                    </div>
                    <div
                      class="join-item btn btn-accent btn-sm hover:bg-accent text-xs min-w-fit"
                      classList={{ "opacity-50": item.isCut }}
                    >
                      {modelConfig[item.unreconciled_type].verbose_name}
                    </div>

                    <div
                      class="max-w-fit join-item flex items-center text-primary-content btn-primary btn-sm hover:bg-primary text-ellipsis overflow-hidden whitespace-nowrap w-fit"
                      classList={{ "opacity-50": item.isCut }}
                    >
                      "<i>{item.label}</i>"
                    </div>

                    <Show
                      when={item.isCut}
                      fallback={
                        <button
                          class="join-item btn btn-warning btn-sm btn-square hover:bg-warning/80"
                          onclick={() =>
                            doCutEntity(
                              props.inUnknownStatementType
                                ? item.index
                                : index(),
                            )
                          }
                        >
                          <Scissors color="black" />
                        </button>
                      }
                    >
                      <button
                        class="join-item btn btn-warning btn-sm btn-square"
                        onclick={() => cutEntity().onUncutFunction()}
                      >
                        <ArrowCounterClockwise color="black" />
                      </button>
                    </Show>

                    <button
                      class="join-item btn btn-secondary btn-sm btn-square"
                      classList={{ "opacity-50": item.isCut }}
                      disabled={item.isCut}
                      onclick={() => removeSelection(index())}
                    >
                      <X color="white" />
                    </button>
                  </div>{" "}
                </li>
              </Show>
            )}
          </For>
          <Show
            when={
              !props.inUnknownStatementType &&
              cutEntity() &&
              cutEntity().currentCutEntity &&
              (possibleTypeNames.includes(
                cutEntity().currentCutEntity.__object_type__,
              ) ||
                (cutEntity().currentCutEntity.__object_type__ ===
                  "unreconciled" &&
                  possibleTypeNames.includes(
                    cutEntity().currentCutEntity.unreconciled_type,
                  ))) &&
              cutEntity().fieldIdentifier !== fieldIdentifier
            }
          >
            <div class="join join-horizontal mb-4">
              <button
                class="btn btn-primary btn-sm btn-square join-item"
                onclick={onPasteEntity}
              >
                <ClipboardText color="white" size={14} />
              </button>
              <Show
                when={
                  cutEntity().currentCutEntity.__object_type__ ===
                  "unreconciled"
                }
              >
                <div class="join-item btn btn-sm btn-error   min-w-fit opacity-50">
                  Unreconciled
                </div>
              </Show>
              <div class="join-item btn btn-sm btn-accent  hover:bg-accent  min-w-fit opacity-50 text-xs ">
                {
                  modelConfig[
                    cutEntity().currentCutEntity.__object_type__ ===
                    "unreconciled"
                      ? cutEntity().currentCutEntity.unreconciled_type
                      : cutEntity().currentCutEntity.__object_type__
                  ].verbose_name
                }
              </div>
              <div class="join-item  bg-primary text-primary-content opacity-50 text-sm font-normal flex items-center px-2">
                {cutEntity().currentCutEntity.label}
              </div>
            </div>
          </Show>
        </ul>

        {/* RECONCILE MODE */}
        <Show
          when={props.reconcileMode && reconcileSelected()}
          fallback={
            <>
              <Show when={!props.hideInput}>
                <div class="flex items-center join">
                  <input
                    onclick={(e) => onChangeInputText(e.currentTarget.value)}
                    oninput={(e) => onChangeInputText(e.currentTarget.value)}
                    type="text"
                    class="input input-bordered w-full join-item"
                    value={
                      props.reconcileValue && !reconcileTextChanged()
                        ? props.reconcileValue
                        : currentText()
                    }
                    onFocusIn={() => setShowMenu(true)}
                    onFocusOut={() => {
                      !menuHovered() && setShowMenu(false);
                    }}
                    onkeydown={onInputKeyDown}
                  />
                  <button
                    onclick={onClickAdd}
                    class="btn btn-secondary btn-square join-item"
                  >
                    <Plus weight="bold" color="white" />
                  </button>
                </div>
                <Show
                  when={
                    currentText().length > 0 &&
                    options() &&
                    options().length === 0 &&
                    showMenu()
                  }
                >
                  <div class="text-xs uppercase font-semibold mt-4">
                    No matches found
                  </div>
                </Show>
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
                                {
                                  modelConfig[option.__object_type__]
                                    .verbose_name
                                }
                              </span>
                              <span
                                class="join-item max-w-fit p-3 text-xs text-primary-content overflow-hidden"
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
                              class="block join rounded-md mb-5 cursor-pointer "
                              onclick={() => onSelectOption(option)}
                            >
                              <span
                                class="join-item bg-accent p-3 uppercase text-xs text-accent-content font-semibold text-ellipsis"
                                classList={{
                                  "bg-accent-focus": index() === focusedItem(),
                                  "bg-accent": index() !== focusedItem(),
                                }}
                              >
                                {
                                  modelConfig[option.__object_type__]
                                    .verbose_name
                                }
                              </span>
                              <span
                                class="join-item max-w-full p-3 text-xs text-primary-content overflow-hidden text-ellipsis"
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
              </Show>
            </>
          }
        >
          <div class="mb-6 flex flex-row justify-center w-fit">
            <div>
              Reconcile &ldquo;<i>{props.reconcileValue}</i>&rdquo; as
              <span class="join mt-2 mb-2 w-full max-w-full ">
                <span class="join-item btn btn-accent btn-sm hover:bg-accent text-xs min-w-fit">
                  {
                    modelConfig[reconcileSelected().__object_type__]
                      .verbose_name
                  }
                </span>

                <span class="max-w-fit join-item flex items-center text-primary-content btn-primary btn-sm hover:bg-primary text-ellipsis overflow-hidden whitespace-nowrap w-fit">
                  {reconcileSelected().label}
                </span>
              </span>
            </div>
          </div>

          <Show
            when={
              reconcileSelected() &&
              Object.keys(props.otherReconcileOptions).length === 0
            }
          >
            <div></div>
            <div>
              <Grid height={12} width={12} class="mr-4 inline-block" /> Loading
              additional Factoids with &ldquo;
              <i>{props.reconcileValue}</i>&rdquo;. Please be patient...
            </div>
          </Show>

          <Show
            when={
              reconcileSelected() &&
              props.otherReconcileOptions &&
              Object.keys(props.otherReconcileOptions).length > 0
            }
          >
            <p>
              &ldquo;<i>{props.reconcileValue}</i>&rdquo; has been identified in
              other Factoids from the same source. Check the box next to each to
              also reconcile these automatically.
            </p>
            <div class="mt-6 max-w-full">
              <For each={Object.entries(props.otherReconcileOptions)}>
                {([unreconciled_id, factoid]) => (
                  <Show when={factoid.id === props.currentFactoidId}>
                    <div class="flex justify-start w-ull">
                      <div class="join mb-4 w-full">
                        <div class="join-item btn btn-accent btn-sm hover:bg-accent text-xs min-w-fit">
                          Factoid
                        </div>
                        <div class="join-item flex items-center text-primary-content btn-primary btn-sm hover:bg-primary text-ellipsis overflow-hidden whitespace-nowrap pr-2">
                          <Show
                            when={factoid.id === props.currentFactoidId}
                            fallback={factoid.name}
                          >
                            THIS FACTOID
                          </Show>
                        </div>

                        <input
                          type="checkbox"
                          disabled={
                            factoid.id === props.currentFactoidId ||
                            props.loadingSetUnreconcileds
                          }
                          checked={
                            factoid.id === props.currentFactoidId ||
                            factoid.isSelected
                          }
                          class="checkbox checkbox-secondary relative  join-item  h-8  bg-secondary px-4"
                          oninput={(e) =>
                            props.selectOtherReconcileOption(
                              unreconciled_id,
                              e.target.checked,
                            )
                          }
                        />
                      </div>
                    </div>
                  </Show>
                )}
              </For>
              <For each={Object.entries(props.otherReconcileOptions)}>
                {([unreconciled_id, factoid]) => (
                  <Show when={factoid.id !== props.currentFactoidId}>
                    <div class="flex justify-start w-ull">
                      <div class="join mb-4 w-full">
                        <div class="join-item btn btn-accent btn-sm hover:bg-accent text-xs min-w-fit">
                          Factoid
                        </div>
                        <div class="join-item flex items-center text-primary-content btn-primary btn-sm hover:bg-primary text-ellipsis overflow-hidden whitespace-nowrap pr-2 text-xs">
                          <Show
                            when={factoid.id === props.currentFactoidId}
                            fallback={factoid.name}
                          >
                            THIS FACTOID
                          </Show>
                        </div>

                        <input
                          type="checkbox"
                          disabled={
                            factoid.id === props.currentFactoidId ||
                            props.loadingSetUnreconcileds
                          }
                          checked={
                            factoid.id === props.currentFactoidId ||
                            factoid.isSelected
                          }
                          class="checkbox checkbox-secondary relative  join-item  h-8  bg-secondary px-4"
                          oninput={(e) =>
                            props.selectOtherReconcileOption(
                              unreconciled_id,
                              e.target.checked,
                            )
                          }
                        />
                      </div>
                    </div>
                  </Show>
                )}
              </For>
            </div>
          </Show>

          <div class="mt-4 flex flex-row justify-center">
            <button
              class="btn btn-success mr-6 min-w-20"
              onclick={() =>
                props.setReconcileSelection(
                  reconcileSelected(),
                  props.reconcileValue,
                  props.index,
                )
              }
              disabled={
                props.loadingSetUnreconcileds ||
                Object.keys(props.otherReconcileOptions).length === 0
              }
            >
              <Show
                when={props.loadingSetUnreconcileds}
                fallback={<>Confirm</>}
              >
                <Grid height={12} width={12} />
              </Show>
            </button>
            <button
              class="btn btn-warning"
              onclick={() => setReconcileSelected(null)}
              disabled={props.loadingSetUnreconcileds}
            >
              Cancel
            </button>
          </div>
          <Show when={props.loadingSetUnreconcileds}>
            <div>
              Reconciling &ldquo;<i>{props.reconcileValue}</i>&rdquo; in{" "}
              {Object.keys(props.otherReconcileOptions).length} Factoids. Please
              wait...
            </div>
          </Show>
        </Show>
      </div>
      <Show when={props.certaintyValues && !props.reconcileMode}>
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

export { EditRelationToEntityInput };
