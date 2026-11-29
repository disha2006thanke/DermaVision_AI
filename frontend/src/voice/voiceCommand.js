const pages = {
  dashboard: "Dashboard",
  home: "Dashboard",

  "new prediction": "New Prediction",
  "new analysis": "New Prediction",
  "skin analysis": "New Prediction",

  history: "Patient History",
  "patient history": "Patient History",

  report: "Reports",
  reports: "Reports",

  analytics: "Analytics",
  statistics: "Analytics",

  "doctor review": "Doctor Review",
  "medical review": "Doctor Review",

  comparison: "Comparison",
  compare: "Comparison",

  "final review": "Final Clinical Review",
  "final clinical review":
    "Final Clinical Review",

  settings: "Settings",
  preferences: "Settings",

  result: "Prediction Result",
  results: "Prediction Result",
};

export function parseVoiceCommand(text) {
  const value = String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[.,!?]/g, "")
    .replace(/\s+/g, " ");

  if (!value) {
    return {
      type: "unknown",
    };
  }

  if (
    value === "help" ||
    value === "commands"
  ) {
    return {
      type: "help",
    };
  }

  if (
    value === "read" ||
    value === "read page" ||
    value === "read this page"
  ) {
    return {
      type: "read",
    };
  }

  if (
    value === "stop" ||
    value === "stop listening"
  ) {
    return {
      type: "stop",
    };
  }

  for (const key of Object.keys(pages)) {
    if (
      value === key ||
      value === `open ${key}` ||
      value === `go to ${key}` ||
      value === `show ${key}`
    ) {
      return {
        type: "navigate",
        page: pages[key],
      };
    }
  }

  return {
    type: "unknown",
  };
}

export function getVoiceCommandHelp() {
  return `
You can say:
Open dashboard.
Open new prediction.
Open patient history.
Open reports.
Open analytics.
Open doctor review.
Open comparison.
Open final clinical review.
Open settings.
Read this page.
Print report.
Save PDF.
Analyze image.
Submit doctor review.
Finalize review.
Go back.
Logout.
Help.
Stop.
`;
}