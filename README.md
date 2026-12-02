# Data Management Training and Insights

A small, mobile-friendly web app with two parts:

- **Training path.** Choose a role, answer four short questions, and get a personalised training checklist.
- **Insights (for leadership).** A five-step walkthrough from completion figures to a recommendation, plus a chart that summarises questionnaire responses.

Roles, questions, targets and figures are examples. All data is synthetic.

## Features

- Four example roles, each with its own questions. Answers decide whether a training item is required, recommended or optional.
- Checklist with progress, estimated minutes remaining, and print support.
- Insights walkthrough with a switch between training completion and attestation completion.
- Responsive layout designed for phone screens, with large tap targets and keyboard support.
- No dependencies, no build step, no external requests.

## Project structure

| Path | Purpose |
|---|---|
| `index.html` | Home |
| `training.html` | Training path |
| `insights.html` | Insights |
| `css/style.css` | Styles |
| `js/config.js` | Roles, questions and training items |
| `js/data.js` | Generated sample data |
| `js/training.js` | Training path logic |
| `js/insights.js` | Insights walkthrough and needs chart |
| `js/charts.js` | Bar and line chart helpers |
| `js/util.js` | Escaping and browser storage helpers |
| `tools/make_data.py` | Sample data generator |

## Run locally

Open `index.html` in a browser. No server is required.

## Regenerate the sample data

Requires Python 3.

```
python tools/make_data.py
```

The script uses a fixed seed, so the output is repeatable. It writes `js/data.js`.

## Customise

Edit `js/config.js` to change roles, questions or training items. Topic ids must match those used in `tools/make_data.py`.

## Privacy

Checklist progress and questionnaire answers are stored in the browser's local storage on the device. Nothing is sent to a server.

## Author

Richa Dwivedi
