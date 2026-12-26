// Describes the API. Swagger UI shows this at /api-docs
const body = (schema) => ({ required: true, content: { 'application/json': { schema } } });
const res = (description) => ({ description });
const security = [{ bearerAuth: [] }];
const credentials = { type: 'object', required: ['email', 'password'], properties: {
  email: { type: 'string', example: 'ali@example.com' }, password: { type: 'string', minLength: 8, example: 'Passw0rd!' } } };

export const openapi = {
  openapi: '3.0.3',
  info: { title: 'Solar Explorer API', version: '1.0.0', description: 'Planet facts, accounts and favourite planets' },
  components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
  paths: {
    '/api/health': { get: { tags: ['System'], summary: 'Health check', responses: { 200: res('Service is up') } } },
    '/api/planets': { get: { tags: ['Planets'], summary: 'List the eight planets', responses: { 200: res('Array of planets') } } },
    '/api/auth/register': { post: { tags: ['Auth'], summary: 'Create an account', requestBody: body(credentials),
      responses: { 201: res('Account created, token returned'), 400: res('Validation error'), 409: res('Email already registered') } } },
    '/api/auth/login': { post: { tags: ['Auth'], summary: 'Log in', requestBody: body(credentials),
      responses: { 200: res('Token returned'), 401: res('Wrong email or password') } } },
    '/api/favourites': {
      get: { tags: ['Favourites'], summary: 'List my saved planets', security, responses: { 200: res('Array of favourites'), 401: res('Not logged in') } },
      post: { tags: ['Favourites'], summary: 'Save a planet', security, requestBody: body({ type: 'object', required: ['planetId'], properties: {
        planetId: { type: 'string', example: 'saturn' }, note: { type: 'string', maxLength: 100, example: 'Best rings' } } }),
        responses: { 201: res('Planet saved'), 400: res('Validation error'), 401: res('Not logged in'), 404: res('Planet not found'), 409: res('Already saved') } } },
    '/api/favourites/{planetId}': { delete: { tags: ['Favourites'], summary: 'Remove a saved planet', security,
      parameters: [{ name: 'planetId', in: 'path', required: true, schema: { type: 'string' } }],
      responses: { 204: res('Removed'), 401: res('Not logged in'), 404: res('Not saved') } } },
  },
};
