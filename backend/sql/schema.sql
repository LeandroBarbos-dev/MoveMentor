-- =============================================================
-- MoveMentor 2.0 - PostgreSQL Schema & Seed (Supabase / Local PG)
-- Cole e execute este script inteiro no SQL Editor do Supabase
-- =============================================================

-- 1. Usuários
CREATE TABLE IF NOT EXISTS usuario (
  id_usuario SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  senha VARCHAR(255) NOT NULL,
  data_nascimento DATE NOT NULL,
  genero VARCHAR(20) NOT NULL CHECK (genero IN ('Masculino', 'Feminino', 'Outro')),
  flag BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Categorias de Exercícios (Tipo de Treino)
CREATE TABLE IF NOT EXISTS categoria (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL UNIQUE
);

-- 3. Catálogo de Exercícios (com metadados para busca e filtros)
CREATE TABLE IF NOT EXISTS exercicio (
  id_exercicio SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  descricao TEXT NOT NULL,
  instrucoes TEXT NOT NULL,
  id_categoria INT NOT NULL REFERENCES categoria(id),
  grupo_muscular VARCHAR(60) NOT NULL DEFAULT 'Corpo Todo',
  nivel VARCHAR(20) NOT NULL DEFAULT 'Iniciante'
    CHECK (nivel IN ('Iniciante', 'Intermediário', 'Avançado')),
  equipamento VARCHAR(60) NOT NULL DEFAULT 'Peso Corporal',
  imagem VARCHAR(255),
  flag BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Fichas de Treino
CREATE TABLE IF NOT EXISTS ficha (
  id_ficha SERIAL PRIMARY KEY,
  id_usuario INT NOT NULL REFERENCES usuario(id_usuario) ON DELETE CASCADE,
  nome VARCHAR(255) NOT NULL,
  descricao TEXT,
  data_de_cadastro DATE NOT NULL DEFAULT CURRENT_DATE,
  flag BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Exercícios vinculados a uma Ficha
CREATE TABLE IF NOT EXISTS fichaexercicio (
  id_ficha INT NOT NULL REFERENCES ficha(id_ficha) ON DELETE CASCADE,
  id_exercicio INT NOT NULL REFERENCES exercicio(id_exercicio),
  series INT NOT NULL CHECK (series > 0),
  repeticoes INT CHECK (repeticoes IS NULL OR repeticoes > 0),
  tempo TIME,
  PRIMARY KEY (id_ficha, id_exercicio)
);

-- 6. Sessões de Treino Realizadas
CREATE TABLE IF NOT EXISTS treino (
  id_treino SERIAL PRIMARY KEY,
  id_usuario INT NOT NULL REFERENCES usuario(id_usuario) ON DELETE CASCADE,
  id_ficha INT REFERENCES ficha(id_ficha) ON DELETE SET NULL,
  descricao TEXT NOT NULL,
  data_realizada DATE NOT NULL DEFAULT CURRENT_DATE,
  flag BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Exercícios executados no Treino (checklist + extras)
CREATE TABLE IF NOT EXISTS treinoextra (
  id_treino INT NOT NULL REFERENCES treino(id_treino) ON DELETE CASCADE,
  id_exercicio INT NOT NULL REFERENCES exercicio(id_exercicio),
  situacao BOOLEAN NOT NULL DEFAULT FALSE,
  series INT NOT NULL CHECK (series > 0),
  repeticoes INT CHECK (repeticoes IS NULL OR repeticoes > 0),
  tempo TIME,
  PRIMARY KEY (id_treino, id_exercicio)
);

-- 8. Corridas
CREATE TABLE IF NOT EXISTS corrida (
  id_corrida SERIAL PRIMARY KEY,
  id_usuario INT NOT NULL REFERENCES usuario(id_usuario) ON DELETE CASCADE,
  distancia NUMERIC(7, 3) NOT NULL DEFAULT 0 CHECK (distancia >= 0),
  tempo TIME NOT NULL DEFAULT '00:00:00',
  data_realizada DATE NOT NULL DEFAULT CURRENT_DATE,
  calorias INT NOT NULL DEFAULT 0 CHECK (calorias >= 0),
  descricao VARCHAR(250) NOT NULL,
  flag BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Coordenadas GPS de uma Corrida
CREATE TABLE IF NOT EXISTS coordenadacorrida (
  id_coordenada SERIAL PRIMARY KEY,
  id_corrida INT NOT NULL REFERENCES corrida(id_corrida) ON DELETE CASCADE,
  ordem INT NOT NULL CHECK (ordem > 0),
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  UNIQUE (id_corrida, ordem)
);

-- 10. Dados Corporais e Biométricos
CREATE TABLE IF NOT EXISTS dadoscorporais (
  id_dados_corporais SERIAL PRIMARY KEY,
  id_usuario INT NOT NULL REFERENCES usuario(id_usuario) ON DELETE CASCADE,
  data_registro DATE NOT NULL DEFAULT CURRENT_DATE,
  peso NUMERIC(5, 2) NOT NULL CHECK (peso > 0),
  altura NUMERIC(4, 2) NOT NULL CHECK (altura > 0),
  pressao_max INT CHECK (pressao_max IS NULL OR pressao_max > 0),
  pressao_min INT CHECK (pressao_min IS NULL OR pressao_min > 0),
  colesterol NUMERIC(5, 2) CHECK (colesterol IS NULL OR colesterol >= 0),
  glicose NUMERIC(5, 2) CHECK (glicose IS NULL OR glicose >= 0),
  percentual_gordura NUMERIC(5, 2) CHECK (percentual_gordura IS NULL OR (percentual_gordura >= 0 AND percentual_gordura <= 100)),
  medida_abdominal NUMERIC(5, 2) CHECK (medida_abdominal IS NULL OR medida_abdominal > 0),
  flag BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Reportes / Comentários sobre Exercícios
CREATE TABLE IF NOT EXISTS comentario (
  id_comentario SERIAL PRIMARY KEY,
  id_usuario INT NOT NULL REFERENCES usuario(id_usuario) ON DELETE CASCADE,
  id_exercicio INT NOT NULL REFERENCES exercicio(id_exercicio),
  comentario VARCHAR(500) NOT NULL,
  lido BOOLEAN NOT NULL DEFAULT FALSE,
  resolvido BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================
-- Índices para Performance de Consultas e Filtros
-- =============================================================
CREATE INDEX IF NOT EXISTS idx_exercicio_categoria ON exercicio (id_categoria);
CREATE INDEX IF NOT EXISTS idx_exercicio_grupo ON exercicio (grupo_muscular);
CREATE INDEX IF NOT EXISTS idx_exercicio_nivel ON exercicio (nivel);
CREATE INDEX IF NOT EXISTS idx_dados_usuario_data ON dadoscorporais (id_usuario, data_registro);
CREATE INDEX IF NOT EXISTS idx_treino_usuario_data ON treino (id_usuario, data_realizada);
CREATE INDEX IF NOT EXISTS idx_corrida_usuario_data ON corrida (id_usuario, data_realizada);
CREATE INDEX IF NOT EXISTS idx_ficha_usuario ON ficha (id_usuario);
CREATE INDEX IF NOT EXISTS idx_coord_corrida ON coordenadacorrida (id_corrida, ordem);

-- =============================================================
-- Segurança (RLS): bloqueia acesso direto pela anon key do Supabase
-- A API Node.js conecta como 'postgres' (owner) e continua operando normalmente.
-- =============================================================
ALTER TABLE usuario ENABLE ROW LEVEL SECURITY;
ALTER TABLE categoria ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercicio ENABLE ROW LEVEL SECURITY;
ALTER TABLE ficha ENABLE ROW LEVEL SECURITY;
ALTER TABLE fichaexercicio ENABLE ROW LEVEL SECURITY;
ALTER TABLE treino ENABLE ROW LEVEL SECURITY;
ALTER TABLE treinoextra ENABLE ROW LEVEL SECURITY;
ALTER TABLE corrida ENABLE ROW LEVEL SECURITY;
ALTER TABLE coordenadacorrida ENABLE ROW LEVEL SECURITY;
ALTER TABLE dadoscorporais ENABLE ROW LEVEL SECURITY;
ALTER TABLE comentario ENABLE ROW LEVEL SECURITY;

-- =============================================================
-- Seed: Categorias (IDs sequenciais 1..10)
-- =============================================================
INSERT INTO categoria (id, nome) VALUES
  (1, 'Força'),
  (2, 'Hipertrofia'),
  (3, 'Cardio'),
  (4, 'Core & Abdômen'),
  (5, 'Calistenia'),
  (6, 'Funcional'),
  (7, 'HIIT'),
  (8, 'Alongamento'),
  (9, 'Mobilidade'),
  (10, 'Yoga & Pilates')
ON CONFLICT (id) DO UPDATE SET nome = EXCLUDED.nome;

SELECT setval(pg_get_serial_sequence('categoria', 'id'), (SELECT COALESCE(MAX(id), 1) FROM categoria));

-- =============================================================
-- Seed: 30 Exercícios Curados (IDs sequenciais 1..30)
-- =============================================================
INSERT INTO exercicio (id_exercicio, nome, descricao, instrucoes, id_categoria, grupo_muscular, nivel, equipamento, imagem, flag) VALUES
  -- PEITO (1..5)
  (1, 'Supino Reto', 'Exercício composto clássico para desenvolvimento do peitoral maior, ombros anteriores e tríceps.', 'Deite-se no banco com os pés firmes no chão, desça a barra até a linha média do peito com controle e empurre até estender os braços.', 2, 'Peito', 'Intermediário', 'Barra', NULL, TRUE),
  (2, 'Supino Inclinado com Halteres', 'Enfatiza a porção clavicular (superior) do peitoral com maior amplitude de movimento.', 'Ajuste o banco em 30° a 45°, segure os halteres alinhados ao peito superior e empurre para cima controlando a descida.', 2, 'Peito', 'Intermediário', 'Halteres', NULL, TRUE),
  (3, 'Flexão de Braços', 'Exercício fundamental de peso corporal para peitoral, tríceps e estabilidade do core.', 'Posicione as mãos ligeiramente além da largura dos ombros, mantenha o corpo alinhado da cabeça aos calcanhares, desça o peito próximo ao solo e empurre.', 5, 'Peito', 'Iniciante', 'Peso Corporal', '/uploads/flexao.webp', TRUE),
  (4, 'Crucifixo com Halteres', 'Exercício de isolamento focado no alongamento e contração das fibras do peitoral.', 'Deite no banco com os braços semiflexionados, abra os halteres lateralmente até sentir o alongamento do peito e retorne fechando em arco.', 2, 'Peito', 'Iniciante', 'Halteres', '/uploads/FILE-20170531-1653NV23BHDWHBLM.jpg', TRUE),
  (5, 'Crossover na Polia', 'Isolamento de peitoral com tensão contínua durante toda a amplitude do movimento.', 'Fique entre as polias altas, incline levemente o tronco à frente e aproxime as mãos à frente do corpo mantendo os cotovelos semiflexionados.', 2, 'Peito', 'Intermediário', 'Cabo / Polia', NULL, TRUE),

  -- COSTAS (6..9)
  (6, 'Barra Fixa', 'Exercício composto de alta eficiência para dorsais, bíceps e força de pegada.', 'Segure a barra com pegada pronada um pouco mais larga que os ombros, puxe o corpo até o queixo ultrapassar a barra e desça devagar.', 5, 'Costas', 'Avançado', 'Barra Fixa', '/uploads/imagem_2025-03-04_182721056.png', TRUE),
  (7, 'Puxada Frontal na Polia', 'Trabalha a largura das costas (latíssimo do dorso) com carga facilmente ajustável.', 'Sente-se com as coxas fixas no apoio, puxe a barra em direção à parte superior do peito contraindo as escápulas e controle o retorno.', 2, 'Costas', 'Iniciante', 'Cabo / Polia', NULL, TRUE),
  (8, 'Remada Curvada com Barra', 'Desenvolve espessura das costas, trapézio médio, romboides e lombar.', 'Com os joelhos semiflexionados e coluna neutra inclinada a ~45°, puxe a barra em direção ao umbigo e retorne sem perder a postura.', 1, 'Costas', 'Intermediário', 'Barra', NULL, TRUE),
  (9, 'Remada Unilateral com Halter', 'Fortalece o dorsal de forma unilateral, corrigindo assimetrias entre os lados.', 'Apoie um joelho e a mão no banco, mantenha as costas retas e puxe o halter em direção ao quadril mantendo o cotovelo próximo ao tronco.', 2, 'Costas', 'Iniciante', 'Halteres', NULL, TRUE),

  -- PERNAS & GLÚTEOS (10..15)
  (10, 'Agachamento Livre', 'Principal exercício composto para quadríceps, glúteos, posteriores e estabilidade do core.', 'Posicione os pés na largura dos ombros, projete o quadril para trás e desça mantendo o peito aberto e joelhos alinhados às pontas dos pés.', 1, 'Pernas', 'Iniciante', 'Peso Corporal', '/uploads/agachamento.jpg', TRUE),
  (11, 'Leg Press 45°', 'Permite trabalhar quadríceps e glúteos com segurança e alta sobrecarga.', 'Apoie bem a lombar no encosto, posicione os pés na plataforma na largura dos ombros, desça controladamente sem tirar o quadril do banco e empurre.', 2, 'Pernas', 'Iniciante', 'Máquina', NULL, TRUE),
  (12, 'Afundo (Passada)', 'Exercício unilateral excelente para quadríceps, glúteos e equilíbrio.', 'Dê um passo à frente e flexione ambos os joelhos até formarem aproximadamente 90°, retornando à posição inicial com força na perna da frente.', 6, 'Pernas', 'Iniciante', 'Peso Corporal', NULL, TRUE),
  (13, 'Stiff com Halteres', 'Focado na cadeia posterior: isquiotibiais (posteriores de coxa), glúteos e eretores da espinha.', 'Com os joelhos levemente flexionados e coluna reta, deslize os halteres próximos às pernas projetando o quadril para trás e suba contraindo os glúteos.', 2, 'Pernas', 'Intermediário', 'Halteres', NULL, TRUE),
  (14, 'Elevação Pélvica (Ponte)', 'Ativação direta dos glúteos e estabilização da região lombar e do core.', 'Deite-se de costas com os joelhos dobrados e pés apoiados, eleve o quadril até alinhar ombros, quadril e joelhos, segure 1 segundo e desça devagar.', 4, 'Glúteos', 'Iniciante', 'Tapete', '/uploads/ponte.jpg', TRUE),
  (15, 'Panturrilha em Pé', 'Fortalecimento dos músculos gastrocnêmios e sóleo para estabilidade do tornozelo.', 'Apoie a ponta dos pés em um degrau ou no solo, eleve os calcanhares ao máximo contraindo as panturrilhas e desça lentamente.', 2, 'Pernas', 'Iniciante', 'Peso Corporal', NULL, TRUE),

  -- OMBROS (16..18)
  (16, 'Desenvolvimento com Halteres', 'Exercício base para força e volume dos deltoides (ombros) e tríceps.', 'Sentado ou em pé com o core firme, eleve os halteres a partir da altura dos ombros até quase estender os braços acima da cabeça e desça com controle.', 2, 'Ombros', 'Iniciante', 'Halteres', NULL, TRUE),
  (17, 'Elevação Lateral', 'Isolamento direcionado à porção lateral do deltoide, dando largura aos ombros.', 'Com os halteres ao lado do corpo e cotovelos levemente flexionados, eleve os braços lateralmente até a altura dos ombros e desça devagar.', 2, 'Ombros', 'Iniciante', 'Halteres', NULL, TRUE),
  (18, 'Face Pull na Polia', 'Fortalece o deltoide posterior e o manguito rotador, melhorando postura e saúde dos ombros.', 'Puxe a corda na direção do rosto abrindo os cotovelos para fora e realizando rotação externa no final do movimento.', 6, 'Ombros', 'Intermediário', 'Cabo / Polia', NULL, TRUE),

  -- BRAÇOS: BÍCEPS & TRÍCEPS (19..22)
  (19, 'Rosca Direta com Halteres', 'Exercício clássico para ganho de força e massa muscular nos bíceps.', 'Em pé com os cotovelos junto ao tronco, flexione os braços elevando os halteres até os ombros sem balançar o corpo e desça controladamente.', 2, 'Bíceps', 'Iniciante', 'Halteres', NULL, TRUE),
  (20, 'Rosca Concentrada', 'Isolamento máximo do bíceps braquial eliminando impulsos do tronco.', 'Sentado, apoie a parte posterior do cotovelo na parte interna da coxa e flexione o braço elevando o halter com controle total.', 2, 'Bíceps', 'Iniciante', 'Halteres', '/uploads/roscCOnc.jpg', TRUE),
  (21, 'Tríceps Corda na Polia', 'Trabalha as três cabeças do tríceps com foco na porção lateral.', 'Com os cotovelos fixos ao lado do corpo, empurre a corda para baixo afastando as pontas no final do movimento e retorne sem mover os ombros.', 2, 'Tríceps', 'Iniciante', 'Cabo / Polia', '/uploads/roscCOnc.jpg', TRUE),
  (22, 'Mergulho no Banco (Tríceps)', 'Exercício prático de peso corporal para fortalecer tríceps e ombros anteriores.', 'Apoie as mãos na borda de um banco firme, flexione os cotovelos descendo o quadril próximo ao banco e empurre de volta até estender os braços.', 5, 'Tríceps', 'Iniciante', 'Banco / Peso Corporal', NULL, TRUE),

  -- CORE & ABDÔMEN (23..25)
  (23, 'Prancha Isométrica', 'Fortalece toda a musculatura profunda do core, abdômen e estabilizadores da coluna.', 'Apoie antebraços e pontas dos pés no chão, mantenha o corpo reto sem deixar o quadril cair ou subir demais e respire de forma controlada.', 4, 'Abdômen', 'Iniciante', 'Tapete', '/uploads/prancha.jpg', TRUE),
  (24, 'Elevação de Pernas', 'Trabalha intensamente a porção inferior do abdômen e os flexores de quadril.', 'Deite-se de costas com a lombar apoiada no solo, eleve as pernas estendidas até 90° e desça devagar sem tocar os pés no chão.', 4, 'Abdômen', 'Intermediário', 'Tapete', '/uploads/elevPerna.jpg', TRUE),
  (25, 'Abdominal Bicicleta', 'Exercício dinâmico excelente para oblíquos e reto abdominal.', 'Deitado, alterne aproximando o cotovelo direito do joelho esquerdo enquanto estende a outra perna, mantendo ritmo controlado.', 4, 'Abdômen', 'Iniciante', 'Tapete', NULL, TRUE),

  -- CARDIO & HIIT (26..27)
  (26, 'Polichinelo', 'Cardio clássico para aquecimento, elevação da frequência cardíaca e coordenação.', 'Salte afastando pés e elevando os braços acima da cabeça simultaneamente, retornando à posição inicial em ritmo constante.', 3, 'Corpo Todo', 'Iniciante', 'Peso Corporal', '/uploads/Polichinelo.webp', TRUE),
  (27, 'Burpee', 'Exercício metabólico completo que combina força, explosão e condicionamento cardiovascular.', 'Agache, apoie as mãos no chão, leve os pés atrás em posição de prancha, retorne agachado e finalize com um salto vertical.', 7, 'Corpo Todo', 'Avançado', 'Peso Corporal', NULL, TRUE),

  -- ALONGAMENTO, MOBILIDADE & YOGA (28..30)
  (28, 'Alongamento de Pernas', 'Melhora a flexibilidade de posteriores de coxa e reduz rigidez pós-treino.', 'Sentado ou em pé, estenda a perna e incline o tronco à frente mantendo a coluna alongada por 30 segundos de cada lado.', 8, 'Pernas', 'Iniciante', 'Tapete', '/uploads/alonguePerna.jpg', TRUE),
  (29, 'Alongamento de Braços e Ombros', 'Alivia tensão nos ombros, bíceps e tríceps após treinos de membros superiores.', 'Cruze um braço à frente do peito puxando suavemente pelo antebraço por 30 segundos, depois alterne o lado.', 8, 'Ombros', 'Iniciante', 'Peso Corporal', '/uploads/alongBraco.jpg', TRUE),
  (30, 'Sequência de Yoga Básico', 'Fluxo suave de posturas para mobilidade articular, equilíbrio e controle respiratório.', 'Alterne posturas como Gato-Vaca, Cachorro Olhando para Baixo e Postura da Criança mantendo respiração profunda por 15 a 20 minutos.', 10, 'Corpo Todo', 'Iniciante', 'Tapete', NULL, TRUE)
ON CONFLICT (id_exercicio) DO UPDATE SET
  nome = EXCLUDED.nome,
  descricao = EXCLUDED.descricao,
  instrucoes = EXCLUDED.instrucoes,
  id_categoria = EXCLUDED.id_categoria,
  grupo_muscular = EXCLUDED.grupo_muscular,
  nivel = EXCLUDED.nivel,
  equipamento = EXCLUDED.equipamento,
  imagem = EXCLUDED.imagem;

SELECT setval(pg_get_serial_sequence('exercicio', 'id_exercicio'), (SELECT COALESCE(MAX(id_exercicio), 1) FROM exercicio));
