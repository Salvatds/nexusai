import type { RichContent } from '@/types/message';
import ActionButtons from './ActionButtons';
import QuickReplies from './QuickReplies';
import MultiSelect from './MultiSelect';
import CardCarousel from './CardCarousel';
import InfoCard from './InfoCard';
import ProgressTracker from './ProgressTracker';
import DataTable from './DataTable';
import FormWidget from './FormWidget';
import CodeBlock from './CodeBlock';
import PollWidget from './PollWidget';
import ConfirmDialog from './ConfirmDialog';
import StepWizard from './StepWizard';
import MapFallback from './MapFallback';

interface RichContentRendererProps {
  content: RichContent;
  onAction: (action: string, value?: any) => void;
}

export default function RichContentRenderer({ content, onAction }: RichContentRendererProps) {
  switch (content.type) {
    case 'action_buttons':
      return <ActionButtons data={content} onAction={onAction} />;
    case 'quick_replies':
      return <QuickReplies data={content} onAction={onAction} />;
    case 'multi_select':
      return <MultiSelect data={content} onAction={onAction} />;
    case 'card_carousel':
      return <CardCarousel data={content} onAction={onAction} />;
    case 'info_card':
      return <InfoCard data={content} onAction={onAction} />;
    case 'progress_tracker':
      return <ProgressTracker data={content} />;
    case 'data_table':
      return <DataTable data={content} />;
    case 'form_widget':
      return <FormWidget data={content} onAction={onAction} />;
    case 'code_block':
      return <CodeBlock data={content} onAction={onAction} />;
    case 'poll':
      return <PollWidget data={content} onAction={onAction} />;
    case 'confirm_dialog':
      return <ConfirmDialog data={content} onAction={onAction} />;
    case 'step_wizard':
      return <StepWizard data={content} onAction={onAction} />;
    case 'map':
      return <MapFallback data={content as unknown as { center?: { lat?: number; lng?: number }; markers?: Array<{ lat?: number; lng?: number; label?: string }>; zoom?: number }} />;
    default:
      return null;
  }
}
