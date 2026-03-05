import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";

export const useChatStore = create((set, get) => ({
  // This stores all messages between users
  messages: [],

  // This stores all users for sidebar
  users: [],

  // This stores currently selected user
  selectedUser: null,

  // This controls users loading state
  isUsersLoading: false,

  // This controls messages loading state
  isMessagesLoading: false,

  // This controls profile modal
  isProfileOpen: false,

  // This sets selected user
  setSelectedUser: (user) => set({ selectedUser: user }),

  // This opens and closes profile modal
  setProfileOpen: (value) => set({ isProfileOpen: value }),

  // This function gets all users for sidebar
  getUsers: async () => {
    set({ isUsersLoading: true });

    try {
      const res = await axiosInstance.get("/messages/users");

      set({ users: res.data });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch users");
    } finally {
      set({ isUsersLoading: false });
    }
  },

  // This function gets messages between two users
  getMessages: async (userId) => {
    set({ isMessagesLoading: true });

    try {
      const res = await axiosInstance.get(`/messages/${userId}`);

      set({ messages: res.data });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch messages");
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  // This function sends message
  sendMessage: async (messageData) => {
    const { selectedUser, messages } = get();

    try {
      const res = await axiosInstance.post(
        `/messages/send/${selectedUser._id}`,

        messageData,
      );

      set({
        messages: [...messages, res.data],
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send message");
    }
  },

  // This function clears chat between two users
  clearChat: async () => {
    try {
      const { selectedUser } = get();

      await axiosInstance.delete(`/messages/clear/${selectedUser._id}`);

      set({
        messages: [],
      });

      toast.success("Chat cleared");
    } catch (error) {
      console.log(error);

      toast.error("Failed to clear chat");
    }
  },

  // This subscribes to real-time messages
  subscribeToMessages: () => {
    //   const { selectedUser } = get();

    //   if (!selectedUser) return;

    //   const socket = useAuthStore.getState().socket;

    //   socket.on(
    //     "newMessage",

    //     (newMessage) => {
    //       const isMessageSentFromSelectedUser =
    //         newMessage.senderId === selectedUser._id;

    //       if (!isMessageSentFromSelectedUser) return;

    //       set({
    //         messages: [...get().messages, newMessage],
    //     });
    //   },
    // );
    // This subscribes to socket events
    subscribeToMessages: () => {

      const socket = useAuthStore.getState().socket;

      if (!socket) return;


      // Listen for new messages
      socket.on("newMessage", (newMessage) => {

        set({

          messages: [...get().messages, newMessage],

        });

      });


      // Listen for like updates
      socket.on("messageLiked", (updatedMessage) => {

        set({

          messages: get().messages.map((msg) =>

            msg._id === updatedMessage._id

              ? updatedMessage

              : msg

          ),

        });

      });

    };
  },

  // This unsubscribes from socket messages
// This removes socket listeners
unsubscribeFromMessages: () => {

  const socket = useAuthStore.getState().socket;

  if (!socket) return;

  socket.off("newMessage");

  socket.off("messageLiked");

},
}));
