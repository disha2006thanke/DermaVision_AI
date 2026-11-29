// src/voice/voiceFormFlow.js

export const NEW_PREDICTION_FLOW = [
  {
    key: "name",
    label: "Patient Name",
    question: "Please enter patient name.",
    type: "text",
  },

  {
    key: "age",
    label: "Age",
    question: "Please enter patient age.",
    type: "number",
  },

  {
    key: "gender",
    label: "Gender",
    question: "Please enter gender.",
    options: ["Female", "Male", "Other"],
  },

  {
    key: "location",
    label: "Body Location",
    question: "Please enter the body location.",
    options: [
      "Face",
      "Scalp",
      "Neck",
      "Chest",
      "Back",
      "Arm",
      "Leg",
      "Hand",
      "Foot",
    ],
  },

  {
    key: "duration",
    label: "Lesion Duration",
    question: "Please enter the lesion duration.",
    options: [
      "< 1 month",
      "1–6 months",
      "6–12 months",
      "> 1 year",
    ],
  },

  {
    key: "size",
    label: "Lesion Size",
    question: "Please enter the lesion size.",
    options: [
      "< 5 mm",
      "5–10 mm",
      "10–20 mm",
      "> 20 mm",
    ],
  },

  {
    key: "color",
    label: "Lesion Colour",
    question: "Please enter the lesion colour.",
    options: [
      "Brown",
      "Black",
      "Red",
      "Mixed",
      "Skin-coloured",
    ],
  },

  {
    key: "shape",
    label: "Lesion Shape",
    question: "Please enter the lesion shape.",
    options: [
      "Regular",
      "Irregular",
      "Asymmetric",
    ],
  },

  {
    key: "symptoms",
    label: "Symptoms",
    question: "Please enter the symptoms.",
    type: "text",
  },

  {
    key: "family",
    label: "Family History",
    question: "Please enter the family history.",
    options: [
      "No",
      "Yes",
      "Unknown",
    ],
  },

  {
    key: "sun",
    label: "Sun Exposure",
    question: "Please enter the sun exposure level.",
    options: [
      "Low",
      "Moderate",
      "High",
    ],
  },

  {
    key: "previous",
    label: "Previous Skin Cancer",
    question:
      "Please enter whether there is any previous skin cancer.",
    options: [
      "No",
      "Yes",
      "Unknown",
    ],
  },
];

/* =========================================================
   FIND ACTUAL FORM FIELD
========================================================= */

export function getVoiceFieldElement(fieldKey) {
  return (
    document.querySelector(
      `[data-voice-field="${fieldKey}"]`
    ) ||
    document.querySelector(
      `#voice-field-${fieldKey}`
    ) ||
    document.querySelector(
      `[name="${fieldKey}"]`
    )
  );
}

/* =========================================================
   CHECK WHETHER FIELD IS REALLY FILLED
========================================================= */

export function isVoiceFieldFilled(fieldKey) {
  const element =
    getVoiceFieldElement(fieldKey);

  if (!element) {
    return false;
  }

  /* Radio / checkbox */
  if (
    element.type === "radio" ||
    element.type === "checkbox"
  ) {
    const group =
      document.querySelectorAll(
        `[name="${fieldKey}"]`
      );

    return Array.from(group).some(
      (item) => item.checked
    );
  }

  return String(
    element.value || ""
  ).trim().length > 0;
}

/* =========================================================
   FIND FIRST EMPTY FIELD
========================================================= */

export function findFirstEmptyVoiceField() {
  for (
    const field of NEW_PREDICTION_FLOW
  ) {
    if (
      !isVoiceFieldFilled(field.key)
    ) {
      const element =
        getVoiceFieldElement(
          field.key
        );

      if (element) {
        return {
          field,
          element,
        };
      }
    }
  }

  return null;
}

/* =========================================================
   NORMALIZE ANSWER
========================================================= */

