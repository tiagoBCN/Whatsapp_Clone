"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import EmojiPicker, { SkinTones } from "emoji-picker-react";
import { User } from "@/types/User";
import { Chat } from "@/types/Chat";
import { Data } from "@/types/Data";
import { MensageItem } from "./MensageItem";
import Api from "@/Api";
import whatsFundo from "@/assets/images/whatsfundo.png";
import { EllipsisVertical, Laugh, Mic, PlusIcon, SearchIcon, SendHorizontal } from "lucide-react";

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

type Props = {
  user: User;
  data: Chat;
};

export const ChatWindow = ({ user, data }: Props) => {
  const [list, setList] = useState<Data[]>([]);
  const [users, setUsers] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Escuta o chat no Firestore
  useEffect(() => {
    if (!data.id) return;
    const unsub = Api.onChatContent(data.id, setList, setUsers);
    return () => unsub();
  }, [data.id]);

  // Scroll automático
  useEffect(() => {
    const el = body.current;
    if (el) el.scrollTop = el.scrollHeight - el.offsetHeight;
  }, [list]);

  // Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = "pt-BR";
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.onresult = (e: any) => {
      const transcript = e.results[e.results.length - 1][0].transcript;
      setText(prev => prev + " " + transcript);
    };
    recognitionRef.current = recognition;
  }, []);

  // Enviar mensagem
  const handleSendClick = () => {
    if (!text.trim() || !data.id) return;
    Api.sendMessage(data, user.id, text, users); // apenas 'text' como body
    setText("");
    setEmojiOpen(false);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex justify-between items-center h-15 border-b border-[#CCC] px-3">
        <div className="flex items-center">
          <Image src={user.avatar} alt="" width={40} height={40} className="rounded-full mx-3.5" />
          <div className="text-[17px]">{user.name}</div>
        </div>
        <div className="flex items-center">
          <SearchIcon className="text-[#919191] mx-2" />
          <EllipsisVertical className="text-[#919191] mx-2" />
        </div>
      </div>

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto relative w-full h-full bg-[#E5DDD5] bg-cover bg-center"
        style={{ backgroundImage: `url(${whatsFundo.src})` }}
      >
        <div ref={body} className="py-[20px] px-[30px]">
          {list.map((msg, key) => (
            <MensageItem key={key} data={msg} user={user} />
          ))}
        </div>
      </div>

      {/* Emoji Picker */}
      {emojiOpen && (
        <div className="absolute bottom-[280px] h-60 transition-all duration-300 ease-in-out">
          <EmojiPicker
            searchDisabled
            defaultSkinTone={SkinTones.NEUTRAL}
            onEmojiClick={(e) => setText(prev => prev + e.emoji)}
          />
        </div>
      )}

      {/* Input */}
      <div className="flex items-center h-[62px] bg-[#f0f0f0] px-3">
        <div onClick={() => setEmojiOpen(prev => !prev)} className="flex justify-center items-center w-14 h-14 mx-2">
          <PlusIcon className="text-[#919191]" />
          <Laugh className={`ml-2 cursor-pointer ${emojiOpen ? "text-[#009688]" : "text-[#919191]"}`} />
        </div>
        <input
          type="text"
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyUp={e => e.key === "Enter" && handleSendClick()}
          placeholder="Digite uma mensagem"
          className="flex-1 h-10 rounded-4xl px-3.5 bg-white text-[15px] outline-none"
        />
        <div
          onClick={handleSendClick}
          className={`flex justify-center items-center w-10 h-10 p-1 rounded-full cursor-pointer ${text ? "bg-[#21a257] text-white" : "bg-transparent text-[#919191]"}`}
        >
          {text ? <SendHorizontal /> : <Mic />}
        </div>
      </div>
    </div>
  );
};
