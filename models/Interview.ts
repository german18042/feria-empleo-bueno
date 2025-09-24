import mongoose, { Document, Schema } from 'mongoose';

export interface IPregunta {
  pregunta: string;
  tipo: 'texto' | 'multiple' | 'si_no';
  opciones?: string[];
  requerida: boolean;
}

export interface IInterview extends Document {
  empresaId: mongoose.Types.ObjectId;
  titulo: string;
  descripcion: string;
  preguntas: IPregunta[];
  activa: boolean;
  fechaCreacion: Date;
  fechaExpiracion?: Date;
}

const PreguntaSchema = new Schema<IPregunta>({
  pregunta: {
    type: String,
    required: true
  },
  tipo: {
    type: String,
    enum: ['texto', 'multiple', 'si_no'],
    required: true
  },
  opciones: [{
    type: String
  }],
  requerida: {
    type: Boolean,
    default: true
  }
});

const InterviewSchema = new Schema<IInterview>({
  empresaId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  titulo: {
    type: String,
    required: true
  },
  descripcion: {
    type: String,
    required: true
  },
  preguntas: [PreguntaSchema],
  activa: {
    type: Boolean,
    default: true
  },
  fechaCreacion: {
    type: Date,
    default: Date.now
  },
  fechaExpiracion: {
    type: Date
  }
});

export default mongoose.models.Interview || mongoose.model<IInterview>('Interview', InterviewSchema);



