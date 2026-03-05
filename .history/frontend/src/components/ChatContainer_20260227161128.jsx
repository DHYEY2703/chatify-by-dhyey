import { useChatStore } from "../store/useChatStore";
import { useEffect, useRef, useState } from "react";

import ChatHeader from "./ChatHeader";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./skeletons/MessageSkeleton";

import { useAuthStore } from "../store/useAuthStore";
import { formatMessageTime } from "../lib/utils";

import EmojiPicker from "emoji-picker-react";

import { Heart } from "lucide-react";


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


  // This state is used to store liked messages
  const [likedMessages, setLikedMessages] = useState({});


  // This useEffect fetches messages when selected user changes
  useEffect(() => {

    getMessages(selectedUser._id);

    subscribeToMessages();

    return () => unsubscribeFromMessages();

  }, [
    selectedUser._id,
    getMessages,
    subscribeToMessages,
    unsubscribeFromMessages
  ]);


  // This useEffect scrolls to bottom when messages change
  useEffect(() => {

    if (messageEndRef.current && messages) {

      messageEndRef.current.scrollIntoView({

        behavior: "smooth"

      });

    }

  }, [messages]);


  // This function handles emoji selection
  const handleEmojiClick = (emojiData) => {

    const input = document.querySelector("input");

    if (input) {

      input.value += emojiData.emoji;

      input.focus();

    }

  };


  // This shows skeleton while messages are loading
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


      {/* This displays chat header */}
      <ChatHeader />


      {/* This displays messages */}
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


            {/* This displays profile image */}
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



            {/* This displays message time */}
            <div className="chat-header mb-1">

              <time className="text-xs opacity-50 ml-1">

                {formatMessageTime(message.createdAt)}

              </time>

            </div>



            {/* This displays message bubble */}
            <div className="chat-bubble flex flex-col">


              {/* This displays image and allows download */}
              {message.image && (

                <a href={message.image} download>

                  <img

                    src={message.image}

                    alt="Attachment"

                    className="sm:max-w-[200px] rounded-md mb-2 cursor-pointer"

                  />

                </a>

              )}



              {/* This displays text and allows like on double click */}
              {message.text && (

                <div

                  onDoubleClick={() =>

                    setLikedMessages(prev => ({

                      ...prev,

                      [message._id]: !prev[message._id]

                    }))

                  }

                  className="cursor-pointer"

                >

                  {message.text}


                  {/* This displays like icon */}
                  {likedMessages[message._id] && (

                    <Heart

                      size={14}

                      color="red"

                      className="mt-1"

                    />

                  )}

                </div>

              )}


            </div>

          </div>

        ))}


      </div>



      {/* This displays emoji picker */}
      <div className="relative">

        {showEmojiPicker && (

          <div className="absolute bottom-12 left-2 z-50">

            <EmojiPicker

              onEmojiClick={handleEmojiClick}

            />

          </div>

        )}

      </div>



      {/* This displays message input */}
      <MessageInput />


    </div>

  );

};


export default ChatContainer;