# Bancos

Panel personal para ver saldos, movimientos, categorías, presupuestos y gráficos de varias entidades bancarias (EE. UU.). Next.js + PWA (se instala en el celular).

## Correr
```bash
npm install
npm run dev   # http://localhost:3100
```

## Estado
Prototipo con **datos de prueba** (7 entidades simuladas en `lib/mock.ts`).
Presupuestos, reglas de categorías y cambios manuales se guardan en el navegador (localStorage).

## Pasar a datos reales (siguiente paso)
Implementar `getAccounts()` y `getTransactions()` en `lib/provider.ts` con Plaid (o Teller / SimpleFIN):
- Las claves y los `access_token` viven solo en el servidor (variables de entorno, nunca en el cliente).
- Convención de montos: positivo = dinero que sale, negativo = entra (igual que Plaid).
- Añadir login y guardar tokens cifrados en Postgres.
