import { CheckCircle2, Clock, Eye, Lock, XCircle } from 'lucide-react';
import type { EstadoPostulacion, EstadoVacante } from '../models/types';
import { STATUS_TEXT_CLASSES } from '../styles/uiTokens';

interface EstadoTextoProps {
  estado: EstadoPostulacion | EstadoVacante;
}

export function EstadoTexto({ estado }: EstadoTextoProps) {
  const colorClass = STATUS_TEXT_CLASSES[estado];

  const renderIcon = () => {
    switch (estado) {
      case 'Abierta':
      case 'Aprobada':
        return <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case 'En revisión':
        return <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case 'Pendiente':
        return <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case 'Cerrada':
        return <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case 'Rechazada':
        return <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />;
    }
  };

  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap ${colorClass}`}>
      {renderIcon()}
      <span>{estado}</span>
    </span>
  );
}
