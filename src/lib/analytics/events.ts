/**
 * PostHog event names, centralized so the quiz funnel is defined in one place
 * and dashboards don't break on a typo at a call site.
 */
export const AnalyticsEvent = {
  QuizStarted: "quiz_started",
  QuizQuestionAnswered: "quiz_question_answered",
  QuizCompleted: "quiz_completed",
  QuizResultViewed: "quiz_result_viewed",
  QuizEmailCaptured: "quiz_email_captured",
  QuizResultShared: "quiz_result_shared",
  QuizOutboundLinkClicked: "quiz_outbound_link_clicked",
  ToolSaved: "tool_saved",
  ToolShared: "tool_shared",
  BagAdded: "bag_added",
  CheckoutStarted: "checkout_started",
} as const;

export type AnalyticsEventName =
  (typeof AnalyticsEvent)[keyof typeof AnalyticsEvent];

export interface EventProperties {
  quiz_slug?: string;
  quiz_version?: number;
  question_id?: string;
  option_id?: string;
  question_index?: number;
  question_count?: number;
  outcome_key?: string;
  archetype?: string;
  result_token?: string;
  link_kind?: string;
  link_url?: string;
  tool?: string;
  product_handle?: string;
  value_cents?: number;
}
