USE ong_ssvp;

INSERT INTO VOLUNTARIO (
    nome,
    telefone,
    email,
    senha_hash,
    situacao
) VALUES (
    'Voluntario Demonstracao',
    '12999999999',
    'demo@ssvp.com',
    '$2b$12$CYuvZYxYjPn2oJ8lDByJ6Opy8nI2qGTs/BGmbdk5DIuiBtcjXnqTq',
    'ATIVO'
)
ON DUPLICATE KEY UPDATE
    nome = VALUES(nome),
    telefone = VALUES(telefone),
    senha_hash = VALUES(senha_hash),
    situacao = 'ATIVO';