import { create } from "zustand";
import { axiosInstance } from "../lib/axios.js";
import toast from "react-hot-toast";
import { io } from "socket.io-client";

const BASE_URL =
  import.meta.env.MODE === "development"
    ? "http://localhost:5001"
    : "/";

export const useAuthStore = create((set, get) => ({

  authUser: null,

  isSigningUp: false,

  isLoggingIn: false,

  isUpdatingProfile: false,

  isCheckingAuth: true,

  onlineUsers: [],

  socket: null,


  // CHECK AUTH
  checkAuth: async () => {

    try {

      const res = await axiosInstance.get("/auth/check");

      set({

        authUser: res.data,

      });

      // connect socket after auth
      get().connectSocket();

    } catch (error) {

      set({

        authUser: null,

      });

    } finally {

      set({

        isCheckingAuth: false,

      });

    }

  },


  // SIGNUP
  signup: async (data) => {

    try {

      const res = await axiosInstance.post("/auth/signup", data);

      set({

        authUser: res.data,

      });

      toast.success("Account created successfully");

      get().connectSocket();

    } catch (error) {

      toast.error(error.response.data.message);

    }

  },


  // LOGIN
  login: async (data) => {

    try {

      const res = await axiosInstance.post("/auth/login", data);

      set({

        authUser: res.data,

      });

      toast.success("Logged in successfully");

      get().connectSocket();

    } catch (error) {

      toast.error(error.response.data.message);

    }

  },


  // LOGOUT
  logout: async () => {

    try {

      await axiosInstance.post("/auth/logout");

      get().disconnectSocket();

      set({

        authUser: null,

      });

      toast.success("Logged out successfully");

    } catch (error) {

      toast.error(error.response.data.message);

    }

  },


  // UPDATE PROFILE
  updateProfile: async (data) => {

    try {

      const res = await axiosInstance.put("/auth/update-profile", data);

      set({

        authUser: res.data,

      });

      toast.success("Profile updated successfully");

    } catch (error) {

      toast.error(error.response.data.message);

    }

  },


  // CONNECT SOCKET (FINAL FIX)
  connectSocket: () => {

    const { authUser, socket } = get();

    // don't connect if no user
    if (!authUser) return;

    // don't create multiple sockets
    if (socket) return;


    const newSocket = io(BASE_URL, {

      query: {

        userId: authUser._id,

      },

      withCredentials: true,

      autoConnect: true,

      reconnection: true,

    });


    // when socket connects
    newSocket.on("connect", () => {

      console.log("Socket connected:", newSocket.id);

    });


    // listen online users
    newSocket.on("getOnlineUsers", (userIds) => {

      set({

        onlineUsers: userIds,

      });

    });


    // when socket disconnects
    newSocket.on("disconnect", () => {

      console.log("Socket disconnected");

    });


    set({

      socket: newSocket,

    });

  },


  // DISCONNECT SOCKET
  disconnectSocket: () => {

    const socket = get().socket;

    if (!socket) return;

    socket.disconnect();

    set({

      socket: null,

    });

  },

}));