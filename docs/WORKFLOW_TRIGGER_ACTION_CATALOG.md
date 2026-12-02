# Workflow Trigger & Action Catalog (WORKFLOW_TRIGGER_ACTION_CATALOG.md)

> **Document Version:** 1.0.0  
> **Source Directives:** `brain2.md` Section 15, Reference Screenshots 17–18  
> **Automation Engine:** Node-based Drag-and-Drop Workflow Runner  

---

## 1. Supported Triggers

| Trigger Identifier | App / Provider | Event Description | Output Payload Variables |
| :--- | :--- | :--- | :--- |
| `gmb.new_review` | Google Business Profile | Triggered when a new customer review is posted | `review_id`, `rating`, `author_name`, `comment`, `location_id`, `created_at` |
| `gmb.new_review_multi` | Google Business Profile | Triggered across any of the organization's verified locations | `review_id`, `rating`, `comment`, `location_name` |
| `meta.new_lead` | Meta Lead Ads | Triggered when a new enquiry form is submitted | `lead_id`, `ad_id`, `form_data` (name, phone, email, notes) |
| `meta.budget_threshold` | Meta Ads Manager | Triggered when spend reaches 80% or 100% of daily budget | `campaign_id`, `amount_spent`, `budget`, `cpl` |
| `social.new_comment` | Facebook / Instagram | Triggered when a patient leaves a comment on a post/reel | `comment_id`, `post_id`, `author_name`, `text`, `channel` |
| `crm.deal_stage_changed` | Internal CRM / Cratio | Triggered when a lead transitions to Qualified, Won, or Lost | `lead_id`, `previous_stage`, `new_stage`, `deal_value` |
| `webhook.incoming` | Custom Webhook | Triggered upon receiving an authenticated HTTP POST payload | `headers`, `body`, `query_params` |
| `schedule.cron` | Automation Engine | Runs periodically (e.g. Daily at 09:00 AM, Every Monday) | `timestamp`, `execution_id` |

---

## 2. Supported Conditions & Logic Nodes

| Node Type | Operator | Logic / Configuration |
| :--- | :--- | :--- |
| **If / Else Condition** | `gt`, `gte`, `lt`, `lte`, `eq`, `neq` | Evaluates numeric or string equality (e.g., `rating >= 4`) |
| **Sentiment Branch** | `POSITIVE`, `NEUTRAL`, `NEGATIVE` | Evaluates AI sentiment classification of customer text |
| **Contains Keyword** | `CONTAINS`, `DOES_NOT_CONTAIN` | Evaluates keyword matches (e.g. `comment contains 'OPD'`) |
| **Delay / Wait** | Minutes / Hours / Days | Pauses execution for a specified duration before advancing |

---

## 3. Supported Actions

| Action Identifier | Target Service | Operation Executed |
| :--- | :--- | :--- |
| `gmb.post_reply` | Google Business Profile | Publishes an official review response to the public GBP listing |
| `meta.reply_comment` | Facebook / Instagram | Posts a reply to a Facebook or Instagram comment thread |
| `whatsapp.send_template` | WhatsApp Cloud API | Sends an approved utility/marketing template message to patient phone |
| `email.send_notification` | Internal Mail / SMTP | Sends an escalation alert to department email (e.g. negative review alert) |
| `ai.generate_draft` | AI Marketing Studio | Prompts Claude / OpenAI to craft personalized context-aware copy |
| `crm.create_lead` | Cratio / LeadSquared | Pushes verified contact details into external CRM pipeline |
| `webhook.http_request` | External API | Dispatches an outgoing HTTP POST / PUT request with custom JSON |
| `tasks.create_task` | Internal Operations | Creates a priority task on the team Kanban board |
