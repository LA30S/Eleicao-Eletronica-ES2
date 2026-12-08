const Voto = require('../models/Voto');
const Candidato = require('../models/Candidato');
const Resultado = require('../models/Resultado');
const Eleicao = require('../models/Eleicao');

// Salva os resultados de uma eleição
exports.gerarResultado = async (eleicao) => {
  // conta os votos de cada candidato
  const contagem = await Voto.aggregate([
    { $match: { eleicao: eleicao._id } },
    { $group: { _id: '$candidato', total: { $sum: 1 } } }
  ]);
  const votos = new Map(contagem.map((c) => [c._id.toString(), c.total]));

  // agrupa os candidatos por cargo
  const candidatos = await Candidato.find({ eleicao: eleicao._id }).lean();
  const porCargo = {};

  for (const { _id, nome, numero, partido, cargo } of candidatos) {
    porCargo[cargo] ??= { candidatos: [] };
    porCargo[cargo].candidatos.push({ nome, numero, partido, cargo, votos: votos.get(_id.toString()) || 0 });
  }

  // define os mais votados e se houve empate
  for (const grupo of Object.values(porCargo)) {
    const maior = Math.max(...grupo.candidatos.map((c) => c.votos));
    grupo.maisVotados = grupo.candidatos.filter((c) => c.votos === maior && maior > 0);
    grupo.empate = grupo.maisVotados.length > 1;
    grupo.maisVotado = grupo.maisVotados[0] || null;
  }

  return Resultado.create({
    eleicao: { id: eleicao._id, data: eleicao.data, turno: eleicao.turno, situacao: eleicao.situacao },
    resultados: porCargo
  });
};

// Salva os resultados de uma eleição para o cargo do candidato
exports.minhasEleicoes = async (req, res) => {
  try {
    const { numero, eleicaoId } = req.usuario;
    const resultados = await Resultado.find().lean();

    // eleições passadas em que este número aparece
    const ids = resultados
      .filter((r) => Object.values(r.resultados).some((g) => g.candidatos.some((c) => c.numero === numero)))
      .map((r) => r.eleicao.id);

    if (eleicaoId) ids.push(eleicaoId); // eleição atual

    return res.json(await Eleicao.find({ _id: { $in: ids } }).sort({ data: -1 }));
  } catch (error) {
    return res.status(500).json({ erro: error.message });
  }
};