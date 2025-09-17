import { User } from "./User";
import { Data } from "./Data";
import { StaticImageData } from "next/image";

export type ChatSummary = {
  chatId: string;
  title: string;
  image: string | StaticImageData;
  with: string;
  lastMessage?: string;
  lastMessageDate?: number;
};

export type Chat = {
  id: string;
  messages: Data[];
  users?: string[];
};
