const express = require('express')
const cors = require('cors')
const db = require('./database.cjs')

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())

// GET - Listar todos os gastos
app.get('/api/expenses', (req, res) => {
  try {
    const expenses = db.prepare('SELECT * FROM expenses ORDER BY created_at DESC').all()
    
    const grouped = {
      gastosFixos: [],
      gastosVariaveis: [],
      parcelas: []
    }

    expenses.forEach(exp => {
      const item = {
        id: exp.id,
        data: exp.data,
        descricao: exp.descricao,
        valor: exp.valor,
        pago: exp.pago === 1,
        banco: exp.banco,
        categoria: exp.categoria
      }

      if (exp.category === 'fixo') {
        grouped.gastosFixos.push(item)
      } else if (exp.category === 'variavel') {
        grouped.gastosVariaveis.push(item)
      } else if (exp.category === 'parcela') {
        grouped.parcelas.push({
          ...item,
          parcelaAtual: exp.parcela_atual,
          totalParcelas: exp.total_parcelas
        })
      }
    })

    res.json(grouped)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// POST - Adicionar novo gasto
app.post('/api/expenses', (req, res) => {
  try {
    const { category, data, descricao, valor, parcelaAtual, totalParcelas, pago, banco, categoria } = req.body

    const stmt = db.prepare(`
      INSERT INTO expenses (category, data, descricao, valor, parcela_atual, total_parcelas, pago, banco, categoria)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)

    const result = stmt.run(
      category,
      data,
      descricao,
      valor,
      parcelaAtual || null,
      totalParcelas || null,
      pago ? 1 : 0,
      banco || null,
      categoria || null
    )

    res.json({
      id: result.lastInsertRowid,
      category,
      data,
      descricao,
      valor,
      parcelaAtual,
      totalParcelas,
      pago: pago || false,
      banco: banco || null,
      categoria: categoria || null
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// PUT - Editar gasto
app.put('/api/expenses/:id', (req, res) => {
  try {
    const { id } = req.params
    const { category, data, descricao, valor, parcelaAtual, totalParcelas, pago, banco, categoria } = req.body

    const stmt = db.prepare(`
      UPDATE expenses 
      SET category = ?, data = ?, descricao = ?, valor = ?, parcela_atual = ?, total_parcelas = ?, pago = ?, banco = ?, categoria = ?
      WHERE id = ?
    `)

    stmt.run(
      category,
      data,
      descricao,
      valor,
      parcelaAtual || null,
      totalParcelas || null,
      pago ? 1 : 0,
      banco || null,
      categoria || null,
      id
    )

    res.json({
      id: parseInt(id),
      category,
      data,
      descricao,
      valor,
      parcelaAtual,
      totalParcelas,
      pago: pago || false,
      banco: banco || null,
      categoria: categoria || null
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// PATCH - Atualizar apenas o status pago
app.patch('/api/expenses/:id/pago', (req, res) => {
  try {
    const { id } = req.params
    const { pago } = req.body

    const stmt = db.prepare('UPDATE expenses SET pago = ? WHERE id = ?')
    stmt.run(pago ? 1 : 0, id)

    res.json({ id: parseInt(id), pago })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// DELETE - Remover gasto
app.delete('/api/expenses/:id', (req, res) => {
  try {
    const { id } = req.params
    const stmt = db.prepare('DELETE FROM expenses WHERE id = ?')
    stmt.run(id)
    res.json({ success: true })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// GET - Exportar todos os dados
app.get('/api/expenses/export', (req, res) => {
  try {
    const expenses = db.prepare('SELECT * FROM expenses ORDER BY id ASC').all()
    res.json({ expenses, exportDate: new Date().toISOString() })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// POST - Importar dados
app.post('/api/expenses/import', (req, res) => {
  try {
    const { expenses, clearExisting } = req.body

    if (!Array.isArray(expenses)) {
      return res.status(400).json({ error: 'Expenses must be an array' })
    }

    // Validar estrutura básica
    for (const exp of expenses) {
      if (!exp.category || !exp.descricao || !exp.valor || !exp.data) {
        return res.status(400).json({ error: 'Invalid expense data structure' })
      }
    }

    // Limpar dados existentes se solicitado
    if (clearExisting) {
      db.prepare('DELETE FROM expenses').run()
    }

    // Inserir dados
    const insert = db.prepare(`
      INSERT INTO expenses (category, data, descricao, valor, parcela_atual, total_parcelas, pago, banco)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)

    const insertMany = db.transaction((items) => {
      for (const exp of items) {
        insert.run(
          exp.category,
          exp.data,
          exp.descricao,
          exp.valor,
          exp.parcela_atual || null,
          exp.total_parcelas || null,
          exp.pago ? 1 : 0,
          exp.banco || null
        )
      }
    })

    insertMany(expenses)

    res.json({ success: true, imported: expenses.length })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
})
