const express = require("express");
const bodyParser = require("body-parser");
require("dotenv").config();
const swaggerUi = require("swagger-ui-express");
const YAML = require("yamljs");
const swaggerDocument = YAML.load("./swagger.yaml");
const { Pool } = require("pg");

// Initialize express app
const app = express();
app.use(bodyParser.json());

// PostgreSQL connection pool
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

const { check, validationResult } = require("express-validator");

app.post(
  "/empresas",
  [
    check("nome").notEmpty().withMessage("Nome é obrigatório"),
    check("cnpj").isLength({ min: 14, max: 18 }).withMessage("CNPJ inválido"),
    check("email").isEmail().withMessage("Email inválido"),
    check("telefone").notEmpty().withMessage("Telefone é obrigatório"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { nome, cnpj, telefone, email } = req.body;
    try {
      const result = await pool.query(
        "INSERT INTO empresas (nome, cnpj, telefone, email) VALUES ($1, $2, $3, $4) RETURNING *",
        [nome, cnpj, telefone, email]
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

app.post(
  "/campanhas",
  [
    check("nome").notEmpty().withMessage("Nome é obrigatório"),
    check("empresa_id").isInt().withMessage("ID da empresa inválido"),
    check("data_inicio").isISO8601().withMessage("Data de início inválida"),
    check("data_fim").isISO8601().withMessage("Data de fim inválida"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { nome, empresa_id, data_inicio, data_fim } = req.body;
    try {
      const result = await pool.query(
        "INSERT INTO campanhas (nome, empresa_id, data_inicio, data_fim) VALUES ($1, $2, $3, $4) RETURNING *",
        [nome, empresa_id, data_inicio, data_fim]
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

app.post(
  "/tecnicos",
  [
    check("nome").notEmpty().withMessage("Nome é obrigatório"),
    check("campanha_id").isInt().withMessage("ID da campanha inválido"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { nome, campanha_id } = req.body;
    try {
      const result = await pool.query(
        "INSERT INTO tecnicos (nome, campanha_id) VALUES ($1, $2) RETURNING *",
        [nome, campanha_id]
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

app.post(
  "/produtores",
  [
    check("nome").notEmpty().withMessage("Nome é obrigatório"),
    check("localizacao").notEmpty().withMessage("Localização é obrigatória"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { nome, localizacao } = req.body;
    try {
      const result = await pool.query(
        "INSERT INTO produtores (nome, localizacao) VALUES ($1, $2) RETURNING *",
        [nome, localizacao]
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

app.post(
  "/produtores/atribuir",
  [
    check("produtor_id").isInt().withMessage("ID do produtor inválido"),
    check("tecnico_id").isInt().withMessage("ID do técnico inválido"),
    check("campanha_id").isInt().withMessage("ID da campanha inválido"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { produtor_id, tecnico_id, campanha_id } = req.body;
    try {
      const result = await pool.query(
        "INSERT INTO produtores_campanhas (produtor_id, tecnico_id, campanha_id) VALUES ($1, $2, $3) RETURNING *",
        [produtor_id, tecnico_id, campanha_id]
      );
      res.status(201).json({
        message: "Produtor atribuído com sucesso",
        data: result.rows[0],
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

app.put(
  "/produtores/transferir",
  [
    check("produtor_id").isInt().withMessage("ID do produtor inválido"),
    check("tecnico_antigo_id")
      .isInt()
      .withMessage("ID do técnico antigo inválido"),
    check("tecnico_novo_id").isInt().withMessage("ID do técnico novo inválido"),
    check("campanha_id").isInt().withMessage("ID da campanha inválido"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { produtor_id, tecnico_antigo_id, tecnico_novo_id, campanha_id } =
      req.body;
    try {
      const result = await pool.query(
        "UPDATE produtores_campanhas SET tecnico_id = $1, data_transferencia = CURRENT_TIMESTAMP WHERE produtor_id = $2 AND tecnico_id = $3 AND campanha_id = $4 RETURNING *",
        [tecnico_novo_id, produtor_id, tecnico_antigo_id, campanha_id]
      );
      res.status(200).json({
        message: "Produtor transferido com sucesso",
        data: result.rows[0],
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

app.get("/tecnicos/:id/produtores", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      "SELECT p.id, p.nome, p.localizacao FROM produtores p JOIN produtores_campanhas pc ON p.id = pc.produtor_id WHERE pc.tecnico_id = $1",
      [id]
    );
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
