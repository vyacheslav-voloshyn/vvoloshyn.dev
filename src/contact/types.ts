export const TOPIC_IDS = ['websites', 'booking', 'dashboards', 'sheet', 'other'] as const;
export type TopicId = (typeof TOPIC_IDS)[number];
export type ContactField = 'name' | 'email' | 'message' | 'link';
export type ContactErrorCode =
  | 'name_required'
  | 'name_long'
  | 'email_required'
  | 'email_invalid'
  | 'message_short'
  | 'message_long'
  | 'link_invalid';
