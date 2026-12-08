const mongoose = require('mongoose');

const CandidatoResultadoSchema = new mongoose.Schema({
  nome: String,
  numero: Number,
  partido: String,
  cargo: String,
  votos: { type: Number, default: 0 }
}, { _id: false });

const CargoResultadoSchema = new mongoose.Schema({
  candidatos: [CandidatoResultadoSchema],
  maisVotado: { type: CandidatoResultadoSchema, default: null },
  maisVotados: [CandidatoResultadoSchema],
  empate: { type: Boolean, default: false }
}, { _id: false });

const ResultadoSchema = new mongoose.Schema({
    eleicao: {
        id: {
            type: mongoose.Schema.Types.ObjectId, ref: 'Eleicao', required: true, unique: true
        },
        data: {
            type: Date,
            trim: true
        },
        turno:{
            type: Number,
            trim:true
        },
        abertura:{
            type: String,
            trim:true,
        },
        encerramento:{
            type: String,
            trim:true,
        },
        situacao:{
            type: String,
            enum: {
                values: ['AGENDADA', 'ABERTA', 'ENCERRADA'],
                default: 'AGENDADA'
            }
        }
    },
    resultados: {
        type: Map,
        of: CargoResultadoSchema
    }
    
});

module.exports = mongoose.model('Resultado', ResultadoSchema);