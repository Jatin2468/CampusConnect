import React, { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";
import useAuthStore from "../stores/authStore";
import useProfileStore from "../stores/profileStore";
import { departments } from "../utils/constant";
import { Button } from "./ui/button";

const UpdateProfileModal = ({ handleClick }) => {

  const { authUser } = useAuthStore();
  const { isUpdatingProfile, updateProfile } = useProfileStore();

  const [formData, setFormData] = useState({
    name: authUser?.name || "",
    email: authUser?.email || "",
    department: authUser?.department || "",
  });

  const [imagePreview, setImagePreview] = useState(null);

  const fileInputRef = useRef(null);
  const removeProfilePicButtonRef = useRef(null);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  // IMAGE CHANGE
  const handleImageChange = (e) => {

    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file!");
      return;
    }

    const validTypes = [
      "image/png",
      "image/jpeg",
      "image/jpg",
      "image/webp"
    ];

    if (!validTypes.includes(file.type)) {
      toast.error("Only png, jpg, jpeg and webp images allowed");
      return;
    }

    const maxSize = 2 * 1024 * 1024;

    if (file.size > maxSize) {
      toast.error("Image must be less than 2MB");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setImagePreview(reader.result);
    };

    reader.readAsDataURL(file);

  };

  // REMOVE IMAGE
  const handleImageRemove = () => {

    setImagePreview("");

    if (removeProfilePicButtonRef.current) {
      removeProfilePicButtonRef.current.disabled = true;
    }

  };

  // CHECK IF DATA CHANGED
  const isDataChanged = () => {

    return (
      authUser?.name !== formData.name ||
      authUser?.email !== formData.email ||
      authUser?.department !== formData.department ||
      imagePreview !== null
    );

  };

  // VALIDATION
  const validateForm = () => {

    if (!formData.name.trim()) {
      toast.error("Name required");
      return false;
    }

    if (formData.name.length < 3) {
      toast.error("Name must be at least 3 characters");
      return false;
    }

    if (!formData.email.trim()) {
      toast.error("Email required");
      return false;
    }

    // ✅ FIXED — allow ANY email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast.error("Invalid email format");
      return false;
    }

    if (!formData.department.trim()) {
      toast.error("Department required");
      return false;
    }

    if (!departments.includes(formData.department)) {
      toast.error("Invalid department");
      return false;
    }

    return true;

  };

  // SUBMIT
  const handleSubmit = async (e) => {

    e.preventDefault();

    if (!validateForm()) return;

    const data = {
      name: formData.name,
      email: formData.email,
      department: formData.department,
    };

    if (imagePreview !== null) {

      if (imagePreview === "") {
        data.profileImageUrl = "";
      }
      else {
        data.profileImage = imagePreview;
      }

    }

    await updateProfile(data);

    handleClick();

  };

  return (

    <div className="fixed inset-0 z-10 bg-black/40 flex justify-center items-start p-8 overflow-y-auto">

      <div className="w-full relative bg-white shadow-lg p-6 rounded-lg sm:w-[33rem]">

        <div className="flex flex-col gap-6">

          <h3 className="text-2xl font-semibold text-center">
            Update Profile
          </h3>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">

            <span>Profile Photo</span>

            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/*"
              onChange={handleImageChange}
            />

            <div>

              <img
                src={
                  imagePreview ??
                  authUser?.profileImageUrl ??
                  "../assets/images/avatar.png"
                }
                className="w-24 h-24 rounded-full border"
              />

              <div className="flex gap-2 mt-2">

                <Button
                  type="button"
                  onClick={() => fileInputRef.current.click()}
                >
                  Update
                </Button>

                {authUser?.profileImageUrl && (
                  <Button
                    ref={removeProfilePicButtonRef}
                    type="button"
                    variant="destructive"
                    onClick={handleImageRemove}
                  >
                    Remove
                  </Button>
                )}

              </div>

            </div>

            {/* NAME */}
            <input
              type="text"
              value={formData.name}
              onChange={(e)=>
                setFormData({
                  ...formData,
                  name: e.target.value
                })
              }
              className="input"
              placeholder="Name"
            />

            {/* EMAIL */}
            <input
              type="email"
              value={formData.email}
              onChange={(e)=>
                setFormData({
                  ...formData,
                  email: e.target.value
                })
              }
              className="input"
              placeholder="Email"
            />

            {/* DEPARTMENT */}
            <select
              value={formData.department}
              onChange={(e)=>
                setFormData({
                  ...formData,
                  department: e.target.value
                })
              }
              className="input"
            >
              {departments.map(dep => (
                <option key={dep} value={dep}>
                  {dep}
                </option>
              ))}
            </select>

            {/* BUTTONS */}
            <div className="flex justify-end gap-3">

              <button
                type="button"
                onClick={handleClick}
                className="btn"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={!isDataChanged() || isUpdatingProfile}
                className="btn btn-primary"
              >
                {isUpdatingProfile ? "Saving..." : "Save"}
              </button>

            </div>

          </form>

        </div>

        <button
          onClick={handleClick}
          className="absolute top-4 right-4"
        >
          <X/>
        </button>

      </div>

    </div>

  );

};

export default UpdateProfileModal;