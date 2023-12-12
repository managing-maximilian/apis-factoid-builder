import { Component, ErrorBoundary } from "solid-js";
import { FactoidForm } from "../components/FactoidForm";
import { createStore, unwrap } from "solid-js/store";
import { fetchRoute } from "../utils/fetchRoute";
import { useNavigate } from "@solidjs/router";
import { toastMessage } from "../App";

import { basePath } from "../utils/basePath";

import { writeClipboard } from "@solid-primitives/clipboard";

const ExampleCreator = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = createStore({
    example_title: "",
    example_text: "",
    name: "",
    source: null,
    has_statements: [{}],
  });

  const submitData = async () => {
    const data = await fetchRoute(
      "manmax/factoids/create",
      "post",
      unwrap(formData)
    );
    if (data) {
      navigate(`${basePath}/edit/${data["id"]}`, { replace: true });
      toastMessage("Saved successfully!");
    }
  };

  const writeDataToClipboard = async () => {
    await writeClipboard(JSON.stringify(unwrap(formData), null, 4));
  };

  return (
    <>
      <h1 class="text-lg font-semibold p-2 text-red-800 bg-red-300">
        EXAMPLE BUILDER
      </h1>
      <div class="mb-20 p-10 bg-slate-300">
        <h1 class="uppercase font-semibold mb-1">Example title</h1>
        <input
          oninput={(e) => setFormData("example_title", e.currentTarget.value)}
          type="text"
          class="input input-bordered w-full mb-4"
          value={formData["example_title"]}
        />
        <h1 class="uppercase font-semibold mb-1">Discussion of example</h1>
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
            />
          </div>
        </ErrorBoundary>
      </div>
    </>
  );
};

export { ExampleCreator };
