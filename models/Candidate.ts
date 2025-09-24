import mongoose, { Document, Schema } from 'mongoose';

export interface ICandidate extends Document {
  nombre: string;
  apellido: string;
  cedula: string;
  email: string;
  telefono: string;
  password: string;
  fechaRegistro: Date;
  activo: boolean;
}

const CandidateSchema = new Schema<ICandidate>({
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
    unique: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  telefono: {
    type: String,
    required: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  fechaRegistro: {
    type: Date,
    default: Date.now
  },
  activo: {
    type: Boolean,
    default: true
  }
});

// Los índices unique ya están definidos en el schema, no necesitamos duplicarlos

export default mongoose.models.Candidate || mongoose.model<ICandidate>('Candidate', CandidateSchema);
