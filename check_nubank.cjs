const db = require('better-sqlite3')('server/expenses.db');

const userValues = [
  39.50, 12.90, 26.69, 60.00, 45.37, 19.90, 66.79, 16.63, 40.24, 2.00, 5.97,
  215.30, 99.23, 97.00, 51.99, 5.79, 321.02, 32.00, 330.72, 50.00, 139.98,
  9.90, 26.98, 44.97, 18.31, 42.52, 110.00
];

const userSum = userValues.reduce((a, b) => a + b, 0);

const rows = db.prepare("SELECT valor, category, pago, descricao FROM expenses WHERE banco = 'nubank'").all();

let dbSum = 0;
const includedValues = [];
const excludedValues = [];

rows.forEach(item => {
    // Logic: Exclude if 'fixo' AND NOT paid
    if (item.category === 'fixo' && !item.pago) {
        excludedValues.push(item);
    } else {
        dbSum += item.valor;
        includedValues.push(item);
    }
});

const userTotal = Math.round(userSum * 100) / 100;
const dbTotal = Math.round(dbSum * 100) / 100;

console.log('--- Comparison ---');
console.log('User List Total:', userTotal);
console.log('DB Calculated Total:', dbTotal);
console.log('Difference:', Math.round((dbTotal - userTotal) * 100) / 100);

// Find mismatches
const dbVals = includedValues.map(i => i.valor);
const missingInDB = [];

userValues.forEach(v => {
    // Find closest value
    const idx = dbVals.findIndex(d => Math.abs(d - v) < 0.01);
    if (idx !== -1) {
        dbVals.splice(idx, 1);
    } else {
        missingInDB.push(v);
    }
});

console.log('\n--- In User List but NOT in DB Total (Missing/Excluded?): ---');
if (missingInDB.length > 0) {
    missingInDB.forEach(val => {
        // Check if it was excluded because it's unpaid fixed
        const foundExcluded = excludedValues.find(e => Math.abs(e.valor - val) < 0.01);
        if (foundExcluded) {
             console.log(`${val} (EXCLUDED because it is Unpaid Fixed: "${foundExcluded.descricao}")`);
        } else {
             console.log(`${val} (NOT FOUND in DB for Nubank)`);
        }
    });
} else {
    console.log('None');
}

console.log('\n--- In DB Total but NOT in User List (Extras?): ---');
if (dbVals.length > 0) {
    console.log(dbVals);
     // Try to identify them
    dbVals.forEach(val => {
         const item = includedValues.find(i => Math.abs(i.valor - val) < 0.01);
         if (item) console.log(`  -> ${val} ("${item.descricao}")`);
    });
} else {
    console.log('None');
}
