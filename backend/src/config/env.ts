import dotenv from 'dotenv';
dotenv.config();

export const ENV = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  DATABASE_URL: process.env.DATABASE_URL || 'file:../data/dayflow.db',
  JWT_SECRET: process.env.JWT_SECRET || 'dayflow_hrms_fallback_secret_key_2026',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  COMPANY_NAME: process.env.COMPANY_NAME || 'Odoo India',
  COMPANY_CODE: process.env.COMPANY_CODE || 'OI',
  ALLOW_EMPLOYEE_SALARY_VIEW: process.env.ALLOW_EMPLOYEE_SALARY_VIEW !== 'false',
};
