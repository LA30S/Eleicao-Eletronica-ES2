const mongoose = require('mongoose');
const Eleicao = require('../models/Eleicao');
const CandidatoSchema = new mongoose.Schema({
  nome: {
    type: String,
    required: [true, "O candidato deve ter um cargo"],
    enum: {
      values: ['A definir', 'Deputado Estadual', 'Deputado Federal', 'Senador', 'Governador', 'Presidente da República'],
      message: '{VALUE} não é um cargo válido',
      default: 'A definir'
    }},
        partido:{
    type: String,
    required: [true, "O candidato deve estar afiliado a um partido"],
   trim: true
    },
    qtdVotos:{
        type: Number,
        required:[false],
        default:0
    },
    eleicao: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Eleicao', 
     default:null },
});

CandidatoSchema.index({ eleicao: 1, cargo: 1, numero: 1 }, { unique: true });

module.exports = mongoose.model('Candidato', CandidatoSchema);
module.exports.CARGOS_VALIDOS = CARGOS_VALIDOS;