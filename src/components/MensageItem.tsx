"use client";

import { useEffect, useState } from "react";
import { User } from "@/types/User";
import { Data } from "@/types/Data";

type Props = {
  data: Data;
  user: User;
};

export const MensageItem = ({ data, user }: Props) => {
  const [time, setTime] = useState("");

  useEffect(() => {
    if (data.date) {
      const d = new Date(data.date);
      const hours = d.getHours().toString().padStart(2, "0");
      const minutes = d.getMinutes().toString().padStart(2, "0");
      setTime(`${hours}:${minutes}`);
    }
  }, [data.date]);

  const isAuthor = user.id === data.author;

  return (
    <div className={`flex mb-2.5 ${isAuthor ? "justify-end" : "justify-start"}`}>
      <div
        className={`flex flex-col rounded-2xl p-[3px] ${
          isAuthor ? "bg-[#DCF8C6]" : "bg-[#FFF]"
        }`}
      >
        <div className="max-w-[85%] text-[14px] my-[5px] mr-[40px] ml-[5px]">
          {data.body}
        </div>
        <div className="text-[11px] h-[15px] text-[#999] mr-[5px] mt-[-15px] text-end">
          {time}
        </div>
      </div>
    </div>
  );
};
