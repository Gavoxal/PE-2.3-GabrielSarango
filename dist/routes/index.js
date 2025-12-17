"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// Import the framework and instantiate it
const fastify_1 = __importDefault(require("fastify"));
const calculator_routes_1 = require("./calculator.routes");
const swagger_1 = __importDefault(require("@fastify/swagger"));
const swagger_ui_1 = __importDefault(require("@fastify/swagger-ui"));
//inicializar 
const fastify = (0, fastify_1.default)({
    logger: true
});
fastify.register(swagger_1.default, {
    openapi: {
        info: {
            title: 'Servidor MSP para calcular operaciones basicas',
            description: 'Servicio para calcular operaciones basicas usando MCP',
            version: '1.0.0',
        },
        // Cambié 'Server' a 'servers' (minúscula) que es la propiedad correcta en OpenAPI.
        servers: [
            {
                url: 'http://localhost:3000',
                description: 'servidor de desarrollo'
            }
        ],
        tags: [{ name: 'calculator', description: 'calculadora de operaciones' }],
    }
});
fastify.register(swagger_ui_1.default, {
    routePrefix: '/docs',
    uiConfig: {
        docExpansion: 'list',
        deepLinking: true,
    }
});
// Declare a route
fastify.get('/', async (request, reply) => {
    return { message: 'MCP Server corriendo' };
});
//declarar rutas
fastify.register(calculator_routes_1.calculatorRouter);
const start = async () => {
    try {
        await fastify.listen({ port: 3000 });
        console.log("sesion");
    }
    catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
};
start();
