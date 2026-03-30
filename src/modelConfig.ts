import * as R from "ramda";
import modelConfig from "./modelConfig.json";

const groupBySubproject = R.groupBy(function ([modelName, modelDefinition]) {
  return modelDefinition.entity_group;
});

export const statementTypes = (
  selectBy = null,
  group = false,
  textFilter = null,
) => {
  let statementDefinitions = Object.entries(modelConfig).filter(
    ([modelName, modelDefinition]) =>
      modelDefinition.entity_type == "Statements",
  );

  if (selectBy) {
    const selectBySet = new Set(selectBy);
    statementDefinitions = statementDefinitions.filter(
      ([modelName, modelDefinition]) => selectBySet.has(modelName),
    );
  }
  if (textFilter && textFilter.length > 0) {
    statementDefinitions = statementDefinitions.filter(
      ([modelName, modelDefinition]) =>
        modelDefinition.verbose_name
          .toLowerCase()
          .includes(textFilter.toLowerCase()) ||
        modelDefinition.description
          .toLowerCase()
          .includes(textFilter.toLowerCase()),
    );
  }
  statementDefinitions = statementDefinitions.sort(function (a, b) {
    if (a[1].verbose_name < b[1].verbose_name) {
      return -1;
    }
    if (a[1].verbose_name > b[1].verbose_name) {
      return 1;
    }
    return 0;
  });

  if (group) {
    statementDefinitions = groupBySubproject(statementDefinitions);
  }

  //console.log(statementDefinitions)
  return statementDefinitions;
};

export const getVerboseName = (modelName) => {
  try {
    return modelConfig[modelName].verbose_name;
  } catch (error) {
    console.log(error, modelName);
  }
};

export const getDefinition = (modelName) => {
  return modelConfig[modelName].description;
};

const FIELDS_TO_EXCLUDE = new Set([
  "notes",
  "start_date",
  "end_date",
  "start_start_date",
  "end_start_date",
  "start_end_date",
  "end_end_date",
  "head_statement",
]);

export const getFields = (modelName) => {
  return Object.entries(modelConfig[modelName].fields).filter(
    ([fieldName, fieldDefinition]) => !FIELDS_TO_EXCLUDE.has(fieldName),
  );
};

const ENTITY_FIELDS_TO_EXCLUDE = new Set([
  ...FIELDS_TO_EXCLUDE,
  "id",
  "start_date_written",
  "end_date_written",
]);

export const getFieldsForEntities = (modelName) => {
  return Object.entries(modelConfig[modelName].fields).filter(
    ([fieldName, fieldDefinition]) => !ENTITY_FIELDS_TO_EXCLUDE.has(fieldName),
  );
};

export const getRelationsToEntities = (modelName) => {
  //if (modelName === "debtowed") {
  //console.log("getting relation to entities def for", modelName,  modelConfig[modelName].relations_to_entities)
  //}
  return Object.entries(modelConfig[modelName].relations_to_entities);
};

export const getRelationsToStatements = (modelName) => {
  //console.log(modelConfig[modelName].relations)
  return Object.entries(modelConfig[modelName].relations_to_statements);
};

const noCertaintyFieldNames = new Set([
  "id",
  "name",
  "internal_notes",
  "start_date",
  "start_start_date",
  "end_start_date",
  "end_date",
  "start_end_date",
  "end_end_date",
  "notes",
  "head_statement",
  "certainty_values",
]);

export const buildCertaintyValues = (modelName) => {
  const field_names = [
    ...Object.keys(modelConfig[modelName].fields).filter(
      (fieldName) => !noCertaintyFieldNames.has(fieldName),
    ),
    ...Object.keys(modelConfig[modelName].relations_to_entities),
  ];
  const cv = field_names.map((field_name) => [
    field_name,
    { certainty: 4, notes: "" },
  ]);

  return Object.fromEntries(cv);
};

export const getBlankModel = (modelName) => {
  //console.log(modelName, "get blank model")
  const blankModel = Object.fromEntries([
    ...getFields(modelName).map(([fieldName, fieldDefinition]) => [
      fieldName,
      fieldDefinition.field_type === "bool" ? fieldDefinition.default : null,
    ]),
    ...getRelationsToEntities(modelName).map(([relName, relDefinition]) => [
      relName,
      [],
    ]),
    ...getRelationsToStatements(modelName).map(([relName, relDefinition]) => [
      relName,
      [{}],
    ]),
  ]);
  blankModel["certainty_values"] = buildCertaintyValues(modelName);
  blankModel["certainty"] = { certainty: 4, notes: "" };
  return blankModel;
};

export const getBlankEntityModel = (modelName, withCertainty) => {
  const blankModel = Object.fromEntries([
    ...getFieldsForEntities(modelName).map(([fieldName, fieldDefinition]) => [
      fieldName,
      "",
    ]),
    ...getRelationsToEntities(modelName).map(([relName, relDefinition]) => [
      relName,
      [],
    ]),
  ]);
  if (withCertainty) {
    blankModel["certainty_values"] = buildCertaintyValues(modelName);
    blankModel["certainty"] = { certainty: 4, notes: "" };
  }
  return blankModel;
};

export { modelConfig };
