const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();

// middlewares (IMPORTANTE)
app.use(express.json());
app.use(cors());

// banco de dados
const db = new sqlite3.Database("./database.db");

// criar tabelas
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS clientes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT,
      telefone TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS pedidos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente TEXT,
      servico TEXT,
      status TEXT
    )
  `);
});

// rota teste
app.get("/", (req, res) => {
  res.send("Servidor rodando 🚀");
});

// cadastrar cliente
app.post("/clientes", (req, res) => {
  const { nome, telefone } = req.body || {};

  if (!nome || !telefone) {
    return res.status(400).json({ erro: "Nome e telefone são obrigatórios" });
  }

  db.run(
    "INSERT INTO clientes (nome, telefone) VALUES (?, ?)",
    [nome, telefone],
    function (err) {
      if (err) return res.status(500).json(err);
      res.json({ id: this.lastID });
    }
  );
});

// listar clientes
app.get("/clientes", (req, res) => {
  db.all("SELECT * FROM clientes", [], (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
});

// criar pedido
app.post("/pedidos", (req, res) => {
  const { cliente, servico, status } = req.body || {};

  db.run(
    "INSERT INTO pedidos (cliente, servico, status) VALUES (?, ?, ?)",
    [cliente, servico, status],
    function (err) {
      if (err) return res.status(500).json(err);
      res.json({ id: this.lastID });
    }
  );
});

// listar pedidos
app.get("/pedidos", (req, res) => {
  db.all("SELECT * FROM pedidos", [], (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
});

// iniciar servidor
app.listen(3000, () => {
  console.log("Servidor rodando na porta 3000");
});

app.delete("/clientes/:id", (req, res) => {
  const { id } = req.params;

  db.run("DELETE FROM clientes WHERE id = ?", [id], function (err) {
    if (err) return res.status(500).json(err);
    res.json({ menssage: "Cliente deletado com sucesso" });
  });
});