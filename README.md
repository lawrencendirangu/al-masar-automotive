# Al Masar Automotive

A browser-based vehicle sales and rental manager with a public website and an
owner workspace. It uses local browser storage only; no paid services or remote
backend are required.

## Run locally

```sh
npm install
npm run dev
```

Open `/admin/login` for the owner workspace.

## Local operation

- Sales listings and rental vehicles are stored in separate IndexedDB
  collections.
- Initial vehicle records are stored in this browser and appear publicly when
  published. Confirm each vehicle's identity, specifications, price and
  availability before treating it as actual stock.
- Add, edit, publish, unpublish and delete operations update the corresponding
  public collection.
- Rental date requests are saved on this device. Owner approval records a
  decision here; it does not reserve a vehicle, send an email or process
  payment.
- Public contact actions open the selected phone, email or WhatsApp app. They
  do not create an inbox record in the owner workspace.
- Vehicle photos uploaded through the owner workspace are stored in this
  browser's IndexedDB. Photos supplied with the project are served from
  `public/vehicles`.
- Data does not synchronize between browsers or devices. The owner sign-in is
  client-side only and is not production authentication. Do not enter real
  customer or business data.

To clear local inventory, delete the `al-masar-automotive-demo` database from
the browser's developer tools under Application/Storage → IndexedDB, then
reload the site.

## Stack

- React and JavaScript
- Vite
- Tailwind CSS v4
- React Router
- Motion for React
- Lucide React
- Native IndexedDB

## Build and lint

```sh
npm run build
npm run lint
```