export function normalizeVoiceAnswer(
  fieldKey,
  rawAnswer
) {
  const answer = String(
    rawAnswer || ""
  )
    .trim()
    .replace(/\s+/g, " ");

  if (!answer) {
    return "";
  }

  const lower =
    answer.toLowerCase();

  switch (fieldKey) {
    case "name":
      return answer;

    case "age": {
      const match =
        answer.match(/\b\d{1,3}\b/);

      if (!match) {
        return "";
      }

      const age =
        Number(match[0]);

      if (
        age < 1 ||
        age > 120
      ) {
        return "";
      }

      return String(age);
    }

    case "gender":
      if (
        lower.includes("female") ||
        lower === "woman" ||
        lower === "girl"
      ) {
        return "Female";
      }

      if (
        lower.includes("male") ||
        lower === "man" ||
        lower === "boy"
      ) {
        return "Male";
      }

      if (
        lower.includes("other") ||
        lower.includes("non binary") ||
        lower.includes("non-binary")
      ) {
        return "Other";
      }

      return "";

    case "location": {
      const values = [
        "Face",
        "Scalp",
        "Neck",
        "Chest",
        "Back",
        "Arm",
        "Leg",
        "Hand",
        "Foot",
      ];

      return (
        values.find((item) =>
          lower.includes(
            item.toLowerCase()
          )
        ) || ""
      );
    }

    case "duration":
      if (
        lower.includes(
          "less than one month"
        ) ||
        lower.includes(
          "less than 1 month"
        ) ||
        lower.includes(
          "under one month"
        )
      ) {
        return "< 1 month";
      }

      if (
        lower.includes("1 to 6") ||
        lower.includes("one to six") ||
        lower.includes("1-6") ||
        lower.includes("1–6")
      ) {
        return "1–6 months";
      }

      if (
        lower.includes("6 to 12") ||
        lower.includes("six to twelve") ||
        lower.includes("6-12") ||
        lower.includes("6–12")
      ) {
        return "6–12 months";
      }

      if (
        lower.includes(
          "more than one year"
        ) ||
        lower.includes(
          "more than 1 year"
        ) ||
        lower.includes(
          "over one year"
        ) ||
        lower.includes(
          "over 1 year"
        )
      ) {
        return "> 1 year";
      }

      const monthMatch =
        lower.match(
          /(\d+)\s*month/
        );

      if (monthMatch) {
        const months =
          Number(monthMatch[1]);

        if (months < 1) {
          return "< 1 month";
        }

        if (months <= 6) {
          return "1–6 months";
        }

        if (months <= 12) {
          return "6–12 months";
        }

        return "> 1 year";
      }

      return "";

    case "size":
      if (
        lower.includes("less than 5") ||
        lower.includes("under 5")
      ) {
        return "< 5 mm";
      }

      if (
        lower.includes("5 to 10") ||
        lower.includes("5-10") ||
        lower.includes("5–10")
      ) {
        return "5–10 mm";
      }

      if (
        lower.includes("10 to 20") ||
        lower.includes("10-20") ||
        lower.includes("10–20")
      ) {
        return "10–20 mm";
      }

      if (
        lower.includes("more than 20") ||
        lower.includes("over 20") ||
        lower.includes("greater than 20")
      ) {
        return "> 20 mm";
      }

      const sizeMatch =
        lower.match(
          /(\d+(?:\.\d+)?)\s*mm/
        );

      if (sizeMatch) {
        const size =
          Number(sizeMatch[1]);

        if (size < 5) {
          return "< 5 mm";
        }

        if (size <= 10) {
          return "5–10 mm";
        }

        if (size <= 20) {
          return "10–20 mm";
        }

        return "> 20 mm";
      }

      return "";

    case "color":
      if (
        lower.includes(
          "skin colour"
        ) ||
        lower.includes(
          "skin color"
        ) ||
        lower.includes(
          "skin coloured"
        ) ||
        lower.includes(
          "skin colored"
        )
      ) {
        return "Skin-coloured";
      }

      if (
        lower.includes("brown")
      ) {
        return "Brown";
      }

      if (
        lower.includes("black")
      ) {
        return "Black";
      }

      if (
        lower.includes("red")
      ) {
        return "Red";
      }

      if (
        lower.includes("mixed")
      ) {
        return "Mixed";
      }

      return "";

    case "shape":
      if (
        lower.includes("asymmetric") ||
        lower.includes("asymmetrical")
      ) {
        return "Asymmetric";
      }

      if (
        lower.includes("irregular")
      ) {
        return "Irregular";
      }

      if (
        lower.includes("regular")
      ) {
        return "Regular";
      }

      return "";

    case "symptoms":
      return answer;

    case "family":
      if (
        lower === "yes" ||
        lower.includes("yes")
      ) {
        return "Yes";
      }

      if (
        lower === "no" ||
        lower.includes("no")
      ) {
        return "No";
      }

      if (
        lower.includes("unknown")
      ) {
        return "Unknown";
      }

      return "";

    case "sun":
      if (
        lower.includes("low")
      ) {
        return "Low";
      }

      if (
        lower.includes("moderate") ||
        lower.includes("medium")
      ) {
        return "Moderate";
      }

      if (
        lower.includes("high")
      ) {
        return "High";
      }

      return "";

    case "previous":
      if (
        lower === "yes" ||
        lower.includes("yes")
      ) {
        return "Yes";
      }

      if (
        lower === "no" ||
        lower.includes("no") ||
        lower.includes("never")
      ) {
        return "No";
      }

      if (
        lower.includes("unknown")
      ) {
        return "Unknown";
      }

      return "";

    default:
      return answer;
  }
}

