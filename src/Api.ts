import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  updateProfile,
  User as FirebaseUser,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  arrayUnion,
  serverTimestamp,
  getDoc,
  onSnapshot,
  getDocs,
} from "firebase/firestore";
import firebaseConfig from "./firebaseConfig";
import { User } from "./types/User";
import { Data } from "./types/Data";
import { ChatSummary, Chat } from "./types/Chat";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export default {
  googleLogin: async (): Promise<FirebaseUser | null> => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      return result.user;
    } catch {
      return null;
    }
  },

  saveUser: async (id: string, name: string, avatar: string) => {
    const user = auth.currentUser;
    if (user)
      await updateProfile(user, { displayName: name, photoURL: avatar });
    const userRef = doc(db, "users", id);
    await setDoc(
      userRef,
      { id, name, avatar, createdAt: serverTimestamp() },
      { merge: true }
    );
  },

  getContactList: async (id: string): Promise<User[]> => {
    const list: User[] = [];
    const usersSnapshot = await collection(db, "users");
    const querySnapshot = await getDocs(usersSnapshot);
    querySnapshot.forEach((docSnap) => {
      if (docSnap.id !== id) {
        const data = docSnap.data();
        list.push({
          id: docSnap.id,
          name: data.name,
          avatar: data.avatar || "/defaultAvatar.png",
        });
      }
    });
    return list;
  },

  createNewChat: async (user1: User, user2: User): Promise<string | null> => {
    try {
      // 1️⃣ Cria o chat na coleção 'chats'
      const chatRef = await addDoc(collection(db, "chats"), {
        messages: [],
        users: [user1.id, user2.id],
        createdAt: serverTimestamp(),
      });
      const chatId = chatRef.id;

      // 2️⃣ Cria ou atualiza os usuários garantindo que existam no Firestore
      const user1Ref = doc(db, "users", user1.id);
      const user2Ref = doc(db, "users", user2.id);

      const chatSummary1: ChatSummary = {
        chatId,
        title: user2.name,
        image:
          typeof user2.avatar === "string"
            ? user2.avatar
            : "/defaultAvatar.png",
        with: user2.id,
        lastMessage: "",
        lastMessageDate: 0,
      };

      const chatSummary2: ChatSummary = {
        chatId,
        title: user1.name,
        image:
          typeof user1.avatar === "string"
            ? user1.avatar
            : "/defaultAvatar.png",
        with: user1.id,
        lastMessage: "",
        lastMessageDate: 0,
      };

      // Usa setDoc com merge:true para criar o usuário se não existir
      await setDoc(
        user1Ref,
        {
          id: user1.id,
          name: user1.name,
          avatar:
            typeof user1.avatar === "string"
              ? user1.avatar
              : "/defaultAvatar.png",
          chats: arrayUnion(chatSummary1),
        },
        { merge: true }
      );

      await setDoc(
        user2Ref,
        {
          id: user2.id,
          name: user2.name,
          avatar:
            typeof user2.avatar === "string"
              ? user2.avatar
              : "/defaultAvatar.png",
          chats: arrayUnion(chatSummary2),
        },
        { merge: true }
      );

      return chatId;
    } catch (error) {
      console.error("Erro ao criar chat:", error);
      return null;
    }
  },

  onChatList: (userId: string, setChatList: (chats: ChatSummary[]) => void) => {
    const userRef = doc(db, "users", userId);
    return onSnapshot(userRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setChatList(data.chats || []);
      }
    });
  },

  onChatContent: (
    chatId: string,
    setList: (messages: Data[]) => void,
    setUsers: (users: string[]) => void
  ) => {
    const chatRef = doc(db, "chats", chatId);
    return onSnapshot(chatRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as Chat;
        setList(data.messages || []);
        setUsers(data.users || []);
      } else {
        setList([]);
        setUsers([]);
      }
    });
  },

  sendMessage: async (
    chatData: Chat,
    userId: string,
    body: string,
    users: string[]
  ) => {
    if (!chatData.id || !body) return;

    try {
      const newMessage: Data = { author: userId, body, date: Date.now() };
      const chatRef = doc(db, "chats", chatData.id);
      await updateDoc(chatRef, { messages: arrayUnion(newMessage) });

      const now = Date.now();
      for (let uid of users) {
        const userRef = doc(db, "users", uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const uData = userSnap.data();
          if (uData.chats) {
            const updatedChats = uData.chats.map((c: ChatSummary) =>
              c.chatId === chatData.id
                ? { ...c, lastMessage: body, lastMessageDate: now }
                : c
            );
            await updateDoc(userRef, { chats: updatedChats });
          }
        }
      }
    } catch (error) {
      console.error("Erro ao enviar mensagem:", error);
    }
  },
};
