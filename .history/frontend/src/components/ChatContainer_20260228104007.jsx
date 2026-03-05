import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { useEffect, useRef } from "react";

import ChatHeader from "./ChatHeader";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./skeletons/MessageSkeleton";

import { formatMessageTime } from "../lib/utils";
import { Heart } from "lucide-react";

import { axiosInstance } from "../lib/axios";

const ChatContainer = () => {

  const {

    messages,
    getMessages,
    subscribeToMessages,
    unsubscribeFromMessages,
    selectedUser,
    isMessagesLoading,

  } = useChatStore();


  const { authUser, socket } = useAuthStore();


  const messageEndRef = useRef(null);



  const likeMessage = async (id) => {

    await axiosInstance.put(`/messages/like/${id}`);

  };



  useEffect(() => {

    if (!selectedUser?._id) return;

    getMessages(selectedUser._id);

  }, [selectedUser?._id]);



  useEffect(() => {

    if (!socket) return;

    subscribeToMessages();

    return () => unsubscribeFromMessages();

  }, [socket]);



  useEffect(() => {

    messageEndRef.current?.scrollIntoView({

      behavior: "smooth",

    });

  }, [messages]);



  if (isMessagesLoading) {

    return (

      <div className="flex-1 flex flex-col">

        <ChatHeader />

        <MessageSkeleton />

        <MessageInput />

      </div>

    );

  }



  return (

    <div className="flex-1 flex flex-col">

      <ChatHeader />


      <div className="flex-1 overflow-y-auto p-4 space-y-4">

        {messages.map((message) => (

          <div

            key={message._id}

            ref={messageEndRef}

            className={`chat ${
              message.senderId === authUser._id
                ? "chat-end"
                : "chat-start"
            }`}

          >

            <div className="chat-bubble">


              {message.text && (

                <div

                  onDoubleClick={() => likeMessage(message._id)}

                >

                  {message.text}


                  {message.likedBy?.includes(authUser._id) && (

                    <Heart size={14} color="red"/>

                  )}

                </div>

              )}


              <time>

                {formatMessageTime(message.createdAt)}

              </time>


            </div>

          </div>

        ))}

      </div>


      <MessageInput />

    </div>

  );

};

export default ChatContainer;