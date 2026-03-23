export const CONCERN_OPTIONS = [
  { id: 'work', label: '仕事・職場', emoji: '💼' },
  { id: 'relationships', label: '人間関係', emoji: '🤝' },
  { id: 'career', label: 'キャリア・将来', emoji: '🎯' },
  { id: 'study', label: '学校・勉強', emoji: '📚' },
  { id: 'family', label: '家族・育児', emoji: '🏡' },
  { id: 'loneliness', label: '孤独・孤立感', emoji: '🌙' },
  { id: 'selfesteem', label: '自己肯定感', emoji: '💙' },
  { id: 'anxiety', label: '不安・焦り', emoji: '😰' },
  { id: 'sleep', label: '睡眠・生活リズム', emoji: '😴' },
  { id: 'sns', label: 'SNS疲れ', emoji: '📱' },
  { id: 'money', label: 'お金・経済的不安', emoji: '💴' },
  { id: 'other', label: 'その他', emoji: '💭' },
] as const;

export type ConcernId = (typeof CONCERN_OPTIONS)[number]['id'];
