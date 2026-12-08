const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs'); // Se o seu package.json usar 'bcrypt', altere aqui

const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');

const Chefe = require('./models/Chefe');
const Usuario = require('./models/Usuario');
const Candidato = require('./models/Candidato');
const candidatoRoutes = require('./routes/candidatoRoutes');
const chefeRoutes = require('./routes/chefeRoutes');
const eleicaoRoutes = require('./routes/eleicaoRoutes');
const usuarioRoutes = require('./routes/usuarioRoutes');
const votoRoutes = require('./routes/votoRoutes');

const app = express();
app.use(cors());
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/meubanco';

async function seedDadosPadrao() {
  try {
    const loginPadrao = 'admin';
    const chefeExistente = await Chefe.findOne({ login: loginPadrao });

    if (!chefeExistente) {
      // Se o seu chefeController.js compara senha em texto puro (sem bcrypt),
      // apague as 2 linhas abaixo e passe senha: '123456' direto no create()
      const salt = await bcrypt.genSalt(10);
      const senhaHash = await bcrypt.hash('123456', salt);

      await Chefe.create({
        nome: 'Chefe de Eleição Padrão',
        login: loginPadrao,
        senha: senhaHash,
      });

      console.log('🤖 [SEED] Chefe padrão criado! Login: "admin" | Senha: "123456"');
    }

    const eleitorExistente = await Usuario.findOne({ login: 'eleitor' });
    if (!eleitorExistente) {
      const senhaHash = await bcrypt.hash('123456', 10);
      await Usuario.create({
        nome: 'Eleitor Padrão',
        login: 'eleitor',
        senha: senhaHash,
        votou: false,
        participacoes: []
      });
      console.log('🤖 [SEED] Eleitor padrão criado! Login: "eleitor" | Senha: "123456"');
    }

    const candidatoExistente = await Candidato.findOne({ login: { $in: ['candidato', 'canditado'] } });
    if (!candidatoExistente) {
      const senhaHash = await bcrypt.hash('123456', 10);
      await Candidato.create({
        nome: 'Candidato Padrão',
        login: 'candidato',
        senha: senhaHash,
        numero: 10,
        cargo: 'Governador',
        partido: 'Partido Padrão',
        eleicao: null
      });
      console.log('🤖 [SEED] Candidato padrão criado! Login: "candidato" | Senha: "123456"');
    } else if (candidatoExistente.login === 'canditado') {
      const loginAtualizado = await Candidato.findOne({ login: 'candidato' });
      if (!loginAtualizado) {
        await Candidato.updateOne(
          { _id: candidatoExistente._id },
          { $set: { login: 'candidato' } }
        );
        console.log('🤖 [SEED] Login padrão do candidato corrigido para "candidato".');
      }
    }
  } catch (error) {
    console.error('❌ [SEED] Erro ao criar dados padrão:', error.message);
  }
}

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('Conectado ao MongoDB!');
    await seedDadosPadrao();
  })
  .catch(err => console.error('Erro ao conectar ao MongoDB:', err));

app.get('/api', (req, res) => {
  res.json({ message: 'API funcionando!' });
});

app.get('/api/swagger.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

app.use('/api/candidatos', candidatoRoutes);
app.use('/api/chefe', chefeRoutes);
app.use('/api/eleicao', eleicaoRoutes);
app.use('/api/usuario', usuarioRoutes);
app.use('/api/voto', votoRoutes);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

if (require.main === module) {
  app.listen(3000,'0.0.0.0', () => console.log('Backend rodando na porta 3000'));
}

module.exports = app;
