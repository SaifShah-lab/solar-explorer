# Solar Explorer

A 3D website about the solar system. Click a planet to fly to it, read its facts, check your weight there, and save it to your account.

![Solar Explorer on a laptop and a phone](docs/cover.jpg)

**Built with:** React, Three.js, Node.js, Express and SQLite. The code was written with AI assistance (Claude).

## Demo

![Demo of Solar Explorer](docs/demo.gif)

## Logo and colours

![Logo, font and colours](docs/brand.jpg)

The logo file is `client/public/logo.svg`.

## Run it

You need Node.js 22 or newer. Open this folder in VS Code and run these in the terminal:

    npm ci
    npm run dev

Then open http://localhost:3000. The API page is at http://localhost:3000/api-docs.

## Folders

| Folder | What is inside |
|---|---|
| `client/` | The website the user sees (frontend) |
| `server/` | The API, login and database code (backend) |
| `tests/` | Unit, integration and browser tests |
| `postman/` | API requests with checks |
| `.github/workflows/` | Tells GitHub to run the tests on every push |

## Files in client/src

| File | Job |
|---|---|
| `main.jsx` | Starts React |
| `App.jsx` | The boss: keeps the data and decides what to show |
| `SpaceScene.jsx` | Connects React to the 3D scene |
| `scene.js` | Builds the Sun, planets, stars, light and camera |
| `textures.js` | Paints the planet surfaces |
| `PlanetPanel.jsx` | Facts, weight calculator and save form |
| `LoginForm.jsx` | Login and create account |
| `SavedList.jsx` | The user's saved planets |
| `weight.js` | Calculates weight on a planet |
| `api.js` | Sends requests to the server |
| `style.css` | Colours, fonts and layout |

## Files in server

| File | Job |
|---|---|
| `index.js` | Starts the server |
| `app.js` | All API addresses (routes) |
| `auth.js` | Protects passwords, and makes and checks login tokens |
| `validation.js` | Checks the data users send |
| `db.js` | Creates the database tables |
| `planets.js` | The planet facts |
| `openapi.js` | Describes the API for Swagger |

## How they work together

**When the page opens:** `App.jsx` asks `api.js` for the planets. `api.js` calls `GET /api/planets`. `app.js` reads them from the database and sends them back. `scene.js` then draws them in 3D.

**When you click Mars:** `App.jsx` remembers that Mars is selected. `scene.js` flies the camera there, and `PlanetPanel.jsx` shows the facts.

**When you save Mars:** `PlanetPanel.jsx` -> `App.jsx` -> `api.js` -> `app.js`. The server uses `auth.js` to check who you are and `validation.js` to check the data, then saves it in the database.

## The 3D part in five words

1. **Scene**: the space that holds everything.
2. **Camera**: the eye we look through. Clicking a planet moves it.
3. **Mesh**: a shape plus a surface. Each planet is a ball with a painted surface.
4. **Light**: it comes from the Sun, so planets have day and night sides.
5. **Renderer**: draws the picture again and again, about 60 times a second.

Sizes and distances in the 3D view are not to scale. The numbers in the panel are the real ones.

## Questions to practise

1. Why are `client` and `server` separate?
2. What happens, file by file, when you save a planet?
3. Why does the server check the note length?
4. Why is the password stored as a hash?
5. How does the camera reach a planet? (Look at `focus` in `scene.js`.)
6. Why is the 3D scene mocked in one test but real in another?

## Tests

    npx playwright install chromium
    npm run test:coverage
    npm run test:api
    npm run test:e2e
