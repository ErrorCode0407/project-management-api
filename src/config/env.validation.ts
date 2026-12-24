import Joi from "joi"

export default Joi.object({
  NODE_ENV: Joi.string()
    .valid('DEVELOPMENT', 'TEST', 'PRODUCTION')
    .default('DEVELOPMENT'),

  // Database
  DB_HOST: Joi.string().required(),
  DB_PORT: Joi.number().default(5432),
  DB_USERNAME: Joi.string().required(),
  DB_PASSWORD: Joi.string().required(),
  DB_NAME: Joi.string().required(),

  // jwt
  JWT_TOKEN_ACCESS_SECRET: Joi.string().required(),
  JWT_TOKEN_REFRESH_SECRET: Joi.string().required(),

  ACCESS_TOKEN_EXPIRESIN: Joi.number().default(1800),
  REFRESH_TOKEN_EXPIRESIN: Joi.number().default(86400),
  
  JWT_TOKEN_AUDIENCE: Joi.string().required(),
  JWT_TOKEN_ISSUER: Joi.string().required()
})