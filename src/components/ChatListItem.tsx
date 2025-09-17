import Image, { StaticImageData } from "next/image";
import { ChatSummary } from "@/types/Chat";
import { useEffect, useState } from "react";

const defaultAvatar = "/defaultAvatar1.png";

type Props = {
  data: ChatSummary;
  active: boolean;
  onClick: () => void;
};

export const ChatListItem = ({ data, active, onClick }: Props) => {
  const [time, setTime] = useState("");

  useEffect(() => {
    if (data.lastMessageDate) {
      const d = new Date(data.lastMessageDate);
      const hours = d.getHours().toString().padStart(2, "0");
      const minutes = d.getMinutes().toString().padStart(2, "0");
      setTime(`${hours}:${minutes}`);
    }
  }, [data.lastMessageDate]);

  // Função para lidar com string ou StaticImageData
  const getImageSrc = (img: string | StaticImageData | undefined) => {
    if (!img) return defaultAvatar;
    return typeof img === "string" ? img : img.src;
  };

  return (
    <div
      onClick={onClick}
      className={`flex items-center h-18 cursor-pointer border-b border-[#EEE] hover:bg-[#F5F5F5]
        ${active ? "bg-[#EBEBEB]" : ""}`}
    >
      <Image
        src={getImageSrc(data.image)}
        alt={data.title}
        width={50}
        height={50}
        className="ml-3.5 rounded-full"
      />
      <div className="flex flex-1 flex-col justify-center h-full min-w-0 pr-3.5 ml-3.5">
        <div className="flex justify-between items-center w-full">
          <div className="text-[17px]">{data.title}</div>
          <div className="text-[12px] text-[#999]">{time}</div>
        </div>
        <div className="flex w-full text-[14px] text-[#999] overflow-hidden overflow-ellipsis whitespace-nowrap">
          {data.lastMessage || ""}
        </div>
      </div>
    </div>
  );
};