/* =========================================================
   REACT-SAFE VALUE SETTER
========================================================= */

function setNativeValue(
  element,
  value
) {
  const prototype =
    element.tagName === "SELECT"
      ? HTMLSelectElement.prototype
      : element.tagName === "TEXTAREA"
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;

  const descriptor =
    Object.getOwnPropertyDescriptor(
      prototype,
      "value"
    );

  if (descriptor?.set) {
    descriptor.set.call(
      element,
      value
    );
  } else {
    element.value = value;
  }

  element.dispatchEvent(
    new Event("input", {
      bubbles: true,
    })
  );

  element.dispatchEvent(
    new Event("change", {
      bubbles: true,
    })
  );
}

/* =========================================================
   FILL ACTUAL FIELD
========================================================= */

export function fillVoiceField(
  fieldKey,
  rawAnswer
) {
  const element =
    getVoiceFieldElement(
      fieldKey
    );

  if (!element) {
    return {
      success: false,
      message:
        "The requested field could not be found.",
    };
  }

  const value =
    normalizeVoiceAnswer(
      fieldKey,
      rawAnswer
    );

  if (!value) {
    const field =
      NEW_PREDICTION_FLOW.find(
        (item) =>
          item.key === fieldKey
      );

    return {
      success: false,
      message:
        `I could not understand the ${field?.label || "field"}. Please try again.`,
    };
  }

  /* SELECT */

  if (
    element.tagName === "SELECT"
  ) {
    const option =
      Array.from(
        element.options
      ).find(
        (item) =>
          item.value
            .trim()
            .toLowerCase() ===
            value
              .trim()
              .toLowerCase() ||
          item.textContent
            .trim()
            .toLowerCase() ===
            value
              .trim()
              .toLowerCase()
      );

    if (!option) {
      return {
        success: false,
        message:
          `Please choose one of the available options for this field.`,
      };
    }

    setNativeValue(
      element,
      option.value
    );

    return {
      success: true,
      value:
        option.textContent.trim(),
    };
  }

  /* RADIO */

  if (
    element.type === "radio"
  ) {
    const radios =
      document.querySelectorAll(
        `[name="${fieldKey}"]`
      );

    const radio =
      Array.from(
        radios
      ).find(
        (item) =>
          item.value
            .toLowerCase() ===
          value.toLowerCase()
      );

    if (!radio) {
      return {
        success: false,
        message:
          "Please choose one of the available options.",
      };
    }

    radio.click();

    return {
      success: true,
      value: radio.value,
    };
  }

  /* TEXT / NUMBER / TEXTAREA */

  setNativeValue(
    element,
    value
  );

  return {
    success: true,
    value,
  };
}