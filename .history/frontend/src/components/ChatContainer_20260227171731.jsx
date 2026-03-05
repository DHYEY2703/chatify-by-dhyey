import { useChatStore } from "../store/useChatStore";
import { useEffect, useRef, useState } from "react";

import ChatHeader from "./ChatHeader";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./skeletons/MessageSkeleton";

import { useAuthStore } from "../store/useAuthStore";
import { formatMessageTime } from "../lib/utils";

import EmojiPicker from "emoji-picker-react";

import { Heart } from "lucide-react";

import { axiosInstance } from "../lib/axios";

const ChatContainer = () => {

  // This hook is used to get messages and selected user
  const {
    messages,
    getMessages,
    isMessagesLoading,
    selectedUser,
    subscribeToMessages,
    unsubscribeFromMessages,
  } = useChatStore();


  // This hook is used to get authenticated user
  const { authUser } = useAuthStore();


  // This ref is used for auto scroll
  const messageEndRef = useRef(null);


  // This state is used to show emoji picker
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);



  // This function likes message
  const likeMessage = async (messageId) => {

    try {

      await axiosInstance.put(`/messages/like/${messageId}`);

    } catch (error) {

      console.log(error);

    }

  };



  // This useEffect fetches messages
  useEffect(() => {

    getMessages(selectedUser._id);

    subscribeToMessages();

    return () => unsubscribeFromMessages();

  }, [selectedUser._id]);



  // This useEffect scrolls to bottom
  useEffect(() => {

    if (messageEndRef.current && messages) {

      messageEndRef.current.scrollIntoView({

        behavior: "smooth"

      });

    }

  }, [messages]);



  // This function handles emoji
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

            className={`chat ${
              message.senderId === authUser._id
                ? "chat-end"
                : "chat-start"
            }`}

            ref={messageEndRef}

          >


            <div className="chat-image avatar">

              <div className="size-10 rounded-full border">

                <img

                  src={
                    message.senderId === authUser._id
                      ? authUser.profilePic || "/avatar.png"
                      : selectedUser.profilePic || "/avatar.png"
                  }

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

                <a href={message.image} download>

                  <img

                    src={message.image}

                    className="sm:max-w-[200px] rounded-md mb-2"

                  />

                </a>

              )}



              {message.text && (

                <div

                  onDoubleClick={() => likeMessage(message._id)}

                  className="cursor-pointer"

                >

                  {message.text}



                  {/* This shows heart if liked */}

                  {message.likedBy?.includes(authUser._id) && (

                    <Heart

                      size={14}

                      color="red"

                    />

                  )}



                </div>

              )}


            </div>

          </div>

        ))}

      </div>



      <div className="relative">

        {showEmojiPicker && (

          <EmojiPicker

            onEmojiClick={handleEmojiClick}

          />

        )}

      </div>



      <MessageInput />

    </div>

  );

};


export default ChatContainer;