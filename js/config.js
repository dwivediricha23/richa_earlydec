// Example personas, questions and training items.
// Everything here is generic and editable. Roles and wording are examples, not any organisation's framework.
window.CONFIG = {
  levels: [
    { id: 0, label: "New to me" },
    { id: 1, label: "I know some of it" },
    { id: 2, label: "I am confident" }
  ],
  // Always required, whatever the answers.
  common: [
    { id: "common_role", title: "Role overview: what is expected of you", min: 5, type: "Guide" },
    { id: "common_attest", title: "How to complete your periodic attestation", min: 5, type: "Micro-lesson" }
  ],
  personas: {
    owner: {
      name: "Data Owner",
      blurb: "Accountable for a business data area and its rules.",
      questions: [
        { id: "o_access", q: "Approving or declining requests for access to your data", short: "Access approval",
          item: { title: "Access approval basics", min: 10, type: "Micro-lesson" } },
        { id: "o_quality", q: "Setting quality standards for your data", short: "Quality standards",
          item: { title: "Setting data quality standards", min: 10, type: "Webinar" } },
        { id: "o_stewards", q: "Working with the stewards who look after your data", short: "Working with stewards",
          item: { title: "Working with your data stewards", min: 8, type: "Guide" } },
        { id: "o_dash", q: "Reading governance dashboards to make decisions", short: "Reading dashboards",
          item: { title: "Reading governance dashboards", min: 8, type: "Micro-lesson" } }
      ]
    },
    steward: {
      name: "Data Steward",
      blurb: "Looks after definitions and data quality day to day.",
      questions: [
        { id: "s_def", q: "Writing clear business definitions", short: "Definitions",
          item: { title: "Writing clear data definitions", min: 10, type: "Micro-lesson" } },
        { id: "s_issue", q: "Logging and tracking data quality issues", short: "Issue tracking",
          item: { title: "Logging and tracking data issues", min: 8, type: "Micro-lesson" } },
        { id: "s_meta", q: "Keeping metadata (owner, source, refresh date) up to date", short: "Metadata",
          item: { title: "Metadata essentials", min: 8, type: "Guide" } },
        { id: "s_comm", q: "Telling users when data or definitions change", short: "Communicating changes",
          item: { title: "Communicating data changes", min: 6, type: "Guide" } }
      ]
    },
    custodian: {
      name: "Data Custodian",
      blurb: "Looks after the systems where data is stored and protected.",
      questions: [
        { id: "c_ctrl", q: "Applying access controls and retention rules", short: "Access and retention",
          item: { title: "Access and retention controls", min: 10, type: "Webinar" } },
        { id: "c_lin", q: "Documenting where data comes from and where it goes", short: "Data lineage",
          item: { title: "Documenting data lineage", min: 10, type: "Micro-lesson" } },
        { id: "c_mon", q: "Monitoring systems and reporting incidents", short: "Monitoring",
          item: { title: "Monitoring and incident reporting", min: 8, type: "Guide" } },
        { id: "c_sup", q: "Giving technical answers to stewards and owners", short: "Supporting stewards",
          item: { title: "Supporting stewards and owners", min: 6, type: "Guide" } }
      ]
    },
    consumer: {
      name: "Data Consumer",
      blurb: "Uses data in reports, analysis and decisions.",
      questions: [
        { id: "u_find", q: "Finding trusted data", short: "Finding trusted data",
          item: { title: "Finding trusted data", min: 5, type: "Micro-lesson" } },
        { id: "u_read", q: "Reading a definition and checking who owns the data", short: "Reading definitions",
          item: { title: "Reading definitions and ownership", min: 6, type: "Micro-lesson" } },
        { id: "u_rep", q: "Reporting a problem with data", short: "Reporting problems",
          item: { title: "Reporting a data problem", min: 4, type: "Micro-lesson" } },
        { id: "u_ai", q: "Using AI tools safely with data", short: "Using AI tools safely",
          item: { title: "Using AI tools safely with data", min: 8, type: "Webinar" } }
      ]
    }
  }
};
