import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  email: string;
  password: string;
  role: 'admin' | 'empresa';
  nombreEmpresa?: string;
  descripcionEmpresa?: string;
  logoEmpresa?: string;
  activa: boolean;
  fechaCreacion: Date;
}

const UserSchema = new Schema<IUser>({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'empresa'],
    required: true
  },
  nombreEmpresa: {
    type: String,
    required: function(this: IUser) { return this.role === 'empresa'; }
  },
  descripcionEmpresa: {
    type: String
  },
  logoEmpresa: {
    type: String
  },
  activa: {
    type: Boolean,
    default: true
  },
  fechaCreacion: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);



