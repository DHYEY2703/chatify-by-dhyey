import { useEffect, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import SidebarSkeleton from "./skeletons/SidebarSkeleton";
import { Users, Search } from "lucide-react";

const Sidebar = () => {

  // This hook is used to get users and manage selected user state
  const {
    getUsers,
    users,
    selectedUser,
    setSelectedUser,
    isUsersLoading
  } = useChatStore();

  // This hook is used to get online users
  const { onlineUsers } = useAuthStore();

  // This state is used to show only online users
  const [showOnlineOnly, setShowOnlineOnly] = useState(false);

  // This state is used for searching users
  const [search, setSearch] = useState("");

  // This useEffect fetches users when component mounts
  useEffect(() => {
    getUsers();
  }, [getUsers]);


  // This filters users based on search and online status
  const filteredUsers = users
    .filter(user =>
      user.fullName.toLowerCase().includes(search.toLowerCase())
    )
    .filter(user =>
      showOnlineOnly
        ? onlineUsers.includes(user._id)
        : true
    );


  // This shows skeleton while loading
  if (isUsersLoading) return <SidebarSkeleton />;


  return (

    <aside className="h-full w-20 lg:w-72 border-r border-base-300 flex flex-col transition-all duration-200">

      <div className="border-b border-base-300 w-full p-5">

        <div className="flex items-center gap-2">

          <Users className="size-6" />

          <span className="font-medium hidden lg:block">
            Contacts
          </span>

        </div>


        {/* This input is used to search users */}
        <div className="mt-3 hidden lg:flex items-center gap-2 border rounded px-2">

          <Search size={16} />

          <input
            type="text"
            placeholder="Search user"
            className="w-full outline-none p-1 bg-transparent"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

        </div>


        {/* This checkbox is used to show online users only */}
        <div className="mt-3 hidden lg:flex items-center gap-2">

          <label className="cursor-pointer flex items-center gap-2">

            <input
              type="checkbox"
              checked={showOnlineOnly}
              onChange={(e) => setShowOnlineOnly(e.target.checked)}
              className="checkbox checkbox-sm"
            />

            <span className="text-sm">
              Show online only
            </span>

          </label>

        </div>

      </div>



      {/* This displays users list */}
      <div className="overflow-y-auto w-full py-3">

        {filteredUsers.map((user) => (

          <button
            key={user._id}
            onClick={() => setSelectedUser(user)}
            className={`
              w-full p-3 flex items-center gap-3
              hover:bg-base-300 transition-colors
              ${selectedUser?._id === user._id ? "bg-base-300" : ""}
            `}
          >

            <div className="relative mx-auto lg:mx-0">

              <img
                src={user.profilePic || "/avatar.png"}
                alt={user.fullName}
                className="size-12 object-cover rounded-full"
              />


              {/* This shows online indicator */}
              {onlineUsers.includes(user._id) && (

                <span
                  className="absolute bottom-0 right-0 size-3 bg-green-500 rounded-full ring-2 ring-base-100"
                />

              )}

            </div>


            <div className="hidden lg:block text-left min-w-0">

              <div className="font-medium truncate">
                {user.fullName}
              </div>

              <div className="text-sm text-zinc-400">

                {onlineUsers.includes(user._id)
                  ? "Online"
                  : "Offline"}

              </div>

            </div>

          </button>

        ))}

      </div>

    </aside>

  );

};

export default Sidebar;