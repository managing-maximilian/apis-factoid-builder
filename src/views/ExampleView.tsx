import { Component, createEffect, ErrorBoundary } from "solid-js";
import { FactoidForm } from "../components/FactoidForm";
import { createStore, unwrap } from "solid-js/store";
import { fetchRoute } from "../utils/fetchRoute";
import { useNavigate, useParams, useRouteData } from "@solidjs/router";

import { basePath } from "../utils/basePath";

import { writeClipboard } from "@solid-primitives/clipboard";
import { Grid } from "solid-spinner";
import { Plus, FloppyDisk, Flag, CaretDown, CaretUp } from "phosphor-solid";
import { toastMessage } from "../App";

const ExampleView = (props) => {
  const params = useParams();
  const loadedData = useRouteData();
  const navigate = useNavigate();
  const [formData, setFormData] = createStore({
    example_title: "",
    example_text: "",
    name: "",
    source: null,
    has_statements: [{}],
  });

  createEffect(() => {
    setFormData(loadedData());
    //console.log("formData", unwrap(formData));
  });

  const submitData = async () => {
    const data = await fetchRoute(
      `manmax/example/${params.id}/`,
      "post",
      unwrap(formData)
    );
    if (data) {
      toastMessage("Saved successfully!");
    }
  };

  const writeDataToClipboard = async () => {
    await writeClipboard(JSON.stringify(unwrap(formData), null, 4));
  };

  return (
    <>
      <button
        disabled={
          props.disableSave || !formData.has_statements[0].__object_type__
        }
        onclick={submitData}
        class="ml-4 btn btn-secondary fixed top-4 right-8 z-50 w-32"
      >
        {props.disableSave ? (
          <Grid height={12} width={12} />
        ) : (
          <div class="flex px-2 justify-center items-center">
            <FloppyDisk weight="bold" size={20} class="mr-2" /> Save Example
          </div>
        )}
      </button>
      <h1 class="text-lg font-semibold p-2 text-red-800 bg-red-300">
        EXAMPLE BUILDER
      </h1>
      <div class="mb-20 p-10 bg-slate-300">
        <h1 class="uppercase font-semibold mb-1 text-sm">Example title</h1>
        <input
          oninput={(e) => setFormData("example_title", e.currentTarget.value)}
          type="text"
          class="input input-bordered w-full mb-4"
          value={formData["example_title"]}
        />
        <h1 class="uppercase font-semibold text-sm mb-1">
          Discussion of example
        </h1>
        <textarea
          oninput={(e) => setFormData("example_text", e.currentTarget.value)}
          class="textarea textarea-bordered w-full"
          value={formData["example_text"]}
        ></textarea>

        <ErrorBoundary
          fallback={(err) => <div>Error! Please refresh page</div>}
        >
          <button
            class="btn btn-secondary ml-3 fixed top-20 right-12 z-50"
            onclick={writeDataToClipboard}
          >
            Copy Example JSON to Clipboard
          </button>
          <h1 class="text-lg font-semibold p-2 text-red-800 bg-red-300 mt-16">
            EXAMPLE FACTOID
          </h1>
          <div class="px-3 pt-20 bg-slate-200">
            <FactoidForm
              formData={formData}
              setFormData={setFormData}
              submitData={null}
              disableSave={true}
              noSave={true}
            />
          </div>
        </ErrorBoundary>
      </div>
    </>
  );
};

export { ExampleView };
