import { X, Trash } from "lucide-react";
import axios from "axios";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";

const ChatHeader = () => {
  // This hook is used to get selected user and profile state
  const { selectedUser, setSelectedUser, setProfileOpen , clearChat } = useChatStore();

  const { onlineUsers } = useAuthStore();

  // This function clears chat
  const clearChat = async () => {
    try {
      const token = localStorage.getItem("chat-token");

      await axios.delete(
        `http://localhost:5001/api/messages/clear/${selectedUser._id}`,

        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setSelectedUser(null);
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <div className="p-2.5 border-b border-base-300">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* This displays user profile image */}
          <div
            className="avatar cursor-pointer group"
            onClick={() => setProfileOpen(true)}
          >
            <div className="size-10 rounded-full overflow-hidden">
              <img
                src={selectedUser.profilePic || "/avatar.png"}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-125"
              />
            </div>
          </div>

          {/* This displays user info */}
          <div className="cursor-pointer" onClick={() => setProfileOpen(true)}>
            <h3 className="font-medium">{selectedUser.fullName}</h3>

            <p className="text-sm">
              {onlineUsers.includes(selectedUser._id) ? "Online" : "Offline"}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          {/* This button clears chat */}
          <button onClick={clearChat}>
            <Trash size={18} />
          </button>

          {/* This button closes chat */}
          <button onClick={() => setSelectedUser(null)}>
            <X />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatHeader;
