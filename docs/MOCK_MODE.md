# Mock mode

Mock mode runs the whole app without a server. All data is invented and stays in your browser.

## Start it

```bash
npm install --legacy-peer-deps --ignore-scripts
npm run mock
```

Then open http://localhost:3007.

To run another broker, add its name: `npm run mock -- sepehr`. The choices are `pasargad` (default), `sepehr`, `dana`, `hafez`, `day` and `bahman`. Choosing a broker runs its Grunt task, which overwrites tracked files such as `_vars.scss` and `public/index.html`. Run the `pasargad` task again before you commit.

`npm run build:mock` makes a static build in `build/`. It takes the same broker names.

## Use it

You can go through the app normally: register, sign in and submit each step. Any ID, password, captcha or SMS code works. Enter `0000` as the password, captcha or code to see the error.

The **Demo** button in the top left corner opens a panel that can:

- jump to any screen
- show special cases: exam reopened, documents sent back, session expired
- change the customer's Sejam status
- turn sample form data on or off
- add a representative
- make the exam fail
- reset all demo data

Bank login and Sejam payment are simulated. The identity check link only shows a message.

## Limits

- The exam always scores 90%, because the app contains no answer key.
- Uploaded pictures last until you reload. After that a placeholder is shown.
- Response formats were worked out from the frontend code, not from a real server.
- Bahman has no end-page text of its own in the project, so it shows the text of the last broker you ran.

## How it works

`src/index.js` loads `src/mock` only when `REACT_APP_MOCK` is `true`. Other builds leave the code out.

| File | Purpose |
|---|---|
| `src/mock/xhr.js` | Intercepts `XMLHttpRequest` calls to the backend |
| `src/mock/handlers.js` | The fake answer for each endpoint |
| `src/mock/data.js` | Sample customer and reference lists |
| `src/mock/db.js` | Saved progress and settings |
| `src/mock/external.js` | Stand-ins for the outside websites |
| `src/mock/panel.js` | The Demo panel |
| `scripts/mock.js` | Starts or builds mock mode |
