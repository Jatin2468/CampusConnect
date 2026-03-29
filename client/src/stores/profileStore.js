import toast from "react-hot-toast";
import axiosInstance from "../utils/axios";
import { create } from "zustand";
import useAuthStore from "./authStore";

const useProfileStore = create((set) => ({

  profileData: null,
  isProfileFetched: false,
  isUpdatingProfile: false,

  /* ================= GET PROFILE ================= */

  getProfile: async () => {

    set({
      isProfileFetched: false
    });

    try {

      const res = await axiosInstance.get("/auth/profile");

      if (!res.data.success) {
        throw new Error("Failed to fetch profile");
      }

      const user = res.data.user;

      set({
        profileData: user,
        isProfileFetched: true
      });

      // sync auth store
      useAuthStore.getState().setAuthUser(user);

    }
    catch (error) {

      console.log("GET PROFILE ERROR:", error);

      toast.error(
        error?.response?.data?.message ||
        "Failed to fetch profile"
      );

      useAuthStore.getState().setAuthUser(null);

      set({
        profileData: null,
        isProfileFetched: true
      });

    }

  },


  /* ================= UPDATE PROFILE ================= */

  updateProfile: async (data) => {

    set({
      isUpdatingProfile: true
    });

    try {

      const res = await axiosInstance.post(
        "/auth/update-profile",
        data
      );

      if (!res.data.success) {
        throw new Error("Update failed");
      }

      const updatedUser = res.data.user;

      set({
        profileData: updatedUser
      });

      // sync auth store
      useAuthStore.getState().setAuthUser(updatedUser);

      toast.success("Profile updated successfully");

      return true;

    }
    catch (error) {

      console.log("UPDATE PROFILE ERROR:", error);

      toast.error(
        error?.response?.data?.message ||
        "Profile update failed"
      );

      return false;

    }
    finally {

      set({
        isUpdatingProfile: false
      });

    }

  },

}));

export default useProfileStore;