"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculatorRouter = void 0;
const calculator_tools_json_1 = __importDefault(require("../tools/calculator.tools.json"));
const calculatorRouter = (fastify) => {
    fastify.post('/tools/calculator', //especificar ruta 
    {
        schema: {
            description: 'Ejecutar operaciones aritmeticas',
            tags: ['calculator'],
            body: calculator_tools_json_1.default.inputSchema,
            response: {
                200: {
                    type: 'object',
                    properties: {
                        result: { type: 'number' },
                        operation: { type: 'string' }
                    },
                },
                400: {
                    type: 'object',
                    properties: {
                        error: { type: 'string' }
                    },
                },
            }
        }
    }, (request, reply) => {
        const { operation, a, b } = request.body;
        let result = 0;
        switch (operation) {
            case 'add':
                result = a + b;
                break;
            case 'subtract':
                result = a - b;
                break;
            case 'multiply':
                result = a * b;
                break;
            case 'divide':
                if (b == 0) {
                    return reply.status(400).send({ message: 'No se puede dividir por 0' });
                }
                result = a / b;
                break;
            default:
        }
        return { result, operation };
    });
};
exports.calculatorRouter = calculatorRouter;
