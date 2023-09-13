import { Component } from "solid-js";
import { FactoidForm } from "./FactoidForm";
import { createStore, unwrap } from "solid-js/store";
import { fetchRoute } from "../utils/fetchRoute";
import { useNavigate } from "@solidjs/router";

const FactoidCreate = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = createStore({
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
      navigate(`/edit/${data["id"]}`, { replace: true });
    }
  };

  return (
    <FactoidForm
      formData={formData}
      setFormData={setFormData}
      submitData={submitData}
    />
  );
};

export { FactoidCreate };
