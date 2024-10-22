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
    setFormData(loadedData());
    //console.log("formData", unwrap(formData));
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
      <div class="mx-6 mb-16 flex justify-between items-center">
        <a
          class="btn btn-primary btn-sm  flex items-center"
          href={`/apis/entities/entity/factoid/${formData.id}/detail/`}
        >
          View in default APIS
        </a>

        <div>
          <span class="uppercase font-semibold">Created by:</span>{" "}
          {formData.created_by}
        </div>
        <div>
          <span class="uppercase font-semibold">Created when:</span>{" "}
          {formData.created_when.substring(0, 10)}
        </div>
        <div>
          <span class="uppercase font-semibold">Last modified by:</span>{" "}
          {formData.modified_by}
        </div>
        <div>
          <span class="uppercase font-semibold">Last modified when:</span>{" "}
          {formData.modified_when.substring(0, 10)}
        </div>
      </div>

      <FactoidForm
        formData={formData}
        setFormData={setFormData}
        submitData={submitData}
        disableSave={saveInProgress()}
        editing={true}
      />
    </Show>
  );
};

export { FactoidEdit };
