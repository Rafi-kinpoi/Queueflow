export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
};

export type EmailProvider = {
  send(message: EmailMessage): Promise<{ ok: boolean; providerMessageId?: string }>;
};

class ConsoleEmailProvider implements EmailProvider {
  async send(message: EmailMessage) {
    console.info("[QueueFlow email placeholder]", {
      to: message.to,
      subject: message.subject,
    });

    return { ok: true, providerMessageId: "console-placeholder" };
  }
}

export function createEmailProvider(): EmailProvider {
  return new ConsoleEmailProvider();
}
