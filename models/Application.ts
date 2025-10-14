import mongoose, { Document, Schema } from 'mongoose';

export interface IRespuesta {
  preguntaId: string;
  respuesta: string;
}

export interface IApplication extends Document {
  entrevistaId: mongoose.Types.ObjectId;
  nombre: string;
  apellido: string;
  cedula: string;
  email: string;
  telefono: string;
  fotoCedula: string; // URL de Cloudinary
  fotoCarnet: string; // URL de Cloudinary
  curriculum: string; // URL de Cloudinary
  respuestas: IRespuesta[];
  fechaAplicacion: Date;
  estado: 'pendiente' | 'revisado' | 'rechazado' | 'aceptado';
}

const RespuestaSchema = new Schema<IRespuesta>({
  preguntaId: {
    type: String,
    required: true
  },
  respuesta: {
    type: String,
    required: true
  }
});

const ApplicationSchema = new Schema<IApplication>({
  entrevistaId: {
    type: Schema.Types.ObjectId,
    ref: 'Interview',
    required: true
  },
  nombre: {
    type: String,
    required: true,
    trim: true
  },
  apellido: {
    type: String,
    required: true,
    trim: true
  },
  cedula: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  telefono: {
    type: String,
    required: true,
    trim: true
  },
  fotoCedula: {
    type: String,
    required: true
  },
  fotoCarnet: {
    type: String,
    required: true
  },
  curriculum: {
    type: String,
    required: true
  },
  respuestas: [RespuestaSchema],
  fechaAplicacion: {
    type: Date,
    default: Date.now
  },
  estado: {
    type: String,
    enum: ['pendiente', 'revisado', 'rechazado', 'aceptado'],
    default: 'pendiente'
  }
});

// Único por entrevista y cédula (permitir misma cédula en entrevistas distintas)
ApplicationSchema.index({ entrevistaId: 1, cedula: 1 }, { unique: true });

export default mongoose.models.Application || mongoose.model<IApplication>('Application', ApplicationSchema);
