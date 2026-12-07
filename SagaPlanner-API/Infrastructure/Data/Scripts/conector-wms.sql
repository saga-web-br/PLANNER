-- Conector WMS: executar no schema do Planner antes de publicar a API.
-- WMS_CADSTE.URLSISTEMA_WMS já existe.
ALTER TABLE WMS_CADSTE ADD (USUARIO_WMS NVARCHAR2(100), SENHA_WMS NVARCHAR2(600));
ALTER TABLE AGD_MOVAGDCRG ADD (IDCSITWMS NUMBER(1));

COMMENT ON COLUMN WMS_CADSTE.USUARIO_WMS IS 'Usuário da API do WMS do site';
COMMENT ON COLUMN WMS_CADSTE.SENHA_WMS IS 'Senha da API do WMS do site, cifrada pelo Planner';
COMMENT ON COLUMN AGD_MOVAGDCRG.IDCSITWMS IS 'Aviso ao WMS: nulo = site sem conector, 1 = pendente, 2 = avisado';

-- A alteração da tabela invalida este pacote. O Oracle recompila sozinho no próximo uso; aqui só se antecipa.
ALTER PACKAGE AGD_PROCAGD COMPILE BODY;
