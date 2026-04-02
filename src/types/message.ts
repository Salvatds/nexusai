export interface Message {
  id: string;
  conversationId: string;
  role: 'user' | 'agent' | 'system';
  content: string;
  richContent?: RichContent[];
  media?: MediaAttachment[];
  voiceNote?: VoiceNote;
  timestamp: Date;
  status: MessageStatus;
  metadata?: MessageMetadata;
}

export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'error';

export type RichContent =
  | ActionButtonGroup
  | QuickReplySet
  | MultiSelectPrompt
  | CardCarouselData
  | InfoCardData
  | ProgressTrackerData
  | DataTableData
  | FormWidgetData
  | CodeBlockData
  | FilePreviewData
  | PollData
  | ConfirmDialogData
  | StepWizardData
  | MapData;

export interface ActionButtonGroup {
  type: 'action_buttons';
  buttons: ActionButton[];
  layout: 'horizontal' | 'vertical' | 'grid';
}

export interface ActionButton {
  id: string;
  label: string;
  icon?: string;
  variant: 'primary' | 'secondary' | 'danger' | 'ghost';
  action: string;
  disabled?: boolean;
  loading?: boolean;
}

export interface QuickReplySet {
  type: 'quick_replies';
  prompt?: string;
  options: QuickReply[];
  allowMultiple: boolean;
}

export interface QuickReply {
  id: string;
  label: string;
  emoji?: string;
  value: string;
}

export interface MultiSelectPrompt {
  type: 'multi_select';
  title: string;
  description?: string;
  options: SelectOption[];
  minSelect?: number;
  maxSelect?: number;
  submitLabel: string;
}

export interface SelectOption {
  id: string;
  label: string;
  description?: string;
  icon?: string;
  selected?: boolean;
}

export interface CardCarouselData {
  type: 'card_carousel';
  cards: CardData[];
}

export interface CardData {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  imageUrl?: string;
  badges?: string[];
  actions?: ActionButton[];
}

export interface InfoCardData {
  type: 'info_card';
  title: string;
  description: string;
  imageUrl?: string;
  stats?: { label: string; value: string }[];
  actions?: ActionButton[];
  variant: 'default' | 'success' | 'warning' | 'error' | 'info';
}

export interface ProgressTrackerData {
  type: 'progress_tracker';
  title: string;
  steps: ProgressStep[];
  currentStep: number;
}

export interface ProgressStep {
  label: string;
  description?: string;
  status: 'pending' | 'active' | 'completed' | 'error';
}

export interface DataTableData {
  type: 'data_table';
  title?: string;
  columns: { key: string; label: string; align?: 'left' | 'center' | 'right' }[];
  rows: Record<string, string | number>[];
  sortable?: boolean;
}

export interface FormWidgetData {
  type: 'form_widget';
  title: string;
  fields: FormField[];
  submitLabel: string;
  cancelLabel?: string;
}

export interface FormField {
  id: string;
  type: 'text' | 'number' | 'email' | 'textarea' | 'select' | 'toggle' | 'date' | 'time';
  label: string;
  placeholder?: string;
  required?: boolean;
  options?: { label: string; value: string }[];
  defaultValue?: string | number | boolean;
}

export interface CodeBlockData {
  type: 'code_block';
  language: string;
  code: string;
  filename?: string;
  highlightLines?: number[];
  runnable?: boolean;
}

export interface FilePreviewData {
  type: 'file_preview';
  filename: string;
  url: string;
  mimeType: string;
  size: number;
}

export interface PollData {
  type: 'poll';
  question: string;
  options: { id: string; label: string; votes?: number }[];
  multiVote: boolean;
  showResults: boolean;
}

export interface ConfirmDialogData {
  type: 'confirm_dialog';
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  variant: 'default' | 'danger';
  action: string;
}

export interface StepWizardData {
  type: 'step_wizard';
  title: string;
  steps: WizardStep[];
  currentStep: number;
}

export interface WizardStep {
  title: string;
  content: string;
  fields?: FormField[];
  actions?: ActionButton[];
}

export interface MapData {
  type: 'map';
  center: { lat: number; lng: number };
  markers: { lat: number; lng: number; label: string }[];
  zoom: number;
}

export interface MediaAttachment {
  id: string;
  type: 'image' | 'video' | 'audio' | 'document';
  url: string;
  thumbnailUrl?: string;
  filename: string;
  size: number;
  mimeType: string;
  width?: number;
  height?: number;
  duration?: number;
}

export interface VoiceNote {
  url: string;
  duration: number;
  transcript?: string;
  waveformData?: number[];
}

export interface MessageMetadata {
  model?: string;
  tokensUsed?: number;
  latencyMs?: number;
  toolCalls?: ToolCall[];
}

export interface ToolCall {
  name: string;
  status: 'running' | 'completed' | 'error';
  duration?: number;
}
