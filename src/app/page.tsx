"use client";

import Image from "next/image";
import { EllipsisVertical, MessageSquarePlus, SearchIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { ChatListItem } from "@/components/ChatListItem";
import { ChatIntro } from "@/components/ChatIntro";
import { ChatWindow } from "@/components/ChatWindow";
import { NewChat } from "@/components/NewChat";
import Api from "@/Api";
import { User } from "@/types/User";
import { Chat, ChatSummary } from "@/types/Chat";

const defaultAvatar = "/defaultAvatar1.png";

const Page = () => {
  const [user, setUser] = useState<User | null>(null);
  const [chatList, setChatList] = useState<ChatSummary[]>([]);
  const [activeChat, setActiveChat] = useState<Chat | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [showNewChat, setShowNewChat] = useState(false);
  const [name, setName] = useState("");

  // Login com Google
  const handleGoogleLogin = async () => {
    const u = await Api.googleLogin();
    if (u) {
      setUser({
        id: u.uid,
        name: u.displayName || "",
        avatar: u.photoURL || defaultAvatar,
      });
    } else {
      alert("Erro ao logar com Google!");
    }
  };

  // Salvar nome do usuário
  const handleSaveName = async () => {
    if (!user || name.trim() === "") return;
    await Api.saveUser(user.id, name, user.avatar || defaultAvatar);
    setUser({ ...user, name });
  };

  // Carregar lista de chats
  useEffect(() => {
    if (!user) return;
    const unsub = Api.onChatList(user.id, setChatList);
    return () => unsub();
  }, [user]);

  const handleNewChat = () => setShowNewChat(true);

  // Abrir chat selecionado
  const handleOpenChat = (chatSummary: ChatSummary, index: number) => {
    setActiveIndex(index);
    setActiveChat({
      id: chatSummary.chatId,
      messages: [],
      users: [chatSummary.with],
    });
  };

  // Se não estiver logado
  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <button
          onClick={handleGoogleLogin}
          className="px-4 py-2 bg-red-600 text-white rounded"
        >
          Logar com Google
        </button>
      </div>
    );
  }

  // Se não tiver nome
  if (user.name === "") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <input
          type="text"
          placeholder="Digite seu nome"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border px-2 py-1 rounded"
        />
        <button
          onClick={handleSaveName}
          className="px-4 py-2 bg-green-600 text-white rounded"
        >
          Salvar Nome
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#EDEDED]">
      {/* Sidebar */}
      <div className="flex flex-col border-r border-[#DDD] w-[35%] max-w-[415px]">
        <NewChat
          chatlist={chatList}
          user={user}
          show={showNewChat}
          setShow={setShowNewChat}
        />

        <header className="flex justify-between items-center h-15 px-4">
          <Image
            src={user.avatar}
            alt={user.name}
            width={40}
            height={40}
            className="rounded-full cursor-pointer"
          />
          <div className="flex">
            <div
              onClick={handleNewChat}
              className="flex justify-center items-center w-10 h-10 cursor-pointer"
            >
              <MessageSquarePlus className="text-[#919191]" />
            </div>
            <div className="flex justify-center items-center w-10 h-10 cursor-pointer">
              <EllipsisVertical className="text-[#919191]" />
            </div>
          </div>
        </header>

        <div className="border-b-[1px] border-[#EEE] py-1 px-3.5">
          <div className="flex bg-[#FFF] h-10 rounded-full items-center px-2.5">
            <SearchIcon className="text-[#919191]" />
            <input
              type="search"
              placeholder="Procurar ou começar uma nova conversa"
              className="flex-1 bg-transparent border-0 outline-0 ml-2.5"
            />
          </div>
        </div>

        <div className="flex-1 bg-[#FFF] overflow-y-auto">
          {chatList.map((item, key) => (
            <ChatListItem
              key={item.chatId} // ✅ chave única
              data={item}
              active={activeIndex === key}
              onClick={() => handleOpenChat(item, key)}
            />
          ))}
        </div>
      </div>

      {/* Chat Window */}
      <div className="flex-1">
        {activeChat ? (
          <ChatWindow user={user} data={activeChat} />
        ) : (
          <ChatIntro />
        )}
      </div>
    </div>
  );
};

export default Page;
