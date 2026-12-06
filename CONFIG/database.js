// ================================================================
// CONFIGURACIÓN DE BASE DE DATOS
// ================================================================

const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ssl: {
        rejectUnauthorized: false
    },
    max: 8,                       // cada conexión de Postgres consume memoria en Aiven; 20 por servidor era demasiado
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 10000,
});

pool.on('connect', () => {
    console.log('✅ Conectado a PostgreSQL (Aiven)');
});

pool.on('error', (err) => {
    console.error('❌ Error en PostgreSQL:', err);
});

module.exports = pool;
