// Import the framework and instantiate it
import Fastify from 'fastify'
import { calculatorRouter } from './routes/calculator.routes.js';
import rateLimit from '@fastify/rate-limit'
import fastifySwagger from '@fastify/swagger'
import fastifySwaggerUi from '@fastify/swagger-ui'
import fastifyHelmet from '@fastify/helmet'
import cookie from '@fastify/cookie'
import jwt from '@fastify/jwt'
import oauthPlugin,{ OAuth2Namespace } from '@fastify/oauth2'

declare module 'fastify' {
  interface FastifyInstance {
    auth0OAuth2: OAuth2Namespace;
    authenticate: (request: any, reply: any) => Promise<void>;
  }
}

if (!process.env.AUTH0_DOMAIN || !process.env.AUTH0_CLIENT_ID) {
  console.error("ERROR CRÍTICO: Variables de entorno faltantes.");
  console.error("Asegúrate de tener el archivo .env y de ejecutar con: node --env-file=.env ... o usar 'dotenv'");
  process.exit(1);
}

//Inicializar 
const fastify = Fastify({
  logger: true
})


//configurar middleware de seguridad -helmet

fastify.register(fastifyHelmet,{
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    }
  }
});

// 2. Configurar Rate Limiting (protección básica DDoS)
fastify.register(rateLimit, {
  max: 5,
  timeWindow: 5000
});


// 3. Configurar cookies (requerido para mantener estado OAuth)
fastify.register(cookie, {
  secret: process.env.COOKIE_SECRET,
  parseOptions: {}
});

// 4. Configurar JWT (para firmar nuestros propios tokens)
fastify.register(jwt, {
  secret: process.env.JWT_SECRET || 'supersecret'
});

// 5. Configurar Auth0 OAuth2
fastify.register(oauthPlugin, {
  name: 'auth0OAuth2',
  scope: ['openid', 'profile', 'email'],
  credentials: {
    client: {
      id: process.env.AUTH0_CLIENT_ID || '',
      secret: process.env.AUTH0_CLIENT_SECRET || ''
    },
    auth: {
      tokenHost: `https://${process.env.AUTH0_DOMAIN}`,
      tokenPath: '/oauth/token',
      authorizePath: '/authorize'
    }
  },
  startRedirectPath: '/login',
  callbackUri: 'http://localhost:3000/login/callback'
});



fastify.register(fastifySwagger,{
  openapi: {
    info:{
      title: "Servidor MCP para calcular operaciones basicas",
      description: "Api para realizar operaciones aritmeticas basicas usando MCP",
      version:"1.0.0",
    },
    servers:[
      {
        url: "http://localhost:3000",
        description: "Servidor de desarrollo"
      }
    ],
    tags:[{name: 'calculator', description: 'calculadora de operaciones'}]
  }
})

fastify.register(fastifySwaggerUi, {
  routePrefix: '/docs',
  uiConfig:{
    docExpansion: 'list',
    deepLinking: true
  }
})

// Decorador de autenticación
fastify.decorate('authenticate', async (request: any, reply: any) => {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.code(401).send({
      statusCode: 401,
      error: 'Unauthorized',
      message: 'Token JWT inválido o no proporcionado. Por favor, autentícate en /login'
    });
  }
});

// Declare a route
fastify.get('/', async (request, reply) => {
  return { message: 'MCP Server on running' }
})

// Ruta de callback (Intercambio de token)
fastify.get('/login/callback', async (request, reply) => {
  const token = await fastify.auth0OAuth2.getAccessTokenFromAuthorizationCodeFlow(request);

  // Firmamos nuestro propio JWT
  const jwtToken = fastify.jwt.sign({
    sub: token.token.access_token.substring(0, 10),
    iat: Math.floor(Date.now() / 1000),
  });

  return {
    message: 'Autenticación exitosa. Usa este token en el Header Authorization.',
    jwt_token: jwtToken
  };
});

fastify.register(calculatorRouter)

const start = async () => {
    // Run the server!
    try {
        await fastify.listen({ port: 3000 })
        console.log('Sesion running on http://localhost:3000')
    } catch (err) {
        fastify.log.error(err)
        process.exit(1)
    }
}

start()