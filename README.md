# wfm-app

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd) 
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```

### Run Unit Tests with [Vitest](https://vitest.dev/)

```sh
npm run test:unit
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```

## Dev API mocks (MSW)

Modules whose backend API doesn't exist yet are mocked with [MSW](https://mswjs.io). The worker starts only in dev (`import.meta.env.DEV` in `src/main.ts`). Unmocked requests go to the real backend (`onUnhandledRequest: 'bypass'`). Neither `msw` nor the mock data end up in `dist`.

### Add mocks for a new module

1. Add the API module to `@webitel/api-services` (`src/api/clients/<module>`: generated service, `applyTransform`, `snakeToCamel`) and import it from `@webitel/api-services/api`.
2. Put the data in `tests/mocks/<module>/<module>Mock.ts`, in the backend shape (snake_case, int64 as strings).
3. Create `tests/mocks/<module>/handlers.ts`: `http.*(...)` handlers on `${import.meta.env.VITE_API_URL}<url>` (the URL of the contract, in one constant) that return the backend shape (`{ items, next }` for lists). Use the sorting, pagination, filter and error helpers from `tests/mocks/utils`.
4. Add the handlers to `setupWorker(...)` in `tests/mocks/browser.ts`.

### Remove mocks once the API exists

1. Align the params and the response transform of the API module in `@webitel/api-services` with the contract.
2. Delete `tests/mocks/<module>/` and drop its handlers from `tests/mocks/browser.ts`.
3. When no handlers are left: delete `tests/mocks/`, `public/mockServiceWorker.js`, the `enableMocking` call in `src/main.ts`, and the `msw` devDependency plus the `msw` field in `package.json`.
