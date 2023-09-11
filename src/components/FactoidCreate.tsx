import { Component } from "solid-js";
import { createStore } from "solid-js/store";
import { FactoidForm } from "./FactoidForm";

const FactoidCreate = () => {
  const [formData, setFormData] = createStore({
    id: null,
    name: "",
    source: null,
    has_statements: [{}],
  });
  return <FactoidForm formData={formData} setFormData={setFormData} />;
};

export { FactoidCreate };
