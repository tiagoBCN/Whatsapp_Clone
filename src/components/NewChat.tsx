"use client";

import { useState, useEffect } from "react";
import { User } from "@/types/User";
import { ChatSummary } from "@/types/Chat";
import Api from "@/Api";

type Props = {
  user: User;
  chatlist: ChatSummary[];
  show: boolean;
  setShow: (value: boolean) => void;
};

export const NewChat = ({ user, chatlist, show, setShow }: Props) => {
  const [contacts, setContacts] = useState<User[]>([]);

  useEffect(() => {
    if (!user) return;

    const fetchContacts = async () => {
      const list = await Api.getContactList(user.id);
      setContacts(list);
    };

    fetchContacts();
  }, [user]);

  const handleChatClick = async (contact: User) => {
    // Verifica se o chat já existe
    const chatExists = chatlist.find((c) => c.with === contact.id);
    if (chatExists) {
      setShow(false);
      return;
    }

    // Cria um novo chat
    await Api.createNewChat(user, contact);
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="absolute w-full h-full bg-white z-50 p-4 shadow-lg">
      <button
        onClick={() => setShow(false)}
        className="mb-4 px-3 py-1 bg-gray-200 rounded"
      >
        Fechar
      </button>

      <div className="flex flex-col gap-3">
        {contacts.map((c) => (
          <div
            key={c.id} // ✅ cada child tem key única
            onClick={() => handleChatClick(c)}
            className="flex items-center gap-3 cursor-pointer hover:bg-gray-100 p-2 rounded"
          >
            <img
              src={typeof c.avatar === "string" ? c.avatar : "/defaultAvatar.png"}
              alt={c.name}
              className="w-10 h-10 rounded-full"
            />
            <span>{c.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
