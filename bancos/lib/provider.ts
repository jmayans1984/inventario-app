import { MOCK_ACCOUNTS, mockTransactions } from "./mock";
import type { Account, Transaction } from "./types";

/**
 * Capa de proveedor. Hoy devuelve datos de prueba.
 * Para pasar a datos reales, implementa estas dos funciones con Plaid
 * (accountsGet / transactionsSync) leyendo los access_token del servidor.
 */
export async function getAccounts(): Promise<Account[]> {
  return MOCK_ACCOUNTS;
}

export async function getTransactions(): Promise<Transaction[]> {
  return mockTransactions(6);
}
