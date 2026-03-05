import { useChatStore } from "../store/useChatStore";

const ProfileModal = () => {

  const { selectedUser, isProfileOpen, setProfileOpen } = useChatStore();

  // agar modal open nahi hai to kuch show nahi karo
  if (!isProfileOpen || !selectedUser) return null;

  return (

    <div className="modal modal-open">

      <div className="modal-box relative">

        {/* Close button */}
        <button
          onClick={() => setProfileOpen(false)}
          className="btn btn-sm btn-circle absolute right-2 top-2"
        >
          ✕
        </button>


        {/* Profile Content */}
        <div className="flex flex-col items-center gap-3 mt-4">


          {/* Profile Image */}
          <img
            src={selectedUser.profilePic || "/avatar.png"}
            alt="profile"
            className="w-24 h-24 rounded-full object-cover"
          />


          {/* Name */}
          <h2 className="text-xl font-bold">
            {selectedUser.fullName}
          </h2>


          {/* Email */}
          <p className="text-sm text-gray-500">
            {selectedUser.email}
          </p>


        </div>

      </div>


      {/* Background click close */}
      <div
        className="modal-backdrop"
        onClick={() => setProfileOpen(false)}
      ></div>


    </div>

  );

};

export default ProfileModal;