// Starts the API on a free port and runs the Postman collection against it.
import newman from 'newman';
import { createApp } from '../server/app.js';
import { createDb } from '../server/db.js';

const server = createApp({ db: createDb(), jwtSecret: 'postman-secret' }).listen(0, () => {
  newman.run({
    collection: 'postman/solar-explorer.postman_collection.json',
    environment: { values: [{ key: 'baseUrl', value: `http://localhost:${server.address().port}` }] },
    reporters: ['cli', 'htmlextra'],
    reporter: { htmlextra: { export: 'newman-report/index.html' } },
  }, (err, summary) => {
    server.close();
    process.exitCode = err || summary.run.failures.length ? 1 : 0;
  });
});
