import { useChatStore } from "../store/useChatStore";
import { useEffect, useRef, useState } from "react";

import ChatHeader from "./ChatHeader";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./skeletons/MessageSkeleton";
import { useAuthStore } from "../store/useAuthStore";
import { formatMessageTime } from "../lib/utils";

// ✅ EMOJI IMPORT
import EmojiPicker from "emoji-picker-react";

const ChatContainer = () => {

  const {
    messages,
    getMessages,
    isMessagesLoading,
    selectedUser,
    subscribeToMessages,
    unsubscribeFromMessages,
  } = useChatStore();

  const { authUser } = useAuthStore();

  const messageEndRef = useRef(null);


  // ✅ EMOJI STATE
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);


  useEffect(() => {

    getMessages(selectedUser._id);

    subscribeToMessages();

    return () => unsubscribeFromMessages();

  }, [selectedUser._id, getMessages, subscribeToMessages, unsubscribeFromMessages]);


  useEffect(() => {

    if (messageEndRef.current && messages) {

      messageEndRef.current.scrollIntoView({

        behavior: "smooth"

      });

    }

  }, [messages]);



  // ✅ EMOJI SELECT FUNCTION
  const handleEmojiClick = (emojiData) => {

    const input = document.querySelector("input");

    if (input) {

      input.value += emojiData.emoji;

      input.focus();

    }

  };



  if (isMessagesLoading) {

    return (

      <div className="flex-1 flex flex-col overflow-auto">

        <ChatHeader />

        <MessageSkeleton />

        <MessageInput />

      </div>

    );

  }



  return (

    <div className="flex-1 flex flex-col overflow-auto">

      <ChatHeader />


      <div className="flex-1 overflow-y-auto p-4 space-y-4">

        {messages.map((message) => (

          <div

            key={message._id}

            className={`chat ${message.senderId === authUser._id ? "chat-end" : "chat-start"}`}

            ref={messageEndRef}

          >

            <div className=" chat-image avatar">

              <div className="size-10 rounded-full border">

                <img

                  src={

                    message.senderId === authUser._id

                      ? authUser.profilePic || "/avatar.png"

                      : selectedUser.profilePic || "/avatar.png"

                  }

                  alt="profile pic"

                />

              </div>

            </div>



            <div className="chat-header mb-1">

              <time className="text-xs opacity-50 ml-1">

                {formatMessageTime(message.createdAt)}

              </time>

            </div>



            <div className="chat-bubble flex flex-col">

              {message.image && (

                <img

                  src={message.image}

                  alt="Attachment"

                  className="sm:max-w-[200px] rounded-md mb-2"

                />

              )}



              {message.text && <p>{message.text}</p>}

            </div>

          </div>

        ))}

      </div>



      {/* ✅ EMOJI BUTTON */}
      <div className="relative">

        <button

          onClick={() => setShowEmojiPicker(!showEmojiPicker)}

          className="ml-4 mb-2 text-xl"

        >

          😊

        </button>



        {/* ✅ EMOJI PICKER */}

        {

          showEmojiPicker && (

            <div className="absolute bottom-12 left-2 z-50">

              <EmojiPicker

                onEmojiClick={handleEmojiClick}

              />

            </div>

          )

        }

      </div>



      <MessageInput />

    </div>

  );

};


export default ChatContainer;
