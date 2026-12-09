import assert from "node:assert/strict";
import { commission, compareContracts, deriveRow, gross, summarizeFinances } from "../src/features/legacy/derived.ts";

const contract = { numero: 12, proprietario: "Pessoa A", inquilino: "Pessoa B", aluguel: 2000, pct_imob: 0.1, iptu: 150 };
const contracts = new Map([[12, contract]]);
const launch = { contrato_numero: 12, aluguel: 2000, pct_imob: 0.1, iptu: 150, recebido_em: "2026-10-01" };
assert.equal(gross(launch), 2150);
assert.equal(commission(launch), 200);
assert.deepEqual(
  (({ proprietario, inquilino, total_bruto, taxa, total_liquido, situacao }) =>
    ({ proprietario, inquilino, total_bruto, taxa, total_liquido, situacao }))(deriveRow("lancamentos", launch, contracts)),
  { proprietario: "Pessoa A", inquilino: "Pessoa B", total_bruto: 2150, taxa: 200, total_liquido: 1950, situacao: "Aguarda repasse" },
);
assert.equal(deriveRow("iptus", { valor_total: 1000, valor_parcela: 300, parcelas_pagas: 4 }, contracts).saldo, 0);
assert.equal(deriveRow("notas_fiscais", { contrato_numero: 12, atividade: "venda", valor: 500 }, contracts, { rent: 4, sale: 8 }).imposto, 40);

const unorderedContracts = [
  { numero: 10, proprietario: "éRICA", inquilino: "Alícia" },
  { numero: 7, proprietario: " ", inquilino: "Bruno" },
  { numero: 2, proprietario: "Erica", inquilino: "" },
  { numero: 4, proprietario: "Álvaro", inquilino: "zélia" },
  { numero: 6, proprietario: "", inquilino: "alicia" },
];
const contractNumbersBy = (order) => [...unorderedContracts]
  .sort((a, b) => compareContracts(a, b, order))
  .map(({ numero }) => numero);
assert.deepEqual(contractNumbersBy("proprietario"), [4, 2, 10, 6, 7]);
assert.deepEqual(contractNumbersBy("inquilino"), [6, 10, 7, 4, 2]);

const rentWithCharges = { aluguel: 1000, iptu: 100, condominio: 300, pct_imob: 0.1 };
const receivedRent = { ...rentWithCharges, recebido_em: "2026-10-01" };
assert.deepEqual(summarizeFinances([rentWithCharges], "gross"), { expected: 1400, received: 0, pending: 1400 });
assert.deepEqual(summarizeFinances([rentWithCharges], "commission"), { expected: 100, received: 0, pending: 100 });
assert.deepEqual(summarizeFinances([receivedRent], "gross"), { expected: 1400, received: 1400, pending: 0 });
assert.deepEqual(summarizeFinances([receivedRent], "commission"), { expected: 100, received: 100, pending: 0 });
assert.deepEqual(summarizeFinances([receivedRent, rentWithCharges], "commission"), { expected: 200, received: 100, pending: 100 });
assert.deepEqual(summarizeFinances([], "gross"), { expected: 0, received: 0, pending: 0 });
console.log("Cálculos de contratos, lançamentos, parcelas e notas OK");
