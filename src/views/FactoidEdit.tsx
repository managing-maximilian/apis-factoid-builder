import { Component, createEffect, createSignal, Show } from "solid-js";
import { FactoidForm } from "../components/FactoidForm";
import { createStore, unwrap } from "solid-js/store";
import { useRouteData, useIsRouting } from "@solidjs/router";
import { fetchRoute } from "../utils/fetchRoute";
import { toastMessage } from "../App";

const FactoidEdit = () => {
  const isRouting = useIsRouting();
  const loadedData = useRouteData();
  const [formData, setFormData] = createStore({});
  const [saveInProgress, setSaveInProgress] = createSignal(false);

  createEffect(() => {
    console.log("loadedData", loadedData());
    setFormData(loadedData());
    console.log("formData", unwrap(formData));
  });

  const submitData = async () => {
    setSaveInProgress(true);
    const data = await fetchRoute(
      `manmax/factoids/edit/${formData.id}`,
      "post",
      unwrap(formData)
    );
    if (data) {
      //console.log("Updated ok!");
      setFormData(data);
      toastMessage("Saved successfully!");
    }
    setSaveInProgress(false);
  };

  return (
    <Show when={Object.keys(formData).length}>
      <FactoidForm
        formData={formData}
        setFormData={setFormData}
        submitData={submitData}
        disableSave={saveInProgress()}
      />
    </Show>
  );
};

export { FactoidEdit };
