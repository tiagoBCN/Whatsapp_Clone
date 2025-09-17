
import Image from "next/image"
import whatsBg from "@/assets/images/WhatsappBg.png"

export const ChatIntro = () => {
    return (
        <div className="flex flex-col justify-center items-center bg-[#F8F9FA] h-full">
            <Image 
            src={whatsBg}
            alt=""
            width={400}
            height={400}
            />
            <h1 className="text-4xl my-2.5">Mantenha seu celular conectado</h1>
            <h2 className="text-2xl">O WhatsApp conecta ao seu celular para sicronizar suas mensagens</h2>
        </div>
    )
}