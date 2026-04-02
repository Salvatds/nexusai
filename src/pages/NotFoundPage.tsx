import { AlertCircle } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { useNavigate } from 'react-router-dom';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-center h-full">
      <EmptyState
        icon={AlertCircle}
        title="Página no encontrada"
        description="La página que buscas no existe"
        action={{ label: 'Ir al inicio', onClick: () => navigate('/') }}
      />
    </div>
  );
}
