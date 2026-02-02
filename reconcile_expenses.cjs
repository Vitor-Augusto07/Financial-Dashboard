const db = require('better-sqlite3')('server/expenses.db');

const userList = [
    { date: '2026-01-15', value: 39.50 },
    { date: '2026-01-15', value: 12.90 },
    { date: '2026-01-15', value: 26.69 },
    { date: '2026-01-14', value: 60.00 },
    { date: '2026-01-13', value: 45.37 },
    { date: '2026-01-12', value: 19.90 },
    { date: '2026-01-12', value: 66.79 },
    { date: '2026-01-11', value: 16.63 },
    { date: '2026-01-11', value: 40.24 },
    { date: '2026-01-11', value: 2.00 },
    { date: '2026-01-11', value: 5.97 },
    { date: '2026-01-11', value: 215.30 },
    { date: '2026-01-11', value: 99.23 },
    { date: '2026-01-10', value: 97.00 },
    { date: '2026-01-09', value: 51.99 },
    { date: '2026-01-09', value: 5.79 },
    { date: '2026-01-08', value: 321.02 },
    { date: '2026-01-08', value: 32.00 },
    { date: '2026-01-08', value: 330.72 },
    { date: '2026-01-08', value: 50.00 },
    { date: '2026-01-07', value: 139.98 },
    { date: '2026-01-06', value: 54.00 },
    { date: '2026-01-06', value: 9.90 },
    { date: '2026-01-05', value: 26.98 },
    { date: '2026-01-04', value: 44.97 },
    { date: '2026-01-04', value: 18.31 },
    { date: '2026-01-04', value: 42.52 },
    { date: '2026-01-04', value: 110.00 }
];

const matches = [];
const mismatches = [];

const allExpenses = db.prepare("SELECT id, descricao, valor, data, banco FROM expenses").all();

// Helper to find match
// We match primarily on Value + Date. 
// Note: Date in DB could be slightly different if timezone issues existed, but let's assume direct string match first.
// If exact date match fails, we might check +/- 1 day, but user asked "quais valores ... batem", so implied exactness.

const usedIds = new Set();

userList.forEach(item => {
    // Find candidate in DB
    const candidates = allExpenses.filter(e => {
        if (usedIds.has(e.id)) return false;
        
        // Value match (with epsilon)
        const valueMatch = Math.abs(e.valor - item.value) < 0.01;
        
        // Date match
        // DB date format is YYYY-MM-DD
        // User list date is YYYY-MM-DD
        const dateMatch = e.data === item.date;

        return valueMatch && dateMatch;
    });

    if (candidates.length > 0) {
        // Take the first one
        const match = candidates[0];
        usedIds.add(match.id);
        matches.push({
            userDate: item.date,
            userValue: item.value,
            dbId: match.id,
            dbDesc: match.descricao,
            dbBank: match.banco
        });
    } else {
        // Try to find if the value exists on ANY date, just as a hint
        const valueOnlyCandidates = allExpenses.filter(e => Math.abs(e.valor - item.value) < 0.01 && !usedIds.has(e.id));
         mismatches.push({
            userDate: item.date,
            userValue: item.value,
            possibleMatches: valueOnlyCandidates.map(c => `${c.data} (${c.descricao})`)
        });
    }
});

console.log('--- ITENS ENCONTRADOS (MATCH) ---');
console.table(matches.map(m => ({
    Data: m.userDate,
    Valor: m.userValue,
    'Desc. Banco': m.dbDesc,
    'Banco': m.dbBank || 'N/A'
})));

console.log('\n--- ITENS NÃO ENCONTRADOS (NO MATCH) ---');
if (mismatches.length === 0) {
    console.log('Todos os itens foram encontrados!');
} else {
    console.table(mismatches.map(m => ({
        Data: m.userDate,
        Valor: m.userValue,
        'Sugestões (Outras datas)': m.possibleMatches.join(', ') || 'Nenhum valor igual encontrado'
    })));
}
