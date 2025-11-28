import * as yup from "yup";

const splitPartSchema = yup.object().shape({
  name: yup.string().trim().required("Part name is required"),
  field: yup.string().trim().required("Mapped PDF field is required"),
});

export const mappingSchema = yup.object().shape({
  label: yup.string().trim().required("Label is required"),
  type: yup.string().trim().required("Type is required"),

  mode: yup.string().oneOf(["single", "split"]).required(),

  parts: yup
    .array()
    .of(splitPartSchema)
    .when("mode", {
      is: "split",
      then: (schema) =>
        schema
          .min(1, "At least one part is required")
          .required("Split parts are required"),

      otherwise: (schema) =>
        schema
          .length(1, "Single field must have exactly one part")
          .required("Single field part is required"),
    }),
});
