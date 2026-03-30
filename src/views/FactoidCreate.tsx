import { Component, ErrorBoundary } from "solid-js";
import { FactoidForm } from "../components/FactoidForm";
import { createStore, unwrap } from "solid-js/store";
import { fetchRoute } from "../utils/fetchRoute";
import { useNavigate } from "@solidjs/router";
import { toastMessage } from "../App";

import { basePath } from "../utils/basePath";

const FactoidCreate = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = createStore({
    name: "",
    factoid_text: "",
    source: null,
    has_statements: [{}],
  });

  const submitData = async () => {
    const data = await fetchRoute(
      "manmax/factoids/create",
      "post",
      unwrap(formData),
    );
    if (data) {
      navigate(`${basePath}/edit/${data["id"]}`, { replace: true });
      toastMessage("Saved successfully!");
    }
  };

  return (
    <ErrorBoundary
      fallback={(err) => {
        <>
          <div>Error! Please refresh page</div>
          <div>{err}</div>
        </>;
      }}
    >
      <FactoidForm
        formData={formData}
        setFormData={setFormData}
        submitData={submitData}
      />
    </ErrorBoundary>
  );
};

export { FactoidCreate };
