-- indexes to optimize queries
CREATE INDEX idx_empresas_cnpj ON empresas(cnpj);
CREATE INDEX idx_campanhas_empresa_id ON campanhas(empresa_id);
CREATE INDEX idx_tecnicos_campanha_id ON tecnicos(campanha_id);
CREATE INDEX idx_produtores_campanhas_produtor_id ON produtores_campanhas(produtor_id);
CREATE INDEX idx_produtores_campanhas_tecnico_id ON produtores_campanhas(tecnico_id);
CREATE INDEX idx_produtores_campanhas_campanha_id ON produtores_campanhas(campanha_id);

-- procedure
CREATE OR REPLACE FUNCTION get_producers_by_technician(tech_id INT)
RETURNS TABLE(id INT, nome VARCHAR, localizacao VARCHAR) AS $$
BEGIN
    RETURN QUERY
    SELECT p.id, p.nome, p.localizacao
    FROM produtores p
    JOIN produtores_campanhas pc ON p.id = pc.produtor_id
    WHERE pc.tecnico_id = tech_id;
END;
$$ LANGUAGE plpgsql;

-- trigger
CREATE OR REPLACE FUNCTION update_transfer_date()
RETURNS TRIGGER AS $$
BEGIN
    NEW.data_transferencia := CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_transfer_date_trigger
BEFORE UPDATE ON produtores_campanhas
FOR EACH ROW
WHEN (OLD.tecnico_id IS DISTINCT FROM NEW.tecnico_id)
EXECUTE FUNCTION update_transfer_date();
