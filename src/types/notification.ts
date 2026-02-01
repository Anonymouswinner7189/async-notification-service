export interface NotificationPayload {
  id: string;
  type: "email";
  to: string;
  subject: string;
  body: string;
}
